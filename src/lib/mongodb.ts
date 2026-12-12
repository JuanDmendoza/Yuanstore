import { getCloudflareContext } from "@opennextjs/cloudflare";
import mongoose, { type Connection } from "mongoose";

declare global {
  var __mongooseConexion: Promise<Connection> | undefined;
}

// En Cloudflare Workers un socket solo sirve para la petición que lo abrió: reutilizarlo desde
// otra falla. Allí se guarda una conexión por petición; en Node (dev, build) una global.
const EN_WORKERS = typeof navigator !== "undefined" && navigator.userAgent === "Cloudflare-Workers";
const porPeticion = new WeakMap<object, Promise<Connection>>();

/**
 * En Workers, tiempo sin operaciones en curso tras el cual se cierra la conexión de la petición.
 * Una conexión que no se cierra sigue viva en el isolate con sus timers de monitoreo: estos se
 * disparan durante peticiones posteriores, intentan usar sockets de una petición ya terminada
 * ("This promise was created by a request that has since ended") y consumen CPU en cada una,
 * hasta agotar el límite del Worker (Error 1102).
 */
const INACTIVIDAD_MS = 1000;

function abrir(): Promise<Connection> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("Falta la variable de entorno MONGODB_URI");
  }
  return mongoose
    .createConnection(uri, {
      bufferCommands: false,
      // En Workers: pocos sockets, sin monitor en streaming y sin revisar índices en cada petición.
      ...(EN_WORKERS && { maxPoolSize: 5, serverMonitoringMode: "poll" as const, autoIndex: false }),
    })
    .asPromise();
}

/**
 * Cierra la conexión de la petición en cuanto pasa `INACTIVIDAD_MS` sin operaciones en curso.
 * Se cuentan con los eventos del pool: una operación empieza al pedir un socket (que puede tardar
 * lo que dure abrirlo) y termina al devolverlo.
 * El cierre se registra con `waitUntil` para que termine dentro de la misma petición, aunque
 * la respuesta ya se haya enviado.
 */
function cerrarAlQuedarInactiva(ctx: { waitUntil(p: Promise<unknown>): void }, conexion: Connection) {
  const cliente = conexion.getClient();
  let enCurso = 0;
  let temporizador: ReturnType<typeof setTimeout> | undefined;
  let resolverCierre!: () => void;
  ctx.waitUntil(new Promise<void>((resolve) => (resolverCierre = resolve)));

  const programar = () => {
    clearTimeout(temporizador);
    temporizador = setTimeout(() => {
      if (enCurso > 0) return;
      porPeticion.delete(ctx); // una consulta posterior de esta petición abre otra
      conexion.close().catch(() => {}).finally(resolverCierre);
    }, INACTIVIDAD_MS);
  };
  cliente.on("connectionCheckOutStarted", () => {
    enCurso++;
    clearTimeout(temporizador);
  });
  const terminado = () => {
    enCurso = Math.max(0, enCurso - 1);
    if (enCurso === 0) programar();
  };
  cliente.on("connectionCheckOutFailed", terminado);
  cliente.on("connectionCheckedIn", terminado);
  programar(); // por si se abre y no se usa
}

/** Conexión cacheada a MongoDB Atlas. Los modelos se registran sobre la conexión que devuelve. */
export function connectDB(): Promise<Connection> {
  if (EN_WORKERS) {
    const { ctx } = getCloudflareContext();
    let conexion = porPeticion.get(ctx);
    if (!conexion) {
      conexion = abrir().then((c) => {
        cerrarAlQuedarInactiva(ctx, c);
        return c;
      });
      conexion.catch(() => porPeticion.delete(ctx)); // permite reintentar tras un fallo
      porPeticion.set(ctx, conexion);
    }
    return conexion;
  }

  // En `globalThis` para sobrevivir al hot reload.
  return (globalThis.__mongooseConexion ??= abrir().catch((err: unknown) => {
    globalThis.__mongooseConexion = undefined; // permite reintentar tras un fallo
    throw err;
  }));
}

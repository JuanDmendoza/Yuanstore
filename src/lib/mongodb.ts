import { getCloudflareContext } from "@opennextjs/cloudflare";
import mongoose, { type Connection } from "mongoose";

declare global {
  var __mongooseConexion: Promise<Connection> | undefined;
}

// En Cloudflare Workers un socket solo sirve para la petición que lo abrió: reutilizarlo desde
// otra falla. Allí se guarda una conexión por petición; en Node (dev, build) una global.
const EN_WORKERS = typeof navigator !== "undefined" && navigator.userAgent === "Cloudflare-Workers";
const porPeticion = new WeakMap<object, Promise<Connection>>();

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

/** Conexión cacheada a MongoDB Atlas. Los modelos se registran sobre la conexión que devuelve. */
export function connectDB(): Promise<Connection> {
  if (EN_WORKERS) {
    const { ctx } = getCloudflareContext();
    let conexion = porPeticion.get(ctx);
    if (!conexion) {
      conexion = abrir();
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

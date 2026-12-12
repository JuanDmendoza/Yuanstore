import { cacheLife, cacheTag } from "next/cache";
import type { Moneda } from "@/src/domain/monedas";
import type { ProductoDTO } from "@/src/domain/producto";
import { ConfiguracionService } from "@/src/services/ConfiguracionService";
import { ProductoService } from "@/src/services/ProductoService";
import { aliasPublico, type ParticipanteDTO } from "@/src/domain/sorteo";
import { ParticipanteService } from "@/src/services/ParticipanteService";

/** Tag del catálogo público: las acciones del admin lo invalidan con `updateTag`. */
export const TAG_CATALOGO = "catalogo";

/** Tag de las tasas de cambio: el admin lo invalida al guardarlas. */
export const TAG_MONEDAS = "monedas";

/** Tag de los participantes del sorteo: el admin lo invalida al editarlos. */
export const TAG_PARTICIPANTES = "participantes";

/**
 * Catálogo activo cacheado (Cache Components). Se comparte entre visitantes, así que no
 * debe leer nada de la petición (headers, cookies): eso se resuelve fuera y no forma parte de la clave.
 *
 * `minutes` (revalida cada minuto): el admin invalida el tag al guardar, pero con la caché en
 * memoria cada instancia serverless tiene la suya; este perfil acota a ~1 min lo que otra
 * instancia puede tardar en ver el cambio.
 */
export async function catalogoDisponible(): Promise<ProductoDTO[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAG_CATALOGO);
  return new ProductoService().listarDisponibles();
}

/** Monedas con las tasas configuradas en /admin, cacheadas igual que el catálogo. */
export async function monedasVigentes(): Promise<Moneda[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAG_MONEDAS);
  return new ConfiguracionService().obtenerMonedas();
}

/** Participantes del sorteo para la página pública, cacheados igual que el catálogo. */
export async function participantesSorteo(): Promise<ParticipanteDTO[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAG_PARTICIPANTES);
  // Se enmascara aquí, en el servidor: el navegador nunca recibe el usuario completo.
  const participantes = await new ParticipanteService().listar();
  return participantes.map((p) => ({ ...p, usuario: aliasPublico(p.usuario) }));
}

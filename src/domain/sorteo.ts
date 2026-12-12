/** Participante del sorteo tal como lo ven las páginas y componentes. */
export interface ParticipanteDTO {
  id: string;
  usuario: string;
  entradas: number;
}

/** Máximo de entradas por participante (evita errores de tipeo como 1000 en vez de 10). */
export const MAX_ENTRADAS = 10_000;

/** Alias para la lista pública: "JuanPro123" → "Jua•••23". El usuario completo no sale del servidor. */
export function aliasPublico(usuario: string): string {
  const letras = [...usuario.trim().replace(/^@/, "")];
  const inicio = letras.slice(0, letras.length > 5 ? 3 : 1).join("");
  const fin = letras.length > 5 ? letras.slice(-2).join("") : "";
  return `${inicio}•••${fin}`;
}

/** Total de entradas en juego. */
export function totalEntradas(participantes: readonly ParticipanteDTO[]): number {
  return participantes.reduce((suma, p) => suma + p.entradas, 0);
}

/** Probabilidad de ganar (0–100) con una sola extracción ponderada por entradas. */
export function probabilidad(entradas: number, total: number): number {
  return total > 0 ? (entradas / total) * 100 : 0;
}

/** "12,5 %" (o "<0,1 %" para valores muy pequeños). */
export function formatearProbabilidad(pct: number): string {
  if (pct > 0 && pct < 0.1) return "<0,1 %";
  return `${pct.toLocaleString("es-CO", { maximumFractionDigits: 1 })} %`;
}

/** Línea de importación masiva: "usuario 5", "usuario, 5", "usuario: 5" o "usuario\t5". */
export interface LineaImportada {
  usuario: string;
  entradas: number;
}

/**
 * Convierte el texto pegado en el admin en filas. Devuelve también las líneas que no se
 * entendieron (con su número) para avisar en vez de descartarlas en silencio.
 */
export function parsearLineas(texto: string): { filas: LineaImportada[]; invalidas: number[] } {
  const filas: LineaImportada[] = [];
  const invalidas: number[] = [];
  texto.split(/\r?\n/).forEach((linea, i) => {
    const limpia = linea.trim();
    if (!limpia) return;
    const m = limpia.match(/^(.+?)[\s,;:\t=-]+(\d+)$/);
    if (!m) {
      invalidas.push(i + 1);
      return;
    }
    filas.push({ usuario: m[1].trim().replace(/^@/, ""), entradas: Number(m[2]) });
  });
  return { filas, invalidas };
}

export const PRODUCTOS_POR_PAGINA = 15;

export interface Pagina<T> {
  items: T[];
  /** Página mostrada (1-based), ya ajustada al rango válido. */
  actual: number;
  totalPaginas: number;
  /** Posición (1-based) del primer y último ítem mostrados; 0 si no hay ítems. */
  desde: number;
  hasta: number;
}

/** Corta la lista en la página pedida; si la página se sale del rango, se ajusta a la más cercana. */
export function paginar<T>(lista: readonly T[], pagina: number, porPagina = PRODUCTOS_POR_PAGINA): Pagina<T> {
  const totalPaginas = Math.max(1, Math.ceil(lista.length / porPagina));
  const actual = Math.min(Math.max(1, Math.trunc(pagina) || 1), totalPaginas);
  const inicio = (actual - 1) * porPagina;
  const items = lista.slice(inicio, inicio + porPagina);
  return {
    items,
    actual,
    totalPaginas,
    desde: items.length ? inicio + 1 : 0,
    hasta: inicio + items.length,
  };
}

/**
 * Números de página a mostrar: siempre la primera, la última y las vecinas de la actual;
 * los huecos se marcan con "…". Ej.: (5, 10) → [1, "…", 4, 5, 6, "…", 10].
 */
export function rangoPaginas(actual: number, total: number, vecinas = 1): (number | "…")[] {
  const fija = (n: number) => n === 1 || n === total || Math.abs(n - actual) <= vecinas;
  const paginas: (number | "…")[] = [];
  for (let n = 1; n <= total; n++) {
    // Un "…" que escondería una sola página no ahorra espacio: se muestra el número.
    if (fija(n) || (fija(n - 1) && fija(n + 1))) paginas.push(n);
    else if (paginas[paginas.length - 1] !== "…") paginas.push("…");
  }
  return paginas;
}

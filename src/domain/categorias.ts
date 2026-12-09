// Fuente única de categorías, usable tanto en servidor (modelo) como en componentes cliente.
export const CATEGORIAS = ["Fruta", "Gamepass", "Skin"] as const;

export type Categoria = (typeof CATEGORIAS)[number];

export function esCategoria(valor: unknown): valor is Categoria {
  return (CATEGORIAS as readonly unknown[]).includes(valor);
}

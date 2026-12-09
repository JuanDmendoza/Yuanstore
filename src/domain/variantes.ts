import type { ConPrecio } from "@/src/domain/monedas";
import type { ProductoDTO } from "@/src/domain/producto";

// Las frutas se venden en dos modalidades: Perma (precio base del producto) y Física.
export type TipoFruta = "perma" | "fisica";

export const TIPOS_FRUTA: readonly { id: TipoFruta; etiqueta: string }[] = [
  { id: "perma", etiqueta: "Perma" },
  { id: "fisica", etiqueta: "Física" },
];

export const TIPO_FRUTA_DEFECTO: TipoFruta = "perma";

export function esTipoFruta(valor: unknown): valor is TipoFruta {
  return TIPOS_FRUTA.some((t) => t.id === valor);
}

export const esFruta = (producto: Pick<ProductoDTO, "categoria">): boolean => producto.categoria === "Fruta";

/** ¿La modalidad se puede comprar? (no bloqueada desde el admin) */
export function varianteDisponible(producto: Pick<ProductoDTO, "fisica" | "permaDisponible">, tipo: TipoFruta): boolean {
  if (tipo === "fisica") return Boolean(producto.fisica) && producto.fisica?.disponible !== false;
  return producto.permaDisponible !== false;
}

/** Datos de precio ({ precio COP, precios por moneda }) de la modalidad elegida. */
export function precioDeVariante(
  producto: Pick<ProductoDTO, "precio" | "precios" | "fisica">,
  tipo: TipoFruta = TIPO_FRUTA_DEFECTO
): ConPrecio {
  if (tipo === "fisica" && producto.fisica) return producto.fisica;
  return { precio: producto.precio, precios: producto.precios };
}

/** Ítem listo para el carrito: una modalidad de fruta es una línea distinta. */
export function aItemCarrito(producto: ProductoDTO, tipo: TipoFruta = TIPO_FRUTA_DEFECTO): ProductoDTO {
  if (!esFruta(producto)) return producto;
  const etiqueta = TIPOS_FRUTA.find((t) => t.id === tipo)?.etiqueta ?? "Perma";
  const { precio, precios } = precioDeVariante(producto, tipo);
  return {
    ...producto,
    precio,
    precios: precios ?? {},
    id: `${producto.id}:${tipo}`,
    nombre: `${producto.nombre} (${etiqueta})`,
  };
}

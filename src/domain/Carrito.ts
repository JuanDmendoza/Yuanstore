/**
 * Carrito puro: ítems, cantidades, totales y persistencia en un almacén clave/valor
 * (la UI inyecta `localStorage`).
 */
import { precioEn, type Moneda, type PreciosPorMoneda } from "@/src/domain/monedas";
import type { ProductoDTO } from "@/src/domain/producto";
import { TIPO_FRUTA_DEFECTO, aItemCarrito, esTipoFruta, varianteDisponible } from "@/src/domain/variantes";

export interface ItemCarrito {
  /** Id del producto; en frutas lleva la modalidad: "<id>:perma" o "<id>:fisica". */
  id: string;
  nombre: string;
  /** Precio unitario en COP. */
  precio: number;
  precios: PreciosPorMoneda;
  imagen: string;
  cantidad: number;
}

/** Lo mínimo que hace falta para agregar algo al carrito (un ProductoDTO cumple). */
export interface ProductoAgregable {
  id: string;
  nombre: string;
  precio: number;
  precios?: PreciosPorMoneda;
  imagen?: string;
}

/** Subconjunto de la Web Storage API que usa el carrito. */
export type Almacen = Pick<Storage, "getItem" | "setItem">;

function esItemGuardado(i: unknown): i is ItemCarrito {
  if (!i || typeof i !== "object") return false;
  const item = i as Partial<ItemCarrito>;
  return (
    Boolean(item.id) &&
    // Los `demo-*` venían del antiguo catálogo de muestra: no son productos reales.
    !String(item.id).startsWith("demo-") &&
    Number.isFinite(item.precio) &&
    typeof item.cantidad === "number" &&
    item.cantidad > 0
  );
}

export class Carrito {
  static STORAGE_KEY = "yuanstore:carrito";

  items: ItemCarrito[];
  /** Nombres de los ítems que quitó la última llamada a `reconciliar`. */
  descartados: string[] = [];

  constructor(items: readonly ItemCarrito[] = []) {
    this.items = items.map((i) => ({ ...i }));
  }

  agregar(producto: ProductoAgregable, cantidad = 1): this {
    const existente = this.items.find((i) => i.id === producto.id);
    if (existente) {
      existente.cantidad += cantidad;
    } else {
      this.items.push({
        id: producto.id,
        nombre: producto.nombre,
        precio: producto.precio,
        precios: producto.precios ?? {},
        imagen: producto.imagen ?? "",
        cantidad,
      });
    }
    return this;
  }

  /** Cambia la cantidad en `delta`; si llega a 0 o menos, elimina el ítem. */
  cambiarCantidad(id: string, delta: number): this {
    const item = this.items.find((i) => i.id === id);
    if (!item) return this;
    item.cantidad += delta;
    if (item.cantidad <= 0) return this.quitar(id);
    return this;
  }

  quitar(id: string): this {
    this.items = this.items.filter((i) => i.id !== id);
    return this;
  }

  vaciar(): this {
    this.items = [];
    return this;
  }

  get cantidadTotal(): number {
    return this.items.reduce((n, i) => n + i.cantidad, 0);
  }

  /** Total en COP. */
  get total(): number {
    return this.items.reduce((s, i) => s + i.precio * i.cantidad, 0);
  }

  /** Total del carrito en la moneda dada (respeta los precios fijados por moneda). */
  totalEn(moneda: Moneda): number {
    const total = this.items.reduce((s, i) => s + precioEn(i, moneda) * i.cantidad, 0);
    return Math.round(total * 100) / 100;
  }

  /** Subtotal de una línea en la moneda dada. */
  subtotalEn(item: ItemCarrito, moneda: Moneda): number {
    return Math.round(precioEn(item, moneda) * item.cantidad * 100) / 100;
  }

  /**
   * Sincroniza los ítems con el catálogo vigente: refresca nombre, precios (COP y por
   * moneda) e imagen, y descarta los productos que ya no existen o cuya modalidad está
   * agotada. Los nombres descartados quedan en `this.descartados`.
   */
  reconciliar(productos: readonly ProductoDTO[]): this {
    const porId = new Map(productos.map((p) => [p.id, p]));
    const vigentes: ItemCarrito[] = [];
    this.descartados = [];
    for (const item of this.items) {
      const [idProducto, crudo = TIPO_FRUTA_DEFECTO] = String(item.id).split(":");
      const producto = porId.get(idProducto);
      // Una modalidad desconocida (dato manipulado en localStorage) se trata como no disponible.
      if (!producto || !esTipoFruta(crudo) || !varianteDisponible(producto, crudo)) {
        this.descartados.push(item.nombre);
        continue;
      }
      const actual = aItemCarrito(producto, crudo);
      vigentes.push({
        id: item.id,
        nombre: actual.nombre,
        precio: actual.precio,
        precios: actual.precios ?? {},
        imagen: actual.imagen ?? "",
        cantidad: item.cantidad,
      });
    }
    this.items = vigentes;
    return this;
  }

  get vacio(): boolean {
    return this.items.length === 0;
  }

  /** Subtotal de una línea en COP. */
  subtotalItem(id: string): number {
    const i = this.items.find((x) => x.id === id);
    return i ? i.precio * i.cantidad : 0;
  }

  guardar(storage: Almacen): void {
    try {
      storage.setItem(Carrito.STORAGE_KEY, JSON.stringify(this.items));
    } catch {
      /* cuota llena o modo privado: se ignora */
    }
  }

  static cargar(storage: Almacen): Carrito {
    try {
      const raw = storage.getItem(Carrito.STORAGE_KEY);
      const items: unknown = raw ? JSON.parse(raw) : [];
      const validos = Array.isArray(items)
        ? items.filter(esItemGuardado).map((i) => ({ ...i, precios: i.precios ?? {}, imagen: i.imagen ?? "" }))
        : [];
      return new Carrito(validos);
    } catch {
      return new Carrito();
    }
  }
}

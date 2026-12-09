import type { Categoria } from "@/src/domain/categorias";
import type { PreciosPorMoneda } from "@/src/domain/monedas";

/** Versión Física de una fruta: precio propio y disponibilidad independiente de la Perma. */
export interface VarianteFisica {
  precio: number;
  precios: PreciosPorMoneda;
  disponible: boolean;
}

/**
 * Contrato compartido del catálogo: lo produce `ProductoService.serializar` (servidor) y lo
 * consumen las páginas, los componentes y el dominio. Solo datos planos, seguro para pasar
 * a Client Components.
 */
export interface ProductoDTO {
  id: string;
  nombre: string;
  categoria: Categoria;
  /** Precio base (Perma, o único si no es fruta) en COP. */
  precio: number;
  precios: PreciosPorMoneda;
  permaDisponible: boolean;
  fisicaDisponible: boolean;
  /** Solo frutas que también se venden físicas; `null` en el resto. */
  fisica: VarianteFisica | null;
  bestSeller: boolean;
  disponible: boolean;
  /** URL optimizada de Cloudinary; "" si no tiene imagen. */
  imagen: string;
}

import mongoose from "mongoose";
import { connectDB } from "@/src/lib/mongodb";
import modeloProducto, { type ProductoDoc } from "@/src/models/Producto";
import { esCategoria, type Categoria } from "@/src/domain/categorias";
import { MONEDAS, MONEDA_DEFECTO, precioEn, type Moneda, type PreciosPorMoneda } from "@/src/domain/monedas";
import { errorDeImagen } from "@/src/domain/imagen";
import type { ProductoDTO } from "@/src/domain/producto";
import { CloudinaryService, type ImagenSubida } from "@/src/services/CloudinaryService";

/** Lo que llega del formulario del admin, sin validar. */
export interface DatosProductoCrudos {
  nombre?: unknown;
  categoria?: unknown;
  precio?: unknown;
  precios?: Record<string, unknown>;
  precioFisica?: unknown;
  preciosFisica?: Record<string, unknown>;
  bestSeller?: unknown;
  disponible?: unknown;
  permaDisponible?: unknown;
  fisicaDisponible?: unknown;
}

/** Campos ya validados, listos para guardar. */
export interface CamposProducto {
  nombre: string;
  categoria: Categoria;
  precio: number;
  precios: PreciosPorMoneda;
  precioFisica: number | null;
  preciosFisica: PreciosPorMoneda;
  permaDisponible: boolean;
  fisicaDisponible: boolean;
  bestSeller: boolean;
  disponible: boolean;
}

/** Documento leído con `.lean()` / `.toObject()`: trae el `_id` y los mapas pueden venir como Map u objeto. */
type DocLeido = Omit<ProductoDoc, "precios" | "preciosFisica"> & {
  _id: unknown;
  precios?: Map<string, number> | Record<string, number>;
  preciosFisica?: Map<string, number> | Record<string, number>;
};

/** Subconjunto de File que usa el servicio (evita depender del tipo global en el servidor). */
export interface ArchivoSubida {
  size: number;
  type: string;
  arrayBuffer(): Promise<ArrayBuffer>;
}

export class ProductoError extends Error {}

function esArchivo(valor: unknown): valor is ArchivoSubida {
  return typeof valor === "object" && valor !== null && "arrayBuffer" in valor && "size" in valor && "type" in valor;
}

export class ProductoService {
  readonly cloudinary: CloudinaryService;
  /** Monedas con las tasas vigentes: deciden si un precio por moneda es fijo o automático. */
  readonly monedas: readonly Moneda[];

  constructor({ cloudinary = new CloudinaryService(), monedas = MONEDAS }: { cloudinary?: CloudinaryService; monedas?: readonly Moneda[] } = {}) {
    this.cloudinary = cloudinary;
    this.monedas = monedas;
  }

  /** Catálogo activo, serializado a objetos planos (seguros para Client Components). */
  async listarDisponibles(): Promise<ProductoDTO[]> {
    const Producto = modeloProducto(await connectDB());
    const docs = await Producto.find({ disponible: true })
      .sort({ bestSeller: -1, precio: -1, nombre: 1 }) // Best Sellers primero; luego precio Perma de mayor a menor
      .lean();
    return docs.map((d) => this.serializar(d as DocLeido));
  }

  /** Todos los productos (incluye no disponibles) para el panel de administración. */
  async listarTodos(): Promise<ProductoDTO[]> {
    const Producto = modeloProducto(await connectDB());
    const docs = await Producto.find().sort({ createdAt: -1 }).lean();
    return docs.map((d) => this.serializar(d as DocLeido));
  }

  /** Crea un producto; si llega `archivo`, lo sube a Cloudinary y guarda solo la URL. */
  async crear(datos: DatosProductoCrudos, archivo: unknown): Promise<ProductoDTO> {
    const campos = this.validar(datos);
    const imagen = await this.subirImagen(archivo);
    const Producto = modeloProducto(await connectDB());
    try {
      const doc = await Producto.create({
        ...campos,
        imagenUrl: imagen?.url ?? "",
        cloudinaryPublicId: imagen?.publicId ?? "",
      });
      return this.serializar(doc.toObject() as DocLeido);
    } catch (err) {
      await this.cloudinary.eliminar(imagen?.publicId);
      throw err;
    }
  }

  /** Actualiza un producto; si llega `archivo`, reemplaza la imagen anterior. */
  async actualizar(id: string, datos: DatosProductoCrudos, archivo: unknown): Promise<ProductoDTO> {
    this.validarId(id);
    const campos = this.validar(datos);
    const Producto = modeloProducto(await connectDB());
    const actual = await Producto.findById(id);
    if (!actual) throw new ProductoError("El producto no existe");

    const imagen = await this.subirImagen(archivo);
    const publicIdAnterior = actual.cloudinaryPublicId;
    actual.set(campos);
    if (imagen) {
      actual.imagenUrl = imagen.url;
      actual.cloudinaryPublicId = imagen.publicId;
    }
    try {
      await actual.save();
    } catch (err) {
      await this.cloudinary.eliminar(imagen?.publicId);
      throw err;
    }
    if (imagen) await this.cloudinary.eliminar(publicIdAnterior);
    return this.serializar(actual.toObject() as DocLeido);
  }

  async cambiarDisponible(id: string, disponible: unknown): Promise<void> {
    this.validarId(id);
    const Producto = modeloProducto(await connectDB());
    await Producto.findByIdAndUpdate(id, { disponible: Boolean(disponible) });
  }

  async eliminar(id: string): Promise<void> {
    this.validarId(id);
    const Producto = modeloProducto(await connectDB());
    const doc = await Producto.findByIdAndDelete(id);
    if (doc) await this.cloudinary.eliminar(doc.cloudinaryPublicId);
  }

  // --- Internos ---------------------------------------------------------

  /** Normaliza y valida los campos de texto/número/booleanos de un producto. */
  validar({
    nombre,
    categoria,
    precio,
    precios,
    precioFisica,
    preciosFisica,
    bestSeller,
    disponible,
    permaDisponible,
    fisicaDisponible,
  }: DatosProductoCrudos): CamposProducto {
    const nombreLimpio = String(nombre ?? "").trim();
    if (!nombreLimpio) throw new ProductoError("El nombre es obligatorio");
    if (!esCategoria(categoria)) throw new ProductoError("Categoría inválida");
    const precioNum = Number(precio);
    if (!Number.isFinite(precioNum) || precioNum < 0) {
      throw new ProductoError("El precio debe ser un número válido (COP)");
    }
    const preciosFijos = this.validarPreciosPorMoneda(precios, precioNum);
    // La versión Física solo existe en frutas y es opcional.
    let fisica: number | null = null;
    let fisicaFijos: PreciosPorMoneda = {};
    const hayFisica = categoria === "Fruta" && String(precioFisica ?? "").trim() !== "";
    if (hayFisica) {
      const crudoFisica = Number(precioFisica);
      if (!Number.isFinite(crudoFisica) || crudoFisica < 0) {
        throw new ProductoError("El precio físico debe ser un número válido (COP)");
      }
      fisica = Math.round(crudoFisica);
      fisicaFijos = this.validarPreciosPorMoneda(preciosFisica, fisica);
    }
    return {
      nombre: nombreLimpio,
      categoria,
      precio: Math.round(precioNum),
      precios: preciosFijos,
      precioFisica: fisica,
      preciosFisica: fisicaFijos,
      // El bloqueo por modalidad solo aplica a frutas.
      permaDisponible: categoria === "Fruta" ? Boolean(permaDisponible) : true,
      fisicaDisponible: categoria === "Fruta" ? Boolean(fisicaDisponible) : true,
      bestSeller: Boolean(bestSeller),
      disponible: Boolean(disponible),
    };
  }

  /** Precios fijados a mano por moneda; vacío/ausente = conversión automática desde COP. */
  validarPreciosPorMoneda(precios: Record<string, unknown> | undefined, precioCOP: number): PreciosPorMoneda {
    const fijos: PreciosPorMoneda = {};
    for (const moneda of this.monedas) {
      if (moneda.codigo === MONEDA_DEFECTO.codigo) continue;
      const { codigo } = moneda;
      const crudo = precios?.[codigo];
      if (crudo === undefined || crudo === null || String(crudo).trim() === "") continue;
      const n = Number(crudo);
      if (!Number.isFinite(n) || n < 0) {
        throw new ProductoError(`El precio en ${codigo} debe ser un número válido`);
      }
      const valor = Math.round(n * 100) / 100;
      // Igual al convertido = sigue siendo automático (así sigue la tasa si cambia).
      if (valor !== precioEn({ precio: precioCOP }, moneda)) fijos[codigo] = valor;
    }
    return fijos;
  }

  validarId(id: string): void {
    if (!mongoose.isValidObjectId(id)) throw new ProductoError("Id de producto inválido");
  }

  /** Sube el archivo (File) si existe y es una imagen válida; `null` si no hay archivo. */
  async subirImagen(archivo: unknown): Promise<ImagenSubida | null> {
    if (!esArchivo(archivo) || archivo.size === 0) return null;
    const error = errorDeImagen(archivo);
    if (error) throw new ProductoError(error);
    return this.cloudinary.subir(Buffer.from(await archivo.arrayBuffer()));
  }

  mapaAObjeto(mapa: Map<string, number> | Record<string, number> | undefined): PreciosPorMoneda {
    return mapa instanceof Map ? Object.fromEntries(mapa) : { ...mapa };
  }

  serializar(doc: DocLeido): ProductoDTO {
    return {
      id: String(doc._id),
      nombre: doc.nombre,
      categoria: doc.categoria,
      precio: doc.precio,
      precios: this.mapaAObjeto(doc.precios),
      permaDisponible: doc.permaDisponible !== false,
      fisicaDisponible: doc.fisicaDisponible !== false,
      fisica:
        doc.categoria === "Fruta" && typeof doc.precioFisica === "number" && Number.isFinite(doc.precioFisica)
          ? {
              precio: doc.precioFisica,
              precios: this.mapaAObjeto(doc.preciosFisica),
              disponible: doc.fisicaDisponible !== false,
            }
          : null,
      bestSeller: Boolean(doc.bestSeller),
      disponible: doc.disponible !== false,
      // Productos antiguos sin URL guardada: se construye desde el public id.
      imagen: doc.imagenUrl || this.cloudinary.url(doc.cloudinaryPublicId),
    };
  }
}

import mongoose, { type Connection, type Model } from "mongoose";
import { CATEGORIAS, type Categoria } from "@/src/domain/categorias";

export { CATEGORIAS };

/** Documento tal como se guarda en MongoDB (distinto de ProductoDTO, que es lo que ve la UI). */
export interface ProductoDoc {
  nombre: string;
  categoria: Categoria;
  /** En COP (moneda base). */
  precio: number;
  /** Precios fijados a mano por moneda, ej. { MXN: 50, PEN: 10 }. Sin entrada = conversión automática. */
  precios: Map<string, number>;
  /** Solo frutas: precio de la versión Física (COP). null = no se vende física. */
  precioFisica: number | null;
  preciosFisica: Map<string, number>;
  permaDisponible: boolean;
  fisicaDisponible: boolean;
  imagenUrl: string;
  cloudinaryPublicId: string;
  disponible: boolean;
  bestSeller: boolean;
}

const ProductoSchema = new mongoose.Schema<ProductoDoc>(
  {
    nombre: { type: String, required: true, trim: true },
    categoria: { type: String, required: true, enum: [...CATEGORIAS], index: true },
    precio: { type: Number, required: true, min: 0 },
    precios: { type: Map, of: { type: Number, min: 0 }, default: {} },
    precioFisica: { type: Number, min: 0, default: null },
    preciosFisica: { type: Map, of: { type: Number, min: 0 }, default: {} },
    // Solo frutas: permite bloquear una modalidad (sin stock) sin ocultar la otra.
    permaDisponible: { type: Boolean, default: true },
    fisicaDisponible: { type: Boolean, default: true },
    // La imagen vive en Cloudinary: aquí solo se guarda su URL optimizada.
    imagenUrl: { type: String, trim: true, default: "" },
    // Necesario solo para reemplazar/borrar la imagen en Cloudinary.
    cloudinaryPublicId: { type: String, trim: true, default: "" },
    disponible: { type: Boolean, default: true, index: true },
    bestSeller: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default function modeloProducto(db: Connection): Model<ProductoDoc> {
  // Con hot reload, la conexión conserva un modelo con el esquema antiguo y descarta
  // en silencio los campos nuevos (strict). Si falta un campo, se recompila el modelo.
  if (db.models.Producto && !db.models.Producto.schema.path("fisicaDisponible")) {
    db.deleteModel("Producto");
  }
  return (db.models.Producto as Model<ProductoDoc> | undefined) ?? db.model<ProductoDoc>("Producto", ProductoSchema);
}

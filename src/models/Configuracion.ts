import mongoose, { type Connection, type Model } from "mongoose";

/**
 * Colección simple de configuración editable desde /admin: un documento por `clave`.
 * Hoy solo existe `clave: "monedas"`, con las tasas y comisiones por código de moneda.
 */
export interface ConfiguracionDoc {
  clave: string;
  /** Unidades de la moneda por 1 COP, ej. { USD: 0.000292 }. */
  tasas: Map<string, number>;
  /** Fracción, ej. { USD: 0.054 } = 5,4%. */
  comisiones: Map<string, number>;
}

const ConfiguracionSchema = new mongoose.Schema<ConfiguracionDoc>(
  {
    clave: { type: String, required: true, unique: true, trim: true },
    tasas: { type: Map, of: { type: Number, min: 0 }, default: {} },
    comisiones: { type: Map, of: { type: Number, min: 0, max: 1 }, default: {} },
  },
  { timestamps: true, collection: "configuraciones" }
);

export default function modeloConfiguracion(db: Connection): Model<ConfiguracionDoc> {
  return (db.models.Configuracion as Model<ConfiguracionDoc> | undefined) ?? db.model<ConfiguracionDoc>("Configuracion", ConfiguracionSchema);
}

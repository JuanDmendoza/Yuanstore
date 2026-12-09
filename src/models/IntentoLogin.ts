import mongoose, { type Model } from "mongoose";

/**
 * Intentos fallidos de login del panel admin, por IP (guardada como hash SHA-256).
 * El índice TTL sobre `expiraEn` hace que MongoDB borre el documento solo al vencer la ventana.
 * Ojo: el monitor TTL corre cada ~60 s, así que el servicio también compara `expiraEn` con la hora actual.
 */
export interface IntentoLoginDoc {
  clave: string;
  fallos: number;
  expiraEn: Date;
}

const IntentoLoginSchema = new mongoose.Schema<IntentoLoginDoc>({
  clave: { type: String, required: true, unique: true },
  fallos: { type: Number, required: true, default: 0 },
  expiraEn: { type: Date, required: true, expires: 0 },
});

const IntentoLogin: Model<IntentoLoginDoc> =
  (mongoose.models.IntentoLogin as Model<IntentoLoginDoc> | undefined) ??
  mongoose.model<IntentoLoginDoc>("IntentoLogin", IntentoLoginSchema);

export default IntentoLogin;

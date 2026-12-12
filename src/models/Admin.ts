import mongoose, { type Connection, type Model } from "mongoose";

export interface AdminDoc {
  usuario: string;
  /** "sal:hash" (scrypt). Nunca se guarda la contraseña en claro. */
  passwordHash: string;
}

const AdminSchema = new mongoose.Schema<AdminDoc>(
  {
    usuario: { type: String, required: true, unique: true, trim: true, lowercase: true },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);

export default function modeloAdmin(db: Connection): Model<AdminDoc> {
  return (db.models.Admin as Model<AdminDoc> | undefined) ?? db.model<AdminDoc>("Admin", AdminSchema);
}

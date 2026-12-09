import mongoose, { type Model } from "mongoose";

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

const Admin: Model<AdminDoc> =
  (mongoose.models.Admin as Model<AdminDoc> | undefined) ?? mongoose.model<AdminDoc>("Admin", AdminSchema);

export default Admin;

import mongoose, { type Connection, type Model } from "mongoose";

/** Participante del sorteo: un documento por usuario de Roblox, con sus entradas acumuladas. */
export interface ParticipanteDoc {
  /** Usuario tal como se muestra. */
  usuario: string;
  /** Usuario en minúsculas y sin espacios extremos: evita duplicados "Juan" / "juan". */
  usuarioClave: string;
  entradas: number;
}

const ParticipanteSchema = new mongoose.Schema<ParticipanteDoc>(
  {
    usuario: { type: String, required: true, trim: true },
    usuarioClave: { type: String, required: true, unique: true },
    entradas: { type: Number, required: true, min: 1 },
  },
  { timestamps: true, collection: "participantes" }
);

export default function modeloParticipante(db: Connection): Model<ParticipanteDoc> {
  return (db.models.Participante as Model<ParticipanteDoc> | undefined) ?? db.model<ParticipanteDoc>("Participante", ParticipanteSchema);
}

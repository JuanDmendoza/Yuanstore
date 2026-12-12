import mongoose from "mongoose";
import { connectDB } from "@/src/lib/mongodb";
import modeloParticipante, { type ParticipanteDoc } from "@/src/models/Participante";
import { MAX_ENTRADAS, type LineaImportada, type ParticipanteDTO } from "@/src/domain/sorteo";
import { normalizarTexto } from "@/src/domain/texto";

export class ParticipanteError extends Error {}

/** Cómo aplicar entradas a un usuario que ya existe. */
export type ModoImportacion = "sumar" | "reemplazar";

type DocLeido = ParticipanteDoc & { _id: unknown };

/** Repositorio de los participantes del sorteo. */
export class ParticipanteService {
  /** Todos, de más a menos entradas (empate: alfabético). */
  async listar(): Promise<ParticipanteDTO[]> {
    const Participante = modeloParticipante(await connectDB());
    const docs = await Participante.find().sort({ entradas: -1, usuarioClave: 1 }).lean();
    return docs.map((d) => this.serializar(d as DocLeido));
  }

  /** Crea (sin `id`) o edita un participante. */
  async guardar(id: string, usuario: unknown, entradas: unknown): Promise<void> {
    const campos = this.validar(usuario, entradas);
    const Participante = modeloParticipante(await connectDB());
    const duplicado = await Participante.findOne({ usuarioClave: campos.usuarioClave }).lean();
    if (duplicado && String(duplicado._id) !== id) {
      throw new ParticipanteError(`"${duplicado.usuario}" ya está en el sorteo: edítalo en la lista`);
    }
    if (id) {
      this.validarId(id);
      const res = await Participante.updateOne({ _id: id }, { $set: campos }, { runValidators: true });
      if (res.matchedCount === 0) throw new ParticipanteError("El participante no existe");
    } else {
      await Participante.create(campos);
    }
  }

  /** Carga varios a la vez. Devuelve cuántos se crearon y cuántos se actualizaron. */
  async importar(filas: LineaImportada[], modo: ModoImportacion): Promise<{ creados: number; actualizados: number }> {
    if (filas.length === 0) throw new ParticipanteError("No hay líneas para importar");
    // Valida todo antes de escribir y junta repetidos dentro del mismo texto.
    const porClave = new Map<string, { usuario: string; usuarioClave: string; entradas: number }>();
    for (const fila of filas) {
      const campos = this.validar(fila.usuario, fila.entradas);
      const previo = porClave.get(campos.usuarioClave);
      if (previo) previo.entradas += campos.entradas;
      else porClave.set(campos.usuarioClave, campos);
    }

    const Participante = modeloParticipante(await connectDB());
    const existentes = await Participante.find({ usuarioClave: { $in: [...porClave.keys()] } })
      .select("usuarioClave")
      .lean();
    const yaEstan = new Set(existentes.map((e) => e.usuarioClave));

    await Participante.bulkWrite(
      [...porClave.values()].map((c) => ({
        updateOne: {
          filter: { usuarioClave: c.usuarioClave },
          update:
            modo === "sumar"
              ? { $inc: { entradas: c.entradas }, $set: { usuario: c.usuario } }
              : { $set: { entradas: c.entradas, usuario: c.usuario } },
          upsert: true,
        },
      }))
    );
    const actualizados = [...porClave.keys()].filter((k) => yaEstan.has(k)).length;
    return { creados: porClave.size - actualizados, actualizados };
  }

  async eliminar(id: string): Promise<void> {
    this.validarId(id);
    const Participante = modeloParticipante(await connectDB());
    await Participante.findByIdAndDelete(id);
  }

  /** Borra a todos (para empezar un sorteo nuevo). */
  async vaciar(): Promise<void> {
    const Participante = modeloParticipante(await connectDB());
    await Participante.deleteMany({});
  }

  // --- Internos ---------------------------------------------------------

  validar(usuario: unknown, entradas: unknown): { usuario: string; usuarioClave: string; entradas: number } {
    const nombre = String(usuario ?? "").trim().replace(/^@/, "");
    if (!nombre) throw new ParticipanteError("El usuario es obligatorio");
    if (nombre.length > 50) throw new ParticipanteError(`El usuario "${nombre.slice(0, 20)}…" es demasiado largo`);
    const n = Number(entradas);
    if (!Number.isInteger(n) || n < 1 || n > MAX_ENTRADAS) {
      throw new ParticipanteError(`Las entradas de "${nombre}" deben ser un número entero entre 1 y ${MAX_ENTRADAS}`);
    }
    return { usuario: nombre, usuarioClave: normalizarTexto(nombre), entradas: n };
  }

  validarId(id: string): void {
    if (!mongoose.isValidObjectId(id)) throw new ParticipanteError("Id de participante inválido");
  }

  serializar(doc: DocLeido): ParticipanteDTO {
    return { id: String(doc._id), usuario: doc.usuario, entradas: doc.entradas };
  }
}

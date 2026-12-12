// Forma de respuesta de las Server Actions del admin, compartida con los formularios cliente.
export interface ResultadoOk {
  ok: true;
  error: null;
  /** Cambia en cada guardado para que el formulario detecte un éxito nuevo. */
  marca?: number;
}

export interface ResultadoError {
  ok: false;
  error: string;
}

export type ResultadoAccion = ResultadoOk | ResultadoError;

/** Resultado de la importación masiva de participantes del sorteo. */
export type ResultadoImportacion = (ResultadoOk & { creados: number; actualizados: number }) | ResultadoError;

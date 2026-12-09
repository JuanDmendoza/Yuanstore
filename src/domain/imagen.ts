/** Reglas de las imágenes de producto, compartidas por el formulario (cliente) y el servicio (servidor). */
export const MAX_IMAGEN_BYTES = 4 * 1024 * 1024;

/** Mensaje de error si el archivo no es una imagen válida; `null` si está bien. */
export function errorDeImagen(archivo: { size: number; type: string }): string | null {
  if (!archivo.type?.startsWith("image/")) return "El archivo debe ser una imagen";
  if (archivo.size > MAX_IMAGEN_BYTES) return "La imagen no puede superar 4 MB";
  return null;
}

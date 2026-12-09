import { v2 as cloudinary } from "cloudinary";

export interface ImagenSubida {
  /** URL optimizada, es lo que se guarda en MongoDB. */
  url: string;
  /** Necesario solo para poder borrarla luego. */
  publicId: string;
}

export interface OpcionesUrl {
  transformacion?: string;
  fallback?: string;
}

// Solo se importa desde código de servidor. El SDK se autoconfigura con CLOUDINARY_URL.
export class CloudinaryService {
  static TRANSFORMACION = "f_auto,q_auto,w_500";
  static CARPETA = "yuan-store/productos";

  readonly cloudName: string | undefined;

  constructor(cloudName: string | undefined = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME) {
    this.cloudName = cloudName;
  }

  /** URL optimizada a partir del public id; `fallback` si no hay cloud o id. */
  url(
    publicId: string | null | undefined,
    { transformacion = CloudinaryService.TRANSFORMACION, fallback = "" }: OpcionesUrl = {}
  ): string {
    if (!publicId || !this.cloudName) return fallback;
    const id = String(publicId).replace(/^\/+/, "");
    return `https://res.cloudinary.com/${this.cloudName}/image/upload/${transformacion}/${id}`;
  }

  /** Inserta la transformación optimizada en una URL de Cloudinary ya subida. */
  optimizar(secureUrl: string, transformacion: string = CloudinaryService.TRANSFORMACION): string {
    return secureUrl.replace("/image/upload/", `/image/upload/${transformacion}/`);
  }

  /**
   * Sube una imagen (Buffer) a Cloudinary y devuelve la URL optimizada que se
   * guarda en MongoDB (solo texto, la base no almacena el archivo) y el
   * `publicId`, necesario únicamente para poder borrarla luego.
   */
  async subir(buffer: Buffer): Promise<ImagenSubida> {
    const res = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            folder: CloudinaryService.CARPETA,
            resource_type: "image",
            // Limita el original para no gastar almacenamiento de más.
            transformation: [{ width: 1000, height: 1000, crop: "limit" }],
          },
          (err, result) => (err || !result ? reject(err ?? new Error("Cloudinary no devolvió resultado")) : resolve(result))
        )
        .end(buffer);
    });
    return { url: this.optimizar(res.secure_url), publicId: res.public_id };
  }

  /** Borra una imagen; nunca lanza (un huérfano en Cloudinary no debe romper el flujo). */
  async eliminar(publicId: string | null | undefined): Promise<void> {
    if (!publicId) return;
    try {
      await cloudinary.uploader.destroy(publicId);
    } catch (err) {
      console.error("No se pudo borrar la imagen de Cloudinary:", err);
    }
  }
}

import mongoose from "mongoose";

interface CacheMongoose {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var __mongooseCache: CacheMongoose | undefined;
}

// Conexión singleton cacheada. En desarrollo el hot reload re-evalúa los
// módulos, por eso la caché vive en `globalThis`.
const cache: CacheMongoose =
  globalThis.__mongooseCache ?? (globalThis.__mongooseCache = { conn: null, promise: null });

export async function connectDB(): Promise<typeof mongoose> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("Falta la variable de entorno MONGODB_URI");
  }

  if (cache.conn) return cache.conn;

  if (!cache.promise) {
    cache.promise = mongoose.connect(uri, { bufferCommands: false }).catch((err: unknown) => {
      cache.promise = null; // permite reintentar tras un fallo
      throw err;
    });
  }

  cache.conn = await cache.promise;
  return cache.conn;
}

// Tipos de password.mjs (se queda en JS porque scripts/crear-admin.mjs lo ejecuta directo con Node).

/** Devuelve "sal:hash" (ambos en hex). */
export function hashPassword(password: string): Promise<string>;

/** Comparación en tiempo constante. */
export function verificarPassword(password: string, guardado: string | null | undefined): Promise<boolean>;

// Configuración de entorno: el dominio puro no lee `process.env`, la inyecta la capa de UI.
export const NUMERO_WHATSAPP: string = String(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, "");

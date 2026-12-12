import { NUMERO_WHATSAPP } from "@/src/lib/contacto";

/** Trazo SVG (viewBox 24x24) del logo de WhatsApp; compartido con el footer. */
export const ICONO_WHATSAPP =
  "M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.4-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.4.1-.6l.4-.5c.1-.1.2-.3.3-.5.1-.2 0-.4 0-.5-.1-.1-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.7-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3zM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-2.9-.4-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2z";

export const MENSAJE_WHATSAPP = "Hola Yuan Store, tengo una duda sobre un producto.";
const MENSAJE = MENSAJE_WHATSAPP;

/**
 * Botón circular flotante. Sin `onClick` abre una consulta genérica en WhatsApp; TiendaClient
 * le pasa `onClick` (abrir el carrito) cuando hay productos, para que el pedido lleve nombre y
 * usuario de Roblox. Va debajo del drawer (z-30 < z-40) para que no tape el carrito al abrirlo.
 */
interface WhatsAppFlotanteProps {
  telefono?: string;
  onClick?: () => void;
  titulo?: string;
}

const CLASES =
  "fixed bottom-4 right-4 z-30 grid size-12 place-items-center rounded-full bg-acento text-fondo shadow-[0_0_20px_rgba(0,230,57,0.45)] transition hover:scale-105 hover:brightness-110 sm:bottom-6 sm:right-6 sm:size-14";

export default function WhatsAppFlotante({ telefono = NUMERO_WHATSAPP, onClick, titulo }: WhatsAppFlotanteProps) {
  const numero = String(telefono ?? "").replace(/\D/g, "");
  if (!numero) return null;

  const icono = (
    <svg viewBox="0 0 24 24" className="size-6 fill-current sm:size-7" aria-hidden>
      <path d={ICONO_WHATSAPP} />
    </svg>
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} aria-label={titulo ?? "Ver carrito"} title={titulo} className={CLASES}>
        {icono}
      </button>
    );
  }

  return (
    <a
      href={`https://wa.me/${numero}?text=${encodeURIComponent(MENSAJE)}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={titulo ?? "Escríbenos por WhatsApp"}
      title={titulo ?? "¿Dudas? Escríbenos"}
      className={CLASES}
    >
      {icono}
    </a>
  );
}

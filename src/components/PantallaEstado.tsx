import Link from "next/link";
import type { ReactNode } from "react";

interface PantallaEstadoProps {
  codigo: string;
  titulo: string;
  mensaje: string;
  /** Acción principal extra (ej. "Reintentar"); el enlace a la tienda siempre aparece. */
  accion?: ReactNode;
}

/** Pantalla centrada para 404 y errores, con la identidad de la tienda. */
export default function PantallaEstado({ codigo, titulo, mensaje, accion }: PantallaEstadoProps) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-6 py-16 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo-yuan.jpeg" alt="Yuan Store" className="size-16 rounded-xl object-cover" />
      <p className="font-display mt-6 text-5xl font-bold text-acento drop-shadow-[0_0_18px_rgba(0,230,57,0.45)]">
        {codigo}
      </p>
      <h1 className="font-display mt-3 text-xl font-bold text-texto">{titulo}</h1>
      <p className="mt-2 text-sm leading-relaxed text-suave">{mensaje}</p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        {accion}
        <Link
          href="/"
          className={
            accion
              ? "rounded-md border border-borde px-4 py-2 text-sm font-semibold text-texto transition hover:border-acento"
              : "rounded-md bg-acento px-4 py-2 text-sm font-bold text-fondo transition hover:shadow-[0_0_14px_rgba(0,230,57,0.6)]"
          }
        >
          Volver a la tienda
        </Link>
      </div>
    </main>
  );
}

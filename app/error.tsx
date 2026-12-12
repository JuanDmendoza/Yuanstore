"use client";

import { useEffect } from "react";
import PantallaEstado from "@/src/components/PantallaEstado";

interface ErrorProps {
  error: unknown;
  retry: () => void;
}

// Errores en cualquier página bajo el layout raíz. El layout sigue en pie, así que hay estilos y fuentes.
export default function ErrorPagina({ error, retry }: ErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <>
      <title>Algo salió mal | Yuan Store</title>
      <PantallaEstado
        codigo="Ups"
        titulo="Algo salió mal"
        mensaje="No pudimos cargar esta página. Inténtalo de nuevo en unos segundos; tu carrito sigue guardado."
        accion={
          <button
            type="button"
            onClick={() => retry()}
            className="rounded-md bg-acento px-4 py-2 text-sm font-bold text-fondo transition hover:shadow-[0_0_14px_rgba(0,230,57,0.6)]"
          >
            Reintentar
          </button>
        }
      />
    </>
  );
}

"use client";

import { useEffect } from "react";
import { Inter, Space_Grotesk } from "next/font/google";
import PantallaEstado from "@/src/components/PantallaEstado";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const spaceGrotesk = Space_Grotesk({ variable: "--font-space-grotesk", subsets: ["latin"] });

interface GlobalErrorProps {
  error: unknown;
  retry: () => void;
}

// Solo se activa si falla el propio layout raíz: reemplaza todo el documento, por eso trae <html>, estilos y fuentes.
export default function GlobalError({ error, retry }: GlobalErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="es" className={`${inter.variable} ${spaceGrotesk.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-fondo text-texto">
        <title>Algo salió mal | Yuan Store</title>
        <PantallaEstado
          codigo="Ups"
          titulo="Algo salió mal"
          mensaje="La tienda tuvo un problema al cargar. Inténtalo de nuevo en unos segundos; tu carrito sigue guardado."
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
      </body>
    </html>
  );
}

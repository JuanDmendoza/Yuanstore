import type { Metadata } from "next";
import PantallaEstado from "@/src/components/PantallaEstado";

export const metadata: Metadata = {
  title: "Página no encontrada | Yuan Store",
};

// Cubre las URLs que no existen y también /_no-encontrado, al que proxy.js reescribe /admin sin sesión.
export default function NoEncontrado() {
  return (
    <PantallaEstado
      codigo="404"
      titulo="Página no encontrada"
      mensaje="La página que buscas no existe o fue movida. Revisa el enlace o vuelve al catálogo."
    />
  );
}

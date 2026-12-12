import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import ReglasSorteo from "@/src/components/ReglasSorteo";
import SorteoClient from "@/src/components/SorteoClient";
import { participantesSorteo } from "@/src/services/catalogo";
import type { ParticipanteDTO } from "@/src/domain/sorteo";

export const metadata: Metadata = {
  title: "Participantes del sorteo | Yuan Store",
  description: "Lista de participantes del sorteo de Yuan Store y sus entradas.",
};

async function Participantes() {
  // Se renderiza en cada petición (con los datos de "use cache"): en Cloudflare Workers la
  // revalidación ISR de una página con Cache Components se cuelga y la dejaría vieja para siempre.
  await connection();
  let participantes: ParticipanteDTO[];
  try {
    participantes = await participantesSorteo();
  } catch (err) {
    console.error("No se pudieron leer los participantes de MongoDB:", err);
    return (
      <p role="alert" className="py-16 text-center text-sm text-suave">
        No pudimos cargar los participantes. Intenta de nuevo en unos minutos.
      </p>
    );
  }
  return <SorteoClient participantes={participantes} />;
}

export default function Sorteo() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8 sm:px-6">
      <Link href="/" className="text-sm font-semibold text-acento hover:underline">
        ← Volver a la tienda
      </Link>

      <h1 className="font-display mt-6 text-2xl font-bold sm:text-3xl">
        <span aria-hidden>🎁 </span>Participantes del sorteo
      </h1>
      <p className="mt-2 text-sm font-semibold text-dorado">
        Premio: Dragon Perma ·{" "}
        <a href="#reglas" className="underline underline-offset-2">
          Ver reglas
        </a>
      </p>
      <p className="mt-1 text-sm text-suave">
        Cada entrada es una oportunidad de ganar: mientras más entradas tengas, más probabilidades. ¿No te encuentras o
        ves un error? Escríbenos por WhatsApp.
      </p>

      <Suspense fallback={<p className="py-16 text-center text-sm text-suave">Cargando participantes…</p>}>
        <Participantes />
      </Suspense>

      <ReglasSorteo />
    </main>
  );
}

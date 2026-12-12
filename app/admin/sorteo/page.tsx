import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { sesionAdmin } from "@/src/lib/adminAuth";
import AdminSorteo from "@/src/components/admin/AdminSorteo";
import { ParticipanteService } from "@/src/services/ParticipanteService";
import type { ParticipanteDTO } from "@/src/domain/sorteo";

export const metadata: Metadata = {
  title: "Sorteo · Admin · Yuan Store",
  robots: { index: false, follow: false },
};

async function Lista() {
  await connection(); // se lee en cada petición, nunca se prerenderiza
  if (!(await sesionAdmin())) notFound(); // segunda barrera, además del proxy
  let participantes: ParticipanteDTO[];
  try {
    // Sin caché: el admin siempre ve lo último que guardó.
    participantes = await new ParticipanteService().listar();
  } catch (err) {
    console.error("No se pudieron leer los participantes de MongoDB:", err);
    return (
      <div role="alert" className="grid flex-1 place-items-center px-4 py-24 text-center">
        <div>
          <p className="text-sm font-semibold text-texto">No pudimos cargar los participantes.</p>
          <p className="mt-1 text-sm text-suave">Revisa la conexión con la base de datos e inténtalo de nuevo.</p>
          <a
            href="/admin/sorteo"
            className="mt-4 inline-block rounded-lg border border-acento px-4 py-2 text-sm font-bold text-acento transition hover:bg-acento hover:text-fondo"
          >
            Reintentar
          </a>
        </div>
      </div>
    );
  }
  return <AdminSorteo participantes={participantes} />;
}

export default function AdminSorteoPage() {
  return (
    <Suspense
      fallback={<div className="grid flex-1 place-items-center text-sm text-suave">Cargando participantes…</div>}
    >
      <Lista />
    </Suspense>
  );
}

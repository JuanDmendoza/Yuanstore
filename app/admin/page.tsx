import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { sesionAdmin } from "@/src/lib/adminAuth";
import { Suspense } from "react";
import AdminProductos from "@/src/components/admin/AdminProductos";
import { ProductoService } from "@/src/services/ProductoService";
import { ConfiguracionService } from "@/src/services/ConfiguracionService";
import type { Moneda } from "@/src/domain/monedas";
import type { ProductoDTO } from "@/src/domain/producto";

export const metadata: Metadata = {
  title: "Admin · Yuan Store",
  robots: { index: false, follow: false },
};

async function Lista() {
  await connection(); // se lee en cada petición, nunca se prerenderiza
  if (!(await sesionAdmin())) notFound(); // segunda barrera, además del proxy (fuera del try: notFound lanza)
  let productos: ProductoDTO[];
  let monedas: Moneda[];
  try {
    // Sin caché: el admin siempre ve lo último que guardó.
    [productos, monedas] = await Promise.all([
      new ProductoService().listarTodos(),
      new ConfiguracionService().obtenerMonedas(),
    ]);
  } catch (err) {
    console.error("No se pudieron leer los productos/tasas de MongoDB:", err);
    return (
      <div role="alert" className="grid flex-1 place-items-center px-4 py-24 text-center">
        <div>
          <p className="text-sm font-semibold text-texto">No pudimos cargar los productos.</p>
          <p className="mt-1 text-sm text-suave">Revisa la conexión con la base de datos e inténtalo de nuevo.</p>
          <a
            href="/admin"
            className="mt-4 inline-block rounded-lg border border-acento px-4 py-2 text-sm font-bold text-acento transition hover:bg-acento hover:text-fondo"
          >
            Reintentar
          </a>
        </div>
      </div>
    );
  }
  return <AdminProductos productos={productos} monedas={monedas} />;
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={<div className="grid flex-1 place-items-center text-sm text-suave">Cargando productos…</div>}
    >
      <Lista />
    </Suspense>
  );
}

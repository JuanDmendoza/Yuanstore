import { headers } from "next/headers";
import { Suspense } from "react";
import TiendaClient from "@/src/components/TiendaClient";
import type { ProductoDTO } from "@/src/domain/producto";
import { MONEDAS, type Moneda } from "@/src/domain/monedas";
import { catalogoDisponible, monedasVigentes } from "@/src/services/catalogo";

async function Catalogo() {
  // Cloudflare envía el país (ISO-2) del visitante; sirve para preseleccionar la moneda.
  // Se lee primero y fuera del caché: es lo único propio de cada petición. Además hace la página
  // dinámica: en Workers la revalidación ISR con Cache Components se cuelga.
  const pais = (await headers()).get("cf-ipcountry") ?? "";
  let productos: ProductoDTO[] = [];
  let errorCatalogo = false;
  const [catalogo, tasas] = await Promise.allSettled([catalogoDisponible(), monedasVigentes()]);
  if (catalogo.status === "fulfilled") productos = catalogo.value;
  else {
    console.error("No se pudo leer el catálogo de MongoDB:", catalogo.reason);
    errorCatalogo = true;
  }
  // Sin tasas configuradas legibles, la tienda sigue vendiendo con las del código.
  let monedas: readonly Moneda[] = MONEDAS;
  if (tasas.status === "fulfilled") monedas = tasas.value;
  else console.error("No se pudieron leer las tasas de cambio; se usan las por defecto:", tasas.reason);
  return <TiendaClient productos={productos} errorCatalogo={errorCatalogo} pais={pais} monedas={monedas} />;
}

export default function Home() {
  return (
    <Suspense fallback={<div className="grid flex-1 place-items-center text-sm text-suave">Cargando tienda…</div>}>
      <Catalogo />
    </Suspense>
  );
}

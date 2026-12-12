"use client";

import { useEffect, useRef, useState } from "react";
import { formatearPrecio, type Moneda } from "@/src/domain/monedas";
import type { ProductoDTO } from "@/src/domain/producto";
import {
  TIPOS_FRUTA,
  TIPO_FRUTA_DEFECTO,
  aItemCarrito,
  esFruta,
  precioDeVariante,
  varianteDisponible,
  type TipoFruta,
} from "@/src/domain/variantes";
import { LucesCard } from "@/src/components/Navidad";

interface ProductoCardProps {
  producto: ProductoDTO;
  moneda: Moneda;
  onAgregar: (item: ProductoDTO) => void;
}

/**
 * Card minimalista. Las frutas que también se venden físicas muestran pestañas
 * [Perma] [Física]: el precio cambia al instante y el botón + agrega la modalidad elegida.
 */
export default function ProductoCard({ producto, moneda, onAgregar }: ProductoCardProps) {
  const [tipo, setTipo] = useState<TipoFruta>(TIPO_FRUTA_DEFECTO);
  const badge = producto.bestSeller ? "BEST SELLER" : producto.categoria.toUpperCase();
  const tieneVariantes = esFruta(producto) && Boolean(producto.fisica);
  // Si la modalidad elegida está bloqueada, se muestra la primera que sí esté disponible.
  const elegido = tieneVariantes ? tipo : TIPO_FRUTA_DEFECTO;
  const tipoActivo: TipoFruta = varianteDisponible(producto, elegido)
    ? elegido
    : (TIPOS_FRUTA.find((t) => tieneVariantes && varianteDisponible(producto, t.id))?.id ?? elegido);
  const etiquetaActiva = TIPOS_FRUTA.find((t) => t.id === tipoActivo)?.etiqueta ?? tipoActivo;
  const agotado = !varianteDisponible(producto, tipoActivo);
  // Las modalidades bloqueadas no se muestran; si queda una sola, se ve sola para que el cliente sepa cuál es.
  const tiposVisibles = TIPOS_FRUTA.filter((t) => varianteDisponible(producto, t.id));

  // Feedback visual al agregar: `pulso` cambia en cada clic para reiniciar la animación.
  const [pulso, setPulso] = useState(0);
  const temporizador = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const agregado = pulso > 0;
  useEffect(() => () => clearTimeout(temporizador.current), []);

  function agregar() {
    onAgregar(aItemCarrito(producto, tipoActivo));
    setPulso((n) => n + 1);
    clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => setPulso(0), 1100);
  }

  return (
    <article
      className={`group relative flex flex-col rounded-xl border bg-superficie p-2.5 transition hover:border-acento hover:shadow-[0_0_18px_rgba(242,193,78,0.25)] sm:p-3 ${
        agregado ? "border-acento shadow-[0_0_18px_rgba(0,230,57,0.25)]" : "border-borde"
      }`}
    >
      <LucesCard />
      <div className="relative grid aspect-square place-items-center overflow-hidden rounded-lg bg-fondo">
        <span
          className={`absolute left-2 top-2 z-10 rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wide ${
            producto.bestSeller ? "bg-rojo text-texto" : "bg-superficie/90 text-dorado"
          }`}
        >
          {badge}
        </span>
        {producto.imagen ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={producto.imagen}
            alt={producto.nombre}
            loading="lazy"
            className="size-full object-contain p-3"
          />
        ) : (
          <span className="font-display text-4xl font-bold text-borde" aria-hidden>
            {producto.nombre.charAt(0)}
          </span>
        )}
      </div>

      <h3 className="mt-3 text-sm font-semibold leading-snug sm:text-base">{producto.nombre}</h3>

      {tieneVariantes && tiposVisibles.length > 0 && (
        <div
          role="radiogroup"
          aria-label="Modalidad"
          className={`mt-2 grid gap-1 rounded-md bg-fondo p-0.5 ${
            tiposVisibles.length > 1 ? "grid-cols-2" : "grid-cols-1"
          }`}
        >
          {tiposVisibles.map((t) => {
            const activo = tipoActivo === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="radio"
                aria-checked={activo}
                onClick={() => setTipo(t.id)}
                className={`rounded py-1 text-[11px] font-bold transition ${
                  activo ? "bg-acento text-fondo" : "text-suave hover:text-texto"
                }`}
              >
                {t.etiqueta}
              </button>
            );
          })}
        </div>
      )}

      {!tieneVariantes && !esFruta(producto) && (
        <div className="mt-2 grid grid-cols-1 rounded-md bg-fondo p-0.5">
          <span className="rounded bg-acento py-1 text-center text-[11px] font-bold capitalize text-fondo">
            {producto.categoria}
          </span>
        </div>
      )}

      <div className="mt-auto flex items-center justify-between gap-2 pt-3">
        <span
          className={`whitespace-nowrap text-[13px] font-bold sm:text-sm ${
            agotado ? "text-suave" : "text-acento"
          }`}
        >
          {agotado ? "AGOTADO" : formatearPrecio(precioDeVariante(producto, tipoActivo), moneda)}
        </span>
        <button
          type="button"
          disabled={agotado}
          onClick={agregar}
          aria-label={`Agregar ${producto.nombre}${tieneVariantes ? ` (${etiquetaActiva})` : ""} al carrito`}
          className={`grid size-8 shrink-0 place-items-center rounded-md text-lg font-bold leading-none transition hover:bg-acento hover:text-fondo disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-borde disabled:hover:text-texto ${
            agregado ? "bg-acento text-fondo shadow-[0_0_14px_rgba(0,230,57,0.6)]" : "bg-borde text-texto"
          }`}
        >
          {/* `key` reinicia el rebote en cada clic sin remontar el botón (no pierde el foco). */}
          <span key={pulso} className={`inline-block ${agregado ? "animar-rebote" : ""}`} aria-hidden>
            {agregado ? "✓" : "+"}
          </span>
        </button>
        <span className="sr-only" aria-live="polite">
          {agregado ? `${producto.nombre} agregado al carrito` : ""}
        </span>
      </div>
    </article>
  );
}

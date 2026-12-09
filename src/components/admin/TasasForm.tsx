"use client";

import { useActionState, useEffect } from "react";
import { guardarTasasAction } from "@/app/admin/actions";
import { formatearMonto, precioEn, type Moneda } from "@/src/domain/monedas";

const campo =
  "w-full rounded-lg border border-borde bg-fondo px-3 py-2 text-sm text-texto outline-none transition placeholder:text-suave/60 focus:border-acento";

/** COP que vale 1 unidad de la moneda (la tasa guardada es la inversa). */
const copPorUnidad = (m: Moneda) => Math.round((1 / m.tasa) * 100) / 100;

const EJEMPLO_COP = 10_000;

interface TasasFormProps {
  /** Monedas con las tasas vigentes; la primera es la base (COP). */
  monedas: readonly Moneda[];
  onListo: () => void;
  onCancelar: () => void;
}

/** Edita las tasas de cambio y comisiones sin redeploy (se guardan en MongoDB). */
export default function TasasForm({ monedas, onListo, onCancelar }: TasasFormProps) {
  const [estado, accion, pendiente] = useActionState(guardarTasasAction, null);
  const extra = monedas.slice(1);

  useEffect(() => {
    if (estado?.ok) onListo();
  }, [estado, onListo]);

  return (
    <form action={accion} className="rounded-xl border border-borde bg-superficie p-4 sm:p-5">
      <h2 className="font-display text-lg font-bold">Tasas de cambio</h2>
      <p className="mt-1 text-xs text-suave">
        Los precios sin valor fijo por moneda se convierten desde COP con estas tasas. La comisión (ej. PayPal) sube el
        precio para que, tras el descuento, recibas el neto.
      </p>

      <div className="mt-4 grid gap-3">
        {extra.map((m) => (
          <fieldset key={m.codigo} className="grid grid-cols-[4rem_1fr_1fr] items-end gap-3">
            <legend className="sr-only">{m.codigo}</legend>
            <span className="pb-2 text-sm font-semibold">
              {m.bandera} {m.codigo}
            </span>
            <label className="grid gap-1 text-xs text-suave">
              COP por 1 {m.codigo} *
              <input
                name={`cop_${m.codigo}`}
                type="number"
                min="0.01"
                step="0.01"
                required
                defaultValue={copPorUnidad(m)}
                className={campo}
              />
            </label>
            <label className="grid gap-1 text-xs text-suave">
              Comisión %
              <input
                name={`comision_${m.codigo}`}
                type="number"
                min="0"
                max="49.99"
                step="0.01"
                defaultValue={m.comision ? Math.round(m.comision * 10000) / 100 : ""}
                placeholder="0"
                className={campo}
              />
            </label>
          </fieldset>
        ))}
      </div>

      <p className="mt-3 text-[11px] text-suave">
        Hoy, {formatearMonto(EJEMPLO_COP, monedas[0])} ={" "}
        {extra.map((m) => formatearMonto(precioEn({ precio: EJEMPLO_COP }, m), m)).join(" · ")}
      </p>

      {estado && !estado.ok && (
        <p role="alert" className="mt-3 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">
          {estado.error}
        </p>
      )}

      <div className="mt-4 flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancelar}
          className="rounded-lg border border-borde px-4 py-2 text-sm text-suave transition hover:text-texto"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={pendiente}
          className="rounded-lg bg-acento px-4 py-2 text-sm font-bold text-fondo transition hover:brightness-110 disabled:opacity-60"
        >
          {pendiente ? "Guardando…" : "Guardar tasas"}
        </button>
      </div>
    </form>
  );
}

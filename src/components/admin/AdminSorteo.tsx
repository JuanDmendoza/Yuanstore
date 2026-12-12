"use client";

import Link from "next/link";
import { useActionState, useEffect, useState, useTransition } from "react";
import {
  eliminarParticipanteAction,
  guardarParticipanteAction,
  importarParticipantesAction,
  vaciarSorteoAction,
} from "@/app/admin/actions";
import { logoutAction } from "@/app/admin/auth";
import {
  MAX_ENTRADAS,
  formatearProbabilidad,
  probabilidad,
  totalEntradas,
  type ParticipanteDTO,
} from "@/src/domain/sorteo";
import { normalizarTexto } from "@/src/domain/texto";
import type { ResultadoAccion } from "@/src/lib/resultado";

const campo =
  "w-full rounded-lg border border-borde bg-fondo px-3 py-2 text-sm text-texto outline-none transition placeholder:text-suave/60 focus:border-acento";

const botonVerde =
  "rounded-lg bg-acento px-4 py-2 text-sm font-bold text-fondo transition hover:brightness-110 disabled:opacity-60";

const botonBorde = "rounded-lg border border-borde px-3 py-2 text-sm text-suave transition hover:text-texto";

function Alerta({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="mt-3 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">
      {children}
    </p>
  );
}

/** Formulario para agregar uno nuevo o editar uno existente. */
function ParticipanteForm({
  participante,
  onListo,
  onCancelar,
}: {
  participante?: ParticipanteDTO;
  onListo: () => void;
  onCancelar: () => void;
}) {
  const [estado, accion, pendiente] = useActionState(guardarParticipanteAction, null);

  useEffect(() => {
    if (estado?.ok) onListo();
  }, [estado, onListo]);

  return (
    <form action={accion} className="rounded-xl border border-borde bg-superficie p-4 sm:p-5">
      <h2 className="font-display text-lg font-bold">{participante ? "Editar participante" : "Nuevo participante"}</h2>
      <input type="hidden" name="id" value={participante?.id ?? ""} />
      <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_10rem]">
        <label className="grid gap-1 text-xs text-suave">
          Usuario de Roblox *
          <input
            name="usuario"
            required
            maxLength={50}
            autoFocus
            defaultValue={participante?.usuario}
            placeholder="Ej. JuanPro123"
            className={campo}
          />
        </label>
        <label className="grid gap-1 text-xs text-suave">
          Entradas *
          <input
            name="entradas"
            type="number"
            required
            min="1"
            max={MAX_ENTRADAS}
            step="1"
            defaultValue={participante?.entradas ?? 1}
            className={campo}
          />
        </label>
      </div>
      {estado && !estado.ok && <Alerta>{estado.error}</Alerta>}
      <div className="mt-4 flex justify-end gap-2">
        <button type="button" onClick={onCancelar} className={botonBorde}>
          Cancelar
        </button>
        <button type="submit" disabled={pendiente} className={botonVerde}>
          {pendiente ? "Guardando…" : "Guardar"}
        </button>
      </div>
    </form>
  );
}

/** Pegar varias líneas "usuario entradas" de una vez. */
function ImportarForm({ onListo, onCancelar }: { onListo: () => void; onCancelar: () => void }) {
  const [estado, accion, pendiente] = useActionState(importarParticipantesAction, null);

  return (
    <form action={accion} className="rounded-xl border border-borde bg-superficie p-4 sm:p-5">
      <h2 className="font-display text-lg font-bold">Agregar varios</h2>
      <p className="mt-1 text-xs text-suave">
        Una línea por participante: <code className="text-texto">usuario entradas</code> (también sirve con coma, punto y
        coma o dos puntos).
      </p>
      <textarea
        name="lineas"
        required
        rows={8}
        placeholder={"JuanPro123 5\nMariaBlox, 2\nKaitoDragon: 10"}
        className={`${campo} mt-3 font-mono`}
      />
      <fieldset className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <legend className="mb-1 text-xs text-suave">Si el usuario ya está en el sorteo:</legend>
        <label className="flex items-center gap-2">
          <input type="radio" name="modo" value="sumar" defaultChecked className="accent-acento" />
          Sumar a sus entradas
        </label>
        <label className="flex items-center gap-2">
          <input type="radio" name="modo" value="reemplazar" className="accent-acento" />
          Reemplazar sus entradas
        </label>
      </fieldset>
      {estado && !estado.ok && <Alerta>{estado.error}</Alerta>}
      {estado?.ok && (
        <p role="status" className="mt-3 rounded-lg border border-acento/40 bg-acento/10 px-3 py-2 text-sm text-acento">
          Listo: {estado.creados} nuevos, {estado.actualizados} actualizados.
        </p>
      )}
      <div className="mt-4 flex justify-end gap-2">
        <button type="button" onClick={estado?.ok ? onListo : onCancelar} className={botonBorde}>
          {estado?.ok ? "Cerrar" : "Cancelar"}
        </button>
        <button type="submit" disabled={pendiente} className={botonVerde}>
          {pendiente ? "Guardando…" : "Agregar"}
        </button>
      </div>
    </form>
  );
}

type Panel = { tipo: "nuevo" } | { tipo: "editar"; participante: ParticipanteDTO } | { tipo: "importar" } | null;

export default function AdminSorteo({ participantes }: { participantes: ParticipanteDTO[] }) {
  const [panel, setPanel] = useState<Panel>(null);
  const [busqueda, setBusqueda] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pendiente, startTransition] = useTransition();

  const total = totalEntradas(participantes);
  const termino = normalizarTexto(busqueda);
  const visibles = participantes.filter((p) => normalizarTexto(p.usuario).includes(termino));
  const cerrar = () => setPanel(null);

  function ejecutar(accion: () => Promise<ResultadoAccion>) {
    setError(null);
    startTransition(async () => {
      const res = await accion();
      if (!res.ok) setError(res.error);
    });
  }

  function eliminar(p: ParticipanteDTO) {
    if (!window.confirm(`¿Quitar a "${p.usuario}" del sorteo?`)) return;
    ejecutar(() => eliminarParticipanteAction(p.id));
  }

  function vaciar() {
    if (!window.confirm(`¿Borrar a los ${participantes.length} participantes? Esta acción no se puede deshacer.`)) return;
    ejecutar(vaciarSorteoAction);
  }

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6 sm:py-8">
      <nav className="flex items-center justify-between gap-3 text-sm">
        <Link href="/admin" className="font-semibold text-acento hover:underline">
          ← Productos
        </Link>
        <div className="flex items-center gap-2">
          <Link href="/sorteo" target="_blank" className={botonBorde}>
            Ver página pública
          </Link>
          <form action={logoutAction}>
            <button type="submit" className={botonBorde}>
              Salir
            </button>
          </form>
        </div>
      </nav>

      <header className="mt-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">Participantes del sorteo</h1>
          <p className="text-sm text-suave">
            {participantes.length} participantes · {total} entradas
          </p>
        </div>
        {!panel && (
          <div className="flex gap-2">
            <button type="button" onClick={() => setPanel({ tipo: "importar" })} className={botonBorde}>
              Agregar varios
            </button>
            <button type="button" onClick={() => setPanel({ tipo: "nuevo" })} className={botonVerde}>
              + Participante
            </button>
          </div>
        )}
      </header>

      {panel && (
        <div className="mt-5">
          {panel.tipo === "importar" ? (
            <ImportarForm onListo={cerrar} onCancelar={cerrar} />
          ) : (
            <ParticipanteForm
              key={panel.tipo === "editar" ? panel.participante.id : "nuevo"}
              participante={panel.tipo === "editar" ? panel.participante : undefined}
              onListo={cerrar}
              onCancelar={cerrar}
            />
          )}
        </div>
      )}

      {error && <Alerta>{error}</Alerta>}

      {participantes.length > 0 && (
        <input
          type="search"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar usuario..."
          aria-label="Buscar usuario"
          className={`${campo} mt-5 bg-superficie`}
        />
      )}

      {participantes.length === 0 ? (
        <p className="mt-10 text-center text-sm text-suave">Aún no hay participantes. Agrega el primero.</p>
      ) : visibles.length === 0 ? (
        <p className="mt-10 text-center text-sm text-suave">Ningún usuario coincide con la búsqueda.</p>
      ) : (
        <ul className={`mt-4 grid gap-2 ${pendiente ? "opacity-60" : ""}`}>
          {visibles.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-borde bg-superficie p-3">
              <div className="min-w-0 flex-1 basis-40">
                <p className="truncate font-semibold">{p.usuario}</p>
                <p className="text-xs text-suave">
                  <span className="font-bold text-acento">
                    {p.entradas} {p.entradas === 1 ? "entrada" : "entradas"}
                  </span>{" "}
                  · {formatearProbabilidad(probabilidad(p.entradas, total))}
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setPanel({ tipo: "editar", participante: p })}
                  className="rounded-md border border-borde px-2.5 py-1.5 text-texto transition hover:border-acento"
                >
                  Editar
                </button>
                <button
                  type="button"
                  disabled={pendiente}
                  onClick={() => eliminar(p)}
                  className="rounded-md border border-borde px-2.5 py-1.5 text-red-300 transition hover:border-red-400"
                >
                  Eliminar
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {participantes.length > 0 && (
        <div className="mt-8 border-t border-borde pt-4 text-right">
          <button
            type="button"
            disabled={pendiente}
            onClick={vaciar}
            className="text-xs text-red-300 underline-offset-2 hover:underline"
          >
            Vaciar sorteo (empezar uno nuevo)
          </button>
        </div>
      )}
    </main>
  );
}

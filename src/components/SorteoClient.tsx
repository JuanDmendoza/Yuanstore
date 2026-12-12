"use client";

import { useState } from "react";
import { aliasPublico, totalEntradas, type ParticipanteDTO } from "@/src/domain/sorteo";
import { normalizarTexto } from "@/src/domain/texto";

/** Lista pública de participantes con buscador (para que cada uno encuentre su usuario). */
export default function SorteoClient({ participantes }: { participantes: ParticipanteDTO[] }) {
  const [busqueda, setBusqueda] = useState("");
  const total = totalEntradas(participantes);
  // La lista solo trae alias: se busca por su inicio visible o escribiendo el usuario completo.
  const termino = normalizarTexto(busqueda).replace(/^@/, "");
  const aliasBuscado = normalizarTexto(aliasPublico(busqueda));
  // La posición se calcula sobre la lista completa, no sobre la filtrada.
  const visibles = participantes
    .map((p, i) => ({ ...p, puesto: i + 1 }))
    .filter((p) => {
      const alias = normalizarTexto(p.usuario);
      return alias.startsWith(termino) || alias === aliasBuscado;
    });

  if (participantes.length === 0) {
    return <p className="py-16 text-center text-sm text-suave">Aún no hay participantes. ¡Vuelve pronto!</p>;
  }

  return (
    <>
      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-borde bg-superficie p-4">
          <p className="text-xs text-suave">Participantes</p>
          <p className="font-display text-2xl font-bold">{participantes.length}</p>
        </div>
        <div className="rounded-xl border border-borde bg-superficie p-4">
          <p className="text-xs text-suave">Entradas en juego</p>
          <p className="font-display text-2xl font-bold text-acento">{total}</p>
        </div>
      </div>

      <input
        type="search"
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
        placeholder="Busca tu usuario de Roblox..."
        aria-label="Buscar usuario"
        className="mt-5 h-10 w-full rounded-lg border border-borde bg-superficie px-3 text-sm text-texto outline-none transition placeholder:text-suave focus:border-acento"
      />

      {visibles.length === 0 ? (
        <p className="py-12 text-center text-sm text-suave">Ningún participante coincide con &quot;{busqueda}&quot;.</p>
      ) : (
        <ol className="mt-4 grid gap-2">
          {visibles.map((p) => (
            <li key={p.id} className="flex items-center gap-3 rounded-xl border border-borde bg-superficie px-3 py-2.5">
              <span className="w-7 shrink-0 text-center text-xs font-bold text-suave">{p.puesto}</span>
              <span className="min-w-0 flex-1 truncate font-semibold">{p.usuario}</span>
              <span className="shrink-0 whitespace-nowrap text-sm font-bold text-acento">
                {p.entradas} {p.entradas === 1 ? "entrada" : "entradas"}
              </span>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}

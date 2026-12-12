import { rangoPaginas } from "@/src/domain/paginacion";

interface PaginacionProps {
  actual: number;
  totalPaginas: number;
  onCambiar: (pagina: number) => void;
}

const base = "grid h-9 min-w-9 place-items-center rounded-lg border px-3 text-sm font-semibold transition";
const inactivo = "border-borde bg-superficie text-suave hover:border-acento hover:text-texto";
const deshabilitado = "disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-borde disabled:hover:text-suave";

export default function Paginacion({ actual, totalPaginas, onCambiar }: PaginacionProps) {
  if (totalPaginas <= 1) return null;

  return (
    <nav aria-label="Paginación de productos" className="mt-8 flex flex-wrap items-center justify-center gap-2">
      <button
        type="button"
        onClick={() => onCambiar(actual - 1)}
        disabled={actual === 1}
        aria-label="Página anterior"
        className={`${base} ${inactivo} ${deshabilitado}`}
      >
        ‹<span className="ml-1 hidden sm:inline">Anterior</span>
      </button>

      {rangoPaginas(actual, totalPaginas).map((p, i) =>
        p === "…" ? (
          <span key={`hueco-${i}`} className="px-1 text-sm text-suave" aria-hidden>
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => onCambiar(p)}
            aria-label={`Página ${p}`}
            aria-current={p === actual ? "page" : undefined}
            className={`${base} ${
              p === actual ? "border-acento bg-acento text-fondo shadow-[0_0_12px_rgba(0,230,57,0.45)]" : inactivo
            }`}
          >
            {p}
          </button>
        ),
      )}

      <button
        type="button"
        onClick={() => onCambiar(actual + 1)}
        disabled={actual === totalPaginas}
        aria-label="Página siguiente"
        className={`${base} ${inactivo} ${deshabilitado}`}
      >
        <span className="mr-1 hidden sm:inline">Siguiente</span>›
      </button>
    </nav>
  );
}

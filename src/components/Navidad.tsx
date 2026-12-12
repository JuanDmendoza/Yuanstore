/**
 * Decoración navideña de temporada (nieve, luces, gorro y saludo). Solo visual: no recibe datos.
 * Para quitarla, borra este archivo, sus usos y el bloque "Navidad" de `app/globals.css`.
 */

import Link from "next/link";

// Valores derivados del índice y no aleatorios: servidor y cliente deben pintar lo mismo.
const COPOS = Array.from({ length: 28 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  width: `${3 + (i % 3)}px`,
  height: `${3 + (i % 3)}px`,
  opacity: 0.25 + (i % 4) * 0.12,
  animationDuration: `${11 + ((i * 7) % 10)}s`,
  animationDelay: `-${(i * 13) % 19}s`,
}));

export function Nieve() {
  return (
    <div aria-hidden className="nieve pointer-events-none fixed inset-0 z-20 overflow-hidden">
      {COPOS.map((estilo, i) => (
        <span key={i} className="copo" style={estilo} />
      ))}
    </div>
  );
}

/** Guirnalda colgada del borde inferior del header. */
export function Luces() {
  return <div aria-hidden className="luces pointer-events-none absolute inset-x-0 top-full h-3" />;
}

/** Guirnalda sobre el borde superior de una card: el contenedor debe ser `relative`. */
export function LucesCard() {
  return <div aria-hidden className="luces pointer-events-none absolute inset-x-1.5 -top-1.5 h-3" />;
}

/** Se posiciona sobre la esquina del logo: el contenedor debe ser `relative`. */
export function GorroNavideno() {
  return (
    <svg aria-hidden viewBox="0 0 32 28" className="pointer-events-none absolute -left-2 -top-2.5 w-6 -rotate-12">
      <path d="M4 21C6 9 14 3 21 5c4 1 6 4 7 9l-5-3c0 4 1 7 2 10z" className="fill-rojo" />
      <rect x="2" y="19" width="26" height="7" rx="3.5" className="fill-texto" />
      <circle cx="27.5" cy="15" r="3.5" className="fill-texto" />
    </svg>
  );
}

export function BannerNavideno() {
  return (
    <p className="mb-4 rounded-lg border border-dorado/40 bg-linear-to-r from-rojo/25 via-superficie to-rojo/25 px-3 py-2 text-center text-xs font-semibold sm:text-sm">
      <span aria-hidden>🎄 </span>
      <span className="font-display font-bold text-dorado">¡Felices fiestas!</span> Regala frutas y gamepasses esta
      Navidad
      <span aria-hidden> 🎁</span>{" "}
      <Link href="/sorteo" className="whitespace-nowrap font-bold text-dorado underline underline-offset-2 hover:brightness-110">
        Ver participantes del sorteo →
      </Link>
    </p>
  );
}

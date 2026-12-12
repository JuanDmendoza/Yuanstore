import { connectDB } from "@/src/lib/mongodb";
import modeloConfiguracion from "@/src/models/Configuracion";
import {
  MONEDAS_EXTRA,
  aplicarAjustes,
  esCodigoMoneda,
  type AjustesMonedas,
  type Moneda,
} from "@/src/domain/monedas";

const CLAVE_MONEDAS = "monedas";

/** Lo que llega del formulario: por código, cuántos COP vale 1 unidad y la comisión en %. */
export type DatosMonedasCrudos = Record<string, { copPorUnidad?: unknown; comisionPct?: unknown }>;

export class ConfiguracionError extends Error {}

type Mapa = Map<string, number> | Record<string, number> | undefined;

function aObjeto(mapa: Mapa): Record<string, number> {
  return mapa instanceof Map ? Object.fromEntries(mapa) : { ...mapa };
}

function numero(crudo: unknown): number | null {
  if (crudo === undefined || crudo === null || String(crudo).trim() === "") return null;
  const n = Number(crudo);
  return Number.isFinite(n) ? n : NaN;
}

/** Repositorio de la configuración editable (tasas de cambio y comisiones). */
export class ConfiguracionService {
  /** Monedas con las tasas guardadas aplicadas; sin documento, los valores por defecto del código. */
  async obtenerMonedas(): Promise<Moneda[]> {
    const Configuracion = modeloConfiguracion(await connectDB());
    const doc = await Configuracion.findOne({ clave: CLAVE_MONEDAS }).lean();
    if (!doc) return aplicarAjustes(null);
    const tasas = aObjeto(doc.tasas as Mapa);
    const comisiones = aObjeto(doc.comisiones as Mapa);
    const ajustes: AjustesMonedas = {};
    for (const codigo of new Set([...Object.keys(tasas), ...Object.keys(comisiones)])) {
      if (esCodigoMoneda(codigo)) ajustes[codigo] = { tasa: tasas[codigo], comision: comisiones[codigo] };
    }
    return aplicarAjustes(ajustes);
  }

  /** Valida y guarda las tasas/comisiones de las monedas distintas a COP. */
  async guardarMonedas(datos: DatosMonedasCrudos): Promise<void> {
    const tasas: Record<string, number> = {};
    const comisiones: Record<string, number> = {};
    for (const { codigo } of MONEDAS_EXTRA) {
      const cop = numero(datos[codigo]?.copPorUnidad);
      if (cop === null || Number.isNaN(cop) || cop <= 0) {
        throw new ConfiguracionError(`Indica cuántos COP vale 1 ${codigo} (un número mayor a 0)`);
      }
      tasas[codigo] = 1 / cop;

      // Se guarda siempre (0 incluido): si faltara, volvería la comisión por defecto del código.
      const pct = numero(datos[codigo]?.comisionPct) ?? 0;
      if (Number.isNaN(pct) || pct < 0 || pct >= 50) {
        throw new ConfiguracionError(`La comisión de ${codigo} debe estar entre 0 y 50 %`);
      }
      comisiones[codigo] = Math.round(pct * 100) / 10000;
    }
    const Configuracion = modeloConfiguracion(await connectDB());
    await Configuracion.updateOne(
      { clave: CLAVE_MONEDAS },
      { $set: { tasas, comisiones } },
      { upsert: true, runValidators: true }
    );
  }
}

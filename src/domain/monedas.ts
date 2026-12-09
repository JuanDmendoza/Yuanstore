/**
 * Monedas/países soportados. Para agregar uno nuevo basta una entrada más:
 * `tasa` = unidades de la moneda por 1 COP (los precios base están en COP).
 * Cada producto puede fijar un precio propio por moneda (`producto.precios`);
 * si no lo tiene, se convierte desde COP con la tasa.
 *
 * Las tasas y comisiones de aquí son solo los valores por defecto: el admin las ajusta en
 * /admin (colección `configuraciones` de MongoDB) y se aplican con `aplicarAjustes`.
 */
const DEFINICIONES = [
  { codigo: "COP", bandera: "🇨🇴", locale: "es-CO", tasa: 1, decimales: 0 },
  { codigo: "MXN", bandera: "🇲🇽", locale: "es-MX", tasa: 0.00555, decimales: 2 }, // Google, 21-nov-2026: 1000 COP = 5,55 MXN
  { codigo: "PEN", bandera: "🇵🇪", locale: "es-PE", tasa: 0.001, decimales: 2 }, // Google, 21-nov-2026: 1000 COP = 1,00 PEN
  { codigo: "USD", bandera: "🇺🇸", locale: "en-US", tasa: 0.000292, decimales: 2, comision: 0.054 }, // Google, 21-nov-2026: 87.000 COP = 25,41 USD; comisión PayPal ~5,4%
] as const;

/** Se deriva de la lista: agregar una moneda arriba la agrega al tipo. */
export type CodigoMoneda = (typeof DEFINICIONES)[number]["codigo"];

export interface Moneda {
  readonly codigo: CodigoMoneda;
  readonly bandera: string;
  readonly locale: string;
  readonly tasa: number;
  readonly decimales: number;
  /** Ej. 0.054 = 5,4% de PayPal: el precio se grosa para que, tras el descuento, quede el neto. */
  readonly comision?: number;
}

/** Precios fijados a mano por moneda, ej. { MXN: 50, PEN: 10 }. Sin entrada = conversión automática. */
export type PreciosPorMoneda = Partial<Record<CodigoMoneda, number>>;

/** Cualquier cosa con precio en COP y, opcionalmente, precios fijos por moneda. */
export interface ConPrecio {
  precio: number;
  precios?: PreciosPorMoneda;
}

export const MONEDAS: readonly Moneda[] = DEFINICIONES;

export const MONEDA_DEFECTO: Moneda = MONEDAS[0];

/** Ajuste editable desde el admin. `tasa` = unidades por 1 COP; `comision` en fracción (0.054 = 5,4%). */
export interface AjusteMoneda {
  tasa?: number;
  comision?: number;
}

export type AjustesMonedas = Partial<Record<CodigoMoneda, AjusteMoneda>>;

export function esCodigoMoneda(valor: unknown): valor is CodigoMoneda {
  return MONEDAS.some((m) => m.codigo === valor);
}

const esNumeroValido = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n);

/**
 * Monedas con las tasas/comisiones guardadas aplicadas sobre los valores por defecto.
 * La moneda base (COP) siempre conserva tasa 1. Valores inválidos se ignoran.
 */
export function aplicarAjustes(ajustes: AjustesMonedas | null | undefined): Moneda[] {
  return MONEDAS.map((m) => {
    const ajuste = m === MONEDA_DEFECTO ? undefined : ajustes?.[m.codigo];
    if (!ajuste) return { ...m };
    const tasa = esNumeroValido(ajuste.tasa) && ajuste.tasa > 0 ? ajuste.tasa : m.tasa;
    const comision =
      esNumeroValido(ajuste.comision) && ajuste.comision >= 0 && ajuste.comision < 1 ? ajuste.comision : m.comision;
    return { ...m, tasa, comision };
  });
}

/** Busca una moneda por código en la lista dada (por defecto, la base). */
export function monedaPorCodigo(codigo: unknown, monedas: readonly Moneda[] = MONEDAS): Moneda | undefined {
  return monedas.find((m) => m.codigo === codigo);
}

const MONEDA_POR_PAIS: Record<string, CodigoMoneda> = { CO: "COP", MX: "MXN", PE: "PEN" };

/**
 * Moneda inicial según el país (código ISO de 2 letras, ej. el de `x-vercel-ip-country`).
 * Colombia, México y Perú usan la suya; cualquier otro país paga en USD.
 * Sin dato de país (desarrollo local, sin cabecera) se usa la moneda por defecto.
 */
export function monedaPorPais(pais: string | null | undefined, monedas: readonly Moneda[] = MONEDAS): Moneda {
  const codigo = String(pais ?? "").trim().toUpperCase();
  const base = monedas[0] ?? MONEDA_DEFECTO;
  if (!codigo) return base;
  const objetivo = MONEDA_POR_PAIS[codigo] ?? "USD";
  return monedaPorCodigo(objetivo, monedas) ?? base;
}

/** Monedas distintas a la base (COP), cuyo precio se puede fijar a mano. */
export const MONEDAS_EXTRA: readonly Moneda[] = MONEDAS.filter((m) => m !== MONEDA_DEFECTO);

function redondear(valor: number, decimales: number): number {
  const factor = 10 ** decimales;
  return Math.round(valor * factor) / factor;
}

/** Precio de un ítem en la moneda dada: el fijado a mano o, si no hay, el convertido desde COP. */
export function precioEn(item: ConPrecio, moneda: Moneda = MONEDA_DEFECTO): number {
  const fijo = item.precios?.[moneda.codigo];
  if (typeof fijo === "number" && Number.isFinite(fijo)) return fijo;
  const bruto = moneda.comision ? 1 - moneda.comision : 1;
  return redondear((item.precio * moneda.tasa) / bruto, moneda.decimales);
}

/** Formatea un monto que ya está en la moneda dada (sin convertir). */
export function formatearMonto(valor: number, moneda: Moneda = MONEDA_DEFECTO): string {
  const numero = new Intl.NumberFormat(moneda.locale, {
    minimumFractionDigits: moneda.decimales,
    maximumFractionDigits: moneda.decimales,
  }).format(valor);
  return `$ ${numero} ${moneda.codigo}`;
}

/** Atajo: precio de un ítem formateado en la moneda dada. */
export function formatearPrecio(item: ConPrecio, moneda: Moneda = MONEDA_DEFECTO): string {
  return formatearMonto(precioEn(item, moneda), moneda);
}

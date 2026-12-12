import type { Carrito } from "@/src/domain/Carrito";
import { MONEDA_DEFECTO, formatearMonto, type Moneda } from "@/src/domain/monedas";

export interface OpcionesPedido {
  carrito: Carrito;
  nombre?: string;
  usuarioRoblox?: string;
  moneda?: Moneda;
  /** Se inyecta desde fuera: el dominio no conoce el entorno (process.env). */
  telefono: string;
}

export class PedidoWhatsApp {
  readonly carrito: Carrito;
  readonly nombre: string;
  readonly usuarioRoblox: string;
  readonly moneda: Moneda;
  readonly telefono: string;

  constructor({
    carrito,
    nombre,
    usuarioRoblox = "",
    moneda = MONEDA_DEFECTO,
    telefono,
  }: OpcionesPedido) {
    this.carrito = carrito;
    this.nombre = (nombre ?? "").trim();
    this.usuarioRoblox = (usuarioRoblox ?? "").trim();
    this.moneda = moneda ?? MONEDA_DEFECTO;
    this.telefono = String(telefono ?? "").replace(/\D/g, "");
  }

  get valido(): boolean {
    return this.nombre.length > 0 && this.usuarioRoblox.length > 0 && !this.carrito.vacio && this.telefono.length > 0;
  }

  /** Mensaje del pedido con los montos en la moneda/país seleccionado (los mismos que ve el cliente). */
  mensaje(): string {
    const { moneda, carrito } = this;
    const lineas = ["*Nuevo pedido - Yuan Store*", ""];
    if (this.nombre) lineas.push(`Nombre: ${this.nombre}`);
    if (this.usuarioRoblox) lineas.push(`Usuario de Roblox: ${this.usuarioRoblox}`);
    lineas.push(`País/Moneda: ${moneda.bandera} ${moneda.codigo}`);
    lineas.push("", "Pedido:");
    for (const i of carrito.items) {
      lineas.push(`- ${i.cantidad} x ${i.nombre} (${formatearMonto(carrito.subtotalEn(i, moneda), moneda)})`);
    }
    lineas.push("", `*Total: ${formatearMonto(carrito.totalEn(moneda), moneda)}*`);
    return lineas.join("\n");
  }

  url(): string {
    if (!this.valido) {
      throw new Error("Pedido inválido: faltan nombre, usuario de Roblox, productos o número de WhatsApp");
    }
    return `https://wa.me/${this.telefono}?text=${encodeURIComponent(this.mensaje())}`;
  }
}

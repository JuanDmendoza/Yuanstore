/** Reglas oficiales del sorteo. Texto fijo: se edita aquí. */

// Hora de cierre del 31 de diciembre, ej. "8:00 p. m. (hora de Colombia)". Vacía = no se muestra.
const HORA_CIERRE = "";

function Seccion({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="mt-6">
      <h3 className="font-display font-bold text-texto">{titulo}</h3>
      <div className="mt-2 space-y-2 text-sm leading-relaxed text-suave">{children}</div>
    </section>
  );
}

export default function ReglasSorteo() {
  return (
    <section id="reglas" className="mt-10 scroll-mt-4 border-t border-borde pt-6">
      <h2 className="font-display text-xl font-bold">Reglas del sorteo</h2>

      <Seccion titulo="¿Cómo participar?">
        <p>
          Por cada $10.000 en compras realizadas en nuestra página web recibes 1 entrada para el sorteo (ejemplo: una
          compra de $100.000 = 10 entradas).
        </p>
        <p>Las entradas se asignan por múltiplos completos de $10.000 (ej. $29.000 = 2 entradas).</p>
      </Seccion>

      <Seccion titulo="Compras válidas">
        <ul className="list-disc space-y-1 pl-5">
          <li>Solo participan pedidos realizados dentro de la página web, pagados y confirmados.</li>
          <li>Las compras hechas fuera de la página (como mensajes directos u otros canales) no participan.</li>
          <li>Si un pedido es cancelado, rechazado o reembolsado, las entradas asociadas serán anuladas automáticamente.</li>
        </ul>
      </Seccion>

      <Seccion titulo="Vigencia">
        <p>
          El sorteo es válido del 11 al 31 de diciembre{HORA_CIERRE && ` (hasta las ${HORA_CIERRE})`}.
        </p>
      </Seccion>

      <Seccion titulo="Acumulación de entradas">
        <p>Puedes hacer todas las compras que quieras: cada pedido suma entradas a tu nombre.</p>
        <p>No hay límite de entradas por persona.</p>
      </Seccion>

      <Seccion titulo="Elección y anuncio del ganador">
        <p>El sorteo se realizará de forma aleatoria en TikTok usando la lista oficial de entradas publicadas.</p>
        <p>Nos comunicaremos con el ganador a través de los datos registrados en su pedido (y en el en vivo de TikTok).</p>
      </Seccion>

      <Seccion titulo="Plazo para reclamar el premio">
        <p>El ganador tendrá 1 hora para responder y confirmar su usuario para recibir el premio.</p>
        <p>Si no responde dentro de esa hora, se volverá a sortear entre los demás participantes.</p>
      </Seccion>

      <Seccion titulo="Condiciones del premio">
        <p>El premio es Dragon Perma (artículo virtual).</p>
        <p>No es canjeable por dinero ni transferible a otra persona.</p>
        <p>La entrega es 100% digital al usuario/cuenta que confirme el ganador.</p>
      </Seccion>

      <Seccion titulo="Privacidad en la lista pública">
        <p>
          Por seguridad, en la lista de participantes solo se mostrará un nombre parcial o alias junto con la cantidad o
          números de boletas. Nunca publicaremos datos de contacto.
        </p>
      </Seccion>

      <Seccion titulo="Descalificaciones">
        <p>
          Nos reservamos el derecho de anular entradas en caso de fraude, intentos de manipulación, pagos fraudulentos o
          incumplimiento de estas reglas.
        </p>
      </Seccion>
    </section>
  );
}

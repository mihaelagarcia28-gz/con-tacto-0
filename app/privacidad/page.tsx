import type { Metadata } from 'next'
import { PaginaLegal } from '@/components/pagina-legal'

export const metadata: Metadata = { title: 'Privacidad' }

// BORRADOR: debe revisarlo una persona experta en protección de datos antes del lanzamiento
// y completar los datos de la responsable del tratamiento.
export default function Privacidad() {
  return (
    <PaginaLegal titulo="Política de privacidad">
      <p className="rounded-2xl bg-vela/10 p-4 text-vela">
        Borrador. Antes de abrir la app al público, revisa este texto con una persona experta en protección de datos.
      </p>
      <h2>Quién es la responsable</h2>
      <p>[Nombre o razón social, NIF, dirección y correo de contacto para privacidad].</p>
      <h2>Qué datos guardamos (los mínimos)</h2>
      <ul>
        <li><strong>Tu correo</strong>, solo para que puedas entrar. Nunca se muestra a otras usuarias.</li>
        <li><strong>Un alias</strong>, tu país y, si quieres, una ciudad aproximada elegida de una lista. No guardamos tu ubicación exacta ni tu IP en la base de datos.</li>
        <li><strong>Lo que escribes</strong>: tu contador y recaídas, tu diario, tus razones, tus cartas y tus sesiones SOS.</li>
      </ul>
      <p>No pedimos nombre real, foto, teléfono ni fecha de nacimiento.</p>
      <h2>Datos sensibles y consentimiento</h2>
      <p>
        Lo que escribes sobre cómo te sientes puede considerarse un dato relativo a la salud (art. 9 del RGPD). Solo lo tratamos con tu
        <strong> consentimiento explícito</strong>, que nos das al crear tu cuenta, y con una única finalidad: mostrártelo a ti y ayudarte a ver tu evolución.
        Puedes retirarlo en cualquier momento borrando tu cuenta.
      </p>
      <h2>Quién puede verlos</h2>
      <p>
        Solo tú. La base de datos impide por diseño que otra usuaria acceda a tus datos. No vendemos ni cedemos datos, no hay publicidad y no hay
        rastreadores de terceros.
      </p>
      <h2>Dónde se guardan y cómo se protegen</h2>
      <p>
        En servidores de la Unión Europea (Supabase, región de Fráncfort; la web se sirve desde Vercel). Los datos viajan cifrados (HTTPS) y se
        almacenan cifrados en disco. [Completar con los encargados del tratamiento y sus garantías].
      </p>
      <h2>Tus derechos</h2>
      <p>
        Puedes acceder, rectificar, borrar y llevarte tus datos, y oponerte o limitar su tratamiento. Desde «Tú → Borrar mi cuenta» eliminas tu
        cuenta y todo su contenido de forma inmediata y definitiva. También puedes escribir a [correo] o reclamar ante la Agencia Española de
        Protección de Datos (aepd.es).
      </p>
      <h2>Cuánto tiempo</h2>
      <p>Mientras tengas cuenta. Al borrarla, se elimina todo. Las cartas que «quemas» se borran en el momento.</p>
    </PaginaLegal>
  )
}

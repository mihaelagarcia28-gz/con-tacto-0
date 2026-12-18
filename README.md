# Con tacto 0

Aplicación web en español para mujeres que están sosteniendo el contacto cero después de una ruptura.
Anónima (correo + alias), basada en psicología con evidencia, pensada primero para móvil.

**Estado:** fase 2 terminada. La app es un mapa con un camino de 21 días, lugares que se desbloquean,
un jardín que crece (respirar, SOS, ruta, misiones), balanza con contrapesos de objetividad, análisis de WhatsApp
solo en el móvil, calendario de colores (modo ruptura o pareja), planes «si… entonces…» y consecuencias reales.
Próximas fases: cartas que viajan y moderación → guía de puesta en marcha.

**Principio de diseño: sin castigos.** Nada se pierde con una recaída: los «días elegidos» solo suben,
lo desbloqueado sigue abierto y una respiración a medias deja un brote. La conducta cambia por lo que ves
(tus propios datos), por lo que preparas antes (misiones y planes) y por lo que celebras (el esfuerzo).

## Qué hay dentro

| Carpeta | Qué contiene |
|---|---|
| `app/` | Las pantallas. `(app)/` son las privadas (mapa, ruta, respirar, sos, balanza, cartas, tú, diario, recaída); el resto son públicas. |
| `components/` | Piezas visuales reutilizables (anillo, recursos de ayuda, navegación…). |
| `lib/contenido/` | Textos: hitos, los 21 ejercicios de la ruta, misiones, emociones, teléfonos de ayuda, países. **Aquí se cambian los mensajes sin tocar código.** |
| `lib/dominio/` | Reglas puras y testeadas: días y días elegidos, desbloqueos, ruta, balanza y contrapesos, detector de juicios, análisis de WhatsApp, consecuencias. |
| `lib/supabase/` | Conexión con Supabase y tipos de la base de datos. |
| `supabase/migrations/` | La base de datos: tablas, reglas de seguridad (RLS) y funciones. |
| `supabase/templates/` | El correo de acceso (enlace + código), en español. |
| `tests/` | Tests unitarios (Vitest). |
| `supabase/tests/local/` | Comprobaciones de seguridad de la base de datos (cada usuaria solo ve lo suyo, borrado de cuenta…). |
| `docs/capturas/` | Capturas de la app en móvil, generadas por el recorrido automático. |

## Seguridad y privacidad (fase 1)

- Cada tabla tiene Row Level Security: una usuaria solo puede leer y modificar sus propios datos. Está comprobado con tests contra Postgres.
- La usuaria no puede cambiarse el rol ni las fechas de consentimiento (permisos por columna).
- «Quemar» una carta la borra de verdad (`DELETE`), sin papelera.
- «Borrar mi cuenta» elimina el usuario y, en cascada, todo su contenido.
- Consentimiento explícito para datos sensibles (art. 9 RGPD) y declaración de mayoría de edad al registrarse.
- Sin rastreadores de terceros. Las fechas se muestran en la zona horaria de la usuaria.
- **WhatsApp:** la conversación exportada se analiza solo en el navegador. No se envía ni se guarda (contiene datos de una tercera persona); solo se muestran números y se olvidan al salir. El recorrido automático comprueba que no sale ninguna petición.
- La ruta de 21 días respeta el orden y un día nuevo por fecha también en la base de datos, no solo en pantalla.

## Para desarrollar (resumen técnico)

Necesitas Node 20+ y Docker.

```bash
npm install
npm run db:start      # Supabase local en Docker (aplica las migraciones)
cp .env.example .env.local   # y pon la URL y la clave que muestra db:start
npm run dev           # http://localhost:3000 — los correos llegan a http://127.0.0.1:54324
```

Comprobaciones:

```bash
npm run typecheck && npm run lint && npm test
PGHOST=127.0.0.1 PGPORT=54322 PGUSER=postgres PGPASSWORD=postgres npm run db:check
npm run build && npm start   # en otra terminal:
npm run e2e                  # recorrido completo con navegador (borra las usuarias de la base LOCAL)
```

Las instrucciones paso a paso para ponerla en marcha en internet (Supabase + Vercel), pensadas para quien no programa,
llegarán al final del proyecto.

## Decisiones

- **Next.js 16 + Supabase + Vercel**, en la región de la UE (Fráncfort).
- **Entrada sin contraseña**: enlace mágico o código de 6 cifras del mismo correo (el código ayuda cuando el enlace se abre en otro navegador).
- **Ubicación**: solo país y ciudad aproximada elegidos de una lista. Nunca GPS ni IP.
- **Pagos (Stripe)**: llegarán como interruptor apagado en una fase posterior.

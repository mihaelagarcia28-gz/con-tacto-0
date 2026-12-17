# Con tacto 0

Aplicación web en español para mujeres que están sosteniendo el contacto cero después de una ruptura.
Anónima (correo + alias), basada en psicología con evidencia, pensada primero para móvil.

**Estado:** fase 1 terminada (cuenta, contador con recaídas, SOS, diario y carta privada).
Próximas fases: ruta de 21 días y claves → cartas que viajan y moderación → guía de puesta en marcha.

## Qué hay dentro

| Carpeta | Qué contiene |
|---|---|
| `app/` | Las pantallas. `(app)/` son las privadas (hoy, sos, diario, cartas, ajustes); el resto son públicas. |
| `components/` | Piezas visuales reutilizables (anillo, recursos de ayuda, navegación…). |
| `lib/contenido/` | Textos: hitos, emociones, teléfonos de ayuda, países y ciudades. **Aquí se cambian los mensajes sin tocar código.** |
| `lib/dominio/` | Reglas puras y testeadas (cálculo de días, validación de formularios). |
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

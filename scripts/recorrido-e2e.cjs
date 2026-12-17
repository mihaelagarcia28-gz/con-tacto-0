// Recorrido completo de la fase 1 contra Supabase local (npx supabase start) y la app en localhost:3000.
// Necesita psql. Uso: npm run build && npm start (en otra terminal) y después: npm run e2e
// ATENCIÓN: borra todas las usuarias de la base de datos LOCAL al empezar.
const { chromium, devices } = require('playwright')
const { execSync } = require('child_process')
const BASE = 'http://localhost:3000'
const MAIL = 'http://127.0.0.1:54324'
const OUT = require('path').join(__dirname, '..', 'docs', 'capturas')
const DB = 'postgresql://postgres:postgres@127.0.0.1:54322/postgres'
const sql = (q) => execSync(`psql "${DB}" -t -A -c "${q}"`).toString().trim()
const log = (...a) => console.log('✔', ...a)

;(async () => {
  await fetch(`${MAIL}/api/v1/messages`, { method: 'DELETE' })
  sql('delete from auth.users')
  const browser = await chromium.launch()
  const ctx = await browser.newContext({ ...devices['iPhone 13'], locale: 'es-ES', timezoneId: 'Europe/Madrid' })
  const page = await ctx.newPage()
  const errores = []
  page.on('pageerror', (e) => { errores.push(e.message); console.log('PAGEERROR', e.message) })
  page.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()) })
  const foto = (n) => page.screenshot({ path: `${OUT}/${n}.png`, fullPage: true })

  await page.goto(BASE); await foto('01-inicio'); log('inicio')
  await page.getByRole('link', { name: 'Empezar' }).click()
  await page.getByLabel('Tu correo').fill('prueba@ejemplo.com')
  await page.getByRole('button', { name: 'Enviarme el enlace' }).click()
  await page.getByLabel('Código del correo').waitFor()
  await foto('02-entrar-codigo'); log('correo enviado')

  let msg
  for (let i = 0; i < 20 && !msg; i++) {
    const r = await (await fetch(`${MAIL}/api/v1/messages`)).json()
    msg = r.messages?.[0]; if (!msg) await new Promise((r) => setTimeout(r, 500))
  }
  const det = await (await fetch(`${MAIL}/api/v1/message/${msg.ID}`)).json()
  if (!det.Subject.includes('Con tacto 0')) throw new Error('Plantilla no aplicada: ' + det.Subject)
  const enlace = det.HTML.match(/href="([^"]*auth\/confirm[^"]*)"/)[1].replace(/&amp;/g, '&')
  log('correo recibido con plantilla propia:', det.Subject)
  await page.goto(enlace)
  await page.waitForURL('**/bienvenida'); await page.waitForLoadState('networkidle'); log('enlace mágico → bienvenida')

  await page.getByLabel('¿Cómo quieres que te llamemos?').fill('Luna')
  await page.getByLabel('País').selectOption('ES')
  await page.getByLabel('Ciudad (opcional)').selectOption('Valencia')
  const hace10 = new Date(Date.now() - 10 * 86400000)
  const f = `${hace10.getFullYear()}-${String(hace10.getMonth() + 1).padStart(2, '0')}-${String(hace10.getDate()).padStart(2, '0')}`
  await page.getByLabel('¿Cuándo fue el último contacto?').fill(f)
  await page.getByText('18 años o más').click()
  await page.getByText('Doy mi consentimiento explícito').click()
  await foto('03-bienvenida')
  await page.getByRole('button', { name: 'Empezar mi contador' }).click()
  await page.waitForURL('**/hoy')
  await page.getByText('sin contacto', { exact: false }).first().waitFor()
  const dias = await page.locator('span.font-display.text-6xl').innerText()
  if (dias.trim() !== '10') throw new Error('Esperaba 10 días y hay ' + dias)
  await foto('04-hoy'); log('contador: 10 días, hito de 7 visible:', await page.getByText('Una semana').isVisible())

  // Razones
  await page.getByRole('link', { name: /Tú/ }).click()
  await page.getByLabel('Añadir una razón').fill('Porque cada vez que hablamos vuelvo a empezar de cero.')
  await page.getByRole('button', { name: 'Guardar razón' }).click()
  await page.getByText('«Porque cada vez que hablamos').waitFor(); log('razón guardada')

  // SOS
  await page.getByRole('link', { name: 'SOS' }).click()
  await foto('05-sos-parar')
  await page.getByRole('button', { name: 'Vale, estoy aquí' }).click()
  await page.waitForTimeout(2500); await foto('06-sos-respirar')
  await page.getByRole('button', { name: /seguir/i }).click()
  await page.getByRole('radio', { name: 'nostalgia' }).click()
  await foto('07-sos-nombrar')
  await page.getByRole('button', { name: 'Seguir' }).click()
  await page.getByText('«Porque cada vez que hablamos vuelvo a empezar de cero.»').waitFor()
  await foto('08-sos-razones'); log('SOS muestra sus razones')
  await page.getByRole('button', { name: 'Seguir', exact: true }).click()
  await page.waitForTimeout(1500); await foto('09-sos-esperar')
  await page.getByRole('button', { name: /Seguir mientras corre/ }).click()
  await page.getByRole('radio', { name: /Salir a caminar/ }).click()
  await page.getByRole('button', { name: 'Seguir' }).click()
  await page.getByText('¿Sigues queriendo escribirle?').waitFor()
  await foto('10-sos-cierre')
  await page.getByRole('button', { name: 'No, ya ha pasado' }).click()
  await page.getByRole('heading', { name: 'Bien hecho.' }).waitFor()
  await page.waitForTimeout(800)
  const sos = sql("select emotion||'|'||alternative_action||'|'||still_wants_to_write from sos_sessions")
  if (!sos.startsWith('nostalgia|Salir a caminar')) throw new Error('SOS no guardado: ' + sos)
  log('SOS guardado:', sos)

  // Diario: 2 entradas desde la interfaz + historial de ejemplo para la gráfica
  await page.goto(BASE + '/diario')
  await page.getByLabel(/Ganas de escribirle ahora/).fill('6')
  await page.getByLabel('¿Qué emoción predomina?').selectOption('tristeza')
  await page.getByLabel('¿Qué lo ha despertado?').selectOption('Vi algo suyo en redes')
  await page.getByRole('button', { name: 'Guardar en mi diario' }).click()
  await page.getByText('Guardado. Gracias por escucharte.').waitFor(); log('entrada de diario guardada')
  const uid = sql("select id from profiles where alias='Luna'")
  const ejemplo = [9, 8, 9, 7, 8, 6, 7, 5, 6, 4, 5]
  sql(`insert into journal_entries (user_id, urge, emotion, created_at) select '${uid}', v, 'nostalgia', now() - ((11 - i) || ' days')::interval from unnest(array[${ejemplo}]) with ordinality as t(v, i)`)
  await page.reload()
  await page.locator('svg[role=img]').hover({ position: { x: 200, y: 80 } })
  await foto('11-diario'); log('gráfica del diario')

  // Carta privada y quemar
  await page.goto(BASE + '/cartas/nueva')
  await page.getByLabel('Tu carta').fill('Lo que nunca te dije es que me costó mucho irme. Y que hice bien.')
  await page.getByRole('button', { name: 'Guardar carta' }).click()
  await page.waitForURL(/\/cartas\/[0-9a-f-]{36}/)
  await page.getByText('Carta guardada').waitFor(); await foto('12-carta')
  log('carta guardada')
  await page.getByRole('button', { name: 'Quemar esta carta' }).click()
  await foto('13-carta-confirmar')
  await page.getByRole('button', { name: 'Sí, quemarla' }).click()
  await page.waitForTimeout(1200); await page.screenshot({ path: `${OUT}/14-carta-ardiendo.png` })
  await page.waitForURL('**/cartas?quemada=1')
  const quedan = sql('select count(*) from private_letters')
  if (quedan !== '0') throw new Error('La carta no se borró de verdad')
  await foto('15-cartas'); log('carta quemada y borrada de la base de datos')

  // Recaída
  await page.goto(BASE + '/hoy/recaida')
  await page.getByLabel('¿Qué pasó?').fill('Le contesté a un mensaje.')
  await page.getByText('Me escribió o me llamó').click()
  await page.getByLabel('¿Cómo te sientes ahora?').selectOption('culpa')
  await page.waitForTimeout(400); await foto('16-recaida')
  await page.getByRole('button', { name: 'Guardar y empezar de nuevo' }).click()
  await page.waitForURL('**/hoy?recaida=1')
  await page.getByText('Tus rachas anteriores').waitFor()
  await foto('17-hoy-tras-recaida')
  log('recaída: racha anterior guardada:', sql('select streak_days from relapses'), 'días')

  // Accesibilidad: navegación con teclado en la barra inferior
  await page.goto(BASE + '/hoy'); await page.keyboard.press('Tab')
  log('primer Tab enfoca:', await page.evaluate(() => document.activeElement.textContent))

  // Borrar cuenta
  await page.goto(BASE + '/ajustes')
  await page.getByText('Borrar mi cuenta', { exact: true }).click()
  await page.getByLabel('Escribe BORRAR para confirmar').fill('BORRAR')
  await page.getByRole('button', { name: 'Borrar mi cuenta y todo mi contenido' }).click()
  await page.waitForURL(BASE + '/?cuenta=borrada')
  const resto = sql("select (select count(*) from auth.users)||','||(select count(*) from journal_entries)||','||(select count(*) from streaks)||','||(select count(*) from profiles)")
  if (resto !== '0,0,0,0') throw new Error('Quedaron datos: ' + resto)
  log('cuenta borrada: usuarios, diario, rachas, perfiles =', resto)

  await page.goto(BASE + '/ayuda'); await foto('18-ayuda')
  console.log(errores.length ? 'ERRORES EN CONSOLA:\n' + errores.join('\n') : 'Sin errores en consola')
  await browser.close()
})().catch((e) => { console.error('✘', e.message); process.exit(1) })

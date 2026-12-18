// Recorrido completo de la app contra Supabase local (npm run db:start) y la app en localhost:3000.
// Necesita psql y python3. Uso: npm run build && npm start (en otra terminal) y después: npm run e2e
// ATENCIÓN: borra todas las usuarias de la base de datos LOCAL al empezar.
const { chromium, devices } = require('playwright')
const { execSync } = require('child_process')
const fs = require('fs')
const os = require('os')
const path = require('path')

const BASE = 'http://localhost:3000'
const MAIL = 'http://127.0.0.1:54324'
const OUT = path.join(__dirname, '..', 'docs', 'capturas')
const DB = 'postgresql://postgres:postgres@127.0.0.1:54322/postgres'
const sql = (q) => execSync(`psql "${DB}" -t -A -c ${JSON.stringify(q.replace(/\s+/g, " "))}`).toString().trim()
const ok = (cond, msg) => { if (!cond) throw new Error(msg); console.log('✔', msg) }
const espera = (ms) => new Promise((r) => setTimeout(r, ms))

function chatDePrueba() {
  // Conversación inventada entre «Yo» y «Ex» para probar el mirador (formato Android).
  const lineas = []
  const d0 = new Date(2026, 5, 1, 9, 0)
  for (let i = 0; i < 40; i++) {
    const d = new Date(d0.getTime() + i * 86400000)
    const f = (x) => `${String(x.getDate()).padStart(2, '0')}/${String(x.getMonth() + 1).padStart(2, '0')}/26, ${String(x.getHours()).padStart(2, '0')}:${String(x.getMinutes()).padStart(2, '0')}`
    lineas.push(`${f(d)} - Yo: Buenos días`)
    const r = new Date(d.getTime() + (i % 3 === 0 ? 26 * 3600000 : 90 * 60000))
    if (i % 3 !== 0) lineas.push(`${f(r)} - Ex: Hola`)
    lineas.push(`${f(new Date(d.getTime() + 15 * 3600000 + 20 * 60000))} - Yo: ¿Hablamos?`)
  }
  return lineas.join('\n')
}

;(async () => {
  fs.mkdirSync(OUT, { recursive: true })
  await fetch(`${MAIL}/api/v1/messages`, { method: 'DELETE' })
  sql('delete from auth.users')
  const browser = await chromium.launch()
  const ctx = await browser.newContext({ ...devices['iPhone 13'], locale: 'es-ES', timezoneId: 'Europe/Madrid' })
  const page = await ctx.newPage()
  const errores = []
  page.on('pageerror', (e) => errores.push(e.message))
  page.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()) })
  const foto = (n, completa = true) => page.screenshot({ path: `${OUT}/${n}.png`, fullPage: completa })
  const listo = () => page.waitForLoadState('networkidle')

  // ---------- Entrar y bienvenida ----------
  await page.goto(BASE); await foto('01-inicio')
  await page.getByRole('link', { name: 'Empezar' }).click()
  await page.getByLabel('Tu correo').fill('prueba@ejemplo.com')
  await page.getByRole('button', { name: 'Enviarme el enlace' }).click()
  await page.getByLabel('Código del correo').waitFor()
  let msg
  for (let i = 0; i < 20 && !msg; i++) {
    msg = (await (await fetch(`${MAIL}/api/v1/messages`)).json()).messages?.[0]
    if (!msg) await espera(500)
  }
  const det = await (await fetch(`${MAIL}/api/v1/message/${msg.ID}`)).json()
  ok(det.Subject.includes('Con tacto 0'), 'correo de acceso con plantilla propia')
  await page.goto(det.HTML.match(/href="([^"]*auth\/confirm[^"]*)"/)[1].replace(/&amp;/g, '&'))
  await page.waitForURL('**/bienvenida'); await listo()
  await page.getByLabel('¿Cómo quieres que te llamemos?').fill('Luna')
  await page.getByLabel('Ciudad (opcional)').selectOption('Valencia')
  const hace10 = new Date(Date.now() - 10 * 86400000)
  await page.getByLabel('¿Cuándo fue el último contacto?').fill(
    `${hace10.getFullYear()}-${String(hace10.getMonth() + 1).padStart(2, '0')}-${String(hace10.getDate()).padStart(2, '0')}`,
  )
  await page.getByText('18 años o más').click()
  await page.getByText('Doy mi consentimiento explícito').click()
  await page.getByRole('button', { name: 'Empezar mi contador' }).click()
  await page.waitForURL('**/mapa'); await listo()
  const uid = sql("select id from profiles where alias='Luna'")

  // ---------- Mapa: pregunta diaria ----------
  await page.getByText('Mal', { exact: true }).click()
  await page.getByLabel(/Ganas de escribirle/).fill('8')
  await page.getByRole('button', { name: 'Guardar' }).first().click()
  await page.getByText('Hoy te has escuchado').waitFor()
  ok(sql('select mood || \',\' || urge from daily_checkins') === '2,8', 'pregunta diaria guardada (mal, ganas 8)')
  ok((await page.locator('text=días elegidos').count()) > 0, 'el mapa muestra los días elegidos')
  await foto('02-mapa')

  // ---------- Ruta: día 1 y bloqueo del día 2 ----------
  await page.getByRole('link', { name: /Día 1: Lo que te pasa tiene nombre/ }).click()
  await page.waitForURL('**/ruta/1'); await listo()
  await page.getByLabel(/Qué echas más de menos/).fill('La costumbre de darnos las buenas noches.')
  await foto('03-ruta-dia1')
  await page.getByRole('button', { name: 'Hecho: encender la estrella' }).click()
  await page.waitForURL('**/mapa?flor=ruta'); await listo()
  ok((await page.getByText('Mañana se abre el día 2').count()) === 1, 'tras el día 1, el día 2 se abre mañana')
  await page.goto(BASE + '/ruta/2'); await listo()
  ok((await page.getByText('Este día se abre mañana').count()) === 1, 'no se puede adelantar el día 2')

  // ---------- Misiones ----------
  await page.goto(BASE + '/mapa'); await listo()
  await page.getByRole('button', { name: /Silenciar su chat: marcar como hecha/ }).click()
  await espera(800)
  ok(sql("select count(*) from missions where key='silenciar_chat'") === '1', 'misión marcada')
  ok(sql("select count(*) from garden_flowers where kind='mision'") === '1', 'la misión planta una flor')

  // ---------- Respirar: dejarlo a medias planta un brote ----------
  await page.goto(BASE + '/respirar'); await listo()
  await espera(9000); await foto('04-respirar-flor', false)
  await page.getByRole('button', { name: 'Ya estoy algo mejor, seguir' }).click()
  await page.waitForURL('**/mapa?flor=brote**'); await listo()
  ok(sql("select stage from garden_flowers where kind='respira'") === 'brote', 'respirar a medias deja un brote (sin castigo)')

  // ---------- Kit: plan y carta a mi yo ----------
  await page.goto(BASE + '/tu/kit'); await listo()
  await page.getByLabel('Añadir una razón').fill('Porque cada vez que hablamos vuelvo a empezar de cero.')
  await page.getByRole('button', { name: 'Guardar razón' }).click()
  await page.getByText('«Porque cada vez que hablamos').waitFor()
  await page.getByRole('textbox', { name: 'Si…' }).fill('Si es domingo por la noche y estoy sola')
  await page.getByRole('textbox', { name: '…entonces yo…' }).fill('llamo a mi hermana')
  await page.getByRole('button', { name: 'Guardar plan' }).click()
  await page.getByText('llamo a mi hermana').waitFor()
  await page.getByLabel('Escríbete ahora, en calma').fill('Esta ola también pasa. Mañana te alegrarás de no haberle escrito.')
  await page.getByRole('button', { name: 'Guardar carta' }).click()
  await page.getByText('Esta ola también pasa', { exact: false }).first().waitFor()
  await foto('05-kit')
  ok(true, 'kit: razón, plan y carta a mi yo guardados')

  // ---------- SOS ----------
  await page.goto(BASE + '/sos'); await listo()
  ok((await page.getByText('llamo a mi hermana').count()) === 1, 'el SOS muestra el plan «si… entonces…» al empezar')
  await foto('06-sos-plan')
  await page.getByRole('button', { name: 'Vale, estoy aquí' }).click()
  await espera(6000); await foto('07-sos-flor', false)
  await page.getByRole('button', { name: /seguir/i }).click()
  await page.getByRole('radio', { name: 'nostalgia' }).click()
  await page.getByRole('button', { name: 'Seguir' }).click()
  ok((await page.getByText('Esta ola también pasa', { exact: false }).count()) === 1, 'el SOS muestra la carta a mi yo')
  await page.getByRole('button', { name: 'Seguir', exact: true }).click()
  await page.getByRole('button', { name: /Seguir mientras corre/ }).click()
  await page.getByRole('radio', { name: /Salir a caminar/ }).click()
  await page.getByRole('button', { name: 'Seguir' }).click()
  await page.getByRole('button', { name: 'Sí, todavía sí' }).click()
  await page.getByText('Aun así, has plantado una flor').waitFor()
  await espera(800)
  ok(sql("select count(*) from garden_flowers where kind='sos'") === '1', 'el SOS planta una flor aunque sigan las ganas')

  // ---------- Balanza (abierta: 10 días elegidos ≥ 7) ----------
  await page.goto(BASE + '/balanza'); await listo()
  const anadir = async (texto, quien, efecto) => {
    await page.getByLabel('¿Qué pasó? Solo los hechos').fill(texto)
    await page.locator('form').getByText(quien, { exact: true }).click()
    await page.locator('form').getByText(efecto, { exact: true }).click()
    await page.getByRole('button', { name: 'Poner en la balanza' }).click()
    await page.getByText(texto).first().waitFor()
  }
  await page.getByLabel('¿Qué pasó? Solo los hechos').fill('Nunca me escuchaba')
  ok((await page.getByText('suena más a juicio que a hecho').count()) === 1, 'la balanza detecta un juicio mientras escribes')
  await anadir('Nunca me escuchaba', 'Lo hizo esa persona', 'Restó')
  await anadir('El 3 de mayo no vino a mi cumpleaños y no avisó', 'Lo hizo esa persona', 'Restó')
  await anadir('Leí sus mensajes sin permiso en marzo', 'Lo hice yo', 'Restó')
  await anadir('Me cuidó la semana que tuve gripe', 'Lo hizo esa persona', 'Sumó')
  ok((await page.getByText(/intenta recordar/).count()) === 1, 'pide momentos buenos antes de dar el resultado')
  ok(sql("select count(*) from balance_moments where has_judgement") === '1', 'el juicio queda marcado para revisar')
  ok(sql("select count(*) from balance_moments where written_urge = 8") === '4', 'guarda cómo estaba al escribir (ganas 8)')
  await page.getByRole('button', { name: 'De verdad no encuentro más momentos buenos' }).click()
  await page.getByText('Eso también es un dato').waitFor()
  await foto('08-balanza')
  ok((await page.getByText('Escrito en caliente').count()) === 1, 'avisa de que lo negativo se escribió en un día difícil')

  // ---------- Mirador: cerrado con 10 días, abierto con 20 ----------
  await page.goto(BASE + '/balanza/whatsapp'); await listo()
  ok((await page.getByText(/Te faltan 4/).count()) === 1, 'el mirador sigue cerrado (faltan 4 días)')
  sql(`insert into streaks (user_id, started_at, ended_at) values ('${uid}', now() - interval '60 days', now() - interval '50 days')`)
  await page.reload(); await listo()
  await page.getByRole('button', { name: 'Estoy en un buen momento, seguir' }).click()
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'chat-'))
  fs.writeFileSync(path.join(dir, '_chat.txt'), chatDePrueba())
  execSync(`cd "${dir}" && python3 -c "import zipfile; z=zipfile.ZipFile('chat.zip','w'); z.write('_chat.txt'); z.close()"`)
  let peticionesSalientes = 0
  page.on('request', (r) => { if (r.method() !== 'GET') peticionesSalientes++ })
  await page.locator('input[type=file]').setInputFiles(path.join(dir, 'chat.zip'))
  await page.getByRole('button', { name: 'Yo', exact: true }).click()
  await page.getByText('Vuestras conversaciones, en números').waitFor()
  ok(peticionesSalientes === 0, 'el chat se analiza sin enviar nada al servidor')
  await foto('09-mirador')
  fs.rmSync(dir, { recursive: true })

  // ---------- Recaída con plan ----------
  await page.goto(BASE + '/recaida'); await listo()
  await page.getByLabel('¿Qué pasó?').fill('Le contesté a un mensaje.')
  await page.getByText('Me escribió o me llamó').click()
  await page.getByRole('textbox', { name: '…entonces yo…' }).fill('no contesto hasta el día siguiente y se lo cuento a mi amiga')
  await foto('10-recaida')
  await page.getByRole('button', { name: 'Guardar y seguir' }).click()
  await page.waitForURL('**/mapa?recaida=1'); await listo()
  ok(sql('select count(*) from if_then_plans where relapse_id is not null') === '1', 'la recaída se convierte en un plan')
  ok((await page.getByText(/20 días elegidos siguen contigo/).count()) === 1, 'los días elegidos no bajan tras la recaída (20)')

  // ---------- Tú: calendario y lo que dicen tus datos ----------
  // Historial de ejemplo: 3 semanas de registros, una recaída y un SOS superado.
  sql(`insert into daily_checkins (user_id, day, mood, urge)
       select '${uid}', current_date - g, (array[2,2,3,2,3,3,4,3,4,4,3,4,5,4,4,3,4,5,4,5])[21 - g], (array[8,7,7,8,6,5,4,5,4,3,5,3,2,3,3,4,3,2,3,2])[21 - g]
       from generate_series(1, 20) g on conflict do nothing`)
  sql(`insert into relapses (user_id, streak_days, occurred_at) values ('${uid}', 4, now() - interval '19 days 6 hours')`)
  sql(`insert into sos_sessions (user_id, still_wants_to_write, created_at) values ('${uid}', 'no', now() - interval '9 days 6 hours')`)
  await page.goto(BASE + '/tu'); await listo()
  await page.getByText('Lo que dicen tus datos').waitFor()
  ok((await page.getByText(/Después de escribirle, tus ganas suelen subir/).count()) === 1, 'muestra las consecuencias reales con tus datos')
  await foto('11-tu-calendario')

  // ---------- Modo pareja ----------
  await page.goto(BASE + '/tu/ajustes'); await listo()
  await page.getByRole('button', { name: 'Estoy en pareja' }).click()
  await espera(800)
  await page.goto(BASE + '/mapa'); await listo()
  await page.getByRole('button', { name: 'Cambiar' }).click()
  ok((await page.getByText('¿Qué tal con tu pareja?').count()) === 1, 'en modo pareja la pregunta diaria cambia')
  await page.getByText('Buen día', { exact: true }).click()
  await page.getByText('Bien', { exact: true }).click()
  await page.getByRole('button', { name: 'Guardar' }).first().click()
  await page.getByText('Hoy te has escuchado').waitFor()
  await page.goto(BASE + '/tu'); await listo(); await foto('12-tu-pareja')
  await page.goto(BASE + '/tu/ajustes'); await listo()
  await page.getByRole('button', { name: 'Estoy en una ruptura' }).click()
  await espera(800)

  // ---------- Mapa final ----------
  await page.goto(BASE + '/mapa'); await listo(); await foto('13-mapa-final')

  // ---------- Borrar la cuenta ----------
  await page.goto(BASE + '/tu/ajustes'); await listo()
  await page.getByText('Borrar mi cuenta', { exact: true }).click()
  await page.getByLabel('Escribe BORRAR para confirmar').fill('BORRAR')
  await page.getByRole('button', { name: 'Borrar mi cuenta y todo mi contenido' }).click()
  await page.waitForURL(BASE + '/?cuenta=borrada')
  const tablas = ['profiles', 'streaks', 'relapses', 'daily_checkins', 'route_progress', 'garden_flowers', 'missions', 'if_then_plans', 'notes_to_self', 'balance_moments', 'reasons', 'sos_sessions']
  const restos = tablas.map((t) => sql(`select count(*) from ${t}`))
  ok(restos.every((n) => n === '0') && sql('select count(*) from auth.users') === '0', 'borrar la cuenta elimina todo (12 tablas)')

  console.log(errores.length ? 'ERRORES EN CONSOLA:\n' + errores.join('\n') : 'Sin errores en consola')
  await browser.close()
  if (errores.length) process.exit(1)
})().catch((e) => { console.error('✘', e.message); process.exit(1) })

// Lo que comparten todas las pruebas: abrir la sala en un Chrome de verdad y cerrarlo siempre.
import puppeteer from 'puppeteer-core'
import { rmSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { strict as assert } from 'node:assert'
// Si la prueba tarda de más y la detienen, también cierra y limpia.
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => process.exit(1))
export { assert }
export const espera = (n) => new Promise((r) => setTimeout(r, n))
export const direccion = process.env.URL || pathToFileURL(process.cwd() + '/docs/index.html').href
export async function abre(ruta = '', { w = 1280, h = 768, dpr = 1, movil = false, q = '?nivel=1', quieto = false, guia = false, antes = null } = {}) {
  const chrome = await puppeteer.launch({ headless: true, executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--no-first-run', '--disable-background-networking', '--ignore-gpu-blocklist', '--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required', '--mute-audio'] })
  // Pase lo que pase con la prueba, el navegador se cierra con ella: él y sus procesos auxiliares, que son su mismo grupo.
  const proceso = chrome.process()
  // El perfil temporal de Chrome pesa unos 20 MB y, al cerrarlo a la fuerza, nadie lo borraría.
  const perfil = proceso.spawnargs.find((a) => a.startsWith('--user-data-dir='))?.slice(16)
  const limpia = () => { try { if (/puppeteer_dev_chrome_profile/.test(perfil)) rmSync(perfil, { recursive: true, force: true, maxRetries: 5, retryDelay: 60 }) } catch { /* si Chrome aún lo ocupa, el sistema lo borra después */ } }
  const mata = () => {
    try { process.kill(-proceso.pid, 'SIGKILL') } catch { proceso.kill('SIGKILL') }
    // Sus tuberías abiertas no dejarían terminar la prueba.
    proceso.stdout?.destroy(); proceso.stderr?.destroy()
    limpia()
  }
  process.on('exit', mata)
  const p = await chrome.newPage(), errores = []
  // Las pruebas entran sin bienvenida; de que suene una sola vez se encarga «visita», en la portada.
  await p.evaluateOnNewDocument(() => { try { sessionStorage.setItem('museo:saludos', 'no') } catch { /* sin memoria */ } })
  // Y sin la invitación al recorrido, que se prueba en «guia».
  if (!guia) await p.evaluateOnNewDocument(() => { try { localStorage.setItem('museo:guia', '{"no":1}') } catch { /* sin memoria */ } })
  if (antes) await p.evaluateOnNewDocument(antes)
  await p.setViewport({ width: w, height: h, deviceScaleFactor: dpr, isMobile: movil, hasTouch: movil })
  if (quieto) await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])
  p.on('pageerror', (e) => { errores.push(e.message); console.log('error', e.message.slice(0, 300), (e.stack || '').split('\n')[1]) })
  p.on('console', (m) => { if (m.type() === 'error') { errores.push(m.text()); console.log(m.text().slice(0, 400)) } })
  p.on('requestfailed', (r) => { if (!/ERR_ABORTED/.test(r.failure()?.errorText)) errores.push('no cargó ' + r.url().slice(-70)) })
  await p.goto(direccion + q + (ruta ? '#' + ruta : ''), { waitUntil: 'domcontentloaded', timeout: 60000 })
  await p.waitForFunction(() => globalThis.jardin && (jardin.E?.listo || document.getElementById('entrada').classList.contains('sale')), { timeout: 30000 })
  return {
    p, errores,
    // Chrome a veces se queda esperando a la tarjeta gráfica: por eso también se cierra el proceso.
    async cierra() { await Promise.race([chrome.close().catch(() => {}), espera(1500)]); mata() },
    async haz(orden, ms = 0) { await p.evaluate((k) => jardin.actua(k), orden); if (ms) await espera(ms) },
    async toca(orden, ms = 0) {
      const ok = await p.evaluate((k) => { const b = [...document.querySelectorAll(`[data-ir="${k}"]`)].find((x) => x.offsetWidth); b?.click(); return !!b }, orden)
      assert(ok, 'no está el botón ' + orden)
      if (ms) await espera(ms)
    },
    hasta: (f, ...a) => p.waitForFunction(f, { timeout: 15000 }, ...a),
    di: (f, ...a) => p.evaluate(f, ...a),
  }
}

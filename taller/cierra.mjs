// Cierra Chrome y borra su perfil temporal: pesa unos 20 MB y, si se detiene a la fuerza, nadie más lo borraría.
import { rmSync } from 'node:fs'
export async function cierra(chrome, ms = 1500) {
  const proceso = chrome.process(), perfil = proceso?.spawnargs.find((a) => a.startsWith('--user-data-dir='))?.slice(16)
  await Promise.race([chrome.close().catch(() => {}), new Promise((r) => setTimeout(r, ms))])
  proceso?.kill('SIGKILL')
  if (/puppeteer_dev_chrome_profile/.test(perfil)) try { rmSync(perfil, { recursive: true, force: true, maxRetries: 5, retryDelay: 60 }) } catch { /* si aún lo ocupa, el sistema lo limpia después */ }
}

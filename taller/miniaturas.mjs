// Genera docs/plantas, docs/flores, docs/frutos, docs/hojas y docs/raices en WebP con las mallas del jardín. Uso: npm run miniaturas [plantas|flores|frutos|hojas|raices] [id…]
import { build } from 'esbuild'
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
import { PLANTAS } from '../src/plantas.js'
import { CLAVE, JUEGAN } from '../src/clave.js'
const [cual, ...ids] = process.argv.slice(2)
const js = (await build({ entryPoints: ['taller/retratos.js'], bundle: true, write: false, target: 'es2022', format: 'iife' })).outputFiles[0].text
const nav = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] })
const abre = async () => { const p = await nav.newPage(); p.on('pageerror', (e) => console.log('ERROR', e.message)); await p.setContent('<!doctype html><body style="margin:0"><script>' + js.replaceAll('</script', '<\\/script') + '</script>'); await p.waitForFunction('window.listo'); return p }
const p0 = await abre(), L = await p0.evaluate(() => window.lista), flores = [...new Set(PLANTAS.map((p) => p.flor && (p.flor.modelo || (L.flores.includes(p.modelo) && p.modelo))).filter(Boolean))], frutos = [...new Set(PLANTAS.map((p) => p.fruto?.modelo).filter(Boolean))]
const tareas = [...PLANTAS.map((p) => ['plantas', p.id, 'planta', p.id]), ...[...flores, 'inventada'].map((f) => ['flores', f, 'flor', f]), ...[...frutos, ...['girasol'].filter((f) => !frutos.includes(f))].flatMap((f) => [['frutos', f, 'fruto', f, false], ['frutos', f + '-corte', 'fruto', f, true]]), ...Object.keys(CLAVE).map((h) => ['hojas', h, 'hoja', h]), ['hojas', 'espinaca', 'hoja', 'espinaca'], ...['papa', 'zanahoria', 'dalia', 'cebolla'].map((h) => ['raices', h, 'raiz', h])].filter(([d, n]) => (!cual || d === cual) && (!ids.length || ids.includes(n)))
let total = 0
const uno = async (p) => { for (let t; (t = tareas.shift()); ) { const [d, n, f, ...a] = t, u = [].concat(await p.evaluate((f, a) => window[f](...a), f, a)); for (const [i, c] of [d, 'tira'].entries()) if (u[i]) { const b = Buffer.from(u[i].split(',')[1], 'base64'); fs.mkdirSync('docs/' + c, { recursive: true }); fs.writeFileSync(`docs/${c}/${n}.webp`, b); total += b.length } } }
const n = tareas.length
await Promise.all([uno(p0), abre().then(uno), abre().then(uno)])
// La plancha se rehace con lo que haya en docs/hojas.
if (!cual || cual === 'hojas') { const u = await p0.evaluate((f) => window.plancha(f), JUEGAN.map((h) => 'data:image/webp;base64,' + fs.readFileSync(`docs/hojas/${h}.webp`).toString('base64'))); fs.writeFileSync('docs/hojas/todas.webp', Buffer.from(u.split(',')[1], 'base64')) }
console.log(n + ' imágenes, ' + Math.round(total / 1000) + ' kB')
await Promise.race([nav.close(), new Promise((r) => setTimeout(r, 1500))])
nav.process()?.kill('SIGKILL')
process.exit(0)

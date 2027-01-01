// Iguala el color de cada árbol visto de lejos con el que tiene de cerca. Hace falta al agregar una especie o cambiar su follaje.
//   npm run lejanos -- abedul cacao        mide esas especies y guarda sus valores en src/vivo/lejos.js
//   npm run lejanos -- --ve abedul         solo los enseña
// Después: npm run motor, para que las demás salas reciban los valores.
import { build } from 'esbuild'
import fs from 'node:fs'
import puppeteer from 'puppeteer-core'
import { LEJOS } from '../src/vivo/lejos.js'
const pide = process.argv.slice(2), ve = pide.includes('--ve'), especies = pide.filter((x) => x !== '--ve'), pagina = `${import.meta.dirname}/lejanos.html`
const js = (await build({ entryPoints: ['taller/lejanos.js'], bundle: true, write: false, target: 'es2022', format: 'iife' })).outputFiles[0].text
const chrome = await puppeteer.launch({ headless: true, executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--ignore-gpu-blocklist'] })
fs.writeFileSync(pagina, '<!doctype html><meta charset="utf-8"><body style="margin:0"><script>' + js.replaceAll('</script', '<\\/script') + '</script>')
try {
  const p = await chrome.newPage(); let tabla = {}
  await p.setViewport({ width: 480, height: 480 }); p.on('pageerror', (e) => { throw e })
  // Por especie: luz y área del retrato frente a la malla, desde seis ángulos. Lo ideal es 1/1.
  p.on('console', (m) => { const s = m.text(); if (s.startsWith('TABLA ')) tabla = JSON.parse(s.slice(6)); else console.log(s) })
  await p.goto('file://' + pagina + '?calibra' + (especies.length ? '&sp=' + especies.join(',') : ''), { waitUntil: 'domcontentloaded' }); await p.waitForFunction('window.listo', { timeout: 300000 })
  for (const k in tabla) console.log(k.padEnd(15), 'antes', String(LEJOS[k] ?? 'sin valores').padEnd(22), 'ahora', String(tabla[k]))
  const T = { ...LEJOS, ...tabla }
  if (!ve) fs.writeFileSync('src/vivo/lejos.js', '// Color y umbral con los que el retrato lejano de cada especie iguala a su malla. Lo escribe taller/lejanos.mjs.\nexport const LEJOS = {\n' + Object.keys(T).sort().map((k) => `  ${/-/.test(k) ? `'${k}'` : k}: [${T[k].join(', ')}],\n`).join('') + '}\n')
} finally { fs.rmSync(pagina); await Promise.race([chrome.close(), new Promise((r) => setTimeout(r, 1500))]); chrome.process()?.kill('SIGKILL') }
process.exit(0)

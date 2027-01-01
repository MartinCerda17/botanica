// Presupuesto de peso. Lo que se descarga al entrar debe caber en una conexión de celular.
import fs from 'node:fs'
import zlib from 'node:zlib'
import { abre, assert } from './base.mjs'
const lista = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? lista(d + '/' + f.name) : [d + '/' + f.name])), L = lista('docs').filter((f) => !f.endsWith('.DS_Store')), kB = (f) => fs.statSync(f).size / 1000
const gz = (f) => zlib.gzipSync(fs.readFileSync('docs/' + f)).length / 1000, suma = (d) => L.filter((f) => f.startsWith(`docs/${d}/`)).reduce((s, f) => s + kB(f), 0)
const app = gz('index.html'), nuevas = gz('nuevas.js'), tira = suma('tira'), herbario = suma('plantas'), total = L.reduce((s, f) => s + kB(f), 0) / 1000, mayor = L.map((f) => [kB(f), f]).sort((a, b) => b[0] - a[0])[0]
console.log(`Entrar: ${Math.round(app)} kB la página, ${Math.round(nuevas)} kB los dibujos nuevos y hasta ${Math.round(tira)} kB de fotos de la tira · Herbario completo: ${Math.round(herbario)} kB · sitio completo: ${total.toFixed(1)} MB en ${L.length} archivos · mayor: ${mayor[1].slice(5)} ${Math.round(mayor[0])} kB`)
assert(app < 560, 'la página pasa de 560 kB comprimida')
assert(app + nuevas + tira < 2500, 'la primera visita pasa de 2.5 MB')
assert(herbario < 3200, 'ver todo el Herbario pasa de 3.2 MB')
assert(total < 90, 'el sitio pasa de 90 MB')
assert(mayor[0] < 1600, 'hay un archivo de más de 1.6 MB')
// Las fotos grandes son del Herbario: al jardín solo llegan las de la tira.
const a = await abre(); await a.hasta(() => [...document.querySelectorAll('#tira img')].some((i) => i.naturalWidth))
const fotos = await a.di(() => [...document.images].map((i) => i.src)); assert(fotos.some((f) => f.includes('/tira/')), 'la tira no tiene fotos'); assert(!fotos.some((f) => f.includes('/plantas/')), 'el jardín baja fotos del Herbario')
await a.cierra()

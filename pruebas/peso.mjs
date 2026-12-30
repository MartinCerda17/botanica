// Presupuesto de peso. Lo que se descarga al entrar debe caber en una conexión de celular.
import fs from 'node:fs'
import zlib from 'node:zlib'
import { assert } from './base.mjs'
const lista = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? lista(d + '/' + f.name) : [d + '/' + f.name])), L = lista('docs').filter((f) => !f.endsWith('.DS_Store')), kB = (f) => fs.statSync(f).size / 1000
const app = zlib.gzipSync(fs.readFileSync('docs/index.html')).length / 1000, minis = L.filter((f) => f.startsWith('docs/plantas/')).reduce((s, f) => s + kB(f), 0), total = L.reduce((s, f) => s + kB(f), 0) / 1000, mayor = L.map((f) => [kB(f), f]).sort((a, b) => b[0] - a[0])[0]
console.log(`Entrar: ${Math.round(app)} kB la página y hasta ${Math.round(minis)} kB de miniaturas · sitio completo: ${total.toFixed(1)} MB en ${L.length} archivos · mayor: ${mayor[1].slice(5)} ${Math.round(mayor[0])} kB`)
assert(app < 560, 'la página pasa de 560 kB comprimida')
assert(app + minis < 2500, 'la primera visita pasa de 2.5 MB')
assert(total < 90, 'el sitio pasa de 90 MB')
assert(mayor[0] < 1600, 'hay un archivo de más de 1.6 MB')

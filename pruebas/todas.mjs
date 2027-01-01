// Corre todas las pruebas en paralelo; la de fluidez va sola al final para que nada la estorbe.
//   npm test               todas
//   npm test -- estudio    solo las que se nombran
import { spawn } from 'node:child_process'
const pide = process.argv.slice(2), t0 = Date.now(), mal = []
const corre = (n) => new Promise((ok) => {
  const [f, ...a] = n.split(' '), t = Date.now(), h = spawn(process.execPath, ['pruebas/' + f + '.mjs', ...a], { env: process.env })
  let s = ''
  const alto = setTimeout(() => { s += '\nSe detuvo a los 90 segundos.'; h.kill('SIGTERM'); setTimeout(() => h.kill('SIGKILL'), 4000).unref() }, 90000)
  for (const c of [h.stdout, h.stderr]) c.on('data', (d) => (s += d))
  h.on('close', (c) => { clearTimeout(alto); c = c === 0 ? 0 : 1; if (c) mal.push(n); console.log((c ? '✗ ' : '✓ ') + n.padEnd(12) + ((Date.now() - t) / 1000).toFixed(1).padStart(5) + ' s  ' + s.trim().split('\n').join('\n' + ' '.repeat(24))); ok() })
})
const PARTES = { hallazgos: ['hallazgos celular', 'hallazgos compu'], estudio: ['estudio 0/3', 'estudio 1/3', 'estudio 2/3'], guia: ['guia 0/3', 'guia 1/3', 'guia 2/3', 'guia solo', 'guia estorba'] }
const L = pide.length ? pide.flatMap((n) => PARTES[n] ?? n) : ['datos', 'ritmo', 'peso', 'jardin', 'gestos', 'paginas', 'clases', 'sonido', 'regreso', 'tamanos', ...PARTES.hallazgos, ...PARTES.estudio, ...PARTES.guia, 'fluidez'], juntas = L.filter((n) => n !== 'fluidez')
// De cuatro en cuatro: con más ventanas a la vez la computadora se satura y los tiempos mienten.
await Promise.all([0, 1, 2, 3].map(async () => { while (juntas.length) await corre(juntas.shift()) }))
if (L.includes('fluidez')) await corre('fluidez')
console.log('\n' + (mal.length ? 'Fallaron: ' + mal.join(', ') : 'Todas pasaron') + ' · ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s')
process.exit(mal.length ? 1 : 0)

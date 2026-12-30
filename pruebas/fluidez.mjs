// Cuánto tarda un cuadro completo (cálculo y tarjeta gráfica) en cada vista. 16.6 ms = 60 cuadros por segundo.
import { abre, assert } from './base.mjs'
const TOPE = { arriba: 7, coleccion: 7, arbol: 9, pie: 9, noche: 9 }
// De uno en uno: medir en paralelo falsearía el resultado.
const { cierra, di, haz, hasta, p } = await abre('', { w: 1440, h: 810, q: '' })
try {
  await di(() => jardin.P.termina())
  const nivel = await di(() => jardin.P.nivel)
  const mide = (donde) => di(async (donde) => {
    const gl = document.getElementById('lienzo').getContext('webgl2'), px = new Uint8Array(4), fin = () => { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px) }, P = donde === 'estudio' ? null : jardin.P
    const paso = () => { if (P) { if (P.anima(0.016)) jardin.M.cuadro(0.016) } else { document.querySelector('[data-perilla=mes]'); jardin.E.actua?.('gira'); jardin.E.anima(0.016) } }
    if (P && donde !== 'pie' && donde !== 'noche') P.cam.pon({ inc: 0, alza: 0, fija: 0, ...{ arriba: { x: 0, z: 0, d: 230, az: 0.1 }, coleccion: { x: 0, z: -60, d: 82, az: 0.3 }, arbol: { x: 1.5, z: -69, d: 34, az: 0.4 } }[donde] })
    for (let i = 0; i < 16; i++) paso()
    fin(); const t = performance.now(); for (let i = 0; i < 24; i++) paso(); const cpu = (performance.now() - t) / 24; fin(); return [(performance.now() - t) / 24, cpu]
  }, donde)
  const r = {}
  for (const k of ['arriba', 'coleccion', 'arbol']) r[k] = await mide(k)
  await haz('pie', 200); await hasta(() => jardin.P.cam.modo === 'pie'); await new Promise((q) => setTimeout(q, 2600)); r.pie = await mide('pie')
  await p.keyboard.press('Escape'); await haz('hora:noche', 1500); r.noche = await mide('noche')
  // Mover el mes repinta los retratos lejanos poco a poco: ningún cuadro debe trabarse.
  await haz('hora:dia', 1300)
  const peor = await di(async () => { const t = []; let a = 0; await new Promise((ok) => { let n = 0; jardin.actua('anio'); const f = (ms) => { if (a) t.push(ms - a); a = ms; ++n < 150 ? requestAnimationFrame(f) : ok() }; requestAnimationFrame(f) }); jardin.actua('anio'); t.sort((x, y) => x - y); return [t[Math.floor(t.length * 0.5)], t[Math.floor(t.length * 0.95)], t.at(-1)] })
  // En el estudio, si nada se mueve no se dibuja.
  await haz('estudia:hibisco.flor'); await hasta(() => jardin.modo === 'estudio' && jardin.E.listo)
  const quieto = await di(async () => { await new Promise((q) => setTimeout(q, 2500)); const gl = WebGL2RenderingContext.prototype, f = gl.drawElements; let n = 0; gl.drawElements = function (...a) { n++; return f.apply(this, a) }; await new Promise((q) => setTimeout(q, 600)); gl.drawElements = f; return n })
  console.log(`Nivel ${nivel} · ` + Object.entries(r).map(([k, [t, c]]) => `${k} ${t.toFixed(1)} ms (cálculo ${c.toFixed(1)})`).join('  ') + `\nPasando el año: mediana ${peor[0].toFixed(1)}, 95 % ${peor[1].toFixed(1)}, peor ${peor[2].toFixed(1)} ms · Estudio en reposo: ${quieto} dibujos`)
  for (const [k, [t]] of Object.entries(r)) assert(t < TOPE[k] * (process.env.CI ? 4 : 1), `${k}: ${t.toFixed(1)} ms, tope ${TOPE[k]}`)
  assert(peor[1] < 40, 'pasar el año se traba'); assert.equal(quieto, 0, 'el estudio gasta batería en reposo')
} finally { await cierra() }

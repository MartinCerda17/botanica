// El sonido espera al primer toque, se quita con un botón, recuerda la elección y no gasta cuando está apagado.
import fs from 'node:fs'
import { abre, assert, espera } from './base.mjs'
import { VOCES } from '../src/voces.js'
const s = await abre('', { w: 1280, h: 720 }), { p, di } = s, estado = () => di(() => jardin.S.reloj?.state ?? 'nada'), boton = () => di(() => { const b = document.querySelector('[data-ir=sonido]'); return [b.getAttribute('aria-pressed'), b.getAttribute('aria-label')] })
const toca = async (q) => { const e = await p.waitForSelector(q, { visible: true }), b = await e.boundingBox(); await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2) }
try {
  assert.notEqual(await estado(), 'running', 'sonó antes de que alguien tocara la página'); assert.deepEqual(await boton(), ['true', 'Quitar la música'])
  await p.mouse.click(640, 300); await espera(500); assert.equal(await estado(), 'running')
  // Suena de verdad y suena bajito.
  const v = await di(async () => { const c = jardin.S.reloj, a = c.createAnalyser(), f = new Float32Array(2048); a.fftSize = 2048; jardin.S.prueba(a); let m = 0; for (let i = 0; i < 40; i++) { await new Promise((r) => setTimeout(r, 100)); a.getFloatTimeDomainData(f); for (const x of f) m = Math.max(m, Math.abs(x)) } return m })
  assert(v > 0.002 && v < 0.3, `volumen fuera de lugar: ${v}`)
  await toca('[data-ir=sonido]'); assert.deepEqual(await boton(), ['false', 'Poner música']); await espera(1000); assert.equal(await estado(), 'suspended', 'sigue gastando en silencio')
  await p.reload(); await p.waitForFunction(() => globalThis.jardin?.P?.listo && (!document.getElementById('entrada') || getComputedStyle(document.getElementById('entrada')).visibility === 'hidden')); await p.mouse.click(640, 300); await espera(400); assert.equal(await estado(), 'nada', 'olvidó que se quitó la música'); await toca('[data-ir=sonido]'); await espera(500); assert.equal(await estado(), 'running')
  let habla = 'sin grabaciones todavía'
  const id = Object.keys(VOCES).find((k) => k !== 'saludo')
  for (const [k, d] of Object.entries(VOCES)) { assert(fs.existsSync(`docs/voces/${k}.m4a`), 'falta la grabación de ' + k); assert(k === 'saludo' || (d.s > 3 && d.t.length > 20), k) }
  if (id) {
    await di((id) => { document.getElementById('entrada')?.classList.add('sale'); jardin.actua('planta:' + id) }, id); await toca(`[data-habla="${id}"]`); await espera(2500)
    const e = await di((id) => ({ on: document.querySelector(`[data-habla="${id}"]`).getAttribute('aria-pressed'), marca: CSS.highlights.get('voz')?.size, palabra: [...(CSS.highlights.get('voz') || [])][0]?.toString(), va: +document.querySelector(`[data-habla="${id}"]`).style.getPropertyValue('--va') }), id)
    assert.equal(e.on, 'true'); assert.equal(e.marca, 1); assert(e.palabra && e.va > 0.02, JSON.stringify(e))
    await di(() => jardin.actua('cierra')); await espera(300); assert.equal(await di(() => jardin.S.habla), null, 'siguió hablando con la ficha cerrada'); habla = `${Object.keys(VOCES).length} grabaciones, palabra por palabra`
  }
  assert.deepEqual(s.errores, []); console.log('Música tras el primer toque, silencio que se recuerda y voz (' + habla + ') OK')
} finally { await s.cierra() }

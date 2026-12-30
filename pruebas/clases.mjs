// Las diez lecciones completas: cada paso llega a su planta, muestra su texto y no da error.
import { abre, assert } from './base.mjs'
import { CLASES } from '../src/clases.js'
const { errores, cierra, haz, hasta, di } = await abre('clase', { w: 1000, h: 640, q: '?nivel=0', quieto: true })
try {
  await hasta(() => jardin.H.abierta === 'clase'); let pasos = 0
  for (const c of CLASES) {
    for (const [i, x] of c.pasos.entries()) {
      await haz(`leccion:${c.id}.${i}`)
      await hasta((id, i) => jardin.H.guion?.id === id && jardin.H.guion.i === i && !jardin.cambiando && document.getElementById('paso').offsetHeight > 0, c.id, i)
      assert((await di(() => document.getElementById('paso').textContent)).includes(x.t), c.id + ' paso ' + (i + 1)); pasos++
      const va = x.ir.findLast((o) => o.startsWith('estudia:'))
      if (va) { const [id, l] = va.slice(8).split('.'); await hasta((id, l) => jardin.modo === 'estudio' && jardin.E.id === id && (!l || jardin.E.lamina === l), id, l) }
    }
    await haz('saleClase'); await hasta(() => !jardin.H.guion)
  }
  // La guía para imprimir trae todo sin pantallas de por medio.
  const g = await di(() => { let n = 0; globalThis.print = () => n++; jardin.actua('guion:milpa'); return new Promise((r) => setTimeout(() => r([n, document.getElementById('impreso')?.textContent.length || 0]), 400)) })
  assert(g[0] === 1 && g[1] > 800, 'impresión: ' + g)
  assert.deepEqual(errores, []); console.log(`${CLASES.length} clases, ${pasos} pasos y la guía impresa OK`)
} finally { await cierra() }

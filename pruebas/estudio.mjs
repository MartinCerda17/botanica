// Las 58 plantas, lámina por lámina: cada una se dibuja, sin errores y sin quedarse en blanco.
import { abre, assert } from './base.mjs'
const [k, n] = (process.argv[2] || '0/1').split('/').map(Number)
const { p, errores, cierra, di, hasta } = await abre('hibisco/flor', { w: 900, h: 600, q: '?nivel=0', quieto: true })
try {
  await hasta(() => jardin.E?.listo)
  const lista = (await di(() => jardin.plantas.map((x) => x.id))).filter((_, i) => i % n === k)
  let laminas = 0, lenta = [0, '']
  for (const id of lista) {
    const r = await di(async (id) => {
      const E = jardin.E, sal = [], gl = document.getElementById('lienzo').getContext('webgl2')
      for (const l of E.laminasDe(jardin.plantas.find((x) => x.id === id))) {
        const t = performance.now()
        if (E.id !== id) await E.abre(id, { lamina: l })
        else await E.pon(l)
        const ms = performance.now() - t
        // El velo entre láminas se adelanta: aquí importa el dibujo, no la espera.
        for (let i = 0; i < 60 && !E.listo; i++) E.anima(0.1)
        // Se cuentan colores distintos: una lámina vacía tendría sólo papel.
        E.anima(0.016)
        const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, px = new Uint8Array(4), c = new Set()
        gl.bindFramebuffer(gl.FRAMEBUFFER, null)
        for (let i = 0; i < 140; i++) { gl.readPixels((w * (0.42 + 0.5 * ((i * 0.618) % 1))) | 0, (h * (0.1 + 0.8 * ((i * 0.414) % 1))) | 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); c.add((px[0] >> 4) + '.' + (px[1] >> 4) + '.' + (px[2] >> 4)) }
        sal.push([l, Math.round(ms), c.size, E.L.puntos.length])
      }
      return sal
    }, id)
    for (const [l, ms, c] of r) { laminas++; if (ms > lenta[0]) lenta = [ms, id + '/' + l]; assert(c > 6, `${id}/${l} parece vacía (${c} colores)`) }
  }
  assert.deepEqual(errores, [])
  assert(lenta[0] < 6000, lenta.join(' '))
  console.log(`${lista.length} plantas, ${laminas} láminas OK · la más lenta ${lenta[1]} ${lenta[0]} ms`)
} finally { await cierra() }

// Las 132 plantas, lámina por lámina: cada una se dibuja, sin errores y sin quedarse en blanco.
import { abre, assert } from './base.mjs'
const [k, n] = (process.argv[2] || '0/1').split('/').map(Number)
const { p, errores, cierra, di, hasta } = await abre('hibisco/flor', { w: 900, h: 600, q: '?nivel=0', quieto: true })
try {
  await hasta(() => jardin.E?.listo)
  const lista = (await di(() => jardin.plantas.map((x) => x.id))).filter((_, i) => i % n === k)
  let laminas = 0, lenta = [0, '']
  const enganan = []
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
        const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, px = new Uint8Array(w * h * 4), c = new Set()
        gl.bindFramebuffer(gl.FRAMEBUFFER, null)
        gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px)
        for (let i = 0; i < 3000; i++) { const k = (((h * (0.1 + 0.8 * ((i * 0.41421) % 1))) | 0) * w + ((w * (0.42 + 0.5 * ((i * 0.61803) % 1))) | 0)) * 4; c.add((px[k] >> 4) + '.' + (px[k + 1] >> 4) + '.' + (px[k + 2] >> 4)) }
        // En la flor, un rayo desde la cámara dice qué pieza se ve bajo cada letrero.
        const mal = []
        if (l === 'flor') {
          for (let i = 0; i < 30; i++) E.anima(0.1)
          const L = E.L; let o = null; L.G.updateWorldMatrix(true, true); L.G.traverse((x) => { if (x.geometry?.attributes.verticilo && !o) o = x })
          if (o) {
            const O = o.worldToLocal(E.C.position.clone()), P = o.geometry.attributes.position.array, V = o.geometry.attributes.verticilo, I = o.geometry.index.array, R = new O.constructor(), v = (i) => new O.constructor(P[i * 3], P[i * 3 + 1], P[i * 3 + 2])
            for (const q of L.puntos) {
              R.set(...q.p).sub(O); const lejos = R.length(); R.normalize(); let t0 = 1e9, ve = -1
              for (let t = 0; t < I.length; t += 3) {
                const a = v(I[t]), e1 = v(I[t + 1]).sub(a), e2 = v(I[t + 2]).sub(a), h = R.clone().cross(e2), det = e1.dot(h); if (Math.abs(det) < 1e-12) continue
                const s = O.clone().sub(a), u = s.dot(h) / det; if (u < 0 || u > 1) continue
                const k = s.cross(e1), w = R.dot(k) / det; if (w < 0 || u + w > 1) continue
                const T = e2.dot(k) / det; if (T > 0 && T < t0) { t0 = T; ve = V.getX(I[t]) }
              }
              if (ve >= 0 && ve !== q.v && lejos - t0 > 0.03) mal.push(q.n)
            }
          }
        }
        sal.push([l, Math.round(ms), c.size, mal.join(', ')])
      }
      return sal
    }, id)
    for (const [l, ms, c, mal] of r) { laminas++; if (mal) enganan.push(`${id}: ${mal}`); if (ms > lenta[0]) lenta = [ms, id + '/' + l]; assert(c > 15, `${id}/${l} parece vacía (${c} colores)`) }
  }
  assert.deepEqual(enganan, [], 'letreros sobre otra pieza')
  assert.deepEqual(errores, [])
  assert(lenta[0] < 6000, lenta.join(' '))
  console.log(`${lista.length} plantas, ${laminas} láminas OK · la más lenta ${lenta[1]} ${lenta[0]} ms`)
} finally { await cierra() }

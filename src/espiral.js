// El ángulo de oro: cada semilla nace un poco girada respecto a la anterior. El ángulo decide si caben todas.
import { TAU, cos, floor, hypot, limita, max, min, rampa, round, sin, sqrt, tono } from './vivo/base.js'
import { calma } from './ui.js'
export const ORO = 137.508, N = 600
const css = (c) => { const [a, b, d] = tono(c).map((x) => round(x * 255)); return `rgb(${a} ${b} ${d})` }
const lugar = (i, g) => { const r = sqrt(i + 0.6), a = i * g; return [r * cos(a), r * sin(a)] }
// Qué tan parejo queda el espacio: la distancia más corta entre dos semillas, comparada con la del ángulo de oro. Las diez del centro no cuentan: siempre van apretadas.
// Cada una se mide sólo con las que están casi a su misma distancia del centro; así el control no se traba.
const parejo = (g) => { const P = Array.from({ length: N }, (_, i) => [...lugar(i, (g * TAU) / 360), sqrt(i + 0.6)]); let d = 9; for (let i = 10; i < N; i++) for (let j = i - 1; j >= 0 && P[i][2] - P[j][2] < d; j--) d = min(d, hypot(P[i][0] - P[j][0], P[i][1] - P[j][1])); return d }
const MEJOR = parejo(ORO)
export function dice(g) {
  if (Math.abs(g - 137.5) < 0.06) return [100, 'El ángulo de oro', 'Cada semilla nueva encuentra un hueco. No quedan pasillos vacíos, y en la misma flor caben muchas más.']
  const p = min(100, round((parejo(g) / MEJOR) * 100))
  for (let n = 2; n < 14; n++) { const m = round((g / 360) * n); if (Math.abs(g / 360 - m / n) < 0.0007) return [p, n + ' filas', `Con ${g}° las semillas se forman una detrás de otra en ${n} filas y dejan mucho espacio vacío.`] }
  // Sólo le pasa a 99.5°, el ángulo de la serie 1, 3, 4, 7, 11, 18…
  if (p > 99) return [p, 'Otro que funciona', 'Reparte las semillas igual de bien, pero muy pocas plantas lo usan.']
  return [p, p > 84 ? 'Casi' : 'Brazos y huecos', p > 84 ? 'Quedan pocos huecos, pero ya se notan brazos que se abren hacia la orilla.' : 'Las semillas se amontonan en brazos y entre ellos sobra lugar.']
}
export function espiral(lienzo) {
  const c = lienzo.getContext('2d')
  let g = ORO, n = calma ? N : 0, meta = N, brazos = 0, id = 0, antes = 0
  function pinta() {
    const S = lienzo.width, R = S * 0.335, k = R / sqrt(N), e = S / 700
    c.setTransform(1, 0, 0, 1, S / 2, S / 2)
    c.clearRect(-S / 2, -S / 2, S, S)
    // Lígulas de la orilla, en dos vueltas
    for (const [v, m, l] of [[0, 34, 0.145], [1, 34, 0.125]]) for (let i = 0; i < m; i++) {
      const a = ((i + v * 0.5) / m) * TAU, L = S * l * (1 + 0.1 * sin(i * 7.1 + v)), w = S * 0.021, x = R * 0.97
      c.save(); c.rotate(a); c.beginPath(); c.moveTo(x, -w * 0.4); c.bezierCurveTo(x + L * 0.35, -w * 1.25, x + L * 0.8, -w * 0.9, x + L, 0); c.bezierCurveTo(x + L * 0.8, w * 0.9, x + L * 0.35, w * 1.25, x, w * 0.4); c.closePath()
      const d = c.createLinearGradient(x, 0, x + L, 0); d.addColorStop(0, v ? '#e08a08' : '#c9740a'); d.addColorStop(1, v ? '#ffd23c' : '#f6b81f'); c.fillStyle = d; c.fill(); c.strokeStyle = '#a9620c55'; c.lineWidth = e; c.stroke(); c.restore()
    }
    const f = c.createRadialGradient(0, 0, 0, 0, 0, R * 1.03); f.addColorStop(0, '#6c7a34'); f.addColorStop(0.35, '#55401f'); f.addColorStop(1, '#40280f')
    c.beginPath(); c.arc(0, 0, R * 1.035, 0, TAU); c.fillStyle = f; c.fill()
    const a = (g * TAU) / 360
    for (let i = 0; i < n; i++) {
      const [x, y] = lugar(i, a), t = i / N, d = hypot(x, y) || 1
      c.save(); c.translate(x * k, y * k); c.rotate(Math.atan2(y, x)); c.scale(1, 0.72)
      c.beginPath(); c.arc(0, 0, k * 0.8 * min(1, 0.55 + d * 0.06), 0, TAU)
      c.fillStyle = brazos ? (i % brazos % 2 ? '#fbe9b0' : ['#c2466a', '#d99a2b', '#5f8a45', '#4c79a8'][floor((i % brazos) / 2) % 4]) : css(rampa(['#c3cc6a', '#9aa043', '#8a5a26', '#c98a2c', '#f0b53a'], limita(t * 1.02)))
      c.fill(); c.strokeStyle = '#2a190a88'; c.lineWidth = e; c.stroke(); c.restore()
    }
  }
  function corre(ms) { const dt = min(0.05, (ms - antes) / 1000 || 0.016); antes = ms; n = min(meta, n + max(1, round(dt * (40 + n * 0.9)))); pinta(); id = n < meta ? requestAnimationFrame(corre) : 0 }
  function mide() { const w = lienzo.clientWidth; if (!w) return; lienzo.width = lienzo.height = round(w * min(2, devicePixelRatio || 1)); pinta() }
  const ojo = new ResizeObserver(mide)
  ojo.observe(lienzo)
  mide()
  return {
    pon(x) { g = x; n = N; cancelAnimationFrame(id); id = 0; pinta() },
    crece() { cancelAnimationFrame(id); n = calma ? N : 0; antes = performance.now(); if (calma) pinta(); else id = requestAnimationFrame(corre) },
    brazos(b) { brazos = brazos === b ? 0 : b; pinta(); return brazos },
    para() { cancelAnimationFrame(id); ojo.disconnect() },
  }
}

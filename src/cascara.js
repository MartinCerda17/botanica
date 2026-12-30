// Costado del tallo cortado: contorno y relieve de la corteza con volumen de verdad, según la especie.
import { CLASE, DORADO, PI, TAU, abs, cos, floor, funde, limita, max, mezcla, min, pow, rampa, semilla, sin, sqrt } from './vivo/base.js'
import { TALLO } from './tocon.js'
const az = (i, j) => { const s = sin(i * 127.1 + j * 311.7) * 43758.5453; return s - floor(s) }
// Ruido que cierra sobre sí mismo al dar la vuelta al tronco.
const nube = (x, y, n) => { const i = floor(x), j = floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), m = (k) => ((k % n) + n) % n; return mezcla(mezcla(az(m(i), j), az(m(i + 1), j), a), mezcla(az(m(i), j + 1), az(m(i + 1), j + 1), a), b) }
const grieta = (x, k) => pow(1 - abs(2 * x - 1), k)
// Devuelve cuánto sale o se hunde y qué tan claro es cada punto. g: vueltas (0 a 1), y: altura.
const RELIEVE = {
  fisurada(g, y) { const w = nube(g * 9, y * 2.2, 9) * 1.4, a = grieta(nube(g * 24 + w, y * 1.7, 24), 5), b = grieta(nube(g * 60 + w * 2, y * 5, 60), 6); return [-0.075 * a - 0.02 * b, 0.78 - 0.75 * a - 0.25 * b + 0.2 * (nube(g * 80, y * 9, 80) - 0.5)] },
  placas(g, y) { const w = nube(g * 8, y * 3, 8), a = grieta(nube(g * 15 + w * 1.3, y * 3.4 + w, 15), 6), b = grieta(nube(g * 11 + 3, y * 7 + w * 2, 11), 9), c = max(a, b); return [-0.07 * c + 0.012 * nube(g * 50, y * 14, 50), 0.72 - 0.72 * c + 0.25 * (nube(g * 40, y * 12, 40) - 0.5)] },
  fibrosa(g, y) { const a = nube(g * 70 + nube(g * 12, y * 1.4, 12) * 3, y * 0.9, 70), b = grieta(nube(g * 18, y * 0.8, 18), 4); return [-0.06 * b + 0.02 * a, 0.35 + 0.55 * a - 0.45 * b] },
  lisa(g, y) { const a = nube(g * 9, y * 2.6, 9), b = nube(g * 60, y * 22, 60); return [0.012 * a + 0.004 * b, 0.5 + 0.35 * (a - 0.5) + 0.16 * (b - 0.5)] },
  lenticelas(g, y) { const a = nube(g * 12, y * 30, 12), b = pow(a, 7) * 3.2, c = nube(g * 7, y * 2, 7); return [0.01 * c - 0.012 * limita(b), 0.86 + 0.14 * c - limita(b) * 0.85 - 0.1 * grieta(nube(g * 5, y * 11, 5), 8)] },
  anillos(g, y) { const a = pow(abs(sin(y * 13 + nube(g * 8, y * 2, 8) * 0.5)), 14), b = nube(g * 60, y * 3, 60); return [-0.022 * a + 0.006 * b, 0.62 - 0.55 * a + 0.3 * (b - 0.5)] },
  bases(g, y) { const v = y * 4.2, f = floor(v), a = abs((((g * 13 + (f % 2 ? 0.5 : 0)) % 1) + 1) % 1 - 0.5) * 2, b = abs(v - f - 0.5) * 2, d = limita(1 - max(a, b * 0.9)); return [0.12 * pow(d, 0.6) - 0.05, 0.2 + 0.6 * pow(d, 0.5) + 0.3 * (nube(g * 90, y * 5, 90) - 0.5)] },
}
export function cascara(p, sp, q) {
  const k = TALLO[p.id], leña = ['anillos', 'esponja', 'vainas', 'helecho'].includes(q.tipo) || ['palma', 'maguey', 'pina'].includes(p.id), cactus = q.tipo === 'costillas', plano = p.id === 'nopal', alto = leña ? 0.56 : cactus ? 0.8 : 2.1, R = RELIEVE[sp.corteza?.tipo] || RELIEVE.lisa, fuerza = leña ? (p.id === 'secuoya' ? 1.4 : 1) : p.id === 'maiz' ? 0.6 : 0.35
  const contorno = (a) => {
    if (plano) return 1 / sqrt(pow(cos(a), 2) + pow(sin(a) / 0.3, 2))
    if (q.lados) { const w = PI / q.lados, x = (((a + 0.4) % (2 * w)) + 2 * w) % (2 * w) - w; return mezcla(1, cos(w) / cos(x), 0.85) }
    if (cactus && q.costillas) return 1 - 0.17 * (1 - pow(abs(cos((q.costillas * a) / 2)), 0.75))
    if (q.costillas) return 1 - 0.03 * (1 - abs(cos((q.costillas * a) / 2)))
    return leña ? 1 + 0.022 * sin(a * 3 + 1) + 0.014 * sin(a * 5 + 2) : 1 + 0.008 * sin(a * 3)
  }
  const radio = (a, y) => contorno(a) * (cactus || (q.costillas && !leña) ? 1 : 1 + fuerza * R((((a / TAU) % 1) + 1) % 1, y * alto)[0])
  const verde = k.orilla || k.oscuro || '#8fb25a', col = leña ? sp.corteza?.col || ['#5b4632', '#8d7456', '#a8947a'] : cactus ? ['#3a5a33', '#5d824e', '#8aa86c'] : p.id === 'cola-de-caballo' ? ['#2f5a30', '#5f8f4a', '#86ab62'] : p.id === 'zanahoria' ? ['#c75a12', '#ec7f22', '#f5a04a'] : [funde(verde, '#1f3a18', 0.35), verde, funde(verde, '#e6efc4', 0.4)]
  return {
    alto, radio, contorno,
    dibuja(M) {
      M.parche(leña ? 420 : 240, leña ? 40 : 24, (u, v) => { const a = u * TAU, r = radio(a, v); return [cos(a) * r, (v - 0.5) * alto, sin(a) * r] }, { cierra: true, voltea: true, dat: [CLASE.tallo, leña ? 0 : 0.25, leña ? 0.12 : 0.5, 0.5], col: (u, v) => rampa(col, limita(leña ? R(u, v * alto)[1] : cactus ? pow(abs(cos((q.costillas * u * TAU) / 2)), 0.6) * 0.7 + 0.1 : 0.45 + 0.3 * sin(u * TAU * (q.costillas || k.n || 9)) * 0.5 + 0.25 * (nube(u * 30, v * 3, 30) - 0.5))) })
      if (!cactus) return
      // Areolas con espinas en el filo de cada costilla.
      const r = semilla(31), n = plano ? 7 : q.costillas
      for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) {
        const a = plano ? (i / n) * TAU + 0.4 + j * 0.3 : (i / n) * TAU, y = ((j + 0.5 + (i % 2) * 0.25) / 3.2 - 0.5) * alto, R0 = contorno(a), e = [cos(a) * R0, y, sin(a) * R0]
        for (let s = 0; s < 7; s++) { const b = s * DORADO, l = mezcla(0.08, 0.17, r()), d = [cos(a) * 0.8 - sin(a) * cos(b) * 0.7, sin(b) * 0.7, sin(a) * 0.8 + cos(a) * cos(b) * 0.7]; M.tubo([[...e, 0.006], [e[0] + d[0] * l * 0.6, e[1] + d[1] * l * 0.6, e[2] + d[2] * l * 0.6, 0.004], [e[0] + d[0] * l, e[1] + d[1] * l, e[2] + d[2] * l, 0.0006]], 4, { col: ['#e8dcbc', '#c9a878'][s % 2], dat: [CLASE.tallo, 0, 0.5, r()] }) }
      }
    },
  }
}

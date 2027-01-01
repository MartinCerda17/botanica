// Árboles que se ven por su flor: árbol de las manitas, primavera, macuilís, lluvia de oro y glicinia.
import { CLASE, DORADO, Malla, PI, RAD, TAU, abs, coloca, cos, exp, floor, funde, limita, max, mezcla, min, pow, rampa, round, semilla, sin, sqrt, suave, suma, unidad } from '../vivo/base.js'
import { calidad, conHorqueta, hoja, lamina, tallo } from '../vivo/piezas.js'
import { pinta } from '../vivo/flor.js'
import { A } from '../tocon.js'

const POLEN = [CLASE.polen, 0.1, 0.2, 0.5], PETALO = [CLASE.petalo, 0.7, 0.25, 0.5], LENA = [CLASE.tallo, 0, 0.25, 0.5], PIEL = [CLASE.piel, 0.05, 0.35, 0.5]

// ---------- Piezas de flor que no salen de los verticilos comunes ----------
// Mete un dibujo propio en la flor sin perder que se abra y se desarme. v: verticilo; f recibe cuánto está abierta.
const suelta = (v, f) => ({ n: 1, suelto: 0, baila: 0, giro: 270, cierra: 0, abre: 0, radio: 0, caeCerrada: 0, cae: 1, forma(M, h, r, o) { M.verticilo = v; f(M, r, limita(h.cae), o.fino) } })
// Lámina de dos colores: uno por fuera y otro por dentro, como el cuero del cáliz de la manita.
const dosCaras = (fuera, dentro, grueso = 0.014) => (M, h, r, o) => {
  const s = floor(r() * 1e6)
  lamina(M, { ...h, pinta: fuera }, semilla(s), o)
  M.con(coloca([0, 0.006, grueso], [0, 1, 0], 0, [0.97, 0.985, 1]), () => lamina(M, { ...h, pinta: dentro }, semilla(s), o))
}
// Corola de campana de las bignonias: tubo y cinco lóbulos rizados en una sola superficie, dos arriba (-Z) y tres abajo.
function campana(M, q, abre, fino) {
  const nu = max(20, round(100 * fino)), nv = 2 * max(4, round(13 * fino)), vt = 0.5, paso = 12, teta = mezcla(-34, q.dobla, abre) * RAD
  // Perfil del lóbulo: sigue la línea del tubo y se dobla hacia afuera.
  const camino = (t) => { let x = 0, y = 0; for (let i = 0; i < paso; i++) { const s = ((i + 0.5) / paso) * t, g = mezcla(0.3, teta, suave(0, 0.45, s)) + q.reves * abre * s * s; x += (sin(g) * t) / paso; y += (cos(g) * t) / paso } return [x, y] }
  const C = Array.from({ length: nv + 1 }, (_, j) => camino(max(0, (j / nv - vt) / (1 - vt))))
  M.parche(nu, nv, (u, v) => {
    const a = u * TAU, w = a - PI / 2, t = min(1, v / vt), c = abs(cos(w * 2.5)), abajo = 0.5 + 0.5 * cos(w), s = max(0, (v - vt) / (1 - vt))
    let R = mezcla(q.radio, q.boca * mezcla(0.6, 1, abre), pow(t, q.curva)) * (1 + 0.05 * cos(w * 5) * t), y = q.largo * t
    if (s > 0) {
      const e = q.lobulo * mezcla(0.3, 1, pow(c, 0.55)) * mezcla(0.86, 1.1, abajo) * (1 - 0.09 * exp(-pow((1 - c) / 0.025, 2))), [x, h] = C[round(v * nv)], riza = q.riza * abre * s * s * (sin(a * 23 + 1) + 0.7 * sin(a * 37 + 4) + 0.6 * sin(a * 11))
      R = max(0.012, R + x * e + riza * 0.3 * e)
      y += h * e + riza * e
    }
    return [cos(a) * R, y, sin(a) * R + q.comba * y * y]
  }, { cierra: true, dat: [CLASE.petalo, 0.8, 0.2, 0.5], col: (u, v) => q.pinta(u * TAU - PI / 2, min(1, v / vt), max(0, (v - vt) / (1 - vt))), uv: (u, v) => [u * 5, v] })
}
// Cuatro estambres pegados al lado de arriba del tubo, dos largos y dos cortos, y un estigma de dos laminitas.
const cuatro = (L, comba) => suelta(3, (M, r, ab, fino) => {
  for (const [x, k] of [[-0.06, 1], [0.06, 1], [-0.1, 0.72], [0.1, 0.72]]) {
    const y = L * k * mezcla(0.7, 1, ab), z = comba * y * y - 0.09
    M.tubo([[x * 0.5, 0.04, 0, 0.007], [x * 1.1, y * 0.5, z * 0.9, 0.007], [x * 0.45, y, z, 0.005]], 5, { col: '#f4ecc4', dat: [CLASE.petalo, 0.5, 0.2, 0.5] })
    for (const s of [-1, 1]) M.tubo([[x * 0.45, y, z, 0.006], [x * 0.45 + s * 0.028, y - 0.012, z + 0.012, 0.014], [x * 0.45 + s * 0.055, y - 0.035, z + 0.018, 0.005]], 6, { col: '#d9b45a', dat: POLEN })
  }
})
const laminitas = (L, comba, col) => suelta(4, (M) => {
  const z = (y) => comba * y * y - 0.06
  M.tubo([[0, 0.02, 0, 0.03], [0, 0.1, z(0.1) * 0.5, 0.02], [0, 0.16, z(0.16) * 0.7, 0.008], [0, L * 0.6, z(L * 0.6), 0.0065], [0, L, z(L), 0.0075]], 7, { col: (u, v) => rampa(['#8fa850', '#dfe0b0', '#efe9cc'], v), dat: PIEL })
  for (const s of [-1, 1]) M.con(coloca([0, L - 0.005, z(L) + s * 0.006], [0, 1, s * 0.55], 0, [0.03, 0.05, 0.007]), () => M.esfera(1, 9, { col, dat: PIEL }))
})

// ---------- Árbol de las manitas ----------
// Contorno de la hoja: casi tan ancha como larga, base de corazón y lóbulos suaves.
const HOJA_MANITA = { nervios: ['mano', 40], contorno: [[0, 1], [5, 0.93], [12, 0.855], [19, 0.81], [25, 0.815], [32, 0.86], [39, 0.895], [45, 0.85], [53, 0.765], [61, 0.72], [69, 0.725], [77, 0.755], [83, 0.75], [92, 0.685], [103, 0.63], [116, 0.605], [130, 0.6], [143, 0.57], [155, 0.48], [165, 0.3], [174, 0.06]] }
// La mano: un tubo que se abre en cinco dedos, todos doblados hacia el mismo lado.
function mano(M, r, abre, fino, { dedos = true } = {}) {
  const k = mezcla(0.5, 1, abre), L = 0.66 * k, h = 0.44 * k, lados = fino < 0.5 ? 4 : 9, n = fino < 0.5 ? 4 : 10
  M.tubo([0, 0.3, 0.65, 1].map((t) => [0, mezcla(0.03, h, t), -0.02 * t, mezcla(0.045, 0.06, t * t)]), fino < 0.5 ? 5 : 14, { col: (u, v) => rampa(['#d8423a', '#c4161c', '#b81319'], v), dat: [CLASE.petalo, 0.3, 0.5, 0.5] })
  for (let i = 0; i < 5; i++) {
    const s = (i - 2) / 2, a = s * 0.95, ab = mezcla(0.5, 1, abre), l = L * mezcla(1, 0.86, abs(s)), p = [[sin(a) * 0.045, h - 0.03, cos(a) * 0.02 - 0.02]], d0 = []
    // Cada dedo sube, se abre de lado y se dobla hacia el frente como garra.
    for (let j = 1; j <= n; j++) { const t = (j - 0.5) / n, g = mezcla(-0.42, 2.25, pow(t, 1.15)) * ab, w = a * mezcla(0.75, 0.25, t) * ab, d = unidad([sin(w), cos(g) * cos(w), sin(g) * cos(w)]); d0.push([d, g, w]); p.push(suma(p[j - 1], d, l / n)) }
    const R = (t) => mezcla(0.036, 0.021, t) * (t > 0.86 ? pow(1 - (t - 0.86) / 0.15, 0.7) : 1) + 0.002
    M.tubo(p.map((q, j) => [...q, R(j / n)]), lados, { col: (u, v) => rampa(['#b81319', '#cf1a1f', '#c4161c', '#8f0f16'], v), dat: [CLASE.petalo, 0.25, 0.6, r()] })
    if (!dedos) continue
    // Las anteras corren por debajo del dedo en dos líneas de polen.
    for (const c of [-1, 1]) {
      const P = []
      for (let j = round(n * 0.3); j <= n * 0.9; j++) { const [, g, w] = d0[min(n - 1, j)], q = p[j], f = R(j / n), b = [cos(w) * c * 0.55, -sin(g) * -0.75 * -1, cos(g) * 0.75]; P.push([...suma(q, unidad(b), f * 0.86), 0.0115]) }
      P[0][3] = P[P.length - 1][3] = 0.004
      M.tubo(P, fino < 0.5 ? 3 : 6, { col: rampa(['#e8b93a', '#f2d06a'], r()), dat: POLEN })
    }
  }
}
const manitas = {
  pie: { largo: 0.55, grueso: 0.05, col: '#8a5a34' },
  sepalos: { n: 5, largo: 0.5, ancho: 0.66, beta: [0.62, 0.72], abre: 40, cierra: 2, radio: 0.07, cae: 0.18, copa: 0.75, pliegue: 0.12, onda: 0.012, pasos: 14, cara: 8, clase: CLASE.piel, trans: 0.15, brillo: 0.35, forma: dosCaras((u, v, az) => funde(funde('#6f3a22', '#a05a34', v * 0.6 + 0.3 * az), '#b9784a', 0.5 * pow(abs(u), 6)), (u, v) => funde(funde('#4a0d10', '#8f231e', suave(0.05, 0.5, v)), '#a8563a', 0.75 * suave(0.6, 1, max(v, abs(u))))) },
  petalos: [
    // Tres brácteas peludas que cubrieron al botón.
    suelta(1, (M, r, ab, fino) => { for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.5; M.con(coloca([cos(a) * 0.06, -0.07, sin(a) * 0.06], [cos(a) * 1.1, 0.35, sin(a) * 1.1], 0, 1), () => lamina(M, { largo: 0.24, ancho: 0.62, beta: [0.6, 0.9], cae: 0.3, copa: 0.3, pasos: 7, cara: 4, varia: 0, clase: CLASE.hoja, trans: 0.1, brillo: 0.02, col: ['#7d4a28', '#a5632f'] }, r)) } }),
    // Néctar en los cinco huecos del fondo.
    suelta(1, (M) => { for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; M.con(coloca([cos(a) * 0.1, 0.125, sin(a) * 0.1], [cos(a) * -0.6, 1, sin(a) * -0.6], 0, [0.03, 0.016, 0.03]), () => M.esfera(1, 10, { col: '#d9852c', dat: [CLASE.piel, 0.6, 1, 0.5] })) } }),
    suelta(3, (M, r, ab, fino) => M.con(coloca([0, 0, 0], [0, 1, 0], 1, 1), () => mano(M, r, ab, fino))),
  ],
  pistilo: { sube: -0.02, ovario: { r: 0.045, alto: 0.11, col: '#a8743f' }, largo: 0.78, grueso: 0.0095, col: '#d98a7a', estigma: { n: 5, talla: 0.006, largo: 0.022, col: '#c9a05a' } },
}
// Versión ligera para la copa: vaso café y dedos rojos. De lejos cada dedo es una cinta, y luego una sola llama.
const manitaChica = (() => { const H = []; return (lod) => { if (H[lod]) return H[lod]; const M = new Malla(), r = semilla(5), n = [6, 5, 4][lod]
  M.torno(n, [3, 2, 1][lod], (v) => [mezcla(0.06, 0.35, pow(v, 0.8)), v * 0.36], { col: (u, v) => rampa(['#7a4026', '#94502e', '#a3331f'], v), dat: [CLASE.piel, 0.15, 0.3, 0.5] })
  if (lod > 1) { M.torno(4, 1, (v) => [mezcla(0.3, 0.12, v), 0.22 + v * 0.6], { col: (u, v) => rampa(['#d9201f', '#a81118'], v), dat: PETALO }); return (H[lod] = M) }
  for (let i = 0; i < 5; i++) {
    const a = ((i - 2) / 2) * 0.95, p = [[sin(a) * 0.04, 0.16, 0]], m = lod ? 3 : 5
    for (let j = 1; j <= m; j++) { const t = (j - 0.5) / m, g = mezcla(-0.42, 2.25, t), w = a * mezcla(0.75, 0.25, t); p.push(suma(p[j - 1], [sin(w), cos(g) * cos(w), sin(g) * cos(w)], 0.84 / m)) }
    const col = (u, v) => rampa(['#c4161c', '#d9201f', '#a81118'], v), dat = [CLASE.petalo, 0.3, 0.5, r()]
    if (lod) M.parche(1, m, (u, v) => { const q = p[round(v * m)]; return [q[0] + (u - 0.5) * mezcla(0.13, 0.07, v), q[1], q[2]] }, { col, dat })
    else M.tubo(p.map((q, j) => [...q, mezcla(0.046, 0.026, j / m)]), 3, { col, dat })
  }
  return (H[lod] = M) } })()

// Curva suave que pasa por todos los puntos.
const curvado = (P, n) => Array.from({ length: n + 1 }, (_, j) => { const x = (j / n) * (P.length - 1), i = min(P.length - 2, floor(x)), f = x - i, a = P[max(0, i - 1)], b = P[i], c = P[i + 1], d = P[min(P.length - 1, i + 2)]; return b.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f)) })
// Lugares en la orilla de la copa, siempre los mismos en cada nivel de detalle.
function orilla(E, n, fuera, sem, filtra = () => true) {
  const r = semilla(sem), B = E.brotes.filter((b) => b.fin && filtra(b)), c = [0, 1, 2].map((k) => B.reduce((s, b) => s + b.p[k], 0) / max(1, B.length)), L = []
  for (let i = 0; i < n && B.length; i++) { const b = B[floor(r() * B.length)], d = unidad([b.p[0] - c[0], (b.p[1] - c[1]) * 0.8 + 0.3, b.p[2] - c[2]]); L.push({ p: suma(suma(b.p, d, fuera * mezcla(0.5, 1.15, r())), [r() - 0.5, r() - 0.5, r() - 0.5], fuera * 0.9), d, b: b.p, a: r(), g: r() * TAU, k: r() }) }
  return L
}

// ---------- Hojas en forma de mano, con cabito en cada hojita ----------
const enMano = (M, h, r, op) => {
  const n = h.cuantas ?? 5, fino = op.fino ?? 1
  for (let i = 0; i < n; i++) {
    const s = (i / (n - 1)) * 2 - 1, q = abs(s), a = s * (h.abre ?? 104) * RAD + (r() - 0.5) * 0.08, l = h.largo * mezcla(1, h.chica ?? 0.42, pow(q, 1.25)), c = h.largo * mezcla(0.2, 0.06, q), d = [sin(a), cos(a), 0.06]
    M.tubo([[0, 0, 0, h.largo * 0.011], [d[0] * c * 1.1, d[1] * c * 1.1, d[2] * c, h.largo * 0.008]], fino > 1 ? 7 : 3, { col: h.nervio || '#8a9a5a', dat: tallo() })
    M.con(coloca([d[0] * c, d[1] * c, d[2] * c], d), () => lamina(M, { ...h, tipo: 'simple', largo: l, varia: 0.06 }, r, op))
  }
}

// ---------- Flores de pocas caras: se ven de lejos, en las cartas del follaje ----------
const q2 = (x) => x * x, memo = new Map(), hecho = (k, f) => (memo.has(k) || memo.set(k, f()), memo.get(k))
// Campana. col va del pie a la orilla.
const campanita = (col, { largo = 0.6, abre = 1, riza = 0.09, radio = 0.2 } = {}) => { const M = new Malla(); M.parche(20, 6, (u, v) => { const a = u * TAU, l = pow(abs(cos(a * 2.5)), 0.5), t = max(0, (v - 0.5) * 2), R = v <= 0.5 ? mezcla(0.05, radio, pow(v * 2, 1.2)) : radio + t * mezcla(0.1, 0.33, l) * abre; return [cos(a) * R, (v <= 0.5 ? v * 2 * largo : largo + t * 0.12 - t * t * 0.16 * abre) + riza * t * sin(a * 7.5), sin(a) * R] }, { cierra: true, dat: [CLASE.petalo, 0.8, 0.15, 0.5], col: (u, v) => rampa(col, v) }); return M }
const boton = (col) => { const M = new Malla(); M.tubo([[0, 0, 0, 0.05], [0, 0.18, 0, 0.1], [0, 0.42, 0, 0.13], [0, 0.56, 0, 0.03]], 6, { col: (u, v) => rampa(col, v), dat: PETALO }); return M }
// Estrella abierta de cinco pétalos con sus estambres largos (lluvia de oro).
const estrellita = (col) => { const M = new Malla(); M.parche(20, 3, (u, v) => { const a = u * TAU, l = mezcla(0.3, 1, pow(abs(cos(a * 2.5)), 0.6)); return [cos(a) * 0.48 * v * l, 0.16 * v * (1 - 0.5 * v) + 0.03 * sin(a * 5) * v, sin(a) * 0.48 * v * l] }, { cierra: true, dat: PETALO, col: (u, v) => rampa(col, v) }); for (const x of [-0.07, 0, 0.07]) M.tubo([[x, 0, 0, 0.018], [x, 0.16, 0.3, 0.016], [x, 0.36, 0.44, 0.022]], 3, { col: '#e3b428', dat: PETALO }); M.tubo([[0, 0, 0, 0.022], [0, 0.2, 0.18, 0.018]], 3, { col: '#a9b04a', dat: PETALO }); return M }
// Mariposa de chícharo: estandarte levantado, dos alas y el cáliz. Mira hacia +Z.
const mariposa = (band, ala, mancha) => { const M = new Malla()
  M.parche(4, 3, (u, v) => { const x = (u - 0.5) * 2, w = 0.5 * pow(sin(PI * mezcla(0.14, 0.9, v)), 0.6); return [x * w, 0.04 + 0.62 * v, 0.04 - 0.34 * v + 0.14 * x * x + 0.18 * v * v] }, { dat: PETALO, col: (u, v) => funde(band[0], funde(mancha, band[1], suave(0.15, 0.55, v)), suave(0, 0.2, v)) })
  for (const s of [-1, 1]) M.con(coloca([s * 0.07, -0.02, 0.22], [s * 0.25, -0.08, 1], 0, [0.09, 0.24, 0.13]), () => M.esfera(1, 5, { col: ala, dat: PETALO }))
  M.con(coloca([0, 0, -0.03], [0, 0.2, 1], 0, [0.1, 0.1, 0.1]), () => M.esfera(1, 5, { col: '#8a6a8c', dat: PETALO }))
  return M }

// ---------- Ramos y racimos ----------
// Ramo abierto en la punta de la rama: cabitos que se separan y una campana en cada uno.
function ramo(M, o, dir, r, { n, R, talla, cabo }, F, B) {
  for (let i = 0; i < n; i++) {
    const t = sqrt((i + 0.5) / n), a = i * DORADO + r(), w = 1.35 * t, d = unidad([dir[0] + cos(a) * w * 0.95, dir[1] + sin(a) * w * 0.6 + 0.1, 0.3 + sin(a + 1.1) * w * 0.8]), p = suma(o, d, R * mezcla(0.55, 1, r()) * (0.45 + 0.55 * t)), b = r() < 0.12
    M.tubo([[...o, 0.0022], [...p, 0.0016]], 3, { col: cabo, dat: tallo() })
    M.pega(b ? B : F[floor(r() * F.length)], coloca(p, suma(d, [0, 0, 0.35]), r() * TAU, talla * mezcla(0.78, 1.15, r()) * (b ? 0.7 : 1)), mezcla(0.8, 1.08, r()))
  }
}
const ramos = (op) => ({
  dibuja(M, S, r) {
    const F = hecho(op.id, op.flores), B = hecho(op.id + 'b', op.botones)
    for (const [en, l, ang] of S) {
      const chica = l < 0.16, k = chica ? 1 : (op.junta ?? 2)
      for (let j = 0; j < k; j++) ramo(M, en(1 - j * 0.34 - 0.06 * r()), [sin(ang) * 0.8 + (j ? (r() - 0.5) * 1.8 : 0), cos(ang) * 0.8 + 0.15, 0], r, { ...op, n: round(op.n * (chica || j ? 0.7 : 1)) }, F, B)
    }
  },
})
// Racimo que cuelga: +Y apunta hacia abajo. Abre primero lo de arriba; en la punta quedan los botones.
function racimo(M, o, l, r, { cuantas, ancho, talla, cabo, forma, baja = 0.4, punta = 0.35 }, F, B) {
  const sx = (r() - 0.5) * 0.12 * l, sz = (r() - 0.5) * 0.12 * l, en = (t) => [o[0] + sx * t * t, o[1] + l * t, o[2] + sz * t * t]
  M.tubo([0, 0.5, 1].map((t) => [...en(t), mezcla(0.0042, 0.0014, t)]), 3, { col: cabo, dat: tallo() })
  for (let i = 0; i < cuantas; i++) {
    const t = (i + 0.5) / cuantas, a = i * DORADO + r() * 0.5, p = en(mezcla(0.05, 1, t)), R = ancho * forma(t) * mezcla(0.8, 1.15, r()), d = [cos(a), baja, sin(a)], q = suma(p, d, R), b = t > 0.84, k = talla * mezcla(1, punta, pow(t, 1.8)) * mezcla(0.88, 1.1, r())
    M.tubo([[...p, 0.0018], [...q, 0.0013]], 3, { col: cabo, dat: tallo() })
    M.pega(b ? B : F[t > 0.5 ? F.length - 1 - (i % 2) : i % max(1, F.length - 1)], coloca(q, b ? [d[0], baja + 0.5, d[2]] : F.mira === 'z' ? [cos(a) * 0.1, -1, sin(a) * 0.1] : [d[0], baja * 0.4, d[2] + 0.45], F.mira === 'z' ? -a : r() * TAU, k * (b ? 0.8 : 1)), mezcla(0.82, 1.1, r()))
  }
}
const racimos = (op) => ({
  dibuja(M, S, r) {
    const F = hecho(op.id, op.flores), B = hecho(op.id + 'b', op.botones), en = S[0][0]
    // En flor quedan pocas hojas: se ponen aparte, por detrás de los racimos.
    for (let i = 0; i < op.hojas; i++) { const s = i % 2 ? 1 : -1, e = en(mezcla(0.02, op.hojaHasta ?? 0.4, i / op.hojas)); M.con(coloca([e[0], e[1], e[2] - 0.08], [s * mezcla(0.7, 1.2, r()), mezcla(0.1, 0.9, r()), (r() - 0.6) * 0.8], (r() - 0.5) * 0.8, (op.tallaHoja * mezcla(0.7, 1.1, r())) / op.hoja.largo), () => hoja(M, op.hoja, r, { fino: 0.5 })) }
    for (let i = 0; i < op.n; i++) {
      const t = mezcla(op.desde[0], op.desde[1], (i + r()) / op.n), e = en(t), x = (((i * 0.618) % 1) - 0.5) * op.abre, z = (r() - 0.5) * 0.3, o = [e[0] + x, e[1] + abs(x) * 0.1, z], l = op.largo * mezcla(0.72, 1.12, r())
      M.tubo([[...e, 0.004], [e[0] + x * 0.6, e[1] - 0.005, z * 0.6, 0.003], [...o, 0.003]], 3, { col: op.madera, dat: tallo() })
      racimo(M, o, min(l, 0.985 - o[1]), r, op, F, B)
    }
  },
})

// ---------- Frutos colgados y flores caídas ----------
const vainas = ({ n, largo, grueso, col, sem, fuera = 0.3, junta = 2 }) => (M, r, lod, E) => {
  for (const q of orilla(E, [n, n, round(n * 0.6)][lod], fuera, sem)) for (let j = 0; j < junta; j++) {
    const l = largo * mezcla(0.7, 1.1, (q.k * 7.3 + j * 0.37) % 1), g = grueso * [1, 1.3, 2][lod], a = q.g + j * 2.3, s = fuera * mezcla(0.5, 1, q.k), o = q.b, x = o[0] + q.d[0] * s + cos(a) * l * 0.1, z = o[2] + q.d[2] * s + sin(a) * l * 0.1, y = o[1] - s * 0.25, c = (q.a * 3.1 + j * 0.4) % 1, b = cos(a * 3) * l * 0.07
    M.brota('fruto', (q.a + j * 0.2) % 1, o, () => M.tubo(curvado([[...o, 0.006], [mezcla(o[0], x, 0.7), o[1] - s * 0.06, mezcla(o[2], z, 0.7), 0.006], [x, y, z, g * 0.7], [x + b * 0.7, y - l * 0.3, z + b * 0.7, g], [x + b, y - l * 0.65, z + b, g], [x + b * 0.6, y - l, z, g * 0.3]], [14, 8, 5][lod]), [6, 4, 3][lod], { col: (u, v) => rampa(col, limita(c * 0.7 + 0.3 * v)), dat: [CLASE.piel, 0.05, 0.4, c] }))
  }
}
// Alfombra de flores caídas. Solo en el jardín: en la lámina el suelo es un bloque cortado y quedarían en el aire.
const alfombra = ({ n, radio, talla, col, sem }) => (M, r, lod) => {
  if (calidad.fino === 1) return
  const s = semilla(sem), m = [n, n, n * 0.45][lod]
  for (let i = 0; i < m; i++) {
    const a = i * DORADO + s(), R = radio * pow((i + 0.5) / m, 0.62) * mezcla(0.85, 1.12, s()), k = talla * [1, 1.15, 1.9][lod] * mezcla(0.7, 1.2, s()), p = [cos(a) * R, 0.075, sin(a) * R], c = rampa(col, s()), g = s() * TAU
    M.brota('flor', s(), p, () => lod
      ? M.parche(1, 1, (u, v) => { const x = (u - 0.5) * 1.6 * k, z = (v - 0.5) * 1.6 * k; return [p[0] + x * cos(g) - z * sin(g), p[1], p[2] + x * sin(g) + z * cos(g)] }, { voltea: true, col: c, dat: [CLASE.petalo, 0.4, 0.1, 0.5] })
      : M.parche(10, 1, (u, v) => { const b = u * TAU + g, l = v * k * (0.6 + 0.4 * cos(b * 5)); return [p[0] + cos(b) * l, p[1] + 0.02 * (1 - v), p[2] + sin(b) * l] }, { cierra: true, voltea: true, col: c, dat: [CLASE.petalo, 0.4, 0.1, 0.5] }))
  }
}
const varios = (...f) => (M, r, lod, E) => f.forEach((g) => g(M, r, lod, E))

// ---------- Glicinia: tronco retorcido y pérgola ----------
const MADERA = ['#6b5a44', '#9a8465', '#85705a']
// Viga cuadrada con las puntas cerradas.
const palo = (M, a, b, g) => { const d = unidad([b[0] - a[0], b[1] - a[1], b[2] - a[2]]); M.tubo([[...a, 0.001], [...suma(a, d, 0.004), g], [...suma(b, d, -0.004), g], [...b, 0.001]], 4, { col: (u, v) => rampa(MADERA, limita(0.5 + 0.35 * sin(v * 17 + u * 11 + a[0] * 5 + a[2] * 3))), dat: [CLASE.tallo, 0, 0.12, 0.5] }) }
const TECHO = 2.5
function pergola(M, r, lod) {
  const W = 1.95, h = TECHO - 0.13, postes = calidad.fino === 1 ? [-W] : [-W, W], n = [9, 7, 5][lod]
  for (const x of [-W, W]) for (const z of postes) palo(M, [x, 0, z], [x, h, z], 0.075)
  for (const z of [-W, W]) palo(M, [-W - 0.4, h + 0.04, z], [W + 0.4, h + 0.04, z], 0.055)
  for (let i = 0; i < n; i++) { const x = mezcla(-W - 0.15, W + 0.15, i / (n - 1)); palo(M, [x, h + 0.12, -W - 0.4], [x, h + 0.12, W + 0.4], 0.038) }
}
// Racimo con volumen para la cortina de la glicinia: de cerca cada flor tiene estandarte y alas.
const LILAS = [['#dccbee', '#ab8ad2'], ['#cbb2e4', '#9a78c4'], ['#b798d6', '#8661b0'], ['#9878bc', '#6f4e96']]
// Poca luz a través: bajo el techo casi todo está en sombra.
const VELO = [CLASE.petalo, 0.2, 0.1, 0.5]
const colgante = (lod, i) => hecho('colgante' + lod + i, () => {
  const M = new Malla(), r = semilla(71 + i * 9), n = [30, 15, 0][lod]
  if (lod > 1) { M.tubo([[0, 0, 0, 0.04], [0, -0.14, 0, 0.14], [0.01, -0.6, 0, 0.11], [0.02, -1, 0.01, 0.01]], 4, { col: (u, v) => funde(rampa(LILAS.map((x) => x[floor(u * 9) % 2]), v), '#6a4f9a', 0.25 * ((floor(u * 5) + floor(v * 9)) % 2)), dat: PETALO }); return M }
  M.tubo([[0, 0.04, 0, 0.008], [0.01, -0.5, 0, 0.006], [0.02, -1, 0.01, 0.003]], 3, { col: '#8a7a6a', dat: tallo() })
  for (let j = 0; j < n; j++) {
    const t = (j + 0.5) / n, a = j * DORADO + r() * 0.5, k = mezcla(0.1, 0.026, pow(t, 1.5)) * [1, 1.55][lod], R = mezcla(0.115, 0.02, pow(t, 1.3)) * mezcla(0.8, 1.15, r()), c = LILAS[min(3, floor(t * 3.2 + r() * 0.9))], p = [0.02 * t + cos(a) * R, -mezcla(0.02, 0.98, t) - 0.02, sin(a) * R]
    M.con(coloca(p, [0, 1, 0], -a + PI / 2 + (r() - 0.5) * 0.5, k), () => {
      // Estandarte en abanico, redondo arriba.
      M.parche(lod ? 2 : 4, 1, (u, v) => { const b = PI * mezcla(-0.06, 1.06, u); return [cos(b) * 0.56 * v, 0.12 + sin(b) * 0.6 * v - 0.12 * (1 - v), 0.08 - 0.26 * v * max(0, sin(b)) + 0.14 * v * abs(cos(b))] }, { voltea: true, col: (u, v) => funde(t < 0.55 ? '#efe0a0' : c[1], c[0], v), dat: VELO })
      if (!lod || j % 2) M.parche(2, 1, (u, v) => { const x = u * 2 - 1; return [x * 0.34 * (1 - v * 0.25), -0.12 - 0.3 * abs(x) * (1 - v) + 0.1 * v, 0.1 + 0.55 * v] }, { voltea: true, col: c[1], dat: VELO })
    })
  }
  return M
})
// Cuelgan por debajo del techo, más juntos en la orilla.
const cortina = (M, r, lod) => {
  const s = semilla(3561), n = [132, 107, 86][lod]
  for (let i = 0; i < n; i++) {
    const a = i * DORADO, R = 2.72 * pow((i + 0.5) / n, 0.42) * mezcla(0.93, 1.05, s()), l = mezcla(0.3, 0.56, s()) * mezcla(0.85, 1.2, i / n), p = [cos(a) * R, TECHO + 0.02 + (s() - 0.5) * 0.16, sin(a) * R], g = s() * TAU, c = s()
    M.brota('flor', c, p, () => M.pega(colgante(lod, i % 3), coloca(p, [(c - 0.5) * 0.14, 1, (s() - 0.5) * 0.14], g, [l * [1, 1, 1.35][lod], l, l * [1, 1, 1.35][lod]]), mezcla(0.86, 1.1, c)))
  }
}
// Varios tallos enroscados como cuerdas alrededor del tronco.
function cuerdas(M, r, lod, E) {
  const T = E.tallos[0].p, n = [26, 13, 7][lod], lados = [9, 5, 4][lod], pasos = Array.from({ length: n + 1 }, (_, j) => { const x = (j / n) * (T.length - 1), i = min(T.length - 2, floor(x)), f = x - i; return [0, 1, 2, 3].map((k) => mezcla(T[i][k], T[i + 1][k], f)) })
  for (let i = 0; i < 3; i++) {
    const c = [['#5f5347', '#94867a'], ['#75685a', '#b0a393'], ['#554a40', '#857868']][i]
    M.tubo(pasos.map(([x, y, z, R]) => { const a = (i / 3) * TAU + y * 2.9 + 0.5 * sin(y * 3 + i), b = R * 0.72 * (1 + 0.15 * sin(y * 5 + i * 2)); return [x + cos(a) * b, y - 0.02, z + sin(a) * b, R * mezcla(0.62, 0.78, 0.5 + 0.5 * sin(y * 7 + i * 3))] }), lados, { col: (u, v) => rampa(c, limita(0.5 + 0.3 * sin(u * 31 + v * 9) + 0.3 * sin(v * 47 + u * 13 + i))), dat: [CLASE.tallo, 0, 0.1, 0.5] })
  }
}

// ---------- Frutos que se ven abiertos ----------
// Cápsulas largas de las bignonias: dos cerradas y una que ya suelta sus semillas con alas.
function bignonia(M, f, r, corte, fino, partes) {
  const nv = round(30 * fino), radio = (v) => f.w * 0.5 * pow(sin(PI * mezcla(0.03, 0.985, v)), 0.34), corte0 = (a) => (f.n ? 1 - f.hondo * (1 - pow(abs(sin((a * f.n) / 2)), 0.7)) : 1)
  const eje = (x, c) => (v) => [x * pow(v, 0.8) + c * sin(PI * v), 0.5 - v, 0.05 * sin(v * 4 + x * 9)]
  const piel = (k) => (u, v) => funde(rampa(f.piel, limita(k + 0.3 * sin(u * TAU * 2 + v * 5) + 0.2 * sin(v * 60 + u * 40) * 0.5)), '#33261a', f.n ? 0.45 * pow(1 - abs(sin(u * PI * f.n)), 5) : 0.14 * (0.5 + 0.5 * sin(u * 70)))
  for (const [x, c, k] of [[-0.3, -0.04, 0.15], [-0.07, 0.05, 0.55]]) { const e = eje(x, c); M.parche(round(max(20, f.n * 6) * fino), nv, (u, v) => { const a = u * TAU, R = radio(v) * corte0(a), o = e(v); return [o[0] + cos(a) * R, o[1], o[2] + sin(a) * R] }, { cierra: true, voltea: true, col: piel(k), dat: PIEL }) }
  // La abierta: dos valvas que se separan y, en medio, la pila de semillas.
  const e = eje(0.24, 0.02), abre = (v) => 0.1 * pow(v, 1.5) + 0.006
  for (const s of [-1, 1]) for (const d of [0, 1]) M.parche(round(18 * fino), nv, (u, v) => { const a = (s > 0 ? -PI / 2 : PI / 2) + u * PI, R = radio(v) * (d ? 0.8 : corte0(a)), o = e(v); return [o[0] + s * abre(v) + cos(a) * R, o[1], o[2] + sin(a) * R] }, { voltea: !d, col: d ? (u, v) => rampa(['#c9ab7a', '#e0c79a'], 0.5 + 0.5 * sin(v * 50)) : piel(0.9), dat: LENA })
  // Semilla: un cuerpecito café y dos alas de papel.
  const semillita = (p, dir, giro, k = 1) => M.con(coloca(p, dir, giro, k), () => {
    M.parche(round(26 * fino), 4, (u, v) => { const b = u * TAU, x = cos(b), y = sin(b); return [x * 0.05 * v * pow(abs(x), -0.12), 0.006 * sin(x * 4) * v, y * 0.021 * v * pow(abs(y) + 0.001, -0.15)] }, { cierra: true, voltea: true, col: (u, v) => rampa(['#cdb78c', '#eadfc2', '#e0d0a6', '#b79f72'], v), dat: [CLASE.petalo, 0.95, 0.5, r()] })
    M.con(coloca([0, 0.002, 0], [0, 1, 0], 0, [0.016, 0.005, 0.015]), () => M.esfera(1, 8, { col: f.grano, dat: PIEL }))
  })
  for (let i = 0; i < 15; i++) { const v = mezcla(0.22, 0.97, i / 14), o = e(v); semillita([o[0] + (r() - 0.5) * 0.02, o[1], o[2] + 0.014], [(r() - 0.5) * 0.5, 0.8, 0.75], (r() - 0.5) * 0.7, 0.92) }
  const S = [[0.43, 0.02], [0.53, -0.2], [0.45, -0.4], [0.58, 0.16], [0.6, -0.42]].map(([x, y], i) => { const p = [x, y, 0.06 + 0.03 * i]; semillita(p, [(r() - 0.5) * 0.9, 0.45, 1], r() * 3, 1); return p })
  M.tubo([[0.02, 0.68, 0, 0.014], [0.01, 0.58, 0, 0.014], [0, 0.5, 0, 0.012]], 7, { col: '#8a7a5a', dat: LENA })
  partes.push({ n: f.cascara, p: [-0.3 * pow(0.5, 0.8) - 0.04 - f.w * 0.3, 0, 0.03] }, { n: 'Al secarse se abre en dos', p: [0.17, -0.16, 0.05] }, { n: 'Semilla', p: [...S[1].slice(0, 2), S[1][2] + 0.01] }, { n: 'Alas: las lleva el viento', p: [S[0][0] + 0.03, S[0][1], S[0][2]] })
}
// Lluvia de oro: el tubo entero y, más grande, un pedazo abierto para ver sus divisiones.
function tubo(M, f, r, corte, fino, partes) {
  const nv = round(50 * fino), e = (v) => [-0.36 + 0.07 * sin(PI * v), 0.5 - v, 0.02 * sin(v * 5)], R = (v) => 0.024 * pow(sin(PI * mezcla(0.025, 0.985, v)), 0.25) * (1 + 0.035 * sin(v * 150))
  M.parche(round(18 * fino), nv, (u, v) => { const a = u * TAU, o = e(v); return [o[0] + cos(a) * R(v), o[1], o[2] + sin(a) * R(v)] }, { cierra: true, voltea: true, col: (u, v) => rampa(['#1c120e', '#3a2720', '#59402f'], limita(0.3 + 0.35 * sin(u * TAU + 1) + 0.15 * sin(v * 150))), dat: [CLASE.piel, 0, 0.6, 0.5] })
  M.tubo([[-0.33, 0.64, 0, 0.007], [-0.355, 0.56, 0, 0.008], [-0.36, 0.495, 0, 0.011]], 6, { col: '#6a5238', dat: LENA })
  // Pedazo: media cáscara por detrás y monedas de pulpa con una semilla cada una.
  const X = 0.17, W = 0.17, H = 0.82, y0 = 0.41, n = 9, h = H / n
  for (const d of [0, 1]) M.parche(round(30 * fino), round(26 * fino), (u, v) => { const a = PI + u * PI, k = W * (d ? 0.9 : 1 + 0.008 * sin(v * n * TAU)); return [X + cos(a) * k, y0 - v * H, sin(a) * k] }, { voltea: !d, col: d ? '#b98f62' : (u, v) => rampa(['#1c120e', '#3a2720', '#59402f'], limita(0.5 + 0.5 * sin(u * 5))), dat: [CLASE.piel, 0, 0.5, 0.5] })
  for (const s of [-1, 1]) M.parche(2, 20, (u, v) => [X + s * mezcla(W * 0.9, W, u), y0 - v * H, 0.001], { voltea: s > 0, col: '#8a6443', dat: LENA })
  for (let i = 0; i <= n; i++) {
    const y = y0 - i * h
    // División: una lámina redonda y delgada, como moneda de madera.
    M.con(coloca([X, y, 0], [0, 1, 0]), () => { for (const s of [-1, 1]) M.parche(round(22 * fino), 3, (u, v) => { const a = PI + u * PI, k = W * 0.9 * v; return [cos(a) * k, s * 0.006, sin(a) * k] }, { voltea: s < 0, col: ['#d9b98a', '#c9a473'][i % 2], dat: LENA }); M.parche(12, 1, (u, v) => [mezcla(-1, 1, u) * W * 0.9, mezcla(-0.006, 0.006, v), 0.001], { col: '#e3c798', dat: LENA }) })
    if (i === n) break
    const seca = i % 4 === 3
    // Pulpa negra y pegajosa, que escurre distinto en cada cuarto.
    M.parche(round(22 * fino), 6, (u, v) => { const x = mezcla(-1, 1, u), g = 0.5 + 0.5 * sin(x * 4 + i * 2.1); return [X + x * W * 0.89, y - h + 0.006 + v * (h - 0.012) * mezcla(0.62, 0.98, g), -W * 0.9 * sqrt(max(0, 1 - x * x)) * 0.25 - 0.012 * sin(PI * v)] }, { col: (u, v) => rampa(['#170d09', '#3a2115', '#22130c'], limita(0.5 + 0.5 * sin(u * 17 + v * 5 + i))), dat: [CLASE.piel, 0.1, 1, 0.5] })
    if (!seca) M.con(coloca([X + 0.03 * sin(i * 2.4), y - h * 0.52, 0.004], [1, 0.12 * sin(i * 3), 0], 0, [0.022, 0.056, 0.032]), () => M.esfera(1, 14, { col: (u, v) => rampa(['#8a5228', '#c07f42', '#a2642f'], limita(0.5 + 0.4 * sin(u * 9 + v * 3))), dat: [CLASE.piel, 0, 0.9, 0.5] }))
  }
  partes.push({ n: 'El fruto entero', p: [e(0.55)[0] + 0.022, -0.05, 0.03] }, { n: 'Pulpa pegajosa', p: [X - 0.1, y0 - 3.5 * h, 0.01] }, { n: 'Semilla', p: [X + 0.06, y0 - 1.5 * h, 0.03] }, { n: 'Un cuarto por semilla (pedazo ampliado)', p: [X + 0.13, y0 - 5 * h, 0.01] })
}

// Vainas de la glicinia: cuelgan planas, al final del cabito que sostuvo al racimo.
const legumbres = (M, r, lod) => {
  const s = semilla(3562), n = [64, 64, 40][lod]
  for (let i = 0; i < n; i++) {
    const a = i * DORADO + 0.7, R = 2.6 * pow((i + 0.5) / n, 0.45), x = cos(a) * R, z = sin(a) * R, y = TECHO + 0.02, l = mezcla(0.34, 0.66, s()), k = mezcla(0.13, 0.18, s()), c = s(), g = s() * PI
    M.brota('fruto', c, [x, y, z], () => {
      M.tubo([[x, y, z, 0.004], [x + 0.02 * cos(g), y - l, z + 0.02 * sin(g), 0.0035]], 3, { col: '#8a7a58', dat: tallo() })
      M.con(coloca([x + 0.02 * cos(g), y - l - k * 0.48, z + 0.02 * sin(g)], [(c - 0.5) * 0.3, 1, 0], g, [k * [0.11, 0.13, 0.2][lod], k * 0.52, k * 0.045]), () => M.esfera(1, [9, 6, 4][lod], { col: rampa(['#7f8658', '#95905c', '#8a7350'], c), dat: [CLASE.piel, 0.05, 0.1, c] }))
    })
  }
}

// «lejos» iguala el retrato lejano con la malla. Son medidas de taller/lejanos.js; si cambia el follaje, se miden otra vez.
const formas = {
  'arbol-de-las-manitas': {
    alto: 13, lejos: [0.69, 0.7, 0.88, 0.6], semilla: 301, detalle: 1.2,
    tronco: { radio: 0.42, punta: 0.02, curva: 0.05, raiz: { sube: 0.9, fuera: 0.5, lobulos: 6 } },
    corteza: { tipo: 'fisurada', col: ['#5f564a', '#978b7b', '#b5a999'], celdas: 15, talla: 0.9, liquen: 0.5 },
    copa: { perfil: 'domo', radio: 5.6, base: 0.24, lobulos: 18, puntos: 1300, finura: 38, horqueta: conHorqueta(4, 0.6, 44) },
    hoja: { tipo: 'palmeada', largo: 0.2, polar: HOJA_MANITA, col: ['#35612a', '#739a4a'], trans: 0.6, brillo: 0.4, peciolo: 0.7, cae: 0.45, onda: 0.035, nervio: '#a0764a' },
    ramita: { hojas: 34, talla: 0.16, laterales: 6, sub: 1, madera: '#8a5f3c', punta: 0.3, grueso: 0.015, angulo: 60, fino: 0.8 },
    follaje: { justo: true, carta: 1.3, cada: 0.36, madera: 0.07, max: 5200, revuelto: 1.1, sombra: 0.34, cuelga: 0.22 },
    cuerpo(M, r, lod, E) {
      for (const q of orilla(E, [280, 256, 210][lod], 0.68, 3011)) M.brota('flor', q.a, q.b, () => M.pega(manitaChica(lod), coloca(q.p, [q.d[0] * 0.45, 1, q.d[2] * 0.45], q.g, [0.18, 0.23, 0.34][lod] * mezcla(0.85, 1.1, q.k)), mezcla(0.85, 1.1, q.k)))
      // Las cápsulas se quedan de pie sobre la rama.
      const C = hecho('capsula' + lod, () => new Malla().torno([9, 6, 4][lod], [6, 3, 2][lod], (v, a) => [0.2 * pow(sin(PI * mezcla(0.06, 0.985, v)), 0.75) * (1 - 0.22 * pow(abs(cos(a * 2.5)), 3)), v], { col: (u, v) => rampa(['#5c3f26', '#86603a', '#6f4d30'], v), dat: LENA }))
      for (const q of orilla(E, [66, 56, 36][lod], 0.5, 3012)) M.brota('fruto', q.a, q.b, () => M.pega(C, coloca(q.p, [q.d[0] * 0.5, 1, q.d[2] * 0.5], q.g, [0.16, 0.2, 0.3][lod] * mezcla(0.8, 1.1, q.k)), mezcla(0.85, 1.15, q.a)))
    },
  },
  primavera: {
    alto: 17, lejos: [0.66, 0.64, 0.89, 0.12], semilla: 312, detalle: 1.15,
    tronco: { radio: 0.4, punta: 0.016, curva: 0.06, raiz: { sube: 1, fuera: 0.5, lobulos: 6, filo: 1.4 } },
    corteza: { tipo: 'fisurada', col: ['#6f6558', '#a79c8b', '#c2b9aa'], celdas: 13, talla: 1, liquen: 0.5 },
    copa: { perfil: 'domo', radio: 6.4, base: 0.4, lobulos: 17, chato: 0.66, puntos: 1300, finura: 38, horqueta: conHorqueta(4, 0.66, 40) },
    hoja: { tipo: 'propia', dibuja: enMano, cuantas: 7, largo: 0.24, ancho: 0.48, beta: [0.72, 1.05], abre: 112, chica: 0.4, col: ['#3a6a2c', '#6c9a48'], trans: 0.75, brillo: 0.4, peciolo: 0.6, cae: 0.4, onda: 0.03, nervio: '#9aa86a' },
    ramita: { hojas: 14, talla: 0.3, laterales: 4, sub: 0, madera: '#9a9080', angulo: 56, fondo: 0.7, fino: 0.6, filo: 'opuesta' },
    follaje: { carta: 1.5, cada: 0.42, madera: 0.08, max: 2600, cuelga: 0.2, sombra: 0.74, plana: 0.75 }, caduca: true, otono: ['#c9b04a', '#a8893a'],
    florece: ramos({ id: 'primavera', n: 14, R: 0.15, talla: 0.088, junta: 2, cabo: '#a8a05a', flores: () => [campanita(['#eea91c', '#ffd01c', '#ffe634']), campanita(['#e69e1a', '#ffd826', '#fff060']), campanita(['#eeac22', '#ffc618', '#ffdb28'], { riza: 0.13 })], botones: () => boton(['#b9b56a', '#d9a91c', '#f0c020']) }),
    cuerpo: varios(vainas({ n: 70, largo: 0.36, grueso: 0.013, col: ['#7f9a4a', '#8f8a52', '#7a5a3a'], sem: 3121, fuera: 0.5 }), alfombra({ n: 560, radio: 6.4, talla: 0.068, col: ['#e6ae14', '#f7cf1d', '#ffe056'], sem: 3122 })),
  },
  macuilis: {
    alto: 14.5, lejos: [0.65, 0.61, 0.81, 0.14], semilla: 327, detalle: 1.15,
    tronco: { radio: 0.38, punta: 0.016, curva: 0.07, raiz: { sube: 0.9, fuera: 0.45, lobulos: 5, filo: 1.4 } },
    corteza: { tipo: 'fisurada', col: ['#5c5045', '#8a7c6c', '#a99c8c'], celdas: 12, talla: 0.8, liquen: 0.6 },
    copa: { perfil: 'domo', radio: 6.8, base: 0.34, lobulos: 15, chato: 0.5, lobulo: 1.05, puntos: 1300, finura: 38, horqueta: conHorqueta(3, 0.6, 50) },
    hoja: { tipo: 'propia', dibuja: enMano, cuantas: 5, largo: 0.18, ancho: 0.5, beta: [0.75, 0.95], abre: 104, chica: 0.4, col: ['#2f6630', '#5c944a'], trans: 0.7, brillo: 0.6, peciolo: 0.6, cae: 0.35, onda: 0.02, nervio: '#a3b27a' },
    ramita: { hojas: 16, talla: 0.27, laterales: 4, sub: 0, madera: '#857868', angulo: 56, fondo: 0.7, fino: 0.6, filo: 'opuesta' },
    follaje: { carta: 1.4, cada: 0.42, madera: 0.08, max: 2600, cuelga: 0.2, sombra: 0.72, plana: 0.75 }, caduca: true, otono: ['#bfae58', '#9a8444'],
    florece: ramos({ id: 'macuilis', n: 9, R: 0.13, talla: 0.1, junta: 2, cabo: '#a59a6a', flores: () => [campanita(['#fbe3ee', '#f9dd8a', '#f5a3cc', '#ea74b0'], { riza: 0.14 }), campanita(['#fdeaf2', '#fff3f2', '#fabbd8', '#f08fc0'], { riza: 0.16 }), campanita(['#f5d2e2', '#f7d3a8', '#ec8cbc', '#dd62a2'], { riza: 0.12 })], botones: () => boton(['#b9b98a', '#e2a8c8', '#c86aa4']) }),
    cuerpo: varios(vainas({ n: 60, largo: 0.32, grueso: 0.01, col: ['#7a8a4a', '#7d6a45', '#6e5138'], sem: 3271, fuera: 0.5 }), alfombra({ n: 760, radio: 6.8, talla: 0.074, col: ['#dc5f9c', '#ec88b8', '#f5b6d2'], sem: 3272 })),
  },
  'lluvia-de-oro': {
    alto: 11, lejos: [0.77, 0.72, 0.96, 0.07], semilla: 341, detalle: 1.3,
    tronco: { radio: 0.26, punta: 0.012, curva: 0.09, raiz: { sube: 0.6, fuera: 0.35, lobulos: 5 } },
    corteza: { tipo: 'lisa', col: ['#77745f', '#a3a18c', '#bdb9a4'], celdas: 9, talla: 1, liquen: 0.5 },
    copa: { perfil: 'domo', radio: 4.6, base: 0.3, lobulos: 14, chato: 0.7, puntos: 950, finura: 34, horqueta: conHorqueta(3, 0.62, 40) },
    hoja: { tipo: 'pinnada', foliolos: 5, par: true, largo: 0.4, abre: 66, folio: { largo: 0.36, ancho: 0.52, beta: [0.72, 0.95] }, silueta: (t) => 0.78 + 0.3 * t, col: ['#33702f', '#6ba04c'], trans: 0.8, brillo: 0.45, peciolo: 0.18, cae: 0.35, nervio: '#8fa35a' },
    ramita: { hojas: 7, talla: 0.3, laterales: 3, lateral: 0.8, sub: 0, madera: '#8d8a72', angulo: 62, fondo: 0.7, fino: 0.55, punta: 0.05 },
    follaje: { carta: 1.5, proporcion: 0.85, cada: 0.42, madera: 0.07, max: 1900, sube: -2, afuera: 0.75, revuelto: 0.45, cuelga: 0.16, mete: 0.04, sombra: 0.74, plana: 0.75 }, caduca: true, otono: ['#d9c04a', '#b5983a'],
    florece: racimos({ id: 'lluvia', n: 7, desde: [0.0, 0.55], abre: 0.8, largo: 0.46, hojas: 4, tallaHoja: 0.3, hoja: { tipo: 'pinnada', foliolos: 4, par: true, largo: 0.4, abre: 62, folio: { largo: 0.36, ancho: 0.5, beta: [0.72, 0.95] }, col: ['#4f8a3a', '#93b85a'], trans: 0.9, peciolo: 0.15, cae: 0.5, nervio: '#a3b060' }, flores: () => [estrellita(['#eda00c', '#ffca1a', '#ffe034']), estrellita(['#f0aa10', '#ffd424', '#ffec50']), estrellita(['#e29a10', '#fabb14', '#ffd42a'])], botones: () => boton(['#a9b45a', '#d9b42a', '#f0c82a']), cuantas: 25, ancho: 0.064, talla: 0.08, baja: 0.55, punta: 0.5, cabo: '#a9b45a', madera: '#8d8a72', forma: (t) => mezcla(1, 0.3, pow(t, 1.5)) }),
    cuerpo: varios(alfombra({ n: 420, radio: 4.8, talla: 0.055, col: ['#eab515', '#f9d423', '#ffe65c'], sem: 3412 }), vainas({ n: 60, largo: 0.62, grueso: 0.017, col: ['#1d130f', '#2b1d17', '#46332a'], sem: 3411, fuera: 0.34, junta: 2 })),
  },
  glicinia: {
    alto: 2.98, lejos: [0.62, 0.62, 0.74, 0.23], semilla: 356, detalle: 2, rigidez: 0.02,
    tronco: { radio: 0.1, punta: 0.01, curva: 0.14, raiz: { sube: 0.3, fuera: 0.12, lobulos: 4 } },
    corteza: { tipo: 'fibrosa', col: ['#5f5347', '#8d8175', '#b0a393'], celdas: 9, talla: 0.5, liquen: 0.8 },
    copa: { perfil: 'columna', radio: 2.9, base: 0.868, lobulos: 0, puntos: 760, finura: 20, horqueta: conHorqueta(5, 0.93, 72) },
    hoja: { tipo: 'pinnada', foliolos: 5, largo: 0.26, abre: 60, folio: { largo: 0.32, ancho: 0.4, beta: [0.6, 1.25] }, col: ['#3f7a38', '#7aa95a'], trans: 0.8, brillo: 0.4, peciolo: 0.16, cae: 0.3, nervio: '#9aa860' },
    ramita: { hojas: 9, talla: 0.3, laterales: 3, sub: 0, madera: '#7d7166', angulo: 64, fondo: 0.8, fino: 0.55 },
    follaje: { carta: 0.62, cada: 0.2, madera: 0.03, max: 1300, sube: -4.8, afuera: 0.12, revuelto: 1.5, cuelga: 0.3, mete: 0.05, sombra: 0.86 }, caduca: true, otono: ['#e3c04a', '#c9a038'],
    florece: racimos({ id: 'glicinia', n: 7, desde: [0, 0.5], abre: 0.8, largo: 0.5, hojas: 7, tallaHoja: 0.34, hojaHasta: 0.5, hoja: { tipo: 'pinnada', foliolos: 4, largo: 0.2, abre: 50, folio: { largo: 0.34, ancho: 0.34, beta: [0.6, 1.2] }, col: ['#86743f', '#9fbb5e'], trans: 0.9, peciolo: 0.1, cae: 0.5, nervio: '#a9794f' }, flores: () => Object.assign([mariposa(['#a684c8', '#d8c2ea'], '#a67cc2', '#f0dc6a'), mariposa(['#9a74bc', '#c6a8dc'], '#9a6cb6', '#f0dc6a'), mariposa(['#8a62a8', '#b490cc'], '#8a5ca4', '#e9d070')], { mira: 'z' }), botones: () => boton(['#8a6a84', '#96649c', '#80508a']), cuantas: 34, ancho: 0.07, talla: 0.08, baja: 0.25, punta: 0.45, cabo: '#8d7a86', madera: '#7d7166', forma: (t) => mezcla(1, 0.22, pow(t, 1.3)) }),
    cuerpo: varios(pergola, cuerdas, cortina, legumbres),
  },
}

// ---------- Flores para estudiar de cerca ----------
const primavera = {
  pie: { largo: 0.42, grueso: 0.018, col: '#9aa050' },
  sepalos: { n: 2, largo: 0.26, ancho: 1.1, beta: [0.5, 0.7], abre: 20, cierra: 4, radio: 0.05, cae: 0.1, copa: 0.9, pasos: 8, cara: 6, giro: 20, col: ['#9a9a4e', '#c9c580'], trans: 0.6 },
  petalos: [
    suelta(2, (M, r, ab, fino) => campana(M, { radio: 0.065, boca: 0.215, curva: 1.25, largo: 0.56, lobulo: 0.3, dobla: 82, reves: 0.9, riza: 0.035, comba: 0.14, pinta: (w, t, s) => { const c = funde(funde('#d9a21a', '#f2bf1c', t), '#fbd52c', suave(0.1, 0.8, s)), g = pow(abs(cos(w * 12.5)), 5) * (0.5 + 0.5 * cos(w)); return funde(c, '#b9541c', limita((1 - s * 4) * suave(0.35, 1, t) * 0.75 * g)).map((x) => x * mezcla(1, 0.9, pow(abs(sin(w * 2.5)), 8) * s)) } }, ab, fino)),
    cuatro(0.5, 0.14), laminitas(0.62, 0.14, '#e9df9a'),
  ],
}
const macuilis = {
  pie: { largo: 0.36, grueso: 0.016, col: '#a3a868' },
  sepalos: { n: 5, largo: 0.17, ancho: 0.62, beta: [0.5, 0.6], abre: 14, cierra: 3, radio: 0.048, cae: 0.05, copa: 0.7, pasos: 7, cara: 4, col: ['#a3a878', '#d0d0a8'], trans: 0.5 },
  petalos: [
    suelta(2, (M, r, ab, fino) => campana(M, { radio: 0.048, boca: 0.165, curva: 1.5, largo: 0.68, lobulo: 0.34, dobla: 84, reves: 0.7, riza: 0.06, comba: 0.2, pinta: (w, t, s) => { const c = funde(funde('#f3dde7', '#eebfd8', t), funde('#e59ac4', '#d274ab', suave(0.3, 1, s)), suave(0, 0.5, s)), v = pow(abs(cos(w * 2.5 * 7)), 6) * 0.2 * s * (1 - s * 0.5); return funde(funde(c, '#f7d85a', limita(1.15 - abs(s - 0.02) * 6) * suave(0.55, 1, t) * mezcla(0.5, 1, 0.5 + 0.5 * cos(w))), '#b04a8c', v) } }, ab, fino)),
    cuatro(0.5, 0.2), laminitas(0.62, 0.2, '#f0e6c0'),
  ],
}
const lluvia = {
  pie: { largo: 0.72, grueso: 0.013, col: '#9aa84e' },
  sepalos: { n: 5, largo: 0.2, ancho: 0.56, beta: [0.7, 0.7], abre: 104, cierra: 8, radio: 0.035, cae: 0.5, copa: 0.4, pasos: 7, cara: 4, sube: -0.015, giro: 54, col: ['#94a852', '#c4d28e'], trans: 0.5 },
  petalos: [
    { n: 5, largo: 0.47, ancho: 0.78, beta: [1.05, 0.62], abre: 74, cierra: 6, radio: 0.03, giro: 18, cae: 0.16, caeCerrada: -0.6, copa: 0.28, onda: 0.02, pliegue: 0.08, pasos: 16, cara: 10, trans: 0.85, brillo: 0.3, pinta: (u, v, az) => { const n = pow(0.5 + 0.5 * cos(u * 20 + (u > 0 ? 1 : -1) * v * 3), 6) * 0.45 * (1 - v * 0.6), c = funde(funde('#eab612', '#fbd72c', suave(0.1, 0.9, v)), '#d9980f', n); return c.map((x) => x * (0.95 + 0.08 * az)) } },
    // Tres estambres largos en forma de S, cuatro medianos y tres cortos.
    suelta(3, (M, r, ab) => {
      const k = mezcla(0.45, 1, ab), antera = (p, d, l, g, c) => M.tubo([-0.5, -0.35, 0.35, 0.5].map((u, i) => [...suma(p, d, l * u), i % 3 ? g : g * 0.4]), 6, { col: c, dat: POLEN })
      for (const s of [-1, 0, 1]) { const P = [[0, 0.01, 0], [0.05, 0.05, 0.17], [0.1, 0.1, 0.33], [0.13, 0.22, 0.45], [0.13, 0.38, 0.48], [0.11, 0.5, 0.43]].map(([x, y, z]) => [s * x * 1.25, y * k, z * k]); M.tubo(curvado(P, 18).map((p, i) => [...p, mezcla(0.0135, 0.008, i / 18)]), 8, { col: '#f0c528', dat: [CLASE.petalo, 0.4, 0.3, 0.5] }); antera(P[5], unidad([0, 0.8, -0.6]), 0.08, 0.02, '#a8742a') }
      for (let i = 0; i < 4; i++) { const a = mezcla(200, 340, i / 3) * RAD, p = [cos(a) * 0.15, 0.24 * k, sin(a) * 0.12]; M.tubo([[cos(a) * 0.03, 0.01, sin(a) * 0.03, 0.009], [p[0] * 0.8, 0.13 * k, p[2] * 0.8, 0.008], [...p, 0.006]], 6, { col: '#efc62c', dat: [CLASE.petalo, 0.4, 0.3, 0.5] }); antera(suma(p, [0, 0.02, 0]), unidad([cos(a) * 0.3, 1, sin(a) * 0.3]), 0.085, 0.018, '#b9822e') }
      for (let i = 0; i < 3; i++) { const a = mezcla(215, 325, i / 2) * RAD, p = [cos(a) * 0.08, 0.1 * k, sin(a) * 0.08]; M.tubo([[cos(a) * 0.03, 0.01, sin(a) * 0.03, 0.007], [...p, 0.006]], 5, { col: '#e8cf5a', dat: [CLASE.petalo, 0.4, 0.3, 0.5] }); antera(p, [0, 1, 0], 0.04, 0.012, '#c9a860') }
    }),
    suelta(4, (M, r, ab) => { const k = mezcla(0.5, 1, ab); M.tubo(curvado([[0, 0, 0, 0.011], [0, 0.08, 0.07, 0.016], [0, 0.2 * k, 0.19 * k, 0.018], [0, 0.34 * k, 0.24 * k, 0.014], [0, 0.44 * k, 0.2 * k, 0.008], [0, 0.47 * k, 0.15 * k, 0.007]], 16), 9, { col: (u, v) => rampa(['#7f9a40', '#9bb856', '#b9c878'], v), dat: [CLASE.piel, 0.2, 0.5, 0.5] }); M.con(coloca([0, 0.47 * k, 0.145 * k]), () => M.esfera(0.011, 7, { col: '#e3dc96', dat: POLEN })) }),
  ],
}

// Glicinia: mira hacia +Z. Estandarte doblado hacia arriba, dos alas y la quilla que guarda estambres y pistilo.
function glicinia(M, r, abre) {
  M.verticilo = 0
  M.tubo(curvado([[0.02, -0.66, -0.26, 0.013], [0, -0.38, -0.2, 0.014], [0, -0.14, -0.13, 0.016], [0, -0.03, -0.06, 0.026]], 12), 8, { col: (u, v) => rampa(['#8a8a54', '#8d7478', '#7d5a78'], v), dat: [CLASE.tallo, 0.2, 0.3, 0.5] })
  M.verticilo = 1
  M.con(coloca([0, -0.035, -0.08], [0, 0.16, 1]), () => M.torno(30, 9, (v, a) => [0.022 + 0.092 * pow(v, 0.5), v * (0.14 + 0.055 * pow(0.5 + 0.5 * cos(a * 5 + 1.57), 3))], { col: (u, v) => rampa(['#6a4a66', '#8a6a8c', '#a98aa6'], v), dat: [CLASE.hoja, 0.3, 0.2, 0.5] }))
  M.verticilo = 2
  // Estandarte: una uña corta hacia el frente y luego una lámina redonda que se levanta.
  const alza = mezcla(0.25, 1, abre), ancho = mezcla(0.6, 1, abre)
  M.parche(34, 34, (u, v) => {
    const x = u * 2 - 1, t = 1 - pow(1 - v, 1.5), w = 0.38 * ancho * pow(sin(PI * mezcla(0.05, 0.997, pow(t, 0.95))), 0.5) * (0.34 + 0.66 * suave(0, 0.34, t)), g = mezcla(0.1, 1.72, suave(0.08, 0.6, t)) * alza
    let y = 0, z = 0
    for (let i = 0; i < 10; i++) { const h = mezcla(0.1, 1.72, suave(0.08, 0.6, (t * (i + 0.5)) / 10)) * alza; y += (sin(h) * t * 0.66) / 10; z += (cos(h) * t * 0.66) / 10 }
    const q = x * x, borde = 0.012 * sin(x * 9 + 1) * t + 0.008 * exp(-pow(x / 0.13, 2)) * suave(0.9, 1, t)
    return [x * w, y + cos(g) * (0.1 * q * (1 - t) - 0.05 * q * t) - borde, 0.02 + z - sin(g) * (0.13 * q * t - 0.035 * exp(-pow(x / 0.1, 2)) * (1 - t)) + 0.015 * sin(x * 7) * t]
  }, { dat: [CLASE.petalo, 0.85, 0.2, 0.5], col: (u, v) => {
    const x = u * 2 - 1, veta = pow(0.5 + 0.5 * cos(x * 26 * (1.2 - 0.4 * v)), 4) * 0.16 * (1 - v * 0.5), mancha = exp(-pow((v - 0.3) / 0.11, 2)) * exp(-pow((abs(x) - 0.2) / 0.3, 2)), halo = exp(-pow((v - 0.44) / 0.14, 2)) * exp(-pow(x / 0.6, 2))
    return funde(funde(funde(rampa(['#9a7fca', '#b79fdf', '#c8b4ea', '#b598dd'], limita(v * 0.9 + 0.1 * q2(x))), '#f2ecfa', limita(halo * 0.8)), '#f0d84e', limita(mancha * 1.3)), '#7453b0', veta)
  } })
  // Alas: dos láminas más oscuras que abrazan a la quilla.
  for (const s of [-1, 1]) M.parche(16, 20, (u, v) => {
    const w = 0.155 * pow(sin(PI * mezcla(0.06, 0.9, pow(v, 1.25))), 0.6), x = u * 2 - 1, sale = mezcla(0.045, 0.16, suave(0.1, 1, v) * abre)
    return [s * (sale - 0.06 * x * x * v + 0.035 * x * v), -0.03 + 0.05 * sin(v * 2.6) + x * w * 0.92 - 0.02 * v, 0.06 + 0.44 * v]
  }, { voltea: s > 0, dat: [CLASE.petalo, 0.8, 0.25, 0.5], col: (u, v) => funde(rampa(['#a68dd2', '#7d5cba', '#6a48a8', '#7a58b8'], v), '#4f3088', 0.18 * pow(0.5 + 0.5 * cos(u * 30 + v * 6), 4)) })
  M.tubo(curvado([[0, -0.03, 0.05, 0.02], [0, -0.07, 0.17, 0.05], [0, -0.06, 0.29, 0.056], [0, 0.0, 0.38, 0.042], [0, 0.07, 0.41, 0.016], [0, 0.1, 0.405, 0.004]], 18), 14, { col: (u, v) => rampa(['#d9cdee', '#b7a2dc', '#6d4cab'], v), dat: [CLASE.petalo, 0.8, 0.25, 0.5] })
  // Nueve estambres unidos en un canal y uno suelto arriba.
  M.verticilo = 3
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU, d = i ? 0.015 : 0.03, x = cos(a) * d, y = i ? sin(a) * d : 0.034, k = 0.34 + 0.015 * (i % 2), P = curvado([[x, y - 0.03, 0.05], [x, y - 0.045, 0.2], [x * 1.1, y - 0.01, k - 0.01], [x * 1.5, y + 0.055, k + 0.045]], 10)
    M.tubo(P.map((p, j) => [...p, mezcla(0.006, 0.004, j / 10)]), 5, { col: '#f4eed2', dat: [CLASE.petalo, 0.5, 0.2, 0.5] })
    M.con(coloca(suma(P[10], [0, 0.01, 0.004]), [x, 1, 0.3], 0, [0.009, 0.017, 0.009]), () => M.esfera(1, 7, { col: '#e0a92e', dat: POLEN }))
  }
  M.verticilo = 4
  M.tubo(curvado([[0, -0.03, 0.05, 0.008], [0, -0.04, 0.14, 0.017], [0, -0.035, 0.25, 0.013], [0, 0.005, 0.355, 0.006], [0, 0.09, 0.4, 0.005]], 14), 8, { col: '#8fae55', dat: PIEL })
  M.con(coloca([0, 0.095, 0.402]), () => M.esfera(0.011, 8, { col: '#e8dd9a', dat: PIEL }))
}

const FINOS = ['Anillos finos', 'En el trópico no siempre sale un anillo por año. En este árbol los anillos sí se distinguen: una línea muy fina separa uno de otro.']
export default {
  formas,
  flores: {
    'arbol-de-las-manitas': manitas, primavera, macuilis, 'lluvia-de-oro': lluvia,
    glicinia: { especial: 'glicinia' },
  },
  deFrente: ['glicinia'],
  mira: { 'arbol-de-las-manitas': 26, primavera: 50, macuilis: 50, 'lluvia-de-oro': 48 },
  florRara: { glicinia },
  frutoRaro: { bignonia, 'tubo-de-monedas': tubo },
  frutos: {
    'arbol-de-las-manitas': { tipo: 'Cápsula leñosa', talla: 0.13, w: 0.46, e: 0.78, n: 5, hondo: 0.3, punta: -0.07, hombro: 0.1, piel: (u, v) => funde(rampa(['#5c3f26', '#7a5532', '#a07c55'], limita(0.42 + 0.3 * sin(u * 210 + v * 30) * sin(v * 90 + u * 40) + 0.12 * sin(v * 17 + u * 31) + 0.35 * pow(abs(sin(u * PI * 5)), 6))), '#3a2616', 0.75 * pow(1 - abs(sin(u * PI * 5)), 4)), dat: LENA, corte: 'ancho', gajos: 5, capas: [['Pericarpio: madera peluda', 1, '#7a5532'], ['5 cámaras con semillas', 0.82, ['#b98f5c', '#d9b582']]], pared: '#8d6a40', centro: 0.14, ancha: 0.14, semillas: { gajo: 2, r: [0.4, 0.62], a: 0.02, b: 0.03, col: '#0d0a08' }, rabo: 0.028 },
    primavera: { especial: 'bignonia', tipo: 'Cápsula', talla: 0.38, w: 0.085, n: 10, hondo: 0.16, piel: ['#8a9a50', '#8f7a48', '#7a5a3a'], grano: '#a8845a', cascara: 'Cáscara con costillas' },
    macuilis: { especial: 'bignonia', tipo: 'Cápsula', talla: 0.32, w: 0.06, n: 0, hondo: 0, piel: ['#7d8250', '#7d6242', '#5f452f'], grano: '#a08050', cascara: 'Cáscara lisa' },
    'lluvia-de-oro': { especial: 'tubo-de-monedas', tipo: 'Legumbre que no se abre', talla: 0.45 },
    glicinia: { tipo: 'Legumbre', talla: 0.13, w: 0.27, e: 0.5, hombro: -0.3, chata: 0.24, piel: (u, v) => { const n = 0.5 + 0.28 * sin(u * 37 + v * 23) * sin(v * 47 + u * 11) + 0.22 * sin(v * 210 + sin(u * 90) * 3) * sin(u * 170), b = max(...[0.2, 0.46, 0.71].map((q) => exp(-pow((v - q) / 0.06, 2)))) * pow(max(0, sin(u * TAU)), 2); return funde(rampa(['#75804e', '#8a8a58', '#a3986c'], limita(n)), '#c2b98c', 0.55 * b) }, dat: [CLASE.piel, 0, 0.05, 0.5], corte: 'largo', capas: [['Vaina aterciopelada', 1, '#7f8658'], ['Forro liso', 0.86, ['#cdbf94', '#e0d6b0']], ['Semilla redonda y plana', { x: 0, y: 0.23, a: 0.058, b: 0.06, sale: 0.02 }, '#5a3b28'], ['Es tóxica: no se come', { x: 0.003, y: -0.03, a: 0.066, b: 0.068, sale: 0.022 }, '#64432e'], ['Cada vaina trae de una a cuatro', { x: -0.002, y: -0.29, a: 0.068, b: 0.07, sale: 0.022 }, '#533524']], rabo: 0.014, colgante: 0.14 },
  },
  hojaDelMotor: { 'arbol-de-las-manitas': ['palmeada', 0.3], primavera: ['digitada', 0.45], macuilis: ['digitada', 0.32], glicinia: ['compuesta', 0.28] },
  // Sus nombres van aparte: esta hoja acaba en un par, sin folíolo en la punta.
  hojas: { 'lluvia-de-oro': { t: 'compuesta', real: 0.45, h: { ...formas['lluvia-de-oro'].hoja, cae: 0.2, varia: 0 }, puntos: [['Acaba en un par: no hay folíolo en la punta', 0.07, 0.47], ['Folíolo: una parte de la hoja', 0.1, 0.3], ['Raquis: el eje', 0, 0.2], ['Pecíolo', 0, 0.02]] } },
  anchoFlor: { 'arbol-de-las-manitas': 0.07, primavera: 0.05, macuilis: 0.065, 'lluvia-de-oro': 0.055, glicinia: 0.025 },
  partesFlor: {
    'arbol-de-las-manitas': { 1: ['Cáliz de cuero', 'Cinco sépalos gruesos que hacen de vaso para el néctar. Abajo quedan las brácteas que cubrían al botón. Esta flor no tiene pétalos.'], 3: ['La mano: cinco estambres', 'Están unidos en un tubo y se abren como dedos. Por debajo de cada dedo corre el polen amarillo.'], 4: ['Pistilo', 'Sale entre los dedos y espera el polen de otra flor.'] },
    primavera: { 1: ['Cáliz', 'Delgado; al abrir la flor se parte en dos labios.'], 2: ['Campana de cinco pétalos', 'Están unidos en un tubo. A veces tienen rayitas rojas en la garganta.'], 3: ['Cuatro estambres', 'Dos largos y dos cortos, pegados al tubo.'], 4: ['Pistilo', 'Su estigma tiene dos laminitas que se cierran cuando las tocan.'] },
    macuilis: { 2: ['Trompeta de cinco pétalos', 'Dos lóbulos arriba y tres abajo. La garganta amarilla anuncia néctar; después se vuelve blanca.'], 3: ['Cuatro estambres', 'Dos largos y dos cortos, pegados al tubo.'] },
    'lluvia-de-oro': { 3: ['Diez estambres', 'Tres largos y curvos llevan el polen que viaja. Los demás dan polen para comer.'], 4: ['Pistilo', 'Verde y curvo como gancho. Será un fruto larguísimo.'] },
    glicinia: { 1: ['Cáliz', 'Sus cinco sépalos están unidos en una copa.'], 2: ['Corola de mariposa', 'Un estandarte con mancha amarilla, dos alas y una quilla que esconde a los estambres.'], 3: ['Estambres', 'Diez: nueve unidos y uno suelto.'] },
  },
  tallos: {
    'arbol-de-las-manitas': A('#ead2b0', '#c39a6e', '#b98a66', 0.5, 30, 0.6), primavera: { ...A('#f0e2b6', '#d6be86', '#e6d29c', 0.3, 28, 0.5), dice: FINOS }, macuilis: { ...A('#dfc49a', '#a9835a', '#b08a62', 0.5, 30, 0.5), dice: FINOS },
    'lluvia-de-oro': A('#ecd6a8', '#b98a58', '#9a5a3a', 0.6, 26, 0.45), glicinia: { ...A('#e9dcb8', '#bfa478', '#cdb48a', 0.2, 18, 0.6), rot: { 1: 'Cámbium: aquí engorda el tallo', 3: 'Duramen: sostiene al tallo' }, dice: ['Capas que no cuentan años', 'La glicinia no es un árbol: es una trepadora leñosa. Cuando su tallo engorda, forma capas extra de madera y corteza. No salen una por año; por eso contarlas no dice su edad.'] },
  },
}

import { CLASE, DORADO, PI, RAD, TAU, abs, coloca, cos, cruz, floor, funde, limita, max, mezcla, min, pow, rampa, round, semilla, sin, sqrt, suave, suma, tono, unidad } from '../vivo/base.js'
import { campo, calidad, conHorqueta, foliolo, hoja, hojas, lamina, liso, matorral, mira, tallo } from '../vivo/piezas.js'
import { petalo, pinta } from '../vivo/flor.js'
import { FLORES } from '../vivo/flores.js'
import { A, C, H } from '../tocon.js'

// El catálogo traía una margarita sencilla que nadie usaba: aquí va la de verdad.
delete FLORES.margarita

const L0 = { tipo: 'simple', largo: 1, cae: 0.16, varia: 0 }
const entre = (r, a, b) => mezcla(a, b, r())
// Dirección a partir del rumbo y de cuánto se aparta de la vertical.
const rumbo = (a, w) => [cos(a) * sin(w * RAD), cos(w * RAD), sin(a) * sin(w * RAD)]
// Un vector cualquiera a un lado de la dirección dada.
const normalA2 = (d) => unidad(cruz(d, abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]))
// Lígula: una cinta con dientitos en la punta. Es una flor completa, no un pétalo.
function ligula(M, h, r, { fino = 1 } = {}) {
  const L = h.largo * (1 + (r() - 0.5) * (h.varia ?? 0.12)), W = (h.ancho * L) / 2, az = r(), nd = h.picos || 3, pd = (h.filo ?? 0.04) * L, c = (h.cae ?? 0.2) * (0.6 + 0.8 * r()) * PI * 0.5, nu = fino < 0.6 ? 2 : fino < 1 ? 4 : nd * 4, nv = max(2, round((h.pasos ?? 7) * min(1.8, fino))), cv = (h.copa ?? 0.1) * W, gira = (r() - 0.5) * (h.gira ?? 0.3)
  M.parche(nu, nv, (u, v) => {
    const s = u * 2 - 1, a = W * pow(v + 0.03, h.base ?? 0.5) * (1 - (h.cierraPunta ?? 0.5) * pow(v, 9)) * (1 + 0.1 * sin(v * PI)), t = c * v, diente = nu > 2 ? pd * (1 - abs(sin(((u * nd) % 1) * PI))) + pd * 1.6 * s * s : pd * 1.6 * s * s, y = v * L - diente * pow(v, 6), z = cv * s * s + 0.05 * W * cos(s * 9) * (nu > 4 ? 1 : 0), g = gira * v
    return [s * a * cos(g), y * (1 - (t * t) / 6) + z * sin(t), -y * t * 0.5 + z * cos(t) + s * a * sin(g)]
  }, { dat: [h.clase ?? CLASE.petalo, h.trans ?? 0.75, h.brillo ?? 0.2, az], col: h.pinta ? (u, v) => h.pinta(u * 2 - 1, v, az) : h.col })
}

// ---------- Hierbas bajas en tres distancias ----------
// El retrato plano de una flor chica se borra a diez pasos. Aquí las cartas llevan el follaje y las flores son siempre
// de volumen: completas de cerca y con unos cuantos triángulos de lejos, en el mismo lugar y sobre el mismo tallo.
// op.lod 0, 1, 2 · op.carta: lo que se hornea · op.estudio: la lámina con la planta completa
const hierba = (alto, sem, mata, planta, resto) => campo(alto, sem, mata, (M, r, op) => planta(M, r, { ...op, ...(calidad.fino < 1 ? { carta: true, lod: 3 } : { estudio: true, lod: 0 }) }), {
  fructifica: true,
  cuerpo: (M, r, lod, E) => E.pies.forEach((f, i) => M.con(coloca(f.p, f.d, f.giro, f.h), () => planta(M, semilla(sem * 97 + i * 1301 + round(f.giro * 997)), { vivo: true, lod, giro: f.giro, i }))),
  ...resto,
})
const epoca = (M, az, op, cual, p, f) => (op.vivo ? M.brota(cual, az * 0.94, p, f) : op[cual] && f())
// Línea de un tallo que se comba hacia un lado, y el tallo mismo.
const arco = (r, o, d, alto, comba) => { const f = r() * TAU, u = unidad(d); return (t) => [o[0] + u[0] * alto * t + cos(f) * comba * alto * t * t, o[1] + u[1] * alto * t, o[2] + u[2] * alto * t + sin(f) * comba * alto * t * t] }
function cana(M, en, g, lod, col, punta = 0.7) { const n = lod ? (lod > 2 ? 4 : 2) : 5; M.tubo(Array.from({ length: n + 1 }, (_, i) => [...en(i / n), g * (lod === 1 ? 1.15 : 1) * mezcla(1, punta, i / n)]), lod ? 3 : 6, { col, dat: tallo() }) }
// Flor de lejos: una corona de pocos triángulos. f(i, v) da radio y altura del centro (v 0) y de la orilla (v 1).
const rueda = (M, n, f, col, clase = CLASE.petalo) => M.parche(n, 1, (u, v) => { const i = round(u * n) % n, [R, y] = f(i, v), a = (i / n) * TAU; return [cos(a) * R, y, sin(a) * R] }, { cierra: true, voltea: true, col: (u, v) => tono(col(round(u * n) % n, v)), dat: [clase, 0.5, 0.2, 0.5], uv: () => [0.3, 0.5] })
// Hoja de lejos: un rombo que crece hacia +Y.
const rombo = (M, w, l, c, alza = 0) => foliolo(M, [0, 0, 0], 0, l, w, c, 0.5, CLASE.hoja, alza)

// ---------- Margarita ----------
const blancoM = pinta({ base: '#eef0dc', punta: '#ffffff', veta: 0.1 })
// Sobre el papel crema de la lámina un blanco puro no se distingue: ahí lleva un poco de sombra fría.
const blancoL = pinta({ base: '#b9c4b4', punta: '#dfe6ea', veta: 0.35 })
const cuchara = { ...L0, ancho: 0.44, beta: [1.25, 0.5], lobulos: [6, 0.26], pliegue: 0.22, onda: 0.02, col: ['#34602c', '#5f8b45'], brillo: 0.35, trans: 0.6, peciolo: 0.75, grueso: 0.016, nervio: '#a9bd78' }
const deTalloM = { ...L0, ancho: 0.24, beta: [0.42, 0.95], dientes: [5, 0.42], pliegue: 0.2, col: ['#3a6a30', '#6c974c'], brillo: 0.35, trans: 0.65, peciolo: 0, sinPeciolo: true }
// Cabezuela para el jardín: una unidad de ancho. edad 0 botón, 1 abierta, 2 marchita, 3 en semilla.
function cabezuelaM(M, r, edad, lod, fino = 0.5) {
  const seca = edad === 3, disco = seca ? ['#5a4128', '#7b5a34', '#4a3422'] : edad === 2 ? ['#a87a1a', '#c9951f', '#b98a1e'] : ['#c9a51e', '#f0b81e', '#f7c93a', '#e0a01a'], R = edad ? 0.155 : 0.12
  if (lod) {
    if (edad === 1) rueda(M, lod > 1 ? 7 : 20, (i, v) => [v ? (lod > 1 ? 0.5 : i % 2 ? 0.5 : 0.4) : 0.1, v ? 0.02 - 0.05 * (i % 3) * 0.5 : 0.01], (i, v) => (v ? '#ffffff' : '#e9ead8'))
    else if (!seca) rueda(M, lod > 1 ? 4 : 7, (i, v) => [v ? 0.26 : 0.12, v ? (edad ? -0.28 : 0.2) : 0], () => '#f2f0e2')
    return rueda(M, lod > 1 ? 4 : 7, (i, v) => [v ? R * 1.1 : 0, v ? 0.02 : 0.06], () => disco[1], CLASE.polen)
  }
  const n = seca ? 9 : 23
  M.torno(8, 2, (v) => [mezcla(0.03, R * 1.02, sqrt(v)), -0.1 + 0.1 * v], { col: (u, v) => funde(seca ? '#8f7d4c' : '#7c9a5c', '#4a3324', v > 0.9 ? 0.45 : 0.1), voltea: true, dat: [CLASE.tallo, 0.2, 0.3, r()] })
  // Casi plano, con hoyito al centro y el grano de las florecitas.
  M.torno(12, 4, (v, a) => { const q = 1 - v; return [R * q, (seca ? 0.075 : 0.045) * sqrt(max(0, 1 - pow(q, 4))) - (seca ? 0 : 0.028) * pow(v, 3) + 0.006 * sin(a * 6 + v * 19)] }, { col: (u, v) => funde(rampa(disco, limita(0.95 - v * 0.9)), v > 0.3 && !seca ? '#c9b02a' : disco[0], 0.5 * abs(sin(u * 39 + v * 17))), dat: [CLASE.polen, 0.1, 0.1, r()] })
  const caen = edad === 2 ? 128 : seca ? 158 : edad ? entre(r, 78, 94) : 12, largo = edad ? (edad === 1 ? 0.365 : 0.3) : 0.2
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + (r() - 0.5) * 0.1, w = caen + (r() - 0.5) * (edad === 1 ? 12 : 34)
    M.con(mira([cos(a) * R * 0.9, 0.006, sin(a) * R * 0.9], rumbo(a, w), 1), () => ligula(M, { largo, ancho: seca ? 0.16 : 0.285, pasos: 4, cae: 0.16, cierraPunta: 0.62, pinta: seca ? () => funde('#b9a070', '#8f7748', r()) : fino > 0.9 ? blancoL : blancoM }, r, { fino }))
  }
}
function plantaM(M, r, op) {
  const { lod, carta } = op, giro = r() * TAU, s0 = floor(r() * 1e6)
  if (!lod) for (let i = 0; i < 14; i++) { const a = i * DORADO + giro, q = i / 14; M.con(mira([cos(a) * 0.025, 0.012, sin(a) * 0.025], rumbo(a, mezcla(84, 42, q) + 8 * r()), entre(r, 0.13, 0.19) * mezcla(1.1, 0.75, q)), () => hoja(M, { ...cuchara, pasos: op.estudio ? 30 : 9, cara: op.estudio ? 4 : 2, cae: 0.3 }, r, { fino: 1 })) }
  // En la carta la roseta va más llena: lo delgado se borra al alejarse.
  if (carta) for (let i = 0; i < 20; i++) { const a = i * DORADO + giro; M.con(mira([0, 0.01, 0], rumbo(a, entre(r, 38, 80)), entre(r, 0.17, 0.27)), () => hoja(M, { ...cuchara, pasos: 6, cara: 2, ancho: 0.52, cae: 0.3 }, r, { fino: 1 })) }
  if (lod === 1) for (let i = 0; i < 9; i++) { const a = i * DORADO + giro; M.con(mira([0, 0.03, 0], rumbo(a, 78), entre(r, 0.19, 0.27)), () => rombo(M, 0.17, 0.72, rampa(cuchara.col, r()))) }
  const n = 5
  for (let k = 0; k < n + 1; k++) {
    const r1 = semilla(s0 + k * 77), fin = k === n, edad = fin ? 3 : [1, 1, 1, 0, 2][k], a = k * DORADO + giro + r1() * 0.6, alto = entre(r1, 0.62, 0.98) * [0.74, 1, 0.9, 0.9][edad], en = arco(r1, [0, 0, 0], rumbo(a, entre(r1, 3, 15)), alto, 0.07), b = op.estudio ? PI * entre(r1, 0.15, 0.85) : r1() * TAU, d = rumbo(b, entre(r1, op.estudio ? 32 : 8, op.estudio ? 64 : 58)), talla = entre(r1, 0.084, 0.1) * (edad ? 1 : 0.9)
    epoca(M, r1(), op, fin ? 'fruto' : 'flor', [0, 0.02, 0], () => {
      if (lod !== 2) cana(M, en, carta ? 0.0085 : 0.0052, lod, (u, v) => rampa(fin ? ['#7d7a48', '#a3935c'] : ['#8a5f4a', '#6b8b47', '#7c9c55'], v * (fin ? 1 : 1.6)), 0.72)
      if (!lod || carta) hojas(M, r1, en, { ...deTalloM, pasos: op.estudio ? 14 : 6, cara: 2, ...(carta ? { ancho: 0.34, dientes: 0 } : 0), ...(fin ? { col: ['#6f6a3c', '#a3935c'] } : 0) }, { n: fin ? 4 : 6, desde: 0.1, hasta: 0.78, talla: carta ? 0.14 : 0.115, forma: (t) => mezcla(1.15, 0.42, t), abre: [58, 30], fino: 1 })
      // Buscan la luz, pero cada una a su modo: unas de frente y otras casi de lado.
      if (!carta) M.con(coloca(en(1), d, r1() * TAU, talla * [1, 1.05, 1.3][lod]), () => cabezuelaM(M, r1, edad, lod, op.estudio ? 1 : 0.5))
    })
  }
}
const margarita = hierba(0.52, 361, { n: 5, radio: 0.25, ancho: 0.7, abre: 7, sombra: 0.8 }, plantaM, { otono: ['#7f9050', '#a39a5c'] })

// ---------- Diente de león ----------
// Un pelo: un solo triángulo muy delgado, con la luz de la bola y no la suya.
function pelo(M, a, b, w, c, n, dat) {
  const e = M.m.elements, d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = unidad(cruz(d, n)), k = M.n, N = unidad([0, 1, 2].map((i) => e[i] * n[0] + e[i + 4] * n[1] + e[i + 8] * n[2]))
  for (const [p, s] of [[a, 1], [a, -1], [b, 0]]) {
    const x = p[0] + l[0] * s * w, y = p[1] + l[1] * s * w, z = p[2] + l[2] * s * w
    M.pos.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14])
    M.nor.push(...N); M.uv.push(0.3, 0.5); M.col.push(...c); M.dat.push(...dat); M.ver.push(M.verticilo)
  }
  M.idx.push(k, k + 1, k + 2)
}
// Hoja con picos que apuntan hacia la base. Cada lado lleva sus propios lóbulos: ninguno sale igual al de enfrente.
function hojaLeon(M, h, r, { fino = 1 } = {}) {
  const L = h.largo * (1 + (r() - 0.5) * (h.varia ?? 0.25)), W = (h.ancho * L) / 2, n = h.picos || 5, az = r(), medio = fino >= 1.5, F = [], f1 = r() * 6, c = (h.cae ?? 0.3) * PI * 0.5
  const lado = [0, 1].map((s) => Array.from({ length: n }, (_, i) => [mezcla(0.34, 0.86, pow(i / (n - 1), 0.7)) * entre(r, 0.78, 1.16), entre(r, 0.24, 0.38), entre(r, 0.06, 0.16)])), P = medio ? [0, 0.06, 0.12, 0.18, 0.24, 0.3, 0.36, 0.43, 0.5, 0.58, 0.66, 0.74, 0.82, 0.91] : [0, 0.3, 0.62]
  for (const v of medio ? [0, 0.05, 0.1, 0.15] : [0, 0.12]) F.push([v, 0.05 + 0.04 * v, 0.05 + 0.04 * v, 0])
  for (let i = 0; i < n; i++) for (const p of P) F.push([0.17 + ((i + p) / n) * 0.55, ...[0, 1].map((s) => {
    const [e, t, d] = lado[s][i], sube = p < t ? pow(p / t, 0.62) : pow((1 - p) / (1 - t), 1.45)
    // Entre pico y pico hay un dientecito.
    return 0.13 + (e - 0.13) * sube + (medio && p > t ? d * pow(max(0, 1 - abs(p - t - 0.34) / 0.16), 1.3) : 0)
  }), 0.62 * mezcla(0.7, 1.1, i / n)])
  // Lóbulo final: el más grande, como punta de flecha redondeada.
  for (const q of medio ? [0, 0.03, 0.07, 0.11, 0.16, 0.22, 0.29, 0.37, 0.46, 0.56, 0.66, 0.76, 0.85, 0.92, 0.97, 0.993, 1] : [0, 0.16, 0.45, 0.78, 1]) { const w = q < 0.16 ? mezcla(0.14, 0.98, pow(q / 0.16, 0.75)) : pow(1 - pow((q - 0.16) / 0.84, 1.5), 0.62) * 0.98; F.push([0.72 + q * 0.28, w * (1 + 0.05 * sin(q * 17 + f1)), w * (1 + 0.05 * sin(q * 15 + f1 * 2)), 0.55 * pow(1 - q, 1.3)]) }
  const nv = F.length - 1, nu = medio ? 12 : 2
  M.parche(nu, nv, (u, v) => {
    const s = u * 2 - 1, q = medio ? (s < 0 ? -1 : 1) * pow(abs(s), 1.35) : s, f = F[round(v * nv)], x = q * f[s < 0 ? 1 : 2] * W, y = f[0] * L - abs(x) * f[3] * (1 + 0.35 * abs(q)), g = c * limita(y / L, 0, 1), z = abs(x) * 0.22 + 0.018 * L * sin(f[0] * 21 + s * 2 + f1) * abs(s)
    return [x, y * (1 - (g * g) / 6) + z * sin(g), -y * g * 0.5 + z * cos(g)]
  }, { dat: [CLASE.hoja, 0.5, 0.25, az], uv: (u, v) => [u, F[round(v * nv)][0]], col: (u, v) => {
    const s = abs(u * 2 - 1), t = F[round(v * nv)][0], base = rampa(['#416c2c', '#5b8a3c', '#6f9c48'], limita(0.15 + 0.5 * t + (az - 0.5) * 0.7))
    return funde(base, rampa(['#b98a86', '#c3c795', '#a9bd78'], t * 1.3), s < 0.08 ? (medio ? 0.85 : 0.25) : t < 0.12 ? 0.5 : 0)
  } })
}
const leon = { largo: 1, ancho: 0.3, varia: 0 }
const oroL = (k) => pinta({ base: ['#e3a10e', '#eeb014', '#f2ba1a'][k], punta: ['#f6c61c', '#fbd02c', '#f7c420'][k], veta: 0.16 })
// Un aquenio con su paracaídas: cuerpo café, pico largo y un disco casi plano de pelos separados.
function paracaidas(M, o, d, L, R, n, r, { g = 1, cuerpo = true, suelto = 0, tinta = '#f2f2ec' } = {}) {
  const A = unidad(cruz(d, abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), B = cruz(d, A), fin = suma(o, d, L), blanco = tono(tinta), luz = cuerpo ? d : unidad([d[0], d[1] + 1.5, d[2]])
  if (cuerpo) {
    M.tubo([[...o, 0.004 * g], [...suma(o, d, L * 0.1), 0.012 * g], [...suma(o, d, L * 0.24), 0.0125 * g], [...suma(o, d, L * 0.33), 0.003 * g]], 5, { col: (u, v) => rampa(['#6f5632', '#9a7b4c', '#8a6f45'], limita(v + 0.3 * sin(u * 31))), dat: [CLASE.seco, 0, 0.2, r()] })
    M.tubo([[...suma(o, d, L * 0.3), 0.0026 * g], [...fin, 0.0018 * g]], 3, { col: '#d9d6bd', dat: [CLASE.seco, 0.3, 0.2, 0.5] })
  } else pelo(M, suma(o, d, L * 0.2), fin, 0.004 * g, tono('#cfc9a8'), d, [CLASE.polen, 0.3, 0.1, 0.5])
  const f = r() * TAU
  for (let i = 0; i < n; i++) { const a = f + (i / n) * TAU + (r() - 0.5) * 0.12, l = R * (0.86 + 0.24 * r()), y = (0.12 + 0.12 * r() + suelto) * l; pelo(M, fin, [0, 1, 2].map((k) => fin[k] + (A[k] * cos(a) + B[k] * sin(a)) * l + d[k] * y), 0.0028 * g, blanco, luz, [CLASE.petalo, 0.95, 0.1, 0.9]) }
}
// Cabezuela de jardín, una unidad de ancho. que: 0 botón, 1 flor, 2 bola de semillas.
function cabezuelaD(M, r, que, lod, fino) {
  const verdes = ['#62803f', '#87a65a']
  if (que === 2) {
    if (lod > 1) return M.esfera(0.4, 6, { col: (u, v) => rampa(['#c9c8ba', '#eeeee8', '#ffffff'], v), dat: [CLASE.petalo, 0.9, 0.1, 0.8] })
    M.con(coloca([0, 0, 0]), () => M.esfera(0.13, lod ? 5 : 8, { col: lod ? '#b3a67e' : (u, v) => rampa(['#9a7f52', '#d3c49a', '#8a6f45'], abs(sin(u * 47 + v * 31))), dat: [CLASE.seco, 0, 0.1, 0.5] }))
    const n = fino > 0.9 ? 130 : lod ? 32 : 78, hueco = unidad([0.5, 0.35, 0.8])
    for (let i = 0; i < n; i++) { const y = 1 - (2 * (i + 0.5)) / n, q = sqrt(1 - y * y), a = i * DORADO, d = [cos(a) * q, y, sin(a) * q]; if (y < -0.93 || d[0] * hueco[0] + d[1] * hueco[1] + d[2] * hueco[2] > 0.95) continue; paracaidas(M, d.map((x) => x * 0.13), d, entre(r, 0.24, 0.27), fino > 0.9 ? 0.13 : lod ? 0.2 : 0.155, fino > 0.9 ? 22 : lod ? 5 : 8, r, { g: fino > 0.9 ? 1.1 : lod ? 5 : 2.8, cuerpo: fino > 0.9, tinta: fino > 0.9 ? '#a3aba6' : '#ffffff' }) }
    return
  }
  if (!lod) {
    // Brácteas de adentro, derechas; las de afuera se doblan hacia abajo.
    M.torno(8, 2, (v) => [[0.05, 0.125, que ? 0.15 : 0.115][round(v * 2)], [-0.16, -0.08, que ? 0.03 : 0.16][round(v * 2)]], { voltea: true, col: (u, v) => funde(rampa(verdes, v), '#4f6b32', round(u * 8) % 2 ? 0.35 : 0), dat: [CLASE.hoja, 0.3, 0.3, r()] })
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + r() * 0.3; M.con(mira([cos(a) * 0.07, -0.14, sin(a) * 0.07], rumbo(a, entre(r, 110, 160)), 1), () => rombo(M, 0.032, 0.2, tono('#7f9c58'), 0.1)) }
  }
  if (!que) return lod ? rueda(M, 5, (i, v) => [v ? 0.13 : 0.06, v ? -0.1 : 0.24], (i, v) => (v ? '#6f8f48' : '#e6b41c')) : M.torno(7, 2, (v) => [[0.11, 0.1, 0.02][round(v * 2)], [0.12, 0.24, 0.33][round(v * 2)]], { voltea: true, col: '#ecb81a', dat: [CLASE.petalo, 0.5, 0.2, 0.5] })
  if (lod) {
    rueda(M, lod > 1 ? 7 : 18, (i, v) => [v ? (i % 2 && lod < 2 ? 0.42 : 0.5) : 0.08, v ? -0.02 : 0.03], (i, v) => (v ? '#f6c41a' : '#d9950c'))
    return rueda(M, lod > 1 ? 4 : 10, (i, v) => [v ? 0.3 : 0, v ? 0.075 : 0.13], (i, v) => (v ? '#fbd02c' : '#e8a812'))
  }
  for (const [n, l, w, rad, y, k] of [[17, 0.4, 84, 0.1, 0.02, 0], [15, 0.33, 66, 0.08, 0.035, 1], [11, 0.24, 42, 0.05, 0.04, 1], [6, 0.17, 18, 0.02, 0.04, 2]]) for (let i = 0; i < n; i++) { const a = ((i + k * 0.5) / n) * TAU + (r() - 0.5) * 0.15; M.con(mira([cos(a) * rad, y, sin(a) * rad], rumbo(a, w + (r() - 0.5) * 14), 1), () => ligula(M, { largo: l, ancho: 0.095 / l, pasos: 4, picos: 5, cae: 0.14, base: 0.25, cierraPunta: 0.25, pinta: oroL(k) }, r, { fino: fino > 0.9 ? 1 : 0.5 })) }
}
function plantaD(M, r, op) {
  const { lod, carta, estudio } = op, giro = r() * TAU, s0 = floor(r() * 1e6), nh = [13, 9, 6, 15][lod]
  for (let i = 0; i < nh; i++) {
    const a = i * DORADO + giro + (r() - 0.5) * 0.4, l = entre(r, 0.42, 0.72) * mezcla(1, 0.7, i / nh), w = carta ? entre(r, 45, 78) : mezcla(79, 50, i / nh) + (r() - 0.5) * 8
    M.con(mira([cos(a) * 0.02, 0.025, sin(a) * 0.02], rumbo(a, w), l), () => (lod === 1 || lod === 2 ? rombo(M, 0.13 * lod, 0.96, rampa(['#4b7a32', '#6f9c48'], r()), 0.06) : hojaLeon(M, { ...leon, ancho: carta ? 0.42 : 0.31, cae: carta ? 0.2 : 0.17 }, r, { fino: estudio ? 1.5 : 0.6 })))
  }
  const que = [1, 2, 1, 0, 2, 1]
  for (let k = 0; k < 5; k++) {
    const r1 = semilla(s0 + k * 77), q = que[k], a = k * DORADO + giro + r1(), alto = entre(r1, ...[[0.24, 0.44], [0.46, 0.8], [0.76, 1]][q]), en = arco(r1, [0, 0.01, 0], rumbo(a, entre(r1, 5, 24)), alto, 0.14), d = estudio ? rumbo(PI * entre(r1, 0.2, 0.8), q === 1 ? 48 : 12) : rumbo(r1() * TAU, entre(r1, 4, 34)), talla = [0.15, entre(r1, 0.15, 0.185), entre(r1, 0.17, 0.2)][q]
    epoca(M, r1(), op, q === 2 ? 'fruto' : 'flor', [0, 0.02, 0], () => {
      if (lod !== 2) cana(M, en, carta ? 0.012 : 0.0082, lod, (u, v) => rampa(['#9a6350', '#8f9a58', '#8fab60', '#9db86e'], v * 1.3), 0.85)
      if (!carta) M.con(coloca(suma(en(1), d, q === 2 ? 0.02 : talla * 0.14), d, r1() * TAU, talla * [1, 1.08, 1.45][lod]), () => cabezuelaD(M, r1, q, lod, estudio ? 1 : 0.5))
    })
  }
}
const dienteDeLeon = hierba(0.27, 363, { n: 3, radio: 0.27, ancho: 1.3, abre: 5, sombra: 0.8 }, plantaD, { otono: ['#8f9a50', '#b0a05a'] })
// Bola madura: ya se fueron algunas semillas y una va volando.
function bolaDeSemillas(M, f, r, corte, fino, partes) {
  const claro = fino < 0.6, R0 = 0.085, n = claro ? 70 : 165, hueco = unidad([0.62, 0.3, 0.72])
  M.con(coloca([0, 0, 0]), () => M.esfera(R0, claro ? 9 : 30, { col: (u, v) => funde('#efe9d8', '#9a8560', pow(abs(sin(u * PI * 15) * sin(v * PI * 9)), 6)), dat: [CLASE.piel, 0.1, 0.2, 0.5] }))
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n, q = sqrt(1 - y * y), a = i * DORADO, d = [cos(a) * q, y, sin(a) * q], h = d[0] * hueco[0] + d[1] * hueco[1] + d[2] * hueco[2]
    if (y < -0.95 || h > 0.79) { if (y > -0.95) M.con(coloca(d.map((x) => x * R0), d, 0, [0.006, 0.002, 0.006]), () => M.esfera(1, 6, { col: '#6f5a3a', dat: [CLASE.piel, 0, 0.1, 0.5] })); continue }
    paracaidas(M, d.map((x) => x * R0 * 0.98), d, entre(r, 0.235, 0.255), 0.125, claro ? 10 : 44, r, { g: claro ? 1.6 : 0.72, tinta: '#cdd3cf' })
  }
  // Brácteas secas, dobladas hacia el tallo.
  for (let i = 0; i < 13; i++) { const a = (i / 13) * TAU; M.con(mira([cos(a) * 0.035, -0.08, sin(a) * 0.035], rumbo(a, 158 + 10 * r()), 1), () => lamina(M, { largo: 0.17, ancho: 0.17, beta: [0.4, 1], cae: -0.2, pasos: 6, cara: 2, col: ['#8d9a5c', '#a89a62'], varia: 0.2 }, r)) }
  M.tubo([[0, -0.08, 0, 0.022], [0.01, -0.36, 0, 0.018], [0.03, -0.66, 0, 0.018]], 12, { col: (u, v) => rampa(['#b7c48a', '#a9b878'], v), dat: tallo() })
  const o = [0.45, -0.3, 0.2], d = unidad([0.16, 1, 0.16])
  paracaidas(M, o, d, 0.27, 0.14, claro ? 12 : 72, r, { g: claro ? 1.6 : 1.15, suelto: 0.05, tinta: '#9aa39f' })
  partes.push({ n: 'Vilano: el paracaídas de pelos', p: suma(suma(o, d, 0.29), [0.09, 0.0, 0.02]) }, { n: 'Pico: lo une a la semilla', p: suma(o, d, 0.17) }, { n: 'Aquenio, con una semilla adentro', p: suma(o, d, 0.05) }, { n: 'Receptáculo: se hizo bola', p: hueco.map((x) => x * R0) })
}

// ---------- Hortensia ----------
// Dibujo libre dentro de una flor normal: recibe qué tan abierta está y decide el verticilo de cada pieza.
const libre = (f) => ({ n: 1, abre: 0, cierra: 0, radio: 0, baila: 0, suelto: 0, cae: 1, caeCerrada: 0, forma: (M, h, r, { fino }) => M.con(coloca([0, 0, 0], [0, 1, 0], PI / 2), () => f(M, h.cae, r, fino)) })
const parte = (M, v, f) => { const antes = M.verticilo; M.verticilo = v; f(); M.verticilo = antes }
// Lámina mínima de cinco puntas: con tres triángulos ya se lee como sépalo o pétalo ancho.
function petalito(M, a, l, w, c0, c1, alza = 0.1, clase = CLASE.petalo) {
  const e = M.m.elements, k = M.n, c = cos(a), s = sin(a)
  for (const [x, y, z] of [[0, 0, 0], [w, 0.52, 0.5], [0.58 * w, 0.98, 1], [-0.58 * w, 0.98, 1], [-w, 0.52, 0.5]]) {
    const X = c * y * l - s * x, Z = s * y * l + c * x, Y = alza * l * (z - 0.9 * z * z), n = [c * (0.5 - z) * 0.5 - s * x / w * 0.25, 1, s * (0.5 - z) * 0.5 + c * x / w * 0.25]
    M.pos.push(e[0] * X + e[4] * Y + e[8] * Z + e[12], e[1] * X + e[5] * Y + e[9] * Z + e[13], e[2] * X + e[6] * Y + e[10] * Z + e[14])
    M.nor.push(...unidad([0, 1, 2].map((i) => e[i] * n[0] + e[i + 4] * n[1] + e[i + 8] * n[2])))
    M.uv.push(0.5 + (x / w) * 0.5, y); M.col.push(...(y ? c1 : c0)); M.dat.push(clase, 0.75, 0.2, 0.5); M.ver.push(M.verticilo)
  }
  M.idx.push(k, k + 2, k + 1, k, k + 3, k + 2, k, k + 4, k + 3)
}
const AZULES = ['#5f80cc', '#6f8fd6', '#8a93dc', '#9a86cf', '#b394d6'], PAPEL = ['#a8926a', '#c8b48e', '#b59c86', '#9a8a5e']
// Cabeza de flores, una unidad de ancho, hacia +Y. Son flores planas, encimadas y a distintas alturas.
function bolaH(M, r, lod, { seca = false, encaje = false, tono: t = 0.4, joven = 0 } = {}) {
  const L = seca ? PAPEL : AZULES, col = (d = 0.35) => { const c = rampa(L, limita(t + (r() - 0.5) * d)); return joven && r() < joven ? funde(c, '#bfd88f', 0.35 + 0.4 * r()) : c }, crema = tono(seca ? '#9a8a60' : '#dbe5ee')
  if (encaje) {
    // De encaje: al centro las fértiles, chiquitas; alrededor, un aro de las vistosas.
    const n = [46, 14, 5][lod]
    M.con(coloca([0, 0.05, 0], [0, 1, 0], 0, [0.3, 0.07, 0.3]), () => M.esfera(1, lod ? 6 : 9, { col: seca ? '#7d6a48' : '#6f7fb0', dat: [CLASE.polen, 0.1, 0.1, 0.5] }))
    for (let i = 0; i < n; i++) { const q = 0.29 * sqrt((i + 0.5) / n), a = i * DORADO, c = col(0.5); M.con(coloca([cos(a) * q, 0.12 - q * q * 0.7, sin(a) * q], [cos(a) * q, 1, sin(a) * q], a, 1), () => (lod ? petalito(M, 0, 0.1, 0.05, c, c, 0.4) : M.tubo([[0, -0.03, 0, 0.006], [0, 0.0, 0, 0.018], [0, 0.03, 0, 0.004]], 4, { col: c, dat: [CLASE.petalo, 0.3, 0.3, r()] }))) }
    const m = lod > 1 ? 6 : 10
    for (let i = 0; i < m; i++) { const a = (i / m) * TAU + (r() - 0.5) * 0.3, q = entre(r, 0.34, 0.42), c = col(), d = unidad([cos(a) * 0.35, 1, sin(a) * 0.35]); M.con(coloca([cos(a) * q, entre(r, 0.0, 0.07), sin(a) * q], d, r() * TAU), () => { for (let k = 0; k < (lod > 1 ? 2 : 4); k++) petalito(M, (k * TAU) / 4, entre(r, 0.11, 0.135), 0.065, funde(c, crema, 0.5), c) }) }
    return
  }
  // Fondo oscuro: los rabitos y la sombra que se ven entre una flor y otra.
  if (lod > 1) return M.torno(7, 4, (v, a) => [0.47 * sin(PI * mezcla(0.06, 0.8, 1 - v)), -0.1 + 0.44 * cos(PI * mezcla(0.06, 0.8, 1 - v))], { col: () => funde(col(0.7), '#33415f', r() * 0.35), dat: [CLASE.petalo, 0.4, 0.1, 0.5] })
  M.con(coloca([0, -0.06, 0], [0, 1, 0], 0, [0.37, 0.33, 0.37]), () => M.esfera(1, lod ? 6 : 9, { col: seca ? '#6a5638' : rampa(['#3d4f6a', '#55689a'], r()), dat: [CLASE.polen, 0.1, 0, 0.5] }))
  const n = lod ? 36 : seca ? 42 : 60
  for (let i = 0; i < n; i++) {
    const y = mezcla(0.99, -0.62, (i + 0.5) / n), q = sqrt(1 - y * y), a = i * DORADO, R = 0.43 * entre(r, 0.9, 1.08), c = col(), d = unidad([cos(a) * q + (r() - 0.5) * 0.55, y + 0.12 + (r() - 0.5) * 0.4, sin(a) * q + (r() - 0.5) * 0.55]), l = entre(r, 0.1, 0.13) * (lod || seca ? 1.3 : 1.04)
    M.con(coloca([cos(a) * q * R, y * R * 0.88 - 0.06, sin(a) * q * R], d, r() * TAU), () => {
      for (let k = 0; k < (lod ? 2 : 4); k++) petalito(M, (k * TAU) / (lod ? 2 : 4) + (r() - 0.5) * 0.2, l * entre(r, 0.9, 1.1), l * (lod ? 0.85 : 0.56), funde(c, crema, lod ? 0.15 : 0.55), funde(c, '#ffffff', r() * 0.12), seca ? 0.5 : 0.18)
      if (!lod) pelo(M, [-0.014, 0.014, 0], [0.014, 0.014, 0.006], 0.014, tono(seca ? '#6f5c3a' : '#eef0dc'), [0, 1, 0], [CLASE.petalo, 0.2, 0.3, 0.5])
    })
  }
}
const hojaH = { ...L0, ancho: 0.68, beta: [0.62, 0.82], dientes: [15, 0.1], pliegue: 0.16, onda: 0.02, col: ['#2f6530', '#5e9446'], brillo: 0.75, trans: 0.55, peciolo: 0.17, grueso: 0.022, nervio: '#9db96c' }
// Hojas de verdad sobre la copa. Como el volumen solo sabe de flor y de fruto, salen con ellas; el resto del año bastan las cartas.
const hojaChicaH = { ...hojaH, varia: 0.12, pasos: 6, cara: 2, dientes: 0, clase: CLASE.hoja, brillo: 0.5, trans: 0.45 }
function parH(M, r, lod, o, d, giro, l, col, baja) {
  const A = normalA2(d), B = cruz(d, A)
  for (const q of [0, 1]) {
    const a = giro + q * PI + (r() - 0.5) * 0.4, h = unidad(suma(suma(suma([0, 0, 0], A, cos(a)), B, sin(a)), [0, 1, 0], baja + (r() - 0.5) * 0.3)), k = l * entre(r, 0.85, 1.12)
    M.con(mira(suma(o, h, 0.018), h, k), () => (lod > 1 ? rombo(M, 0.34, 1, rampa(col, r()), -0.06) : lamina(M, { ...hojaChicaH, col, cae: entre(r, 0.35, 0.75), ...(lod ? { pasos: 2, cara: 1 } : 0) }, r, { fino: 1 })))
  }
}
const hortensia = matorral({
  alto: 1.25, semilla: 365, detalle: 2.2,
  tronco: { radio: 0.011, punta: 0.004, curva: 0.03, raiz: { sube: 0.3, fuera: 0.1, lobulos: 3 } },
  corteza: liso(['#8f7a58', '#b79a78', '#a9b07a']),
  // Muchas varas que salen del suelo casi sin ramificarse y forman una bola.
  copa: { perfil: 'esfera', radio: 0.64, base: 0.02, lobulos: 0, puntos: 300, finura: 20, hueco: 0.35, horqueta: conHorqueta(9, 0.04, 52, 0.15) },
  // Una hoja tan grande, con sus nervios horneados, se vería rayada: en la carta va lisa.
  hoja: { ...hojaH, varia: 0.3, cae: 0.45, dientes: [8, 0.1], pasos: 11, cara: 2, clase: CLASE.petalo, trans: 0.6, brillo: 0.2, col: ['#254a27', '#3f6b33'] },
  ramita: { hojas: 15, talla: 0.4, laterales: 3, sub: 0, madera: '#8aa35c', filo: 'opuesta', grueso: 0.012, punta: 0.15, fondo: 0.9 },
  follaje: { justo: true, carta: 0.27, cada: 0.13, madera: 0.015, max: 420, cuelga: 0.25, sombra: 0.3, mete: 0.45 },
  caduca: true, otono: ['#a3904a', '#7f6f34'],
  // Las cabezas siempre son de volumen: «desde» 9 apaga su retrato plano.
  flores: { n: 30, talla: 0.19, copa: 0, lejos: 0.2, arriba: 0.9, desde: 9, dibuja: (M, r) => bolaH(M, r, 1) },
  cuerpo(M, r, lod, E) {
    const verde = ['#2f6530', '#4a7f3c', '#689b4c'], viejo = ['#5f7a38', '#98943f', '#c9b45a']
    for (const [epoca, col] of [['flor', verde], ['fruto', viejo]]) {
      const s = semilla(5), B = E.brotes.filter((b) => b.p[1] > 0.12), n = (epoca === 'flor' ? [200, 74, 40] : [90, 40, 30])[lod]
      for (let i = 0; i < n; i++) { const b = B[floor(s() * B.length)], fuera = unidad([b.p[0], (b.p[1] - 0.45) * 0.8, b.p[2]]), o = suma(b.p, fuera, 0.04 + 0.11 * s()), g = s() * PI, l = entre(s, 0.1, 0.155) * [1, 1.15, 1.6][lod]; M.brota(epoca, 0.05 + 0.3 * s(), b.p, () => parH(M, s, lod, o, unidad(suma(fuera, [0, 1, 0], 0.7)), g, l, col, -0.05)) }
    }
    for (const [i, f] of E.flores.entries()) {
      const s = semilla(i * 131 + 9), encaje = i % 9 === 4, fuera = unidad([f.p[0], (f.p[1] - 0.35) * 0.9, f.p[2]]), d = unidad(suma(fuera, [0, 1, 0], 0.55)), k = entre(s, 0.16, 0.215) * (encaje ? 1.05 : 1) * [1, 1, 1.08][lod], p = suma(suma(f.p, fuera, 0.09), d, 0.03), t = s(), az = s() * 0.9, joven = s() < 0.12 ? 0.75 : 0.03, giro = s() * 6
      const tronquito = (c) => lod < 2 && M.tubo([[...f.p, 0.005], [...suma(p, d, -0.08), 0.0045], [...suma(p, d, -0.02), 0.0038]], lod ? 3 : 5, { col: c, dat: tallo() })
      M.brota('flor', az, f.p, () => {
        tronquito('#8aa35c')
        // Pares cruzados debajo de cada cabeza: son las hojas que más se ven.
        for (let j = 0; j < 2; j++) parH(M, s, lod, suma(p, d, -0.045 - j * 0.05), d, giro + j * PI * 0.5, entre(s, 0.115, 0.15) * (0.9 + j * 0.18) * (lod > 1 ? 1.3 : 1), verde, 0.02 - j * 0.15)
        M.con(coloca(p, d, s() * TAU, k), () => bolaH(M, semilla(i * 77 + 3), lod, { encaje, tono: t, joven }))
      })
      M.brota('fruto', az, f.p, () => { tronquito('#a08a5c'); M.con(coloca(p, d, giro, k * 0.9), () => bolaH(M, semilla(i * 77 + 3), lod, { encaje, tono: t, seca: true })) })
    }
  },
})
// Un pedazo de cabeza de encaje a su escala verdadera: una vistosa y, junto a ella, las fértiles diminutas.
const azulP = (k) => { const P = pinta({ base: '#eef0da', punta: ['#6f8fd6', '#8a8fd9'][k], veta: 0.22 }); return (u, v, az) => funde(P(u, limita(v * 1.5), az), '#4a63b0', 0.22 * pow(abs(u), 3) + 0.1 * pow(abs(sin(v * 19 + u * u * 5)), 9)) }
function ramoH(M, abre, r, fino) {
  const o = [0.02, -0.62, 0.06], ab = (x, y) => mezcla(x, y, abre), rabito = (p, g) => parte(M, 0, () => M.tubo([[...o, g * 1.3], [mezcla(o[0], p[0], 0.45), mezcla(o[1], p[1], 0.55), mezcla(o[2], p[2], 0.35), g], [...suma(p, [0, 1, 0], -0.04), g * 0.9], [...p, g * 1.1]], 8, { col: (u, v) => rampa(['#7f9a5c', '#8f9ab0', '#7f8fc8'], v), dat: tallo() }))
  parte(M, 0, () => M.tubo([[0.03, -0.95, 0.04, 0.03], [...suma(o, [0, 1, 0], 0.02), 0.024]], 12, { col: '#8aa35c', dat: tallo() }))
  // La vistosa: cuatro sépalos anchos que se enciman y un botoncito que casi nunca abre.
  const c = [-0.02, 0.1, -0.16]
  rabito(c, 0.011)
  for (let k = 0; k < 4; k++) { const a = k * (PI / 2) + 0.35 + (r() - 0.5) * 0.1; parte(M, 1, () => M.con(mira(suma(c, [cos(a) * 0.012, 0.004 + 0.008 * (k % 2), sin(a) * 0.012]), rumbo(a, ab(8, 83 - (k % 2) * 5)), ab(0.5, 1)), () => lamina(M, { largo: 0.37, ancho: 1.2, beta: [0.6, 0.38], cae: ab(-0.3, 0.2), copa: 0.12, pliegue: 0.08, onda: 0.03, pasos: 16, cara: 9, clase: CLASE.petalo, trans: 0.7, brillo: 0.2, varia: 0.08, pinta: (u, v, az) => funde('#cfdc9a', azulP(k % 2)(u, v, az), ab(0.15, 1)) }, r, { fino }))) }
  parte(M, 2, () => { M.con(coloca(suma(c, [0, 0.028, 0])), () => M.esfera(0.03, 14, { col: (u, v) => funde(rampa(['#8f9fd8', '#dfe4e6', '#c9d2ee'], v), '#6f7fc0', 0.5 * pow(abs(sin(u * PI * 5)), 12)), dat: [CLASE.petalo, 0.4, 0.45, 0.5] })) })
  // Las fértiles: ovario abajo, cinco pétalos, diez estambres largos y tres estilos.
  const F = [[-0.34, 0.03, 0.16, 1], [-0.13, 0.06, 0.3, 1], [0.13, 0.05, 0.25, 1], [0.35, 0.03, 0.14, 1], [0.02, 0.0, 0.43, 1], [-0.27, -0.02, 0.37, 0], [0.28, -0.02, 0.36, 0], [0.4, -0.02, -0.02, 0], [-0.42, -0.02, 0.0, 0], [0.16, -0.06, 0.47, 0]]
  for (const [x, y, z, abierta] of F) {
    const p = [x, y, z], d = unidad([x * 0.7, 1, z * 0.5]), b = ab(0.12, 1) * abierta
    rabito(p, 0.0075)
    M.con(coloca(p, d, r() * TAU), () => {
      parte(M, 4, () => M.torno(14, 6, (v, a) => [0.034 * pow(sin(PI * 0.5 * mezcla(0.15, 1, v)), 0.8) * (1 + 0.05 * cos(a * 10)), -0.045 + 0.05 * v], { voltea: true, col: (u, v) => rampa(['#8f9f78', '#8f9cc4'], v), dat: [CLASE.piel, 0.2, 0.4, 0.5] }))
      parte(M, 1, () => { for (let k = 0; k < 5; k++) M.con(mira([cos(k * TAU / 5) * 0.03, 0.002, sin(k * TAU / 5) * 0.03], rumbo(k * TAU / 5, 60), 1), () => lamina(M, { largo: 0.016, ancho: 0.9, beta: [0.3, 1], pasos: 3, cara: 2, col: ['#8f9f78', '#a8b4c8'], varia: 0 }, r)) })
      parte(M, 2, () => { for (let k = 0; k < 5; k++) { const a = (k + 0.5) * TAU / 5; M.con(mira([cos(a) * 0.018, 0.004, sin(a) * 0.018], rumbo(a, mezcla(16, 92, b)), 1), () => lamina(M, { largo: 0.072, ancho: 0.62, beta: [0.5, 0.75], cae: mezcla(-0.9, 0.35, b), copa: 0.5, pasos: 7, cara: 4, clase: CLASE.petalo, trans: 0.7, brillo: 0.25, varia: 0.05, pinta: pinta({ base: '#a9b6ea', punta: '#6a82d2' }) }, r, { fino: min(1.4, fino) })) } })
      parte(M, 3, () => { for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU, w = mezcla(6, k % 2 ? 24 : 38, b) * RAD, l = mezcla(0.045, k % 2 ? 0.155 : 0.135, b), e = [cos(a) * (0.012 + sin(w) * l), 0.006 + cos(w) * l, sin(a) * (0.012 + sin(w) * l)]; M.tubo([[cos(a) * 0.012, 0.004, sin(a) * 0.012, 0.0028], [e[0] * 0.55, e[1] * 0.6, e[2] * 0.55, 0.0024], [...e, 0.002]], 5, { col: '#aab4ea', dat: [CLASE.petalo, 0.5, 0.2, 0.5] }); M.con(coloca(e, [cos(a), 0.5, sin(a)], 0, [0.0075, 0.0095, 0.0075]), () => M.esfera(1, 7, { col: '#f3efd8', dat: [CLASE.polen, 0.1, 0.2, 0.5] })) } })
      parte(M, 4, () => { for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU + 0.5; M.tubo([[cos(a) * 0.006, 0.0, sin(a) * 0.006, 0.006], [cos(a) * 0.016, 0.03, sin(a) * 0.016, 0.005], [cos(a) * 0.03, 0.05, sin(a) * 0.03, 0.006], [cos(a) * 0.034, 0.053, sin(a) * 0.034, 0.002]], 6, { col: '#7f8fd0', dat: [CLASE.piel, 0.3, 0.4, 0.5] }) } })
    })
  }
}
// Copita seca con tres cuernos: los estilos. Entre ellos se abre y suelta semillas como polvo.
function copitaH(M, f, r, corte, fino, partes) {
  const c = fino < 0.6 ? 14 : 60
  M.torno(c, 16, (v, a) => { const k = v < 0.86 ? pow(sin(PI * 0.5 * mezcla(0.1, 1, v / 0.86)), 0.75) : 1 - (v - 0.86) * 3.3; return [0.27 * k * (1 + 0.05 * cos(a * 10) * (v < 0.86 ? 1 : 0)), -0.42 + 0.56 * min(1, v / 0.86) + (v > 0.86 ? 0.04 * sin(((v - 0.86) / 0.14) * PI * 0.5) : 0)] }, { voltea: true, col: (u, v) => funde(rampa(['#7a5c3c', '#8a6a48', '#a5845c'], v), '#4a3524', 0.4 * pow(0.5 - 0.5 * cos(u * TAU * 10), 2)), dat: [CLASE.tallo, 0, 0.2, 0.5] })
  for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + 0.2; M.con(mira([cos(a) * 0.255, 0.09, sin(a) * 0.255], rumbo(a, 46), 1), () => lamina(M, { largo: 0.1, ancho: 0.95, beta: [0.35, 1], cae: -0.3, pasos: 5, cara: 3, clase: CLASE.seco, col: ['#8a6a48', '#a88a60'], varia: 0.1 }, r)) }
  // Por el hueco entre los cuernos se asoman las semillas.
  M.con(coloca([0, 0.165, 0], [0, 1, 0], 0, [0.12, 0.012, 0.12]), () => M.esfera(1, 20, { col: '#3a2818', dat: [CLASE.seco, 0, 0, 0.5] }))
  for (let i = 0; i < 46; i++) { const q = 0.1 * sqrt(i / 46), a = i * DORADO; M.con(coloca([cos(a) * q, 0.178 + 0.012 * r(), sin(a) * q], [r() - 0.5, r() - 0.5, r() - 0.5], 0, [0.007, 0.016, 0.007]), () => M.esfera(1, 6, { col: rampa(['#8a5a2c', '#c08a4a'], r()), dat: [CLASE.piel, 0, 0.4, r()] })) }
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.55, C = cos(a), S = sin(a); M.tubo([[C * 0.11, 0.1, S * 0.11, 0.055], [C * 0.13, 0.2, S * 0.13, 0.042], [C * 0.19, 0.33, S * 0.19, 0.028], [C * 0.27, 0.42, S * 0.27, 0.024], [C * 0.31, 0.44, S * 0.31, 0.028], [C * 0.33, 0.438, S * 0.33, 0.006]], 12, { col: (u, v) => rampa(['#8a6a48', '#6d5034', '#54402a'], v), dat: tallo() }) }
  M.tubo([[0, -0.4, 0, 0.045], [0.02, -0.68, 0, 0.032]], 10, { col: '#8f7350', dat: tallo() })
  partes.push({ n: 'Tres estilos, como cuernitos', p: [cos(0.55) * 0.24, 0.39, sin(0.55) * 0.24] }, { n: 'Semillas finas como polvo', p: [0, 0.19, 0.03] }, { n: 'Cáliz pegado al ovario', p: [-0.16, -0.06, 0.2] })
}

// ---------- Peonía ----------
// Pétalo ancho, en cuchara, con la orilla mordida de forma irregular.
function petaloP(M, h, r, { fino = 1 } = {}) {
  const L = h.largo * (1 + (r() - 0.5) * 0.14), W = (h.ancho * L) / 2, az = r(), f = [r() * 6, r() * 6, r() * 6], c = (h.cae ?? 0) * PI * 0.5, nu = h.chico ? 3 : fino < 0.6 ? 4 : fino < 1.1 ? 6 : 16, nv = h.chico ? 3 : fino < 0.6 ? 5 : fino < 1.1 ? 7 : 18, m = h.muerde ?? 0.07, copa = h.copa ?? 0.35, arruga = h.onda ?? 0.05
  M.parche(nu, nv, (u, v) => {
    const s = u * 2 - 1, q = s * s, a = W * pow(sin(PI * 0.5 * mezcla(0.16, 1.28, pow(v, 0.85))), 1.05) * (1 - 0.1 * pow(v, 8)), orla = (0.13 * q + m * (0.55 + 0.45 * sin(s * 5 + f[0])) * pow(sin(s * 4.6 + f[1]), 2) + m * 0.22 * sin(s * 15 + f[2])) * pow(v, 5), y = L * (v - orla), t = c * limita(y / L), x = s * a * (1 - 0.18 * copa * q), z = copa * q * a * 0.75 + arruga * L * pow(v, 2.5) * (sin(s * 8 + f[1]) + 0.5 * sin(s * 19 + f[0])) * (0.35 + abs(s))
    return [x, y * (1 - (t * t) / 6) + z * sin(t), -y * t * 0.5 + z * cos(t)]
  }, { dat: [CLASE.petalo, 0.75, 0.25, az], col: (u, v) => h.pinta(u * 2 - 1, v, az) })
}
// Por planta: blanca, rosas y vino. Cada color lleva la base más cargada y la orilla más clara.
const COLP = [['#e58fb2', '#f6c6d6', '#d8688f'], ['#dd7fa6', '#f0adc6', '#c4507f'], ['#f3dfdc', '#fdf7f3', '#efc6cb'], ['#a0264c', '#c2456c', '#7a1739'], ['#e9a0bd', '#f9d5df', '#dd7a9d'],
  // Para el jardín van más cargados: el sol los aclara.
  ['#cf4f86', '#e88db1', '#b23a6e'], ['#d96a98', '#f0a9c4', '#c04a7c']]
const pintaP = (k) => { const P = pinta({ base: COLP[k][0], punta: COLP[k][1], garganta: COLP[k][2], veta: 0.16 }); return (u, v, az) => P(u, v, az) }
const aroP = (M, r, n, g, abre = 1, R = [0.055, 0.12], l0 = 0.13) => { for (let i = 0; i < n; i++) { const t = sqrt((i + 0.5) / n), a = i * DORADO, w = mezcla(3, mezcla(4, 46, t) + (r() - 0.5) * 14, abre) * RAD, q = mezcla(R[0], R[1], t) * mezcla(0.4, 1, abre), l = l0 * entre(r, 0.8, 1.12), e = [cos(a) * (q + sin(w) * l), cos(w) * l, sin(a) * (q + sin(w) * l)], d = unidad([cos(a) * sin(w) + (r() - 0.5) * 0.5, cos(w), sin(a) * sin(w) + (r() - 0.5) * 0.5]); M.tubo([[cos(a) * q, 0, sin(a) * q, 0.0035 * g], [cos(a) * (q + sin(w) * l * 0.45), cos(w) * l * 0.55, sin(a) * (q + sin(w) * l * 0.45), 0.003 * g], [...e, 0.0026 * g]], 4, { col: (u, v) => rampa(['#f3e6b8', '#f0c23b'], v), dat: [CLASE.petalo, 0.5, 0.2, 0.5] }); M.tubo([-1, -0.6, 0.6, 1].map((k) => [...suma(e, d, k * 0.021), (abs(k) > 0.9 ? 0.0022 : 0.0068) * g]), 5, { col: rampa(['#e9ad26', '#f6cf4c'], r()), dat: [CLASE.polen, 0.1, 0.2, r()] }) } }
// Carpelos sueltos, cada uno con su cresta rosada.
function carpelosP(M, r, n, abre, lados) {
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU + 0.4, C = cos(a), S = sin(a), k = mezcla(0.7, 1, abre); M.tubo([[C * 0.02, 0, S * 0.02, 0.012], [C * 0.034, 0.035 * k, S * 0.034, 0.029], [C * 0.036, 0.075 * k, S * 0.036, 0.024], [C * 0.034, 0.108 * k, S * 0.034, 0.011]], lados, { col: (u, v) => rampa(['#8fa85a', '#a8bd70', '#b7c682'], v), dat: [CLASE.piel, 0.2, 0.35, r()] }); M.tubo([[C * 0.03, 0.104 * k, S * 0.03, 0.009], [C * 0.042, 0.124 * k, S * 0.042, 0.014], [C * 0.062, 0.128 * k, S * 0.062, 0.012], [C * 0.076, 0.114 * k, S * 0.076, 0.004]], max(4, lados - 3), { col: '#d9748c', dat: [CLASE.polen, 0.3, 0.3, r()] }) }
}
// Flor de jardín, una unidad de ancho. tipo 0 sencilla, 1 doble, 2 botón.
function peoniaJ(M, r, tipo, k, lod, fino) {
  const P = pintaP(k), sepalos = () => { for (let i = 0; i < 4; i++) { const a = i * PI / 2 + r(); M.con(mira([cos(a) * 0.03, -0.05, sin(a) * 0.03], rumbo(a, tipo === 2 ? 34 : 92), 1), () => lamina(M, { largo: tipo === 2 ? 0.24 : 0.2, ancho: 0.8, beta: [0.5, 0.6], cae: tipo === 2 ? -0.75 : -0.35, copa: 0.3, pasos: 3, cara: 2, col: ['#5f7f42', '#8d9a5c'] }, r)) } }
  if (tipo === 2) { M.con(coloca([0, 0.1, 0], [0, 1, 0], 0, [0.145, 0.15, 0.145]), () => M.esfera(1, lod ? 6 : fino > 0.9 ? 18 : 9, { col: (u, v) => funde(rampa(['#7f9650', '#b5a57c', COLP[k][0]], limita(v * 1.25 - 0.1)), COLP[k][2], 0.45 * abs(sin(u * 14 + v * 5))), dat: [CLASE.petalo, 0.3, 0.3, 0.5] })); return lod || sepalos() }
  const c0 = funde(COLP[k][0], COLP[k][1], 0.35), c1 = funde(COLP[k][1], COLP[k][0], lod > 1 ? 0.55 : 0.2)
  if (lod) {
    const n = lod > 1 ? 7 : 11
    rueda(M, n, (i, v) => [v ? (i % 2 ? 0.5 : 0.42) : 0.06, v ? (i % 2 ? 0.17 : 0.24) : 0], (i, v) => (v ? c1 : c0))
    if (tipo) return rueda(M, lod > 1 ? 5 : 9, (i, v) => [v ? 0.33 : 0, v ? 0.24 - 0.05 * (i % 2) : 0.3], (i, v) => (v ? c1 : c0))
    return rueda(M, lod > 1 ? 4 : 8, (i, v) => [v ? 0.17 : 0, v ? 0.15 : 0.08], () => '#f0c23b', CLASE.polen)
  }
  sepalos()
  for (const [n, l, w, y, cae] of tipo ? [[8, 0.47, 88, 0, -0.3], [9, 0.43, 66, 0.01, -0.35], [9, 0.37, 46, 0.03, -0.25], [8, 0.31, 28, 0.05, 0.05], [5, 0.25, 10, 0.06, 0.2]] : [[5, 0.49, 82, 0, -0.34], [6, 0.46, 66, 0.01, -0.36]]) for (let i = 0; i < n; i++) { const a = ((i + y * 50) / n) * TAU + (r() - 0.5) * 0.35; M.con(mira([cos(a) * 0.04, y, sin(a) * 0.04], rumbo(a, w + (r() - 0.5) * 12), 1), () => petaloP(M, { largo: l, ancho: tipo ? 0.74 : 0.9, chico: tipo && fino < 0.9, cae, pinta: tipo ? (u, v, az) => P(u, limita(v * (0.6 + w / 160)), az) : P, muerde: tipo ? 0.14 : 0.07, onda: tipo ? 0.06 : 0.04 }, r, { fino })) }
  if (tipo) return
  // El aro de estambres es lo que distingue a la sencilla.
  const n = fino > 0.9 ? 60 : 30
  M.torno(9, 2, (v) => [mezcla(0.13, 0.03, v), mezcla(0.03, 0.055, v)], { col: '#d99a22', dat: [CLASE.polen, 0.1, 0.1, 0.5] })
  for (let i = 0; i < n; i++) { const a = i * DORADO, t = sqrt((i + 0.5) / n), q = mezcla(0.05, 0.1, t), w = mezcla(8, 50, t) * RAD, l = 0.13 * entre(r, 0.8, 1.15), o = [cos(a) * q, 0.02, sin(a) * q], e = [o[0] + cos(a) * sin(w) * l, 0.02 + cos(w) * l, o[2] + sin(a) * sin(w) * l]; pelo(M, e, o, 0.011, rampa(['#eab32c', '#f8d456'], r()), unidad([cos(a) * 0.4, 1, sin(a) * 0.4]), [CLASE.polen, 0.3, 0.1, r()]) }
  carpelosP(M, r, 3, 1, fino > 0.9 ? 7 : 4)
}
// Dos veces de tres en tres: el borde se ve liso y las hojitas terminan en punta larga.
const foliP = { largo: 1, ancho: 0.33, beta: [0.72, 1.15], pliegue: 0.24, cae: 0.28, varia: 0.14, col: ['#2f5a32', '#5a8a48'], brillo: 0.55, trans: 0.5, pasos: 3, cara: 2 }
function hojaP(M, r, { fino = 1, tres = false, col = foliP.col, detalle = false } = {}) {
  const palito = (a, b, g) => M.tubo([[...a, g], [...b, g * 0.75]], detalle ? 8 : 3, { col: detalle ? (u, v) => rampa(['#94645a', '#7c9450'], limita(v + 0.3)) : '#7f8a50', dat: tallo() }), h = { ...foliP, col, ...(detalle ? { pasos: 26, cara: 7, cae: 0.14, varia: 0.08, clase: CLASE.hoja } : 0) }
  const hojita = (p, a, l, parte = 0) => {
    M.con(coloca(p, [sin(a), cos(a), 0.04 + 0.1 * r()]), () => lamina(M, { ...h, largo: l }, r, { fino }))
    // La de la punta suele partirse en dos o tres.
    if (parte) for (const s of parte > 1 ? [-1, 1] : [1]) M.con(coloca(suma(p, [sin(a), cos(a), 0], l * 0.2), [sin(a + s * 0.5), cos(a + s * 0.5), 0.06]), () => lamina(M, { ...h, largo: l * 0.62, ancho: 0.3 }, r, { fino }))
  }
  const o = [0, 0.33, 0]
  palito([0, 0, 0], o, 0.011)
  for (const [a, k] of [[0, 1], [-1.02, 0.84], [1.02, 0.84]]) {
    const d = [sin(a), cos(a), 0], p = suma(o, d, tres ? 0.02 : 0.12 * k)
    if (!tres) palito(o, p, 0.0085)
    hojita(suma(p, d, tres ? 0 : 0.03), a, 0.42 * k, tres ? 0 : detalle ? (a ? 1 : 2) : a ? 0 : 1)
    if (!tres) for (const s of [-1, 1]) hojita(p, a + s * 0.8, 0.33 * k)
  }
}
function plantaP(M, r, op) {
  const { lod, carta, estudio } = op, giro = r() * TAU, s0 = floor(r() * 1e6), k0 = [5, 6, 2, 5, 3][((op.i || 0) + round((op.giro || 0) * 31)) % 5], n = estudio ? 8 : 4
  for (let k = 0; k < n; k++) {
    const r1 = semilla(s0 + k * 91), a = k * DORADO + giro, alto = entre(r1, 0.74, 0.93), en = arco(r1, [cos(a) * 0.03, 0, sin(a) * 0.03], rumbo(a, mezcla(4, estudio ? 30 : 24, (k + 0.5) / n)), alto, 0.08)
    if (lod !== 2) cana(M, en, carta ? 0.0095 : 0.0062, lod, (u, v) => rampa(['#8a4a44', '#94645a', '#7c9450', '#86a05a'], v), 0.7)
    for (let i = 0; i < 4 && lod !== 2; i++) {
      const t = mezcla(0.26, 0.9, i / 3), b = a + i * DORADO + r1() * 0.5, arriba = i > 2, l = mezcla(0.5, 0.27, t) * entre(r1, 0.9, 1.14) * (carta ? 1.1 : 1), w = mezcla(72, 52, t)
      M.con(mira(en(t), rumbo(b, w + (r1() - 0.5) * 16), l), () => {
        if (lod === 1) for (const [x, y, g, q] of [[0, 0.42, 0, 0.58], [-0.14, 0.4, -0.95, 0.52], [0.14, 0.4, 0.95, 0.52], [0, 0.4, -0.5, 0.46], [0, 0.4, 0.5, 0.46]]) foliolo(M, [x, y, 0], g, q, 0.085, rampa(foliP.col, r1()), r1(), CLASE.hoja, 0.03)
        else hojaP(M, r1, { fino: 1, tres: arriba, ...(carta ? { col: ['#35643a', '#5f8f4c'] } : 0) })
      })
    }
    // De cuatro tallos, dos en flor, un botón y uno que solo lleva hojas.
    const tipo = [0, 1, 2, -1, 0, 2, 1, 0][k], col = estudio ? 0 : k0, p = en(1), frente = estudio ? rumbo(PI * entre(r1, 0.25, 0.75), entre(r1, 34, 52)) : rumbo(r1() * TAU, tipo === 1 ? entre(r1, 24, 62) : entre(r1, 6, 42))
    if (tipo < 0) continue
    const talla = [0.155, 0.16, 0.13][tipo] * entre(r1, 0.92, 1.1) * [1, 1.03, 1.2][lod] || 0.15
    epoca(M, r1(), op, 'flor', p, () => { if (!carta) { if (!lod) M.tubo([[...p, 0.0045], [...suma(suma(p, frente, 0.03), [0, 1, 0], 0.03), 0.0042]], 5, { col: '#86a05a', dat: tallo() }); M.con(coloca(suma(suma(p, frente, 0.035), [0, 1, 0], 0.035), frente, r1() * TAU, talla), () => peoniaJ(M, r1, tipo, col, lod, estudio ? 1 : 0.5)) } })
    if (tipo !== 1) epoca(M, r1(), op, 'fruto', p, () => { if (!carta) M.con(coloca(suma(p, [0, 1, 0], 0.03), rumbo(a, 20), r1() * TAU, 0.088), () => (lod ? rueda(M, 8, (i, v) => [v ? (i % 2 ? 0.52 : 0.1) : 0, v ? (i % 2 ? 0.12 : 0.05) : -0.1], (i, v) => (v ? '#7a5a38' : '#2a221e'), CLASE.piel) : estrellaP(M, 0, r1, 0, 0.4, []))) })
  }
}
const peonia = hierba(0.84, 377, { n: 3, radio: 0.13, ancho: 1, abre: 18, dibujos: 2, sombra: 0.5 }, plantaP, { otono: ['#8a3d3a', '#9a5a3a'], detalle: 2.2 })
// Folículos abiertos en estrella: cada uno es un barquito que enseña sus semillas.
function estrellaP(M, f, r, corte, fino, partes) {
  const claro = fino < 0.6, n = 4, nu = claro ? 6 : 34, nv = claro ? 5 : 26, vira = claro ? coloca([0, 0, 0]) : coloca([0, -0.02, 0], [0.1, 0.62, 0.8]), q = rumbo(0.4 + TAU / 4, 62), w = rumbo(0.4, 62)
  // En la lámina la estrella se inclina hacia quien la mira, para enseñar lo de adentro.
  M.con(vira, () => {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + 0.4, d = rumbo(a, (claro ? 74 : 62) + 6 * r()), lado = unidad(cruz(d, [0, 1, 0])), alza = cruz(lado, d), L = 0.52, k = entre(r, 0.94, 1.06), eje = (t) => suma(suma([0, -0.16, 0], d, 0.05 + L * t * k), alza, 0.1 * sin(t * PI * 0.9) + 0.16 * pow(t, 5))
    const pared = (g) => (u, v) => { const abre = mezcla(0.45, 1.75, sin(PI * v)) * (claro ? 0.6 : 1), b = -PI / 2 + (u - 0.5) * (TAU - abre * 1.25), R = ((claro ? 0.11 : 0.135) * pow(sin(PI * mezcla(0.05, 0.985, pow(v, 0.9))), 0.62) + 0.004) * k - g, p = eje(v); return [0, 1, 2].map((j) => p[j] + lado[j] * cos(b) * R * 0.9 + alza[j] * sin(b) * R) }
    M.parche(nu, nv, pared(0), { voltea: false, col: (u, v) => funde(rampa(['#7f8a4c', '#8a6a42', '#6d4a30'], limita(v + 0.25 * sin(u * 21 + i))), '#4a3020', 0.25 * abs(sin(v * 31 + u * 7))), dat: [CLASE.piel, 0.05, 0.35, r()] })
    if (!claro) M.parche(nu, nv, pared(0.009), { voltea: true, col: (u, v) => rampa(['#c98a7a', '#d9a890', '#b5685f'], abs(u - 0.5) * 2), dat: [CLASE.piel, 0.15, 0.3, 0.5] })
    // Dos filas de semillas, pegadas a la orilla por donde se abrió.
    for (let j = 0; j < (claro ? 2 : 6); j++) { const v = mezcla(0.24, 0.8, j / (claro ? 1 : 5)), p = eje(v), s = j % 2 ? 1 : -1, g = claro ? 0.06 : 0.05; M.con(coloca(suma(suma(p, lado, s * 0.032), alza, 0.014), suma(alza, d, 0.3), 0, [g * 0.92, g, g * 0.92]), () => M.esfera(1, claro ? 5 : 20, { col: '#1c1a1f', dat: [CLASE.piel, 0, 1, r()] })) }
  }
  })
  if (claro) return
  M.con(vira, () => { for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 1.1; M.con(mira([cos(a) * 0.05, -0.24, sin(a) * 0.05], rumbo(a, 112), 1), () => lamina(M, { largo: 0.2, ancho: 0.75, beta: [0.5, 0.6], cae: 0.5, copa: 0.3, pasos: 12, cara: 6, clase: CLASE.seco, trans: 0.1, col: ['#7a5a3a', '#a08050'], varia: 0.2 }, r)) } M.tubo([[0, -0.15, 0, 0.07], [0, -0.22, 0, 0.06], [0, -0.3, 0, 0.045]], 14, { col: '#8a6a42', dat: tallo() }) })
  M.tubo([[0, 0, 0], [0, -0.28, 0]].map((p, i) => { const e = vira.elements; return [0, 1, 2].map((j) => e[j + 4] * (i ? -0.28 : -0.14) + e[j + 12]).concat(i ? 0.046 : 0.05) }).concat([[0, -0.36, -0.24, 0.036], [0.02, -0.72, -0.2, 0.034]]), 14, { col: (u, v) => rampa(['#8a6a42', '#8a7a4a', '#7c8a50'], v), dat: tallo() })
  const aqui = (p) => { const e = vira.elements; return [0, 1, 2].map((j) => e[j] * p[0] + e[j + 4] * p[1] + e[j + 8] * p[2] + e[j + 12]) }
  partes.push({ n: 'Folículo: se abre por un solo lado', p: aqui(suma([0, -0.22, 0], w, 0.42)) }, { n: 'Semillas negras y brillantes', p: aqui(suma([0, -0.03, 0], q, 0.3)) }, { n: 'Sépalos secos', p: aqui([0.16, -0.28, 0.1]) })
}

// ---------- Narciso ----------
// Trompeta: nace entre los tépalos y los estambres. Mide lo mismo que ellos y su boca va rizada.
const trompeta = (M, f, lados, pasos, k = 1) => M.parche(lados, pasos, (u, v) => {
  const a = u * TAU, q = pow(v, 5), R = (mezcla(0.098, 0.142, pow(v, 0.8)) + q * 0.062) * k * (1 + q * (0.07 * cos(a * 6 + f) + (lados > 20 ? 0.075 * sin(a * 21 + f * 3) + 0.03 * sin(a * 33 + f) : 0.05 * sin(a * 5))))
  return [cos(a) * R, 0.43 * v + 0.022 * q * sin(a * 6 + f * 2), sin(a) * R]
}, { cierra: true, voltea: true, dat: [CLASE.petalo, 0.9, 0.2, 0.6], uv: (u, v) => [(u * 6) % 1, v], col: (u, v) => funde(rampa(['#eebb1c', '#f8c81e', '#fdd532', '#fcc81c'], v), '#dd9d08', 0.2 * pow(abs(cos(u * PI * 6)), 9) * (1 - v)) })
const pintaN = pinta({ base: '#f0e078', punta: '#faf0a0', garganta: '#d6d470', veta: 0.14 })
function tepalosN(M, r, abre, fino) {
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + PI / 6 + (r() - 0.5) * 0.14, dentro = i % 2, w = mezcla(5, (dentro ? 74 : 82) + (r() - 0.5) * 9, abre); M.con(petalo(a, w * RAD, 0.085, dentro ? 0.008 : 0, 1, (r() - 0.5) * 0.55 * abre), () => lamina(M, { largo: 0.395, ancho: dentro ? 0.56 : 0.66, beta: [0.44, 0.5], cae: mezcla(-0.22, 0.12, abre), copa: 0.18, pliegue: 0.14, onda: 0.045, pasos: fino < 0.6 ? 7 : 15, cara: fino < 0.6 ? 2 : 6, clase: CLASE.petalo, trans: 0.75, brillo: 0.2, varia: 0.1, pinta: pintaN }, r, { fino })) }
}
// Tubo verde amarillo y ovario detrás de la flor.
const detrasN = (M, lados) => { M.torno(lados, lados > 12 ? 8 : 3, (v) => [mezcla(0.044, 0.1, pow(v, 1.7)), -0.19 + 0.195 * v], { voltea: true, col: (u, v) => rampa(['#8fb05a', '#c9cf74', '#e9e08a'], v), dat: [CLASE.petalo, 0.4, 0.3, 0.5] }); M.torno(lados, lados > 12 ? 10 : 4, (v, a) => [0.054 * pow(sin(PI * mezcla(0.1, 0.86, v)), 0.6) * (1 + 0.06 * cos(a * 3)), -0.31 + 0.125 * v], { voltea: true, col: '#6f9a4c', dat: [CLASE.piel, 0.15, 0.45, 0.5] }) }
function narcisoJ(M, r, lod, fino) {
  if (lod) {
    const c = lod > 1 ? ['#fbe98a', '#f3d858'] : ['#f9ee9e', '#eadf84']
    rueda(M, lod > 1 ? 6 : 12, (i, v) => [v ? (lod < 2 && i % 2 ? 0.22 : 0.48) : 0.08, v ? 0.07 : 0], (i, v) => c[v ? 0 : 1])
    return rueda(M, lod > 1 ? 4 : 7, (i, v) => [v ? 0.2 : 0.11, v ? 0.42 : 0.02], (i, v) => (v ? '#ffc814' : '#e6ab10'))
  }
  tepalosN(M, r, 1, fino)
  detrasN(M, fino > 0.9 ? 14 : 6)
  trompeta(M, r() * 6, fino > 0.9 ? 30 : 15, fino > 0.9 ? 10 : 6)
  rueda(M, 5, (i, v) => [v ? 0.07 : 0, v ? 0.2 : 0.29], (i, v) => (v ? '#b98a12' : '#e8c04a'), CLASE.polen)
}
const cintaN = { ...L0, ancho: 0.05, beta: [0.16, 0.2], cae: 0.2, pliegue: 0.3, onda: 0.004, clase: CLASE.paralela, trans: 0.5, brillo: 0.3, col: ['#557a60', '#7c9d80', '#8fae8c'], pasos: 6, cara: 2 }
function plantaN(M, r, op) {
  const { lod, carta, estudio } = op, giro = r() * TAU, n = carta ? 5 : 3 + floor(r() * 1.7)
  if (!lod || carta) for (let i = 0; i < n; i++) { const a = giro + i * 2.1 + (r() - 0.5) * 0.7, l = entre(r, 0.66, 0.96); M.con(mira([cos(a) * 0.016, 0, sin(a) * 0.016], rumbo(a, entre(r, 3, carta ? 17 : 15)), l), () => lamina(M, { ...cintaN, ancho: carta ? 0.085 : 0.05, cae: entre(r, 0.1, 0.45), ...(estudio ? { pasos: 16, cara: 4 } : 0) }, r, { fino: 1 })) }
  const s = floor(r() * 1e6), seca = r() < 0.5
  const vara1 = (r1, alto, w, fruto) => {
    const en = arco(r1, [0.008, 0, 0.005], rumbo(r1() * TAU, w), alto, 0.05), p = en(1)
    if (lod !== 2) cana(M, en, carta ? 0.014 : 0.0092, lod, (u, v) => rampa(fruto ? ['#8a9a5c', '#a3a86a'] : ['#6f8f60', '#7f9f6a', '#8fae6c'], v), 0.82)
    return p
  }
  epoca(M, r(), op, 'flor', [0, 0.05, 0], () => {
    const r1 = semilla(s), p = vara1(r1, entre(r1, 0.8, 0.98), 4, false)
    if (carta) return
    // Todas miran más o menos al mismo rumbo, de lado o un poco hacia abajo.
    const a = estudio ? PI * 0.34 : (op.giro || 0) + 0.9 + (r1() - 0.5) * 0.95, d = rumbo(a, entre(r1, 78, 102)), o = suma(suma(p, [0, 1, 0], 0.038), d, 0.078), k = entre(r1, 0.172, 0.198)
    if (lod < 2) M.tubo([[...p, 0.0078], [...suma(suma(p, [0, 1, 0], 0.03), d, 0.006), 0.0068], [...suma(suma(p, [0, 1, 0], 0.04), d, 0.03), 0.0066]], lod ? 3 : 6, { col: '#86a862', dat: tallo() })
    // Espata: la funda seca que cuidó al botón se queda pegada al cuello.
    if (!lod) M.con(mira(suma(p, [0, 1, 0], -0.004), unidad([-d[0] * 0.5 + d[2] * 0.4, 1, -d[2] * 0.5 - d[0] * 0.4]), 0.115), () => lamina(M, { largo: 1, ancho: 0.34, beta: [0.35, 0.9], cae: -0.5, copa: 0.7, pasos: 5, cara: estudio ? 4 : 2, clase: CLASE.seco, trans: 0.7, brillo: 0.15, varia: 0.1, col: ['#a98f60', '#d9c69c'] }, r1))
    M.con(coloca(o, d, r1() * TAU, k * [1, 1.06, 1.5][lod]), () => narcisoJ(M, r1, lod, estudio ? 1 : 0.5))
  })
  if (seca || op.estudio) epoca(M, r(), op, 'fruto', [0, 0.05, 0], () => { if (op.estudio && op.flor) return; const r1 = semilla(s + 5), p = vara1(r1, entre(r1, 0.6, 0.8), entre(r1, 14, 40), true); if (!carta) M.con(coloca(suma(p, [0, 1, 0], 0.03), [0.2, 1, 0], 0, [0.03, 0.042, 0.03]), () => M.esfera(1, lod ? 4 : 8, { col: ['#7f9a4c', '#a3a05c'][floor(r1() * 2)], dat: [CLASE.piel, 0.1, 0.3, 0.5] })) })
}
const narciso = hierba(0.37, 369, { n: 12, radio: 0.23, ancho: 0.62, abre: 7, dibujos: 2, sombra: 0.6 }, plantaN)

// ---------- Pensamiento ----------
// [de arriba, su orilla, de enfrente, su orilla, mancha]
const CARAS = [['#3f2176', '#6a44ac', '#efb614', '#fad44a', '#2a1740'], ['#6f1830', '#a33c58', '#861f3b', '#b64a68', '#23090f'], ['#3a50a6', '#6d80cc', '#4259b0', '#7f92d6', '#1a1440'], ['#eeb712', '#fad548', '#efb614', '#fbd84e', '#3a1526'], ['#ebe8dc', '#faf9f2', '#efece0', '#fcfbf5', '#37195a']]
// Pétalo de abanico. cual: 0 los de arriba, 1 los de los lados, 2 el de abajo.
function petaloV(M, r, L, W, cual, cara, { fino = 1, copa = 0.1, lod = 0 } = {}) {
  const f = r() * 6, g = r() * 6, c = CARAS[cara], az = r(), base = tono(c[cual ? 2 : 0]), orla = tono(c[cual ? 3 : 1]), mancha = tono(c[4]), ojo = tono('#f6b91a'), nu = lod ? 2 : fino < 1 ? 6 : 46, nv = lod ? 3 : fino < 1 ? 6 : 30
  M.parche(nu, nv, (u, v) => {
    const s = u * 2 - 1, q = s * s, a = (W / 2) * pow(sin(PI * mezcla(0.07, 0.88, pow(v, 0.72))), 0.72) * (1 + 0.03 * sin(v * 9 + f)), muesca = cual === 2 ? 0.07 * pow(max(0, 1 - abs(s) * 2.6), 1.5) : 0, y = L * (v * (1 - (0.2 * q + muesca + 0.022 * sin(s * 7 + f) + 0.01 * sin(s * 19 + g)) * pow(v, 4)))
    return [s * a, y, copa * q * a + 0.035 * L * pow(v, 2) * (sin(s * 4.5 + g) + 0.5 * sin(s * 11 + f)) - 0.05 * L * v * v]
  }, { dat: [CLASE.petalo, 0.6, 0.3, az], col: (u, v) => {
    const s = u * 2 - 1, d = v * (1 - 0.12 * s * s)
    let k = funde(base, orla, pow(limita((d - 0.45) / 0.55), 1.5) * 0.9 + 0.1 * abs(s))
    k = funde(k, mancha, 0.13 * pow(abs(sin(s * 15 + f)), 5) * (1 - d))
    if (!cual) return k
    // La mancha acaba en rayas, no en un círculo parejo.
    const borde = (cual === 2 ? 0.56 : 0.6) - 0.16 * s * s + (fino < 1 ? 0 : 0.05 * sin(s * 13 + f) + 0.035 * sin(s * 29 + g)), raya = pow(abs(cos(s * 16 + (cual === 2 ? 0 : f))), 7)
    k = funde(k, mancha, max(suave(borde + 0.05, borde - 0.06, d), fino < 1 ? 0 : raya * 0.85 * suave(borde + 0.24, borde, d)))
    const o = fino < 1 ? 0.12 : cual === 2 ? 0.27 : 0.16
    return funde(k, ojo, suave(o + 0.06, o - 0.03, d + 0.03 * sin(s * 9)) * (1 - (fino < 1 ? 0 : 0.75 * raya * suave(0.06, 0.15, d))))
  } })
}
// La flor ve hacia +Y y su parte de arriba es -Z.
function caraV(M, r, cara, { abre = 1, fino = 1, lod = 0 } = {}) {
  const P = (grados, w, y, l, a, cual) => M.con(mira([cos(grados * RAD) * 0.03, y, sin(grados * RAD) * 0.03], rumbo(grados * RAD, mezcla(4 + cual * 3, w, abre)), 1), () => petaloV(M, r, l * mezcla(0.72, 1, abre), a * mezcla(0.5, 1, abre), cual, cara, { fino, lod, copa: mezcla(0.6, 0.1, abre) }))
  const b = (r() - 0.5) * 8
  P(-62 + b, 96, -0.022, 0.5, 0.56, 0); P(-119 + b, 93, -0.012, 0.5, 0.56, 0)
  P(13 + b * 0.5, 86, 0.006, 0.44, 0.5, 1); P(167 + b * 0.5, 88, 0.01, 0.44, 0.5, 1)
  P(90, 82, 0, 0.47, 0.66, 2)
}
const espolonV = (M, lados, g = 1) => M.tubo([[0, -0.005, 0.03, 0.045 * g], [0, -0.07, 0.02, 0.036 * g], [0, -0.14, 0, 0.03 * g], [0, -0.185, -0.018, 0.027 * g], [0, -0.2, -0.026, 0.008]], lados, { col: (u, v) => rampa(['#c9c07a', '#a58cb0', '#8a6aa0'], v), dat: [CLASE.petalo, 0.4, 0.4, 0.5] })
// Sépalos con orejita: la hoja sigue un poco para atrás, más allá de donde se pega.
function sepalosV(M, r, abre, fino) {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU - PI / 2, o = [cos(a) * 0.045, -0.055, sin(a) * 0.045], h = { ancho: 0.34, beta: [0.34, 0.85], copa: 0.2, pasos: fino < 1 ? 2 : 14, cara: fino < 1 ? 1 : 6, clase: CLASE.hoja, trans: 0.4, brillo: 0.35, col: ['#5f8a42', '#86ad5c'], varia: 0.08 }
    M.con(mira(o, rumbo(a, mezcla(16, 84, abre)), 1), () => lamina(M, { ...h, largo: 0.3, cae: 0.1 }, r, { fino }))
    M.con(mira(o, rumbo(a, mezcla(150, 128, abre)), 1), () => lamina(M, { ...h, largo: 0.105, ancho: 0.85, beta: [0.5, 0.25] }, r, { fino }))
  }
}
function pensamientoJ(M, r, cara, lod, fino) {
  if (lod > 1) { const c = CARAS[cara].map((x) => tono(x)); for (const [g, l, w, i] of [[-62, 0.52, 0.3, 0], [-118, 0.52, 0.3, 0], [14, 0.47, 0.26, 2], [166, 0.47, 0.26, 2], [90, 0.5, 0.34, 2]]) petalito(M, g * RAD, l, w, c[i ? 4 : 0], c[i ? 2 : 0], i ? 0.05 : -0.04); return }
  caraV(M, r, cara, { lod, fino })
  rueda(M, 5, (i, v) => [v ? 0.062 : 0, v ? 0.02 : 0.045], (i, v) => (v ? '#f6b91a' : '#dfd04a'), CLASE.polen)
  if (lod) return
  espolonV(M, 4); sepalosV(M, r, 1, fino)
}
const hojaV = { ...L0, ancho: 0.56, beta: [0.62, 0.55], lobulos: [6, 0.1], pliegue: 0.18, onda: 0.02, cae: 0.28, col: ['#39682f', '#649448'], brillo: 0.5, trans: 0.55, peciolo: 0.62, grueso: 0.03, nervio: '#9dbb76', varia: 0.14 }
// Estípula: una tira central y dientes largos a los lados, como plumita.
const estipulaV = (M, r, l, fino) => { for (const [y, g, k] of fino < 1 ? [[0, 0, 1], [0.1, -0.8, 0.5], [0.1, 0.8, 0.5]] : [[0, 0, 1], [0.04, -0.95, 0.42], [0.04, 0.95, 0.42], [0.16, -0.85, 0.44], [0.16, 0.85, 0.44], [0.3, -0.7, 0.4], [0.3, 0.7, 0.4]]) M.con(coloca([sin(g) * 0.02, y * l, 0], [sin(g), cos(g), 0.08]), () => lamina(M, { largo: l * k, ancho: g ? 0.24 : 0.25, beta: [0.5, 0.75], pliegue: 0.15, pasos: fino < 1 ? 2 : 12, cara: fino < 1 ? 1 : 5, clase: CLASE.hoja, trans: 0.5, brillo: 0.4, varia: 0.1, col: ['#4f7f3a', '#78a452'] }, r)) }
function plantaV(M, r, op) {
  const { lod, carta, estudio } = op, giro = r() * TAU, s0 = floor(r() * 1e6), cara = estudio ? 0 : [0, 3, 2, 1, 4][((op.i || 0) + round((op.giro || 0) * 31)) % 5], ramas = carta ? 9 : 7
  for (let k = 0; k < ramas; k++) {
    const r1 = semilla(s0 + k * 67), a = k * DORADO + giro, w = mezcla(10, 66, sqrt((k + 0.4) / ramas)), l = entre(r1, 0.5, 0.66), en0 = arco(r1, [cos(a) * 0.03, 0, sin(a) * 0.03], rumbo(a, w), l, 0.05), en = (t) => suma(en0(t), [0, 1, 0], 0.16 * (w / 66) * t * t)
    if (lod !== 2) cana(M, en, carta ? 0.018 : 0.013, lod, (u, v) => rampa(['#6f8f4c', '#86a862'], v), 0.8)
    const n = carta ? 9 : estudio ? 8 : 6
    for (let i = 0; i < n && lod !== 2; i++) {
      const t = mezcla(0.14, 1, i / (n - 1)), b = a + i * DORADO + r1(), d = rumbo(b, mezcla(80, 30, t) + (r1() - 0.5) * 24), q = entre(r1, 0.3, 0.42) * (carta ? 1.12 : 1) * mezcla(1, 0.8, pow(t, 4)), p = en(t)
      if (lod) { M.con(mira(suma(p, d, q * 0.35), d, q * 0.72), () => rombo(M, 0.44, 1, rampa(hojaV.col, r1()), -0.08)); continue }
      M.con(mira(p, d, q), () => hoja(M, { ...hojaV, ancho: mezcla(0.7, 0.46, t), pasos: estudio ? 22 : 6, cara: 2, ...(carta ? { lobulos: 0, grueso: 0.05 } : 0) }, r1, { fino: 1 }))
      if (i % 3 === 1) for (const s of [-1, 1]) M.con(mira(p, rumbo(b + s * 0.9, 50), 1), () => estipulaV(M, r1, 0.13, 0.5))
    }
    // Una flor por rabito; casi todas ven hacia la luz.
    if (k > 5) continue
    const fruto = k === 3, o = en(0.55), alto = fruto ? entre(r1, 0.55, 0.72) : entre(r1, 0.74, 1.02), b = estudio ? PI * entre(r1, 0.35, 0.65) : 1 - (op.giro || 0) + (r1() - 0.5) * 1.5, d = rumbo(b, fruto ? 130 : entre(r1, 46, 74)), c = [mezcla(o[0], cos(a) * 0.5, 0.6) * (estudio ? 1.15 : 0.9), alto, mezcla(o[2], sin(a) * 0.5, 0.6) * (estudio ? 1.15 : 0.9)], at = suma(c, d, -0.07)
    epoca(M, r1(), op, fruto ? 'fruto' : 'flor', o, () => {
      // El rabito llega por atrás y se dobla en gancho.
      if (lod < 2) M.tubo([[...o, 0.0105], [mezcla(o[0], at[0], 0.55), mezcla(o[1], c[1], 0.6), mezcla(o[2], at[2], 0.55), 0.0095], [...suma(suma(at, d, -0.05), [0, 1, 0], 0.015), 0.009], [...suma(suma(at, d, -0.02), [0, 1, 0], 0.045), 0.009], [...suma(at, d, 0.03), 0.0095]].map((p) => (carta ? [p[0], p[1], p[2], p[3] * 1.3] : p)), lod ? 3 : 5, { col: '#8aab5e', dat: tallo() })
      if (carta) return
      if (fruto) return M.con(coloca(c, d, 0, [0.07, 0.11, 0.07]), () => M.esfera(1, lod ? 4 : 8, { col: '#9aa95e', dat: [CLASE.piel, 0.1, 0.4, 0.5] }))
      M.con(mira(c, d, entre(r1, 0.3, 0.36) * [1, 1.05, 1.45][lod]), () => M.con(coloca([0, 0, 0], [0, 1, 0], PI + (r1() - 0.5) * 0.5), () => pensamientoJ(M, r1, cara, lod, estudio ? 1 : 0.5)))
    })
  }
}
const pensamiento = hierba(0.19, 371, { n: 3, radio: 0.15, ancho: 1.35, abre: 6, dibujos: 2, sombra: 0.5 }, plantaV, { detalle: 2.2 })
// La cápsula abierta: tres barquitos en estrella con las semillas formadas.
function barquitosV(M, f, r, corte, fino, partes) {
  const vira = coloca([0, 0.02, 0], [0.12, 0.6, 0.8]), L = 0.56, n = 46, dir = [0, 1, 2].map((i) => rumbo((i / 3) * TAU + 0.55, 70))
  const sitio = (i, t, lado, sube) => { const d = dir[i], x = unidad(cruz(d, [0, 1, 0])), z = cruz(x, d); return [0, 1, 2].map((j) => d[j] * (0.03 + L * t) + x[j] * lado + z[j] * (sube + 0.16 * pow(t, 2.4))) }
  const perfil = (t) => 0.135 * pow(sin(PI * mezcla(0.06, 0.97, pow(t, 0.85))), 0.65)
  M.con(vira, () => {
    for (let i = 0; i < 3; i++) {
      // Casco del barquito: orillas que se van cerrando y por eso exprimen las semillas.
      const casco = (g) => (u, v) => { const b = PI * mezcla(1.02, -0.02, u), R = perfil(v) - g; return sitio(i, v, cos(b) * R, -sin(b) * R * 0.95 + 0.03) }
      M.parche(n, 30, casco(0), { voltea: true, col: (u, v) => funde(rampa(['#8f9a54', '#b3a866', '#cdb87c'], limita(v + 0.14 * sin(u * 18 + i * 2))), '#6f6a3a', 0.3 * pow(abs(sin(u * PI * 7)), 10)), dat: [CLASE.piel, 0.15, 0.35, r()] })
      M.parche(n, 30, casco(0.011), { voltea: false, col: (u, v) => rampa(['#efe2b0', '#dcca90'], abs(u - 0.5) * 2), dat: [CLASE.piel, 0.25, 0.35, 0.5] })
      M.parche(1, 30, (u, v) => casco(u * 0.011)(0, v), { voltea: true, col: '#d9c890', dat: [CLASE.piel, 0.2, 0.3, 0.5] }); M.parche(1, 30, (u, v) => casco(u * 0.011)(1, v), { voltea: false, col: '#d9c890', dat: [CLASE.piel, 0.2, 0.3, 0.5] })
      for (const fila of [-1, 0, 1]) for (let j = 0; j < (fila ? 6 : 7); j++) { const t = mezcla(0.2, 0.84, (j + (fila ? 0.5 : 0)) / 6.5), R = perfil(t) - 0.02, k = 0.036 * entre(r, 0.92, 1.08); if (j === 3 && fila === 1 && i === 1) continue; M.con(coloca(sitio(i, t, fila * R * 0.55, -R * (fila ? 0.42 : 0.62) + 0.045), dir[i], 0, [k * 0.8, k * 1.15, k * 0.8]), () => M.esfera(1, 12, { col: (u, v) => rampa(['#8f6a34', '#b58a4c', '#c99f5e'], limita(v * 1.3 - 0.05 + 0.1 * r())), dat: [CLASE.piel, 0.05, 0.85, r()] })) }
    }
    // El cáliz con sus orejitas se queda hasta el final.
    M.con(coloca([0, 0.02, 0], [0, 1, 0], 0.3, 0.82), () => sepalosV(M, r, 1, 1))
    M.tubo([[0, 0.02, 0, 0.05], [0, -0.04, 0, 0.052], [0, -0.12, 0, 0.03]], 14, { col: '#8aa35a', dat: tallo() })
  })
  const e = vira.elements, aqui = (p) => [0, 1, 2].map((j) => e[j] * p[0] + e[j + 4] * p[1] + e[j + 8] * p[2] + e[j + 12])
  M.tubo([[...aqui([0, -0.08, 0]), 0.032], [...aqui([0, -0.16, 0]), 0.028], [0, -0.3, -0.2, 0.026], [0.02, -0.72, -0.18, 0.026]], 12, { col: (u, v) => rampa(['#8aa35a', '#9aaa62'], v), dat: tallo() })
  partes.push({ n: 'Barquito: una de las tres partes', p: aqui(sitio(0, 0.72, 0.1, 0.01)) }, { n: 'Semillas en filas', p: aqui(sitio(1, 0.45, 0, 0.02)) }, { n: 'Sépalos con orejitas', p: aqui([cos(-PI / 2 + TAU * 0.4 - 0.3) * 0.22, 0, sin(-PI / 2 + TAU * 0.4 - 0.3) * 0.22]) })
}

// ---------- Sensitiva ----------
const MORADO = ['#67404a', '#7a5040', '#85704a'], VERDES = ['#4a8040', '#659e50']
// Hojita angosta con la base chueca: el nervio no va por el centro.
function hojitaS(M, L, W, lado, col, { nu = 1, nv = 3, alza = 0 } = {}) {
  const c = tono(col), orla = tono('#a45a50'), claro = tono('#9cc07c')
  M.parche(nu * 2, nv, (u, v) => { const s = u * 2 - 1, a = W * pow(sin(PI * mezcla(0.1, 0.93, pow(v, 0.9))), 0.55) * (s * lado > 0 ? 0.56 : 0.44); return [s * a, v * L, abs(s) * W * 0.14 + alza * v * v * L] }, { dat: [CLASE.hoja, 0.6, 0.35, 0.5], col: (u, v) => { const s = abs(u * 2 - 1); return nu > 2 ? funde(funde(c, claro, 0.7 * suave(0.1, 0, abs(u * 2 - 1 + 0.12 * lado)) + 0.16 * pow(abs(sin(v * 26 + s * 5)), 6)), orla, 0.75 * suave(0.84, 1, s)) : funde(c, orla, 0.16 * s) } })
}
// Coloca algo que crece hacia d dentro del plano de la hoja, con la cara hacia +Z.
function enPlano(p, d, k = 1) { const y = unidad(d), x = unidad(cruz(y, [0, 0, 1])), z = cruz(x, y), m = coloca([0, 0, 0]); return m.set(x[0] * k, y[0] * k, z[0] * k, p[0], x[1] * k, y[1] * k, z[1] * k, p[1], x[2] * k, y[2] * k, z[2] * k, p[2], 0, 0, 0, 1) }
// Un peine: eje y pares de hojitas. cierre 0 abierto, 1 plegado hacia la punta y cara con cara.
function pinnaS(M, r, n, L, ancho, { cierre = 0, modo = 0, col = VERDES, lejos } = {}) {
  const eje = (t) => [0, L * t, (modo > 1 ? -0.05 : -0.14) * L * t * t]
  if (!lejos) M.tubo([0, 0.5, 1].map((t) => [...eje(t), (modo > 1 ? 0.0075 : 0.008) * mezcla(1, 0.5, t) * (modo === 1 ? 1.5 : 1)]), modo > 1 ? 10 : 3, { col: modo > 1 ? '#a06a55' : '#8f7a50', dat: tallo() })
  for (let i = 0; i < n; i++) {
    const t = mezcla(0.05, 0.985, i / (n - 1)), q = typeof cierre === 'function' ? cierre(t) : cierre, l = ancho * pow(sin(PI * mezcla(0.2, 0.86, t)), 0.5) * entre(r, 0.95, 1.05)
    for (const s of [-1, 1]) {
      const g = mezcla(1.32, 0.3, q) * s, k = q * 1.35, d = unidad([sin(g) * cos(k) * 1, cos(g), sin(k) * abs(sin(mezcla(1.2, 0.9, q)))]), c = rampa(col, r()), x = unidad([cos(g), -sin(g) * 0.6, 0])
      if (modo > 1) { M.con(coloca(suma(eje(t), d, 0.006), d, 0, [0.0062, 0.0095, 0.0062]), () => M.esfera(1, 8, { col: '#b5876e', dat: [CLASE.piel, 0.1, 0.4, 0.5] })); M.con(enPlano(suma(eje(t), d, 0.01), d), () => M.con(coloca([0, 0, 0], [0, 1, 0], -s * q * 1.3), () => hojitaS(M, l, L / n * 0.84, -s, c, { nu: 4, nv: 10, alza: -0.05 * (1 - q) }))) }
      // De cerca en el jardín cada hojita es un rombo: son miles.
      else { const w = (L / n) * (modo ? 0.6 : 0.36), p = eje(t), m = suma(p, d, l * 0.5), e = suma(p, d, l), a = suma(suma(m, x, w), d, l * 0.12), b = suma(suma(m, x, -w), d, -l * 0.12), z = unidad(cruz(x, d)), nn = z[2] < 0 ? z.map((v) => -v) : z; cara4(M, [p, a, e, b], nn, c, r()) }
    }
  }
}
// Cuatro puntas, dos triángulos.
function cara4(M, P, n, c, az, clase = CLASE.hoja) {
  const e = M.m.elements, k = M.n, N = unidad([0, 1, 2].map((i) => e[i] * n[0] + e[i + 4] * n[1] + e[i + 8] * n[2])), C = typeof c === 'string' ? tono(c) : c
  P.forEach((p, i) => { M.pos.push(...[0, 1, 2].map((j) => e[j] * p[0] + e[j + 4] * p[1] + e[j + 8] * p[2] + e[j + 12])); M.nor.push(...N); M.uv.push([0.5, 1, 0.5, 0][i], [0, 0.5, 1, 0.5][i]); M.col.push(...C); M.dat.push(clase, 0.6, 0.35, az); M.ver.push(M.verticilo) })
  M.idx.push(k, k + 1, k + 2, k, k + 2, k + 3)
}
// Hoja completa: palito con su bisagra y las pinnas que salen juntas de la punta, como dedos. Mide 1.
function hojaS(M, r, { pares = 2, n = 15, cierre = 0, modo = 0, col = VERDES, palito = 0.36, lejos } = {}) {
  const g = modo > 1 ? 1 : 1.25, fin = [0, palito, 0]
  M.tubo(modo > 1 ? [[0, 0, 0, 0.021 * g], [0, 0.045, 0, 0.021 * g], [0, 0.07, 0, 0.012 * g], [0, palito * 0.6, 0, 0.0105 * g], [...fin, 0.012 * g]] : [[0, 0, 0, 0.02 * g], [...fin, 0.012 * g]], modo > 1 ? 14 : 3, { col: (u, v) => rampa(['#b5876e', '#a06a55', '#9a7a55'], v * 1.4), dat: tallo() })
  for (let j = 0; j < pares; j++) for (const s of [-1, 1]) {
    const a = s * (pares > 1 ? [0.24, 0.86][j] : 0.42) * mezcla(1, 0.45, cierre === 1 ? 1 : 0), L = (pares > 1 ? [0.63, 0.55][j] : 0.63) * entre(r, 0.95, 1.05)
    M.con(enPlano([0, palito - 0.008 * j, 0], [sin(a), cos(a), 0.03 + 0.05 * r()]), () => { if (modo > 1) M.con(coloca([0, 0.012, 0], [0, 1, 0], 0, [0.017, 0.026, 0.017]), () => M.esfera(1, 12, { col: '#b5876e', dat: [CLASE.piel, 0.1, 0.4, 0.5] })); pinnaS(M, r, n, L, modo > 1 ? 0.125 : 0.14, { cierre: typeof cierre === 'function' ? (t) => cierre(t, j, s) : cierre, modo, col, lejos }) })
  }
}
// Pompón: lo que se ve son estambres, no pétalos. Una unidad de ancho.
function pomponS(M, r, lod, fino) {
  if (lod > 1) { rueda(M, 6, (i, v) => [v ? 0.5 : 0, v ? -0.05 : 0.34], (i, v) => (v ? '#efb6df' : '#d98bc0')); return rueda(M, 5, (i, v) => [v ? 0.42 : 0.12, v ? 0.14 : -0.42], () => '#dd93c6') }
  const n = lod ? 26 : fino > 0.9 ? 230 : 72, A = tono('#dc7cba'), B = tono('#fbcfec'), P = tono('#fbf0d8')
  M.con(coloca([0, 0, 0], [0, 1, 0], 0, 0.17), () => M.esfera(1, lod ? 4 : 7, { col: '#b0709a', dat: [CLASE.petalo, 0.3, 0.1, 0.5] }))
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n, q = sqrt(max(0, 1 - y * y)), a = i * DORADO + r() * 0.5, d = unidad([cos(a) * q + (r() - 0.5) * 0.3, y + (r() - 0.5) * 0.3, sin(a) * q + (r() - 0.5) * 0.3]), l = entre(r, 0.4, 0.52)
    pelo(M, d.map((v) => v * l), d.map((v) => v * 0.1), lod ? 0.085 : fino > 0.9 ? 0.013 : 0.036, funde(A, B, r()), d, [CLASE.petalo, 0.9, 0.1, r()])
    if (!lod && i % 3 === 0) { const e = d.map((v) => v * l), x = unidad(cruz(d, [0.3, 1, 0.2])), z = cruz(d, x); cara4(M, [suma(e, x, 0.016), suma(e, d, 0.02), suma(e, x, -0.016), suma(e, z, 0.012)], d, P, r(), CLASE.polen) }
  }
}
// Vaina plana con cerdas en toda la orilla y cinturas donde se va a romper.
function vainaS(M, r, tramos, fino, { rota = 9, cerdas = true, col = ['#7a5638', '#a88a52', '#8aa25e'] } = {}) {
  const claro = fino < 0.6, L = 0.24 * tramos, W = 0.115, ancho = (t) => W * (0.82 + 0.18 * abs(sin(t * PI * tramos))) * pow(sin(PI * mezcla(0.07, 0.95, t)), 0.3)
  const curva = (x, y, z) => [x + 0.09 * L * sin(PI * y / L), y, z]
  for (let j = 0; j < tramos; j++) {
    if (j >= rota) break
    for (const cara of claro ? [1] : [1, -1]) M.parche(claro ? 2 : 18, claro ? 1 : 14, (u, v) => { const t = (j + v) / tramos, s = u * 2 - 1, panza = sin(PI * v) * (1 - s * s); return curva(s * ancho(t) * (1 - 0.06 * pow(abs(v * 2 - 1), 6)), t * L + (claro ? 0 : (v - 0.5) * -0.006), cara * (0.01 + 0.038 * panza)) }, { voltea: cara > 0, col: (u, v) => { const s = abs(u * 2 - 1); return funde(rampa(col, limita(0.25 + 0.5 * sin(PI * v) * (1 - s) + 0.12 * sin(u * 19 + v * 13 + j))), '#5a3a24', 0.55 * max(suave(0.1, 0, v), suave(0.9, 1, v)) + 0.4 * suave(0.82, 1, s)) }, dat: [CLASE.piel, 0.15, 0.25, r()] })
  }
  // El marco se queda entero aunque caigan los pedazos.
  for (const s of [-1, 1]) {
    if (!claro) M.tubo(Array.from({ length: 22 }, (_, i) => [...curva(s * ancho(i / 21), (i / 21) * L, 0), 0.0115]), 8, { col: '#9a7a48', dat: tallo() })
    const n = cerdas ? (claro ? 9 : 34) : 0
    for (let i = 0; i < n; i++) { const t = (i + 0.5 * r()) / n, a = curva(s * ancho(t), t * L, 0), d = unidad([s, 0.35 + 0.5 * r(), (r() - 0.5) * 0.9]), l = entre(r, 0.1, 0.16); if (claro) pelo(M, suma(a, d, l), a, 0.018, tono('#dcc88a'), [0, 0, 1], [CLASE.seco, 0.5, 0.2, r()]); else M.tubo([[...a, 0.0062], [...suma(a, d, l * 0.5), 0.0045], [...suma(a, d, l), 0.0012]], 5, { col: (u, v) => rampa(['#b99a5c', '#e6d6a0'], v), dat: [CLASE.tallo, 0.4, 0.5, r()] }) }
  }
  return { L, curva }
}
function manojoS(M, f, r, corte, fino, partes) {
  const claro = fino < 0.6, n = claro ? 7 : 8, puntas = [], vira = claro ? coloca([0, 0, 0]) : coloca([0, 0.08, 0], [0.08, 0.62, 0.78])
  M.con(vira, () => {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + 0.35 * r(), w = [82, 58, 74, 48][i % 4], tr = [3, 4, 3, 3][i % 4], d = rumbo(a, w), k = claro ? 0.62 : 0.66, col = i % 3 === 1 ? ['#7f8a4c', '#8aa25e', '#a3b86c'] : undefined
    M.con(mira(suma([0, -0.05, 0], d, 0.05), d, k), () => M.con(coloca([0, 0, 0], [0, 1, 0], (r() - 0.5) * 1.1), () => { const v = vainaS(M, r, tr, fino, { rota: !claro && i === 2 ? 2 : 9, ...(col ? { col } : 0) }); if (!claro) puntas.push([i, M.m.elements.slice(), v]) }))
  }
  M.con(coloca([0, -0.05, 0], [0, 1, 0], 0, 0.075), () => M.esfera(1, claro ? 4 : 18, { col: '#8a5a48', dat: tallo() }))
  })
  if (claro) return
  // Palito con pelos tiesos y un pedazo suelto con su semilla a la vista.
  M.tubo([[0, 0.05, -0.03, 0.03], [0, -0.05, -0.1, 0.023], [0.01, -0.4, -0.13, 0.021], [0.03, -0.8, -0.12, 0.022]], 12, { col: (u, v) => rampa(['#8a5a48', '#7a4a3e'], v), dat: tallo() })
  for (let i = 0; i < 70; i++) { const t = r(), a = r() * TAU, o = [0.03 * t + cos(a) * 0.021, -0.08 - 0.7 * t, -0.125 + sin(a) * 0.021], d = unidad([cos(a), 0.4, sin(a)]); M.tubo([[...o, 0.0042], [...suma(o, d, 0.05 + 0.04 * r()), 0.001]], 4, { col: '#d8c27a', dat: [CLASE.tallo, 0.4, 0.5, r()] }) }
  const s = [0.4, -0.5, 0.25]
  M.con(coloca(s, [0.25, 0.5, 0.85], 0.4, [0.088, 0.032, 0.1]), () => M.esfera(1, 26, { col: (u, v) => funde('#8b6b45', '#5f4428', 0.6 * suave(0.05, 0, abs(abs(u - 0.5) - 0.2) * 0.9) + 0.15 * sin(v * 9)), dat: [CLASE.piel, 0, 0.75, 0.5] }))
  const sobre = (k, t, lado = 0) => { const q = puntas.find((p) => p[0] === k), e = q[1], p = q[2].curva(lado, t * q[2].L, 0.03); return [0, 1, 2].map((j) => e[j] * p[0] + e[j + 4] * p[1] + e[j + 8] * p[2] + e[j + 12]) }
  partes.push({ n: 'Vaina plana: se rompe en pedazos', p: sobre(1, 0.6) }, { n: 'Pelos tiesos en la orilla', p: sobre(0, 0.8, 0.2) }, { n: 'El marco se queda en la planta', p: sobre(2, 0.9, 0.11) }, { n: 'Semilla, una por pedazo', p: s })
}
function plantaS(M, r, op) {
  const { lod, carta, estudio } = op, giro = r() * TAU, s0 = floor(r() * 1e6), ramas = carta ? 6 : estudio ? 6 : 5
  for (let k = 0; k < ramas; k++) {
    const r1 = semilla(s0 + k * 53), a = k * DORADO + giro, w = mezcla(20, 76, (k + 0.3) / ramas), l = entre(r1, 0.95, 1.2) * mezcla(0.85, 1.25, k / ramas), f = r1() * TAU, zig = (t) => 0.018 * sin(t * 26 + f)
    // Ramas que se acuestan y levantan la punta.
    const d0 = rumbo(a, w), en = (t) => [cos(a) * 0.02 + d0[0] * l * t * (1 - 0.18 * t) + zig(t) * sin(a), d0[1] * l * t + 0.26 * (w / 64) * l * t * t, sin(a) * 0.02 + d0[2] * l * t * (1 - 0.18 * t) - zig(t) * cos(a)]
    if (lod !== 2) M.tubo(Array.from({ length: lod ? 4 : 8 }, (_, i, N = lod ? 3 : 7) => [...en(i / N), (carta ? 0.013 : 0.0095) * mezcla(1, 0.55, i / N)]), lod ? 3 : 5, { col: (u, v) => rampa([...MORADO, '#8a9a58'], v), dat: tallo() })
    const n = carta || estudio ? 7 : 5
    for (let i = 0; i < n && lod !== 2; i++) {
      const t = mezcla(0.2, 1, i / (n - 1)), b = a + (i % 2 ? 1 : -1) * mezcla(1.25, 0.5, t) + (r1() - 0.5) * 0.7, p = en(t), cerrada = r1() < 0.13 && i < n - 1, q = entre(r1, 0.3, 0.4) * mezcla(1, 0.72, pow(t, 5)) * (carta ? 1.12 : 1), d = rumbo(b, cerrada ? entre(r1, 122, 142) : mezcla(66, 38, t) + (r1() - 0.5) * 20)
      M.con(mira(p, d, q), () => hojaS(M, r1, { pares: r1() < 0.72 ? 2 : 1, n: lod === 1 ? 4 : carta ? 11 : estudio ? 14 : 10, cierre: cerrada ? 1 : 0, modo: lod === 1 || carta ? 1 : 0, lejos: lod === 1 }))
      if (lod) continue
      for (const s of [-1, 1]) { const e = rumbo(b + s * 0.9, 96); pelo(M, suma(suma(p, e, 0.032), [0, -1, 0], 0.008), p, 0.009, tono('#d9b98a'), [0, 1, 0], [CLASE.tallo, 0.2, 0.5, 0.5]) }
    }
    for (const [j, t] of [0.55, 0.78, 0.97].entries()) {
      const r2 = semilla(s0 + k * 53 + j * 11 + 7), p = en(t), fruto = (k + j) % 3 === 2, b = a + (j % 2 ? -0.8 : 0.9) + (r2() - 0.5), al = entre(r2, 0.07, 0.13), d = rumbo(b, entre(r2, 12, 38)), c = suma(p, d, al + 0.03), talla = entre(r2, 0.055, 0.066) * [1, 1.15, 2.1][lod]
      const palo = (g) => lod < 2 && M.tubo([[...p, g], [...suma(p, d, al), g * 0.85]], 3, { col: '#9a6a55', dat: tallo() })
      if (!fruto) epoca(M, r2(), op, 'flor', p, () => { palo(carta ? 0.007 : 0.0048); if (!carta) M.con(coloca(c, d, 0, talla * (estudio ? 1.1 : 1)), () => pomponS(M, r2, lod, estudio ? 1 : 0.5)) })
      else epoca(M, r2(), op, 'fruto', p, () => { palo(carta ? 0.007 : 0.0048); if (!carta) M.con(coloca(c, d, 0, 0.062), () => (lod ? rueda(M, 10, (i, v) => [v ? (i % 2 ? 0.62 : 0.16) : 0, v ? 0.05 : -0.05], () => '#8a7048', CLASE.piel) : manojoS(M, 0, r2, 0, 0.4, []))) })
    }
  }
}
const sensitiva = hierba(0.34, 373, { n: 2, radio: 0.13, ancho: 1.5, abre: 6, dibujos: 2, sombra: 0.65 }, plantaS, { detalle: 2.2 })
// Estudio: el pompón se arma con noventa y dos florecitas completas, cada una con sus cuatro piezas.
function ramoS(M, abre, r, fino) {
  const florecita = (d, k) => {
    const A = rampa(['#c767a8', '#d98bc0'], r()), l = mezcla(0.4, 1, abre) * entre(r, 0.9, 1.06), x = unidad(cruz(d, [0.31, 0.2, 1])), z = cruz(d, x), lado = (a, q) => suma(x.map((v) => v * cos(a) * q), z, sin(a) * q)
    const en = (h, a = 0, q = 0) => suma(d.map((v) => v * h), lado(a, q))
    const tubo = (P, lados, op) => M.tubo(P, lados, op), b = 0.105
    parte(M, 1, () => M.tubo([[...en(b), 0.007 * k], [...en(b + 0.014 * k), 0.0135 * k], [...en(b + 0.022 * k), 0.015 * k]], 5, { col: '#a8b070', dat: [CLASE.hoja, 0.4, 0.3, 0.5] }))
    parte(M, 2, () => {
      M.tubo([[...en(b + 0.01 * k), 0.008 * k], [...en(b + 0.04 * k), 0.0135 * k], [...en(b + 0.062 * k), 0.0155 * k]], 5, { col: '#c98fae', dat: [CLASE.petalo, 0.5, 0.25, 0.5] })
      for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + PI / 4, q = mezcla(0.004, 0.024, abre) * k; M.tubo([[...en(b + 0.058 * k, a, 0.011 * k), 0.0085 * k], [...en(b + 0.074 * k, a, 0.011 * k + q * 0.4), 0.0085 * k], [...en(b + 0.09 * k, a, 0.01 * k + q), 0.002 * k]], 3, { col: '#b0648f', dat: [CLASE.petalo, 0.5, 0.25, 0.5] }) }
    })
    parte(M, 3, () => { for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + r() * 0.6, q = entre(r, 0.045, 0.1) * abre, h = b + (0.05 + 0.27 * l) * mezcla(1, k, 0.4), m = en(mezcla(b, h, 0.55), a, q * 0.42), e = en(h, a, q), t = unidad(lado(a + 1.5, 1)); tubo([[...en(b + 0.05 * k, a, 0.005 * k), 0.0024 * mezcla(1, k, 0.4)], [...m, 0.0022 * mezcla(1, k, 0.4)], [...e, 0.0017 * mezcla(1, k, 0.4)]], 3, { col: (u, v) => funde(A, '#f4d3ea', pow(v, 1.5) * 0.8), dat: [CLASE.petalo, 0.8, 0.3, r()] }); M.tubo([-1, -0.5, 0.5, 1].map((s) => [...suma(e, t, s * 0.0075 * mezcla(1, k, 0.5)), (abs(s) > 0.9 ? 0.002 : 0.0044) * mezcla(1, k, 0.5)]), 4, { col: '#f3e3a8', dat: [CLASE.polen, 0.2, 0.2, r()] }) } })
    parte(M, 4, () => tubo([[...en(b + 0.04 * k), 0.006 * k], [...en(b + 0.06 * k), 0.0022 * mezcla(1, k, 0.4)], [...en(b + (0.05 + 0.33 * l) * mezcla(1, k, 0.4)), 0.0022 * mezcla(1, k, 0.4)]], 3, { col: '#d9a9c6', dat: [CLASE.petalo, 0.7, 0.3, 0.5] }))
  }
  parte(M, 0, () => {
    M.con(coloca([0, 0, 0], [0, 1, 0], 0, [0.1, 0.115, 0.1]), () => M.esfera(1, 20, { col: '#a07a62', dat: tallo() }))
    M.tubo([[0, -0.08, 0, 0.026], [0.02, -0.4, 0.02, 0.022], [0.07, -0.78, 0.03, 0.024]], 12, { col: (u, v) => rampa(['#9a6a55', '#8a4a3c'], v), dat: tallo() })
    for (let i = 0; i < 90; i++) { const t = r(), a = r() * TAU, o = [mezcla(0, 0.07, t * t) + cos(a) * 0.022, -0.12 - 0.64 * t, 0.025 * t + sin(a) * 0.022]; M.tubo([[...o, 0.0028], [...suma(o, unidad([cos(a), 0.5, sin(a)]), 0.03 + 0.03 * r()), 0.0008]], 4, { col: '#e0cf98', dat: [CLASE.tallo, 0.4, 0.5, r()] }) }
  })
  const n = 92
  for (let i = 0; i < n; i++) { const y = 1 - (1.86 * (i + 0.5)) / n, q = sqrt(max(0, 1 - y * y)), a = i * DORADO; florecita(unidad([cos(a) * q, y, sin(a) * q]), 1) }
}

export default {
  formas: { margarita, 'diente-de-leon': dienteDeLeon, hortensia, peonia, narciso, pensamiento, sensitiva },
  flores: {
    margarita: {
      pie: { largo: 0.9, grueso: 0.024, col: '#7c9a52' },
      receptaculo: { r: 0.155, alto: 0.1, y: -0.095, panza: 0.15, v: 1, col: '#7c9a5c' },
      // Tres filas de brácteas que se montan como tejas, con filo café.
      sepalos: { n: 15, vueltas: 3, largo: 0.17, ancho: 0.34, beta: [0.42, 0.8], abre: [88, 62], talla: [1.05, 0.66], radio: [0.08, 0.05], sube: -0.07, escalon: 0.045, cae: -0.25, caeCerrada: -0.5, copa: 0.2, pasos: 9, cara: 5, pinta: (u, v) => funde(funde('#6f8f50', '#93ad6c', v), '#4a3324', suave(0.72, 0.95, max(abs(u), v * 1.0))) },
      petalos: { n: 24, forma: ligula, largo: 0.37, ancho: 0.27, abre: 87, cierra: 2, cae: 0.18, caeCerrada: -0.3, radio: 0.13, sube: 0.008, picos: 3, filo: 0.035, cierraPunta: 0.45, suelto: 0.12, baila: 0.25, pinta: blancoM },
      disco: { n: 80, radio: 0.135, alto: 0.006, sube: 0.016, col: ['#a9a02c', '#d9b022', '#e6ac1c'], talla: 0.012, fondo: '#a67f16' },
      estambres: { n: 300, espiral: true, radio: 0.146, sube: 0.032, escalon: -0.03, largo: 0.026, abre: [0, 22], curva: 0.1, grueso: 0.0078, col: '#e3a91c', antera: { largo: 0.016, grueso: 0.0095, col: '#f8c92e' } },
    },
    'diente-de-leon': {
      pie: { largo: 0.9, grueso: 0.045, col: '#a9bf7a' },
      receptaculo: { r: 0.12, alto: 0.1, y: -0.085, v: 1, col: '#8aa65c' },
      // Un juego derecho, pegado a las flores, y otro doblado hacia abajo.
      sepalos: { n: 15, vueltas: 2, largo: 0.33, ancho: 0.17, beta: [0.32, 0.75], abre: [66, 146], cierra: 5, talla: [1, 0.74], radio: [0.09, 0.07], sube: -0.05, cae: 0.18, caeCerrada: -0.3, copa: 0.3, pasos: 9, cara: 4, col: ['#5f7f3c', '#8fab62'] },
      petalos: [
        { n: 30, vueltas: 2, forma: ligula, picos: 5, filo: 0.05, largo: 0.4, ancho: 0.145, base: 0.2, cierraPunta: 0.2, abre: [88, 78], cierra: 3, cae: 0.16, caeCerrada: -0.15, radio: 0.095, sube: 0.0, suelto: 0.14, baila: 0.3, copa: 0.3, pinta: oroL(0) },
        { n: 27, vueltas: 2, forma: ligula, picos: 5, filo: 0.055, largo: 0.31, ancho: 0.18, base: 0.2, cierraPunta: 0.2, abre: [68, 54], cierra: 2, cae: 0.2, caeCerrada: -0.1, radio: 0.075, sube: 0.012, giro: 5, suelto: 0.16, baila: 0.3, copa: 0.35, pinta: oroL(1) },
        { n: 22, vueltas: 2, forma: ligula, picos: 5, filo: 0.07, largo: 0.215, ancho: 0.22, base: 0.2, cierraPunta: 0.2, abre: [42, 22], cierra: 2, cae: 0.1, caeCerrada: -0.1, radio: 0.05, sube: 0.018, giro: 3, suelto: 0.2, baila: 0.35, copa: 0.5, pinta: oroL(2) },
      ],
      estambres: { n: 74, espiral: true, radio: 0.13, sube: 0.02, largo: 0.17, abre: [2, 52], curva: 0.12, grueso: 0.0052, col: '#efb51c', antera: { largo: 0.06, grueso: 0.0068, col: '#d98f0e' } },
    },
    hortensia: { petalos: libre(ramoH) },
    sensitiva: { petalos: libre(ramoS) },
    // Se gira un poco para que la cara quede derecha frente a la cámara del estudio.
    pensamiento: { petalos: libre((M, abre, r, fino) => M.con(coloca([0, 0, 0], [0, 1, 0], -0.36), () => {
      parte(M, 0, () => { M.tubo([[0, -0.05, -0.02, 0.03], [0, -0.13, -0.05, 0.022], [0, -0.21, -0.03, 0.021], [0, -0.26, 0.08, 0.021], [0.01, -0.27, 0.35, 0.022], [0.03, -0.27, 0.62, 0.024], [0.05, -0.27, 0.98, 0.026]], 14, { col: (u, v) => rampa(['#7fa05a', '#8aab5e'], v), dat: tallo() }); for (const s of [-1, 1]) M.con(mira([0.03 + s * 0.015, -0.27, 0.66], unidad([s * 0.7, 0.3, -0.7]), 1), () => lamina(M, { largo: 0.09, ancho: 0.24, beta: [0.4, 0.9], pasos: 8, cara: 4, col: ['#86a862', '#b9c78c'] }, r)) })
      parte(M, 1, () => sepalosV(M, r, abre, 1))
      parte(M, 2, () => {
        espolonV(M, 18); caraV(M, r, 0, { abre, fino: 1 })
        // Pelitos blancos en la entrada, sobre los pétalos de los lados.
        for (const s of [-1, 1]) for (let i = 0; i < 26; i++) { const q = r(), a = [s * mezcla(0.05, 0.11, q), 0.02 + 0.01 * r(), 0.01 + (r() - 0.35) * 0.06]; M.tubo([[...a, 0.0035], [a[0] - s * 0.012, a[1] + 0.035 + 0.015 * r(), a[2] + 0.006, 0.003], [a[0] - s * 0.03, a[1] + 0.045 + 0.012 * r(), a[2] + 0.012, 0.0025]], 4, { col: '#fbf3c8', dat: [CLASE.petalo, 0.6, 0.2, r()] }) }
      })
      // Cinco estambres pegados en un cono, con punta anaranjada; los dos de abajo mandan una colita al espolón.
      parte(M, 3, () => { for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + PI * 0.3, x = cos(a), z = sin(a); M.tubo([[x * 0.034, -0.045, z * 0.034, 0.012], [x * 0.038, -0.01, z * 0.038, 0.021], [x * 0.03, 0.035, z * 0.03, 0.017], [x * 0.022, 0.05, z * 0.022, 0.008]], 10, { col: '#efe6b0', dat: [CLASE.polen, 0.2, 0.2, r()] }); M.con(mira([x * 0.03, 0.038, z * 0.03], [-x * 0.35, 1, -z * 0.35], 1), () => lamina(M, { largo: 0.034, ancho: 0.8, pasos: 5, cara: 4, clase: CLASE.petalo, trans: 0.4, brillo: 0.2, col: ['#e58a1c', '#f0a02c'] }, r)); if (z > 0.3) M.tubo([[x * 0.034, -0.03, z * 0.034, 0.009], [x * 0.022, -0.09, 0.016, 0.0075], [x * 0.014, -0.16, -0.004, 0.006]], 8, { col: '#a9c26a', dat: [CLASE.piel, 0.2, 0.5, 0.5] }) } })
      // Estilo con rodilla y estigma de cabecita hueca con un labio.
      parte(M, 4, () => { M.con(coloca([0, -0.018, 0], [0, 1, 0], 0, [0.027, 0.036, 0.027]), () => M.esfera(1, 16, { col: '#9dbb62', dat: [CLASE.piel, 0.2, 0.45, 0.5] })); M.tubo([[0, 0.01, 0, 0.008], [0, 0.035, -0.008, 0.008], [0, 0.055, 0, 0.011], [0, 0.07, 0.004, 0.018]], 10, { col: '#c9d878', dat: [CLASE.piel, 0.3, 0.4, 0.5] }); M.con(coloca([0, 0.083, 0.008], [0, 0.8, 0.6], 0, 0.03), () => { M.esfera(1, 18, { col: '#cfdc84', dat: [CLASE.piel, 0.3, 0.45, 0.5] }); M.con(coloca([0, 0.86, 0.22], [0, 1, 0.25], 0, [0.5, 0.2, 0.42]), () => M.esfera(1, 12, { col: '#4f6a2c', dat: [CLASE.piel, 0, 0.6, 0.5] })); M.tubo([[-0.5, 0.78, 0.55, 0.1], [0, 0.8, 0.74, 0.14], [0.5, 0.78, 0.55, 0.1]], 8, { col: '#e3e8a4', dat: [CLASE.piel, 0.3, 0.4, 0.5] }) }) })
    })) },
    narciso: { petalos: libre((M, abre, r, fino) => {
      // El cuello se dobla detrás de la flor y ahí queda la funda seca.
      parte(M, 0, () => { M.tubo([[0, -0.3, 0, 0.026], [0, -0.38, -0.005, 0.024], [0.01, -0.45, -0.03, 0.025], [0.05, -0.53, -0.075, 0.029], [0.09, -0.66, -0.1, 0.034], [0.13, -0.95, -0.12, 0.037]], 16, { col: (u, v) => rampa(['#8fb05a', '#7f9f6a', '#7f9f6a'], v), dat: tallo() }); M.con(mira([0.07, -0.64, -0.09], [0.75, 0.9, 0.35], 1), () => lamina(M, { largo: 0.62, ancho: 0.3, beta: [0.34, 0.85], cae: 0.25, copa: 0.5, pliegue: 0.3, onda: 0.04, pasos: 22, cara: 9, clase: CLASE.seco, trans: 0.7, brillo: 0.2, varia: 0, col: ['#a98f60', '#c9b489', '#dccba4'] }, r)) })
      parte(M, 2, () => { M.torno(34, 9, (v) => [mezcla(0.044, 0.1, pow(v, 1.7)), -0.19 + 0.195 * v], { voltea: true, col: (u, v) => rampa(['#8fb05a', '#c9cf74', '#e9e08a'], v), dat: [CLASE.petalo, 0.4, 0.3, 0.5] }); tepalosN(M, r, abre, fino); M.con(coloca([0, 0, 0], [0, 1, 0], 0, [1, mezcla(0.72, 1, abre), 1]), () => trompeta(M, 1.3, 132, 26, mezcla(0.34, 1, abre))) })
      parte(M, 3, () => { for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.2, q = mezcla(0.03, 0.052, abre), e = [cos(a) * q, 0.27, sin(a) * q]; M.tubo([[cos(a) * 0.05, -0.02, sin(a) * 0.05, 0.007], [cos(a) * q * 0.9, 0.12, sin(a) * q * 0.9, 0.0055], [...suma(e, [0, -1, 0], 0.05), 0.0045]], 6, { col: '#e9dc8a', dat: [CLASE.petalo, 0.4, 0.3, 0.5] }); M.tubo([-1, -0.75, 0, 0.75, 1].map((k) => [e[0], e[1] + k * 0.058, e[2], 0.0145 * sqrt(max(0.02, 1 - k * k * 0.97))]), 9, { col: '#e8b730', dat: [CLASE.polen, 0.1, 0.15, r()] }) } })
      parte(M, 4, () => { M.torno(22, 12, (v, a) => [0.056 * pow(sin(PI * mezcla(0.1, 0.86, v)), 0.6) * (1 + 0.07 * cos(a * 3)), -0.31 + 0.125 * v], { voltea: true, col: (u, v) => rampa(['#6f9a4c', '#83ac5c'], v), dat: [CLASE.piel, 0.15, 0.45, 0.5] }); M.tubo([[0, -0.2, 0, 0.011], [0, 0.1, 0, 0.0095], [0, 0.36, 0, 0.011]], 9, { col: '#dfe09a', dat: [CLASE.piel, 0.3, 0.4, 0.5] }); for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.4; M.tubo([[0, 0.352, 0, 0.011], [cos(a) * 0.014, 0.372, sin(a) * 0.014, 0.013], [cos(a) * 0.03, 0.377, sin(a) * 0.03, 0.012], [cos(a) * 0.037, 0.373, sin(a) * 0.037, 0.004]], 8, { col: '#cfd67c', dat: [CLASE.polen, 0.2, 0.3, 0.5] }) } })
    }) },
    peonia: {
      pie: { largo: 0.7, grueso: 0.026, col: '#86a05a' },
      receptaculo: { r: 0.06, alto: 0.07, y: -0.055, v: 1, col: '#7f9650' },
      sepalos: { n: 4, largo: 0.19, ancho: 0.95, beta: [0.5, 0.45], abre: 94, cierra: 20, radio: 0.045, sube: -0.03, cae: -0.25, caeCerrada: -0.9, copa: 0.35, pasos: 10, cara: 6, col: ['#5a7a3e', '#9a9a60'] },
      petalos: [
        { n: 5, forma: petaloP, largo: 0.5, ancho: 0.98, abre: 76, cierra: 12, radio: 0.05, sube: -0.006, cae: -0.4, caeCerrada: -0.46, copa: 0.32, suelto: 0.3, baila: 0.2, pinta: pintaP(0) },
        { n: 6, forma: petaloP, largo: 0.465, ancho: 0.94, abre: 58, cierra: 7, radio: 0.045, giro: 32, cae: -0.42, caeCerrada: -0.36, copa: 0.4, suelto: 0.3, baila: 0.25, pinta: pintaP(4) },
        // Brácteas como hojitas, disco carnoso, aro de estambres y carpelos sueltos.
        libre((M, abre, r, fino) => {
          parte(M, 1, () => { for (const a of [0.5, 2.7, 4.6]) M.con(mira([cos(a) * 0.04, -0.06, sin(a) * 0.04], rumbo(a, mezcla(40, 108, abre)), 1), () => lamina(M, { ...foliP, largo: 0.34, ancho: 0.24, pasos: 16, cara: 5 }, r, { fino })) })
          parte(M, 3, () => aroP(M, r, fino > 1.4 ? 150 : 70, 1, abre))
          parte(M, 4, () => { M.torno(26, 6, (v, a) => [0.052 * sin(PI * 0.5 * mezcla(1, 0.35, v)) * (1 + 0.07 * cos(a * 8)), 0.022 * v], { col: '#d98aa0', dat: [CLASE.piel, 0.2, 0.4, 0.5] }); carpelosP(M, r, 4, abre, 14) })
        }),
      ],
    },
  },
  florRara: {},
  frutoRaro: { paracaidas: bolaDeSemillas, copita: copitaH, foliculosAbiertos: estrellaP, barquitos: barquitosV, manojo: manojoS },
  frutos: {
    'diente-de-leon': { especial: 'paracaidas', tipo: 'Aquenio', talla: 0.055 },
    narciso: { tipo: 'Cápsula', talla: 0.02, n: 3, hondo: 0.2, w: 0.74, e: 0.62, piel: (u, v) => funde(rampa(['#6f8f46', '#86a556', '#a3a862'], limita(v * 0.8 + 0.1 * sin(u * 31))), '#4f6b32', 0.5 * pow(1 - abs(sin(u * PI * 3)), 6)), dat: [CLASE.piel, 0.05, 0.4, 0.5], corte: 'ancho', gajos: 3, capas: [['Pericarpio', 1, '#7f9a4c'], ['3 cámaras con semillas', 0.87, ['#dfe6b8', '#eef0cf']]], pared: '#a9b878', centro: 0.12, ancha: 0.13, semillas: { en: [0, 1, 2].flatMap((i) => [-0.34, 0, 0.34].map((d, j) => { const a = ((i + 0.5) / 3) * TAU + d, q = j === 1 ? 0.25 : 0.19; return [cos(a) * q, sin(a) * q] })), a: 0.052, b: 0.046, col: '#1f1b1c' } },
    pensamiento: { especial: 'barquitos', tipo: 'Cápsula abierta', talla: 0.024 },
    sensitiva: { especial: 'manojo', tipo: 'Manojo de legumbres', talla: 0.03 },
    peonia: { especial: 'foliculosAbiertos', tipo: 'Folículos', talla: 0.055 },
    hortensia: { especial: 'copita', tipo: 'Cápsula', talla: 0.006 },
    margarita: { tipo: 'Aquenio', talla: 0.0022, w: 0.4, e: 0.62, hombro: 0.22, n: 10, hondo: 0.16, piel: (u, v) => funde('#33241b', '#d8c8a4', pow(abs(sin(u * PI * 10)), 5) * 0.85 * suave(0, 0.12, v) * suave(0, 0.1, 1 - v)), dat: [CLASE.piel, 0.05, 0.35, 0.5], corte: 'largo', capas: [['Pericarpio: la cáscara', 1, '#4a382a'], ['Semilla', 0.8, ['#e6d8b8', '#f3e9d0']]], rabo: 0 },
  },
  hojas: {
    sensitiva: { t: 'bicompuesta', real: 0.09, dibuja: (M, r) => hojaS(M, r, { pares: 2, n: 20, modo: 2, palito: 0.36, cierre: (t, j, s) => (j === 1 && s > 0 ? suave(0.22, 0.6, t) : 0) }), puntos: [['Hojitas en pares', -0.3, 0.72], ['Unas ya se plegaron, cara con cara', 0.4, 0.66], ['Bisagra chica', 0, 0.37], ['Bisagra grande', 0, 0.03]] },
    pensamiento: { t: 'simple', real: 0.06, dibuja: (M, r) => { M.con(coloca([0, -0.02, 0]), () => hoja(M, { ...hojaV, pasos: 60, cara: 8, cae: 0.12, varia: 0.05 }, r, { fino: 1.6 })); for (const s of [-1, 1]) M.con(coloca([s * 0.012, 0, 0.005], [s * 0.62, 0.78, 0.05]), () => estipulaV(M, r, 0.4, 1)) }, puntos: [['Ondas suaves en la orilla', 0.19, 0.72], ['Estípulas recortadas como plumita', 0.2, 0.26], ['Rabito largo', 0, 0.3]] },
    narciso: { t: 'paralela', real: 0.3, h: { ...cintaN, ancho: 0.062, cae: 0.14, pasos: 30, cara: 8, peciolo: 0, sinPeciolo: true }, puntos: [['Punta redondeada', 0.012, 0.97], ['Cera que la pone grisácea', 0.02, 0.6], ['Nervios paralelos', -0.008, 0.3]] },
    peonia: { t: 'compuesta', real: 0.32, dibuja: (M, r) => M.con(coloca([0, -0.04, 0]), () => hojaP(M, r, { fino: 1.6, detalle: true })), puntos: [['Hojita con punta larga y borde rasposo', 0.44, 0.66], ['La de la punta suele partirse', 0.04, 0.72], ['Se divide en tres y otra vez en tres', 0, 0.3]] },
    hortensia: { t: 'simple', real: 0.15, h: { ...hojaH, pasos: 46, cara: 5, varia: 0 }, puntos: [['Dientes gruesos en la orilla', 0.3, 0.62], ['Nervios hundidos por arriba', -0.14, 0.5], ['Rabito grueso', 0, 0.06]] },
    'diente-de-leon': { t: 'simple', real: 0.17, dibuja: (M, r) => M.con(coloca([0, -0.02, 0]), () => hojaLeon(M, { ...leon, ancho: 0.36, cae: 0.14 }, r, { fino: 2 })), puntos: [['Picos que apuntan a la base', -0.1, 0.44], ['Lóbulo final, el más grande', 0.07, 0.86], ['Nervio central', 0, 0.28]] },
    margarita: { t: 'simple', real: 0.1, dibuja(M, r) {
      M.con(coloca([-0.13, -0.06, 0], [-0.1, 1, 0]), () => hoja(M, { ...cuchara, largo: 0.62, pasos: 40, cara: 6, cae: 0.12 }, r, { fino: 2 }))
      M.con(coloca([0.33, 0.1, 0], [0.16, 1, 0]), () => hoja(M, { ...deTalloM, largo: 0.5, pasos: 30, cara: 5 }, r, { fino: 2 }))
    }, puntos: [['De abajo: cuchara con rabito', -0.24, 0.72], ['Rabito', -0.12, 0.15], ['Del tallo: angosta y sin rabito', 0.4, 0.4]] },
  },
  anchoFlor: { sensitiva: 0.014, pensamiento: 0.055, narciso: 0.062, peonia: 0.11, hortensia: 0.05, margarita: 0.042, 'diente-de-leon': 0.04 },
  partesFlor: {
    sensitiva: { 0: ['Palito y centro', 'Un palito con pelos tiesos sostiene decenas de flores pegadas a una bolita.'], 1: ['Cálices', 'Diminutos: casi no se ven.'], 2: ['Corolas', 'Cuatro lóbulos en cada flor. Miden unos dos milímetros.'], 3: ['Estambres', 'Cuatro por flor, largos y rosas. Todos juntos hacen el pompón.'], 4: ['Pistilos', 'Un hilo pálido entre los estambres. Algunas flores no lo tienen.'] },
    pensamiento: { 0: ['Rabito en gancho', 'Se dobla arriba y sostiene la flor por detrás. Lleva dos hojitas mínimas.'], 1: ['Sépalos con orejitas', 'Cinco, verdes. Cada uno se alarga un poco hacia atrás.'], 2: ['Pétalos y espolón', 'Dos arriba, dos a los lados y uno abajo. El de abajo se alarga atrás en una bolsita: el espolón.'], 3: ['Estambres', 'Cinco, pegados alrededor del ovario. Los dos de abajo tienen colitas que dejan el néctar en el espolón.'], 4: ['Pistilo', 'Su estigma es una cabecita hueca con un labio. Ahí recibe el polen.'] },
    narciso: { 0: ['Cuello y espata', 'El tallo se dobla de golpe. La espata es la funda de papel que cuidó al botón.'], 2: ['Tépalos y corona', 'Seis tépalos pálidos en dos vueltas de tres. La trompeta es la corona: una pieza aparte que nace en el borde del tubo.'], 3: ['Estambres', 'Seis, escondidos en la trompeta. El abejorro se cubre de polen al entrar.'], 4: ['Pistilo', 'El ovario es el bulto verde detrás de la flor. El estilo asoma entre los estambres.'] },
    peonia: { 1: ['Brácteas y sépalos', 'Primero unas hojitas verdes; luego cuatro sépalos redondos y duros que abrazan al botón.'], 3: ['Aro de estambres', 'Muchísimos. En las peonías dobles, varios se volvieron pétalos.'], 4: ['Carpelos', 'De dos a cinco, sueltos, con una cresta rosada que recibe el polen. Cada uno se vuelve una vaina.'] },
    hortensia: { 0: ['Rabitos', 'Muchos salen de un mismo tallo y todos juntos forman la cabeza.'], 1: ['Sépalos', 'Los cuatro grandes de color son sépalos, no pétalos. En las fértiles son dientecitos.'], 2: ['Pétalos y botoncito', 'Las fértiles abren cinco pétalos diminutos. En la vistosa hay un botón que casi siempre se queda cerrado.'], 3: ['Estambres', 'Diez, más largos que los pétalos.'], 4: ['Pistilo', 'Un ovario medio hundido y tres estilos. Solo el de las fértiles da semillas.'] },
    'diente-de-leon': { 0: ['Vara', 'Hueca como popote y sin hojas. Si la cortas, suelta leche blanca.'], 1: ['Brácteas', 'Unas abrazan al ramo y lo cierran de noche; las de afuera se doblan hacia abajo.'], 2: ['Flores en lengüeta', 'Todas son iguales: una tira amarilla con cinco dientitos. No hay disco en el centro.'], 3: ['Anteras y estilos', 'En cada flor, cinco anteras forman un tubo. El estilo lo empuja y saca el polen.'] },
    margarita: { 1: ['Brácteas', 'Hojitas verdes con filo café, montadas como tejas. Cuidan al ramo cuando todavía es botón.'], 2: ['Flores liguladas', 'Cada tira blanca es una flor entera, solo femenina. Sirve de anuncio.'], 3: ['Flores del disco', 'Más de cien tubitos amarillos acomodados en espiral. Abren de la orilla al centro.'] },
  },
  tallos: { sensitiva: C(14, '#e3e6bc', '#7a4650', 0, 0.68), pensamiento: { ...C(8, '#e6edc6', '#7fa05a', 0, 0.62, 4), dice: ['Una corona de tubos', 'Los haces forman un anillo. Por dentro de cada uno sube el agua desde la raíz y por fuera se reparte el azúcar que hicieron las hojas.'], rot: { 2: 'Centro' } }, narciso: { ...H(84, '#dfe9c4', '#7f9f6a'), hueco: 0.44, dice: ['No tiene anillos', 'Casi ninguna monocotiledónea engorda año con año. Aquí los tubitos van repartidos en la pared y el centro queda hueco. No hay anillos de madera que contar.'] }, peonia: C(18, '#e1e8bf', '#8f6a4c', 0, 0.7), hortensia: { ...A('#efe4c6', '#cdb385', '#f4efdf', 0.46, 7, 0.8), quien: 'rama', rot: { 3: 'Madera vieja: sostiene la rama' }, dice: ['Lee los anillos', 'Cada año la rama añade una capa delgada de madera debajo de la corteza: clara cuando crece rápido y oscura cuando crece despacio. Un anillo ancho suele contar un buen año; uno angosto, un año difícil.'] }, margarita: C(16, '#dfe8bc', '#7f9f56', 0, 0.68), 'diente-de-leon': C(15, '#e6edc9', '#9fb871', 0.56, 0.79) },
  mira: { sensitiva: 30, pensamiento: 76, narciso: 62, peonia: 50, hortensia: 44, 'diente-de-leon': 52 },
  tonoHoja: { sensitiva: '#5e9a4c', pensamiento: '#4f7f3c', narciso: '#6f9178', peonia: '#47713d', hortensia: '#4f7f3c', margarita: '#567a3c', 'diente-de-leon': '#5f8b3e' },
  tonoFlor: { sensitiva: '#d98bc0', pensamiento: '#7a55b4', narciso: '#f0d860', peonia: '#e3a3ba', hortensia: '#8496cc', margarita: '#efe7c2', 'diente-de-leon': '#e9c648' },
}

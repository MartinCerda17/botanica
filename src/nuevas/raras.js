// Plantas raras: viven en charolas sobre las mesas del invernadero y se miran a un palmo de distancia.
import { Matrix4 } from 'three'
import { CLASE, DORADO, PI, RAD, TAU, Malla, abs, coloca, cos, cruz, floor, funde, limita, max, mezcla, min, pow, rampa, round, semilla, sin, sqrt, suave, suma, tono, unidad } from '../vivo/base.js'
import { foliolo, lamina } from '../vivo/hoja.js'
import { petalo, pinta } from '../vivo/flor.js'
import { dibujaFlor } from '../vivo/flores.js'
import { ESPECIAL as FRUTO_RARO } from '../vivo/fruto.js'
import { C } from '../tocon.js'
import { TIPO_HOJA } from '../laminas.js'

// d es el esmero: -1 en la lámina de estudio; 0, 1 y 2 en el jardín, de cerca a lejos.
TIPO_HOJA.trampa ??= ['Hoja trampa', 'Es una hoja que cambió de forma para atrapar insectos. De ellos toma los nutrientes que le faltan a su suelo.']
const con = (d, ...l) => l[d + 1]
const tl = (r = 0.5, tr = 0.15, br = 0.35) => [CLASE.tallo, tr, br, r]
const az2 = (i, j) => { const s = sin(i * 127.1 + j * 311.7) * 43758.5453; return s - floor(s) }
const nube = (x, y) => { const i = floor(x), j = floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return mezcla(mezcla(az2(i, j), az2(i + 1, j), a), mezcla(az2(i, j + 1), az2(i + 1, j + 1), a), b) }
const nubes = (x, y) => nube(x, y) * 0.6 + nube(x * 2.3 + 5, y * 2.3) * 0.28 + nube(x * 5.1, y * 5.1 + 9) * 0.12
// Marco con el eje Y hacia donde crece la pieza y el Z hacia la cara que mira.
const marco = (p, y, z, k = 1) => { y = unidad(y); const x = unidad(cruz(y, z)), w = cruz(x, y); return new Matrix4().set(x[0] * k, y[0] * k, w[0] * k, p[0], x[1] * k, y[1] * k, w[1] * k, p[1], x[2] * k, y[2] * k, w[2] * k, p[2], 0, 0, 0, 1) }
const escala = (k) => new Matrix4().makeScale(k, k, k)
const guardadas = new Map()
// Lo que se repite se dibuja una vez, sin los triángulos que se cierran en un polo.
const unaVez = (k, f) => {
  if (guardadas.has(k)) return guardadas.get(k)
  const M = new Malla(), igual = (a, b) => [0, 1, 2].every((i) => abs(M.pos[a * 3 + i] - M.pos[b * 3 + i]) < 1e-7)
  f(M)
  const l = []
  for (let i = 0; i < M.idx.length; i += 3) { const [a, b, c] = [M.idx[i], M.idx[i + 1], M.idx[i + 2]]; if (!igual(a, b) && !igual(b, c) && !igual(a, c)) l.push(a, b, c) }
  M.idx = l
  guardadas.set(k, M)
  return M
}
// Curva suave por una lista de alturas [v, valor].
const perfil = (l) => (v) => { let i = 0; while (i < l.length - 2 && v > l[i + 1][0]) i++; const [a, x] = l[i], [b, y] = l[i + 1], t = limita((v - a) / (b - a)), m0 = i ? (y - l[i - 1][1]) / (b - l[i - 1][0]) : (y - x) / (b - a), m1 = i < l.length - 2 ? (l[i + 2][1] - x) / (l[i + 2][0] - a) : (y - x) / (b - a), h = b - a, t2 = t * t, t3 = t2 * t; return x * (2 * t3 - 3 * t2 + 1) + m0 * h * (t3 - 2 * t2 + t) + y * (3 * t2 - 2 * t3) + m1 * h * (t3 - t2) }
// Lámina que sigue su nervio por el plano YZ. junta > 1 aprieta los renglones en la punta para que salga redonda. curva(t): hacia dónde apunta en cada punto, en radianes. Devuelve cómo llegar a él.
function tira(M, { L, ancho, curva, alza = () => 0, nu = 4, nv = 8, col, dat, uv, junta = 1 }) {
  const N = 40, P = [[0, 0, curva(0)]]
  for (let i = 1; i <= N; i++) { const g = curva((i - 0.5) / N), [y, z] = P[i - 1]; P.push([y + (cos(g) * L) / N, z + (sin(g) * L) / N, curva(i / N)]) }
  const en = (t) => { const x = limita(t) * N, i = min(N - 1, floor(x)), f = x - i; return [0, 1, 2].map((k) => mezcla(P[i][k], P[i + 1][k], f)) }
  const punto = (s, t, sube = 0) => { const [y, z, g] = en(t), h = alza(s, t) + sube; return [s * ancho(t, s), y - sin(g) * h, z + cos(g) * h] }
  const al = (v) => 1 - pow(1 - v, junta)
  M.parche(nu, nv, (u, v) => punto(u * 2 - 1, al(v)), { col: typeof col === 'function' ? (u, v) => col(u, al(v)) : col, dat, uv: uv || ((u, v) => [u, al(v)]) })
  return { en, punto, hacia: (t) => { const g = en(t)[2]; return [[0, cos(g), sin(g)], [0, -sin(g), cos(g)]] } }
}
// Curva por puntos de control, lista para dibujarse como tubo. Cada punto: [x, y, z, radio].
function hilo(P, n) {
  const c = (a, b, d, e, t) => 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t), m = P.length - 1, l = []
  for (let i = 0; i <= n; i++) { const x = (i / n) * m, k = min(m - 1, floor(x)), t = x - k, q = (j) => P[limita(j, 0, m)]; l.push([0, 1, 2, 3].map((j) => (j === 3 ? mezcla(q(k)[3], q(k + 1)[3], t) : c(q(k - 1)[j], q(k)[j], q(k + 1)[j], q(k + 2)[j], t)))) }
  return l
}
// Gota de ocho caras: a este tamaño se ve redonda. Arriba lleva pintado el brillo del cielo.
const gotaDe = (d, abajo, medio) => unaVez('gota' + d + abajo, (M) => (d < 0 ? M.esfera(1, 10, { col: (u, v) => rampa([abajo, abajo, medio, '#ffffff'], limita(v * 1.05)), dat: [CLASE.piel, 0.9, 1, 0.5] }) : M.torno(4, 2, (v) => [sin(v * PI), -cos(v * PI)], { col: (u, v) => rampa([abajo, medio, '#ffffff'], v), dat: [CLASE.petalo, 0.9, 1, 0.5] })))

// ---------- Charola, musgo y piedra ----------
// Barro con sales y verdín: cada pieza del borde va aparte para que la arista quede nítida.
function charola(M, d, { R, alto, col = ['#7d4630', '#a8623f', '#bf7a52'], pie = 0.84 }) {
  const n = con(d, 64, 52, 26, 14), barro = (b) => (u, v) => { const h = nubes(u * 22, v * 3 + b), m = suave(0.5, 0.8, nubes(u * 9 + 3, v * 2 + b * 3)); return funde(funde(rampa(col, limita(h * 1.2 - 0.1)), '#cdb59c', m * 0.34), '#4d5a34', suave(0.55, 0.85, nubes(u * 13 + 9, b)) * 0.5 * (b === 1 ? 1 - v : 0.4)) }, dat = tl(0.5, 0, 0.08), y0 = -0.045
  M.torno(n, con(d, 6, 4, 2, 1), (v) => [R * mezcla(pie, 0.965, pow(v, 0.8)), mezcla(y0, alto * 0.62, v)], { col: barro(1), dat })
  M.torno(n, 2, (v) => [R * (0.965 + 0.035 * sin(v * PI * 0.5)), alto * (0.62 + 0.04 * v)], { col: barro(2), dat })
  M.torno(n, 2, (v) => [R * (1 + 0.006 * sin(v * PI)), alto * mezcla(0.66, 0.97, v)], { col: barro(3), dat })
  M.torno(n, con(d, 3, 2, 1, 1), (v) => [R * mezcla(1, 0.945, v), alto * (0.97 + 0.03 * sin(v * PI))], { col: barro(4), dat })
  if (d < 2) M.torno(n, 1, (v) => [R * 0.945, alto * mezcla(0.97, 0.5, v)], { col: '#6a3f2b', dat })
}
// Estrellita de esfagno vista desde arriba: la cabezuela de cada hebra de musgo.
const estrella = (k, tonos) => unaVez('estrella' + k + tonos[0], (M) => { const r = semilla(k * 7 + 3); for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU + r() * 0.5, e = mezcla(0.25, 0.75, r()); M.con(marco([0, 0, 0], [cos(a), e, sin(a)], [0, 1, 0]), () => foliolo(M, [0, 0, 0], 0, mezcla(0.75, 1.1, r()), 0.17, rampa(tonos, limita(0.25 + 0.7 * r())), r(), CLASE.hoja, 0.1)) } for (let i = 0; i < 3; i++) { const a = i * 2.1; M.con(marco([0, 0.1, 0], [cos(a) * 0.5, 1, sin(a) * 0.5], [cos(a), 0, sin(a)]), () => foliolo(M, [0, 0, 0], 0, 0.55, 0.16, rampa(tonos, 0.95), r(), CLASE.hoja, 0)) } })
const MUSGO = ['#29381b', '#455a2a', '#74813f'], ESFAGNO = ['#38441f', '#5f6c36', '#949a5c']
// Cojín de musgo. Devuelve la altura del suelo en cada punto para plantar encima.
function musgo(M, r, d, { R, y, alza = 0.012, n = 420, tonos = MUSGO, orilla = () => 1, talla = 0.009 }) {
  const f = r() * 20, alto = (x, z) => { const q = limita(sqrt(x * x + z * z) / R); return y + alza * (1 - q * q) + (nubes(x / R * 3 + f, z / R * 3 + 4) - 0.5) * alza * 1.5 * (1 - pow(q, 5)) }
  M.parche(con(d, 48, 36, 18, 9), con(d, 10, 8, 4, 2), (u, v) => { const a = u * TAU, q = R * pow(v, 0.8) * mezcla(1, orilla(a), v), x = cos(a) * q, z = sin(a) * q; return [x, alto(x, z), z] }, { cierra: true, voltea: true, col: (u, v) => { const a = u * TAU, h = nubes(cos(a) * v * 5 + f, sin(a) * v * 5); return funde(rampa(tonos, limita(h * 1.3 - 0.28)), '#3a2c1c', suave(0.62, 0.8, nubes(cos(a) * v * 4 + 9, sin(a) * v * 4 + f)) * 0.55) }, dat: [CLASE.piel, 0.05, 0.02, 0.5], uv: (u, v) => [cos(u * TAU) * v * R * 14, sin(u * TAU) * v * R * 14] })
  const m = con(d, 1.4, 0.85, 0.14, 0) * n
  for (let i = 0; i < m; i++) { const a = i * DORADO + r() * 0.5, q = R * sqrt((i + 0.5) / m) * 0.985 * orilla(a % TAU), x = cos(a) * q, z = sin(a) * q; M.pega(estrella(i % 4, tonos), coloca([x, alto(x, z) + 0.001, z], [(r() - 0.5) * 0.7 + cos(a) * q / R * 0.3, 1, (r() - 0.5) * 0.7 + sin(a) * q / R * 0.3], r() * TAU, talla * mezcla(0.7, 1.35, r()) * con(d, 1, 1.08, 2, 1)), mezcla(0.62, 1.15, r())) }
  return alto
}
// Cada especie dibuja «una» planta para la lámina y una charola con varias para el jardín.
// El cuerpo ya trae sus tres niveles; las cartas de lejos (se reconocen porque se hornean estiradas) son briznas que asoman del musgo.
const brizna = (M, r, y) => { for (let i = 0; i < 16; i++) { const x = (r() - 0.5) * 0.34; M.con(marco([x, y - 0.08, 0], [(r() - 0.5) * 0.5 + x, 1, 0], [0, 0, 1]), () => foliolo(M, [0, 0, 0], 0, mezcla(0.6, 1, r()) * (1.06 - y), 0.14, rampa(MUSGO, mezcla(0.3, 1, r())), r(), CLASE.hoja, 0.1)) } }
const enMesa = (alto, sem, suelo, una, cuerpo, resto = {}) => ({
  alto, semilla: sem, rigidez: 0.02, detalle: 2.3, hoja: {}, florece: true, fructifica: true,
  mata: { n: 3, radio: resto.aire * 0.5, alto: suelo + 0.02, ancho: 0.5, abre: 0, dibujos: 1, desde: 1, dobla: 0, sombra: 0.8, dibuja(M, r, i, flor, fruto) { const e = M.m.elements; if (abs(e[0]) > abs(e[5]) * 1.5) return brizna(M, r, suelo / (suelo + 0.02)); M.con(escala(1 / alto), () => una(M, r, -1, (cual, a, p, f) => ({ flor, fruto })[cual] && f())) } },
  cuerpo: (M, r, lod) => cuerpo(M, semilla(sem * 53), lod, (cual, a, p, f) => M.brota(cual, a, p, f)), ...resto,
})

// ---------- Venus atrapamoscas ----------
const ROJOS = ['#7d1526', '#b5303a', '#c9504a']
// Trampa: dos lóbulos con bisagra en el eje Y. «abre» es cuánto se inclina cada uno y «curva» cómo se dobla hacia afuera.
function trampa(M, r, d, { L = 0.024, abre = 0.62, curva = 0.6, sol = 1, seca = 0 }) {
  const nu = con(d, 16, 5, 3, 2), nv = con(d, 34, 9, 4, 2), a0 = abre - 0.3 * curva, k = abs(curva) < 0.01 ? 0.01 : curva, f = r() * 9, verde = seca ? ['#3a2c20', '#5c4632'] : ['#7d9c3f', '#a9c25a']
  const B = (u) => [(cos(a0) - cos(a0 + k * u)) / k, (sin(a0 + k * u) - sin(a0)) / k, a0 + k * u]
  const en = (s, u, v, g) => { const h = PI * mezcla(0.05, 0.95, v), H = L * 0.86 * pow(sin(h), 0.5), [ix, iz, a] = B(u); return [s * (L * 0.03 + H * ix + cos(a) * g), L * (0.5 - cos(h) * mezcla(0.5, 0.66, pow(u, 0.7))), H * iz - sin(a) * g] }
  const grueso = (u) => L * 0.05 * sqrt(max(0, 1 - pow(u, 6)))
  for (const s of [-1, 1]) {
    const dentro = (u, v) => { if (seca) return rampa(['#2e241c', '#5a4634'], nube(u * 9, v * 9)); const h = nubes(u * 5 + f, v * 6 + s * 3), c = rampa(ROJOS, limita(0.15 + h * 0.9)); return funde(funde('#b9c95e', c, sol * (1 - suave(0.62, 0.86, u + (h - 0.5) * 0.16)) * mezcla(0.82, 1, suave(0, 0.2, u))), '#8fae4a', suave(0.9, 1, u) * 0.7) }
    M.parche(nu, nv, (u, v) => en(s, u, v, 0), { voltea: s < 0, col: dentro, dat: [d < 0 ? CLASE.piel : CLASE.polen, 0.55, 0.55, r()], uv: (u, v) => [u * 1.1, v * 1.5] })
    M.parche(con(d, nu, 3, 2, 1), con(d, nv, 7, 3, 2), (u, v) => en(s, u, v, grueso(u)), { voltea: s > 0, col: (u, v) => funde(rampa(verde, limita(0.2 + u * 0.6 + 0.3 * nube(u * 6, v * 9 + f))), '#b0524a', seca ? 0 : sol * 0.28 * suave(0.5, 1, u)), dat: [CLASE.hoja, 0.6, 0.35, r()], uv: (u, v) => [v, u] })
    // Pestañas flexibles: siguen el vuelo del lóbulo y alternan con las de enfrente.
    if (d === 2) { M.parche(3, 1, (u, v) => { const p = en(s, 1, u, 0), a = B(1)[2]; return [p[0] + s * sin(a) * v * L * 0.34, p[1] + (u - 0.5) * v * L * 0.5, p[2] + cos(a) * v * L * 0.34] }, { col: '#a3b562', dat: [CLASE.hoja, 0.7, 0.2, 0.5] }); continue }
    const n = con(d, 18, 16, 9)
    for (let i = 0; i < n; i++) {
      const v = mezcla(0.03, 0.97, (i + (s > 0 ? 0.28 : 0.72)) / n), p = en(s, 1, v, 0), a = B(1)[2], y = (v - 0.5) * 1.5, l = L * mezcla(0.34, 0.5, sin(PI * v)) * mezcla(0.88, 1.12, r()), q = unidad([s * sin(a), y * 0.62, cos(a)]), w = L * con(d, 0.026, 0.034, 0.05, 0.1), dobla = [-s * 0.16 * l, 0, 0.05 * l]
      const pts = con(d, [0, 0.3, 0.65, 1], [0, 0.55, 1], [0, 1]).map((t) => [p[0] + q[0] * l * t + dobla[0] * t * t, p[1] + q[1] * l * t, p[2] + q[2] * l * t + dobla[2] * t * t, w * mezcla(1, 0.28, t)])
      const op = { col: seca ? '#3a2e26' : (u, t) => rampa(['#9db852', '#b9cc6c', sol > 0.8 ? '#c98f62' : '#c5d07a'], t), dat: [CLASE.hoja, 0.7, 0.3, r()] }
      if (d < 0) M.tubo(pts, 7, op)
      else M.parche(1, pts.length - 1, (u, t) => { const [x, y, z, g] = pts[round(t * (pts.length - 1))], e = (u - 0.5) * 2.6 * g * (t > 0.9 ? 0.3 : 1); return [x, y + e, z] }, op)
    }
    // Tres pelos gatillo por lado, en triángulo.
    if (d < 1 && !seca && abre > 0.3) for (const [u, v] of [[0.4, 0.3], [0.4, 0.7], [0.62, 0.5]]) { const p = en(s, u, v, 0), a = B(u)[2], q = [-s * cos(a), 0, sin(a)], l = L * 0.13; if (d < 0) M.con(coloca(p, q, 0, [L * 0.013, L * 0.02, L * 0.013]), () => M.esfera(1, 10, { col: '#e3c98a', dat: [CLASE.piel, 0.3, 0.5, 0.5] })); M.tubo([[...p, L * 0.009], [...suma(p, q, l * 0.25), L * 0.007], [...suma(p, q, l), L * 0.002]], con(d, 7, 3), { col: '#3a1c16', dat: [CLASE.piel, 0.2, 0.5, 0.5] }) }
  }
  // Bisagra: el nervio central.
  if (d < 2) M.tubo([[0, -L * 0.06, -L * 0.02, L * 0.05], [0, L * 0.5, -L * 0.05, L * 0.055], [0, L * 1.03, -L * 0.01, L * 0.02]], con(d, 12, 5, 4, 3), { col: seca ? '#2a2420' : '#8fae4a', dat: [CLASE.hoja, 0.4, 0.35, 0.5] })
  return en
}
// Pecíolo con alas, en forma de corazón alargado, y su cuello angosto.
function pecioloVenus(M, r, d, { L, W, sube = 0.3, seca = 0 }) {
  const w = (t) => W * (0.2 + 0.8 * suave(0, 0.72, t)) * sqrt(max(0, 1 - pow(max(0, (t - 0.78) / 0.22), 2.2))) + L * 0.018, f = r() * 9
  const q = tira(M, { L, ancho: w, curva: (t) => sube * t * t - 0.12 * sin(t * PI), alza: (s, t) => w(t) * (0.3 * s * s + 0.07 * sin(t * 13 + s * 2 + f) * abs(s)), nu: con(d, 14, 6, 2, 2), nv: con(d, 30, 9, 5, 2), col: seca ? () => rampa(['#4a3826', '#6b5234'], r()) : (u, v) => funde(rampa(['#55802f', '#7aa347', '#97b95a'], limita(0.25 + 0.5 * v + 0.35 * (nubes(u * 4 + f, v * 6) - 0.4))), '#c3cf86', 0.3 * suave(0.16, 0, abs(u - 0.5))), dat: [CLASE.hoja, 0.7, 0.35, r()] })
  if (d < 1) M.tubo([0, 0.35, 0.7, 0.92, 1.03].map((t) => [...q.punto(0, t, -L * 0.006), L * mezcla(0.022, 0.03, t)]), con(d, 9, 4), { col: seca ? '#4a3826' : '#8fb050', dat: [CLASE.hoja, 0.4, 0.3, 0.5] })
  return q
}
// Flor sencilla para el jardín, con pocos triángulos: pétalos en cuña, sépalos y estambres. Mira hacia +Y.
function florecita(M, r, d, { n = 5, largo, ancho, abre, hondo, cols, sepalo, centro, estambres = 8, punta = 0.75 }) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + (r() - 0.5) * 0.12, e = abre + (r() - 0.5) * 0.25
    M.con(petalo(a, e > 1 ? e : PI / 2 - e, 0.03, 0, 1, (r() - 0.5) * 0.2), () => M.parche(con(d, 4, 2, 2, 1), con(d, 6, 3, 2, 1), (u, v) => { const s = u * 2 - 1, w = ancho * (d === 2 ? 0.3 + v : 0.16 + 0.84 * sin(min(1, v / punta) * PI * 0.5)) * (v > punta ? sqrt(max(0.12, 1 - pow((v - punta) / (1 - punta), 2) * 0.85)) : 1); return [s * w, largo * v, hondo * (s * s * 1.2 - v * v * 1.6)] }, { col: (u, v) => rampa(cols, v), dat: [CLASE.petalo, 0.85, 0.1, r()] }))
    if (sepalo && d < 2) M.con(petalo(a + PI / n, 1.1, 0.03, -0.04, 1), () => M.parche(d < 1 ? 2 : 1, 2, (u, v) => [(u * 2 - 1) * ancho * 0.5 * sin(PI * mezcla(0.15, 0.97, v)), largo * 0.62 * v, 0.02 * v], { col: sepalo, dat: [CLASE.hoja, 0.5, 0.2, r()] }))
  }
  if (d > 1) return
  for (let i = 0; i < (d ? 5 : estambres); i++) { const a = i * DORADO, k = (d ? 0.16 : 0.1 + 0.12 * ((i * 0.38) % 1)), p = [cos(a) * k, 0.15 + 0.06 * sin(i * 3), sin(a) * k]; if (!d) M.parche(1, 1, (u, v) => [p[0] * v + (u - 0.5) * 0.018, p[1] * v, p[2] * v], { col: '#eef0d8', dat: [CLASE.petalo, 0.5, 0.1, 0.5] }); M.con(coloca(p, [cos(a), 1, sin(a)], 0, 0.032), () => M.torno(3, 2, (v) => [sin(v * PI), -cos(v * PI)], { col: centro, dat: [CLASE.polen, 0.1, 0.1, 0.5] })) }
  M.con(coloca([0, 0.04, 0], [0, 1, 0], 0, [0.08, 0.09, 0.08]), () => M.torno(5, 2, (v) => [cos(v * PI * 0.5), sin(v * PI * 0.5)], { col: '#b5c878', dat: [CLASE.piel, 0.2, 0.2, 0.5] }))
}
// Cápsula abierta vista de lejos: un vasito seco con semillas negras.
function vasito(M, d) {
  M.torno(con(d, 9, 7, 5, 4), d ? 2 : 4, (v) => [[0.08, 0.38, 0.5, 0.48, 0.42][round(v * 4)], -0.32 + v * 0.46], { col: (u, v) => rampa(['#5a482e', '#8a7046'], v), dat: [CLASE.seco, 0.1, 0.2, 0.5] })
  if (d < 2) for (let i = 0; i < 7; i++) { const a = i * DORADO, q = 0.34 * sqrt(i / 7); M.con(coloca([cos(a) * q, 0.16 - q * 0.3, sin(a) * q], [cos(a) * 0.5, 1, sin(a) * 0.5], 0, [0.09, 0.14, 0.09]), () => M.torno(4, 2, (v) => [sin(v * PI), -cos(v * PI)], { col: '#1a1920', dat: [CLASE.petalo, 0, 1, 0.5] })) }
}
function venus1(M, r, d, ep, { k = 1, n = 8, sol = 1, alto = 0.2, vara = true, baya = false, giro = 0 } = {}) {
  const s0 = floor(r() * 9e5)
  for (let i = 0; i < n; i++) {
    const q = semilla(s0 + i * 131), t = i / (n - 1), a = giro + i * DORADO + (q() - 0.5) * 0.45, seca = i === 0 && q() < (d < 0 ? 1 : 0.6) ? 1 : 0, brote = i === n - 1, L = k * mezcla(0.056, 0.024, pow(t, 1.1)) * mezcla(0.85, 1.14, q()), e = (seca ? 2 : mezcla(9, 62, pow(t, 1.3)) + (q() - 0.5) * 12) * RAD, W = L * mezcla(0.27, 0.2, q()) * mezcla(1, 0.72, t), T = k * (brote ? 0.011 : mezcla(0.0295, 0.0185, t) * mezcla(0.9, 1.08, q())) * (seca ? 0.62 : 1)
    const suerte = q(), cerrada = seca || brote || suerte < 0.17, sube = mezcla(0.5, 0.25, t) + (q() - 0.5) * 0.25, rueda = (q() - 0.5) * 0.5
    M.con(marco([cos(a) * 0.003 * k, 0.001, sin(a) * 0.003 * k], [cos(a) * cos(e), sin(e), sin(a) * cos(e)], [-cos(a) * sin(e), cos(e), -sin(a) * sin(e)]), () => {
      const p = pecioloVenus(M, q, d, { L, W, sube, seca }), [y, z] = p.hacia(1)
      M.con(marco(p.punto(0, 1), suma(y, z, 0.25), suma(suma(z, y, -0.25), [1, 0, 0], rueda)), () => trampa(M, q, d, { L: T, sol: brote ? 0.15 : sol * mezcla(0.78, 1, q()), seca, ...(cerrada ? { abre: 0.3, curva: brote ? -1.3 : -1.55 } : { abre: mezcla(0.56, 0.74, q()), curva: mezcla(0.4, 0.75, q()) }) }))
    })
  }
  // Bases blancas de las hojas: lo que asoma del rizoma.
  if (d < 1) M.con(coloca([0, 0, 0], [0, 1, 0], 0, [0.007 * k, 0.005 * k, 0.007 * k]), () => M.esfera(1, con(d, 12, 6), { col: '#c9cf94', dat: [CLASE.piel, 0.3, 0.3, 0.5] }))
  const ramo = (seco) => {
    const q = semilla(s0 + 77), lado = q() * TAU, x = cos(lado) * 0.014, z = sin(lado) * 0.014, H = alto * (seco ? 0.9 : 1), en = (t) => [x * 2.4 * t * t, H * t, z * 2.4 * t * t], verde = seco ? ['#8a7a48', '#6f5a34'] : ['#86a552', '#9dbb63', '#a9c46c']
    M.tubo(con(d, [0, 0.2, 0.4, 0.6, 0.8, 0.93], [0, 0.33, 0.66, 0.93], [0, 0.5, 0.93], [0, 0.93]).map((t) => [...en(t), 0.0016 * mezcla(1.1, 0.8, t)]), con(d, 8, 5, 3, 3), { col: (u, v) => rampa(verde, v), dat: tl(0.5, 0.2, 0.4) })
    for (let i = 0; i < 6; i++) {
      const a = lado + i * DORADO, t = mezcla(0.84, 0.95, (i % 3) / 2), o = en(min(0.93, t)), l = mezcla(0.02, 0.034, q()), D = unidad([cos(a) * 0.75, 0.75 + (i % 2) * 0.3, sin(a) * 0.75]), p = suma(o, D, l), abierta = i < 3
      M.tubo([[...o, 0.0009], [...suma(suma(o, D, l * 0.5), [0, 1, 0], -0.002), 0.0008], [...p, 0.0011]], con(d, 6, 3, 3, 3), { col: verde[1], dat: tl(0.5, 0.2, 0.3) })
      const mir = unidad(suma(D, [0, 1, 0], 0.5))
      if (seco) M.pega(unaVez('capVenus' + d, (F) => (d < 0 ? capsulaVenus(F, semilla(4), 0.5, false) : vasito(F, d))), coloca(p, mir, a, 0.0075))
      else if (abierta) M.pega(unaVez('florVenus' + d + i, (F) => (d < 0 ? dibujaFlor(F, 'venus', semilla(i * 17 + 5), { sinPie: true, fino: 0.8 }) : florecita(F, semilla(i * 17 + 5), d, { largo: 0.47, ancho: 0.2, abre: 0.55, hondo: 0.04, cols: ['#c5d6a0', '#f4f5ea', '#fbfbf7'], sepalo: '#8fae52', centro: '#edc73c', estambres: 11 }))), coloca(p, mir, a, 0.022))
      else M.con(coloca(suma(p, D, 0.002), mir, 0, [0.0026, 0.0042, 0.0026]), () => M.esfera(1, con(d, 12, 6, 4, 3), { col: (u, v) => rampa(['#8fae52', '#b5c97a', '#f0f1de'], v), dat: [CLASE.piel, 0.3, 0.3, 0.5] }))
    }
  }
  if (vara) ep('flor', 0.12 + 0.3 * r(), [0, 0, 0], () => ramo(false))
  if (baya) ep('fruto', 0.12 + 0.3 * r(), [0, 0, 0], () => ramo(true))
}
function charolaVenus(M, r, d, ep) {
  const R = 0.235
  charola(M, d, { R, alto: 0.042 })
  const y = musgo(M, r, d, { R: R * 0.945, y: 0.03, n: 620, tonos: ESFAGNO })
  for (const [i, [x, z, k, n, sol, vara, baya]] of [[0.0, 0.01, 1.42, 9, 1, 1, 0], [0.145, 0.03, 1.25, 8, 1, 0, 1], [-0.1, 0.122, 1.3, 8, 0.95, 1, 0], [-0.15, -0.04, 1.18, 8, 0.5, 0, 0], [0.075, -0.135, 1.25, 8, 1, 1, 0], [0.07, 0.15, 1.1, 7, 1, 0, 0], [-0.065, -0.15, 1.15, 7, 0.9, 0, 1], [0.168, -0.085, 0.7, 6, 1, 0, 0]].entries()) M.con(new Matrix4().makeTranslation(x, y(x, z), z), () => venus1(M, semilla(i * 71 + 13), d, ep, { k, n, sol, vara, baya, alto: 0.19 + 0.03 * (i % 3), giro: i * 1.1 }))
}
// Cápsula que se abre arriba y enseña sus semillas, como en un platito.
function capsulaVenus(M, r, fino, corte, partes = []) {
  const n = round(mezcla(10, 44, limita(fino))), w = perfil([[0, 0.08], [0.16, 0.36], [0.42, 0.5], [0.7, 0.49], [0.9, 0.43], [1, 0.42]]), a0 = corte ? PI : 0, a1 = corte ? TAU : TAU, seca = ['#4a3a28', '#7a6240', '#94794e']
  for (const c of [0, 1]) M.parche(corte ? n >> 1 : n, max(4, n >> 2), (u, v) => { const a = mezcla(a0, a1, u), R = (w(v) - c * 0.028) * (1 + 0.03 * cos(a * 5)) * (1 + (v > 0.9 ? 0.1 * sin(a * 9) * (v - 0.9) * 10 : 0)); return [cos(a) * R, -0.32 + v * 0.46 + (v > 0.8 ? (v - 0.8) * 0.28 * sin(a * 5 + 1) * sin(a * 3) : 0), sin(a) * R] }, { cierra: !corte, voltea: !c, col: (u, v) => funde(rampa(seca, limita(0.2 + 0.6 * v + 0.3 * nube(u * 30, v * 6))), '#c9b27c', c * 0.35), dat: [CLASE.seco, 0.1, 0.25, 0.5] })
  if (corte) M.parche(20, 1, (u, v) => { const s = u * 2 - 1, t = abs(s), R = w(t) * (1 - v * 0.06); return [(s < 0 ? -1 : 1) * R, -0.32 + t * 0.46 + v * 0.02, 0.001] }, { col: '#b59c68', dat: [CLASE.seco, 0.1, 0.2, 0.5] })
  if (fino > 0.25) for (let i = 0; i < 34; i++) { const a = i * DORADO, q = 0.4 * sqrt((i + 0.5) / 34), x = cos(a) * q, z = sin(a) * q; if (corte && z > -0.02) continue; const D = unidad([cos(a) * 0.5 + (r() - 0.5), 1.1, sin(a) * 0.5 + (r() - 0.5)]), p = [x, 0.2 - q * 0.62 + (r() - 0.5) * 0.05, z]; M.tubo([[...suma(p, D, -0.06), 0.012], [...suma(p, D, -0.02), 0.05], [...suma(p, D, 0.04), 0.056], [...suma(p, D, 0.1), 0.026], [...suma(p, D, 0.13), 0.006]], fino < 0.6 ? 5 : 14, { col: (u, v) => rampa(['#2a2830', '#15141a', '#0f0e13'], v), dat: [CLASE.petalo, 0, 1, r()] }) }
  for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + 0.5; if (corte && sin(a) > 0.2) continue; M.con(coloca([cos(a) * 0.14, -0.33, sin(a) * 0.14], [cos(a), 0.12, sin(a)], 0, 1), () => lamina(M, { largo: 0.56, ancho: 0.34, beta: [0.5, 0.9], cae: -0.55, pasos: 10, cara: 4, clase: CLASE.seco, varia: 0.1, col: ['#6b5a34', '#8f7a4a'] }, r, { fino: max(0.5, min(1, fino)) })) }
  M.tubo([[0, -0.3, 0, 0.06], [0.01, -0.46, 0, 0.045], [0.03, -0.7, 0, 0.04]], 8, { col: '#8a7a48', dat: tl() })
  if (partes) partes.push(...(corte ? [{ n: 'Pared seca y delgada', p: [0.47, -0.02, 0] }, { n: 'Semillas negras: miden un milímetro', p: [-0.12, 0.12, 0.06] }, { n: 'Base donde se pegan las semillas', p: [0, -0.28, 0] }, { n: 'Sépalo seco', p: [-0.42, -0.3, 0.06] }] : [{ n: 'Se abre por arriba', p: [0.4, 0.13, 0.1] }, { n: 'Semillas negras y brillantes', p: [-0.06, 0.27, 0.06] }, { n: 'Sépalos secos', p: [-0.5, -0.2, 0.2] }]))
}
const hojaVenus = (M, r) => {
  const k = 12
  M.con(new Matrix4().makeTranslation(0, 0, 0), () => M.con(escala(k), () => { const q = pecioloVenus(M, r, -1, { L: 0.05, W: 0.0135, sube: 0.1 }); M.con(marco(q.punto(0, 1.03), [0, 1, 0.12], [0, -0.12, 1]), () => trampa(M, r, -1, { L: 0.03, abre: 0.72, curva: 0.55 })) }))
}

// ---------- Sarracenia blanca ----------
// Cinta delgada sobre una superficie en(u, v). a y b: cuánto mide la superficie a lo ancho y a lo largo.
function cinta(M, en, pts, w, a, b, col, dat = [CLASE.petalo, 0.5, 0.25, 0.5]) {
  const n = pts.length - 1
  M.parche(1, n, (s, t) => { const i = round(t * n), p = pts[i], q = pts[max(0, i - 1)], z = pts[min(n, i + 1)], A = a(p[1]), x = (z[0] - q[0]) * A, y = (z[1] - q[1]) * b, l = sqrt(x * x + y * y) || 1, k = (s - 0.5) * w * (p[2] ?? 1); return en(p[0] - (y / l) * k / A, p[1] + (x / l) * k / b) }, { col, dat })
}
const VINO = ['#7f1f33', '#a32c3f', '#b8485a']
// El jarro es la hoja entera: un cucurucho con ala al frente, labio enrollado, cuello y tapa ondulada. Nace en el origen y mira hacia +Z.
function jarroBlanco(M, r, d, { H, B, rojo = 1, arco = 0.05, viejo = 0 }) {
  const f = r() * 9, P = perfil([[0, 0.2], [0.12, 0.21], [0.45, 0.42], [0.8, 0.8], [0.95, 0.99], [1, 1]]), eje = (v) => H * arco * (sin(v * PI * 0.9) - 0.35 * v)
  const en = (u, v, g = 0) => { const a = u * TAU, R = B * P(v) + g, c = cos(a); return [sin(a) * R * 0.94, H * v - c * B * 0.55 * pow(v, 14), eje(v) + c * R] }
  const ancho = (v) => TAU * B * P(v), claro = (u, v) => suave(0.6, 0.84, v + (nubes(u * 9 + f, v * 14) - 0.5) * 0.3)
  const cafe = (v) => viejo * suave(0.72, 0.98, v + (nube(f, v * 9) - 0.5) * 0.2)
  const piel = (u, v) => { const k = claro(u, v), c = rampa(['#5d7f3c', '#7fa252', '#9ab766'], limita(v * 1.1 + 0.3 * (nube(u * 8, v * 9 + f) - 0.5))), b = funde('#d3dcb4', d < 0 ? '#f6f2ec' : '#d9d0c3', suave(0.66, 0.84, v)); return funde(funde(funde(c, b, k), rojo > 0.5 ? '#d9a3a6' : '#c4d3a2', 0.2 * k * nube(u * 14, v * 22)), '#8b6b45', cafe(v)) }
  const dat = [CLASE.petalo, 0.55, 0.3, r()], nu = con(d, 30, 13, 8, 5)
  M.parche(nu, con(d, 40, 11, 6, 3), (u, v) => en(u, v), { cierra: true, voltea: true, col: piel, dat, uv: (u, v) => [u * 3, v * 3] })
  // Ala angosta al frente.
  if (d < 2) M.parche(1, con(d, 30, 7, 3), (u, v) => { const t = mezcla(0.03, 0.9, v), p = en(0, t, -B * 0.02 + u * B * 0.3 * sin(PI * pow(v, 0.8))); return p }, { col: (u, v) => funde(piel(0, mezcla(0.03, 0.9, v)), rojo > 0.5 ? '#a9505a' : '#6f9148', u * 0.45), dat: [CLASE.hoja, 0.6, 0.3, 0.5] })
  const tinta = (v) => funde(rojo > 0.5 ? rampa(VINO, 0.2 + 0.6 * nube(v * 30, f)) : rampa(['#4f7434', '#6f9148', '#86a65c'], nube(v * 30, f)), '#7a5638', cafe(v) * 0.6)
  // Red de venas: hilos a lo largo unidos por puentes. Entre ellos quedan las ventanas blancas.
  const K = con(d, 18, 11, 7, 0), J = con(d, 13, 7, 3, 0), v0 = 0.6, vj = (k, j) => mezcla(v0, 0.985, (j + 0.5 * (k % 2) + 0.22 * (az2(k + f, j) - 0.5)) / (J + 0.5)), uk = (k, v) => (k + 0.3 * (az2(k, f) - 0.5) + 0.16 * sin(v * 70 + k * 2)) / K
  for (let k = 0; k < K; k++) {
    const ini = mezcla(0.48, 0.62, az2(k, f + 3)), n = con(d, 22, 7, 3), w = B * con(d, 0.036, 0.075, 0.13)
    cinta(M, (u, v) => en(u, v, B * 0.012), Array.from({ length: n + 1 }, (_, i) => { const v = mezcla(ini, 0.99, i / n); return [uk(k, v), v, 0.35 + 0.65 * min(1, i / n * 2)] }), w, ancho, H, (u, t) => funde(piel(0, mezcla(ini, 1, t)), tinta(t), suave(0, 0.35, t)))
    for (let j = 0; j < J; j++) { const a = vj(k, j), b = a + (k % 2 ? -1 : 1) * 0.012 * (1 + az2(j, k)); if (b < 0.99 && az2(k * 3 + f, j) > 0.1) cinta(M, (u, v) => en(u, v, B * 0.012), d < 0 ? [0, 0.33, 0.67, 1].map((t) => [mezcla(uk(k, a), uk(k + 1, b), t), mezcla(a, b, t) + 0.004 * sin(t * PI), 0.75]) : [[uk(k, a), a], [uk(k + 1, b), b]], w * con(d, 0.62, 0.72, 0.7), ancho, H, tinta(a * 3)) }
  }
  // Por dentro de la boca se ve la penumbra del tubo.
  if (d < 2) M.parche(con(d, 20, 9, 6), 1, (u, v) => { const p = en(u, mezcla(0.85, 0.8, 1 - v), -B * 0.02); return [p[0] * v, p[1] - (1 - v) * B * 0.5, eje(0.85) + (p[2] - eje(0.85)) * v] }, { cierra: true, voltea: true, col: (u, v) => rampa(['#3b2a20', '#7d6a4e'], v), dat: [CLASE.petalo, 0.2, 0.1, 0.5] })
  const labio = con(d, 34, 14, 8, 0), g = B * 0.075
  if (labio) M.tubo(Array.from({ length: labio + 1 }, (_, i) => { const t = i / labio, u = mezcla(-0.43, 0.43, t); return [...en(u, 1, g * 0.3), g * (0.6 + 0.4 * sin(PI * t))] }), con(d, 9, 4, 3), { col: (u, v) => funde(rojo > 0.5 ? rampa(['#8f2436', '#b0384a', '#c25a63'], nube(v * 40, u * 3 + f)) : '#a9bd78', '#7a5638', viejo * 0.5), dat: [CLASE.petalo, 0.3, 0.8, 0.5] })
  // Tapa: cuello corto, casi redonda y con la orilla muy ondulada. Nunca se cierra.
  const L = B * 2.25, o = en(0.5, 1), w = (t) => (t < 0.14 ? B * mezcla(0.52, 0.34, sin((t / 0.14) * PI * 0.5)) : max(B * 0.34 * (1 - t), B * 1.16 * pow(max(0, sin(PI * pow(mezcla(0.05, 1, (t - 0.14) / 0.86), 0.84))), 0.55))) + B * 0.01, rh = (s, t) => sqrt(s * s * limita(w(t) / (B * 1.16)) ** 2 + ((t - 0.56) / 0.46) ** 2)
  const onda = (s, t) => { const q = rh(s, t), a = Math.atan2(s * 1.16, (t - 0.56) * 2.2); return B * (0.2 * pow(limita(q, 0, 1.1), 3) * sin(a * con(d, 7, 5, 4, 3) + f) * suave(0.1, 0.3, t) + 0.12 * s * s - 0.1 * (1 - abs(s)) * suave(0.1, 0.3, t)) }
  M.con(marco([o[0], o[1] - B * 0.05, o[2] + B * 0.02], [0, 1, 0.12], [0, -0.12, 1]), () => {
    const blanco = (u, v) => funde(funde(funde('#d3dcb4', d < 0 ? '#f7f4ee' : '#dbd2c6', suave(0.05, 0.4, v)), rojo > 0.5 ? '#dba9ab' : '#c9d7aa', 0.28 * nube(u * 9 + f, v * 9)), '#8b6b45', viejo * suave(0.5, 1, rh(u * 2 - 1, v) + (nube(u * 5, v * 5 + f) - 0.5) * 0.5))
    const q = tira(M, { L, ancho: w, curva: (t) => -0.2 + 0.95 * t, alza: onda, junta: 1.45, nu: con(d, 28, 12, 6, 2), nv: con(d, 28, 10, 4, 2), col: d > 0 ? (u, v) => funde(blanco(u, v), rojo > 0.5 ? '#b4576a' : '#8fab68', 0.34) : blanco, dat: [CLASE.petalo, 0.75, 0.25, r()], uv: (u, v) => [u * 2, v * 2] })
    if (d > 0) return
    const X = (s, t) => [(s + 1) / 2, t], caras = [-1, 1]
    for (const c of caras) {
      const E = (u, t) => q.punto(u * 2 - 1, limita(t), c * B * con(d, 0.014, 0.04)), n = con(d, 9, 5), a = (t) => w(limita(t)) * 2, N = con(d, 7, 5), pel = (i, t) => mezcla(0.25, 0.94, t) * ((i / (N - 1)) * 2 - 1) * mezcla(0.5, 1, t) + 0.05 * sin(t * 13 + i * 2 + f), lim = (i) => mezcla(0.97, 0.74, abs((i / (N - 1)) * 2 - 1))
      for (let i = 0; i < N; i++) {
        cinta(M, E, Array.from({ length: n + 1 }, (_, j) => { const t = j / n; return [...X(pel(i, t), mezcla(0.02, lim(i), t)), 1.1 - 0.5 * t] }), B * con(d, 0.045, 0.105), a, L, tinta(i + 2))
        if (i < N - 1) for (let j = 1; j < con(d, 9, 5); j++) { const m = con(d, 9, 5), t = (j + 0.5 * (i % 2)) / m, t2 = t + 0.05 * (i % 2 ? -1 : 1); cinta(M, E, [X(pel(i, t), mezcla(0.02, lim(i), t)), X(pel(i + 1, t2), mezcla(0.02, lim(i + 1), t2))], B * con(d, 0.026, 0.06), a, L, tinta(j)) }
      }
    }
  })
}
// Flor colgante en su propio marco: el eje Y sale del centro de la flor hacia la sombrilla. Mide uno de ancho.
function florSarracenia(M, r, abre, d) {
  const liso = [CLASE.petalo, 0.35, 0.45, 0.5]
  M.verticilo = 1
  if (d < 2) for (let i = 0; i < 3; i++) M.con(petalo((i / 3) * TAU + 0.3, 1.45, 0.05, -0.05, 1), () => M.parche(con(d, 6, 2, 1), con(d, 8, 2, 1), (u, v) => { const s = u * 2 - 1; return [s * 0.075 * pow(sin(PI * mezcla(0.22, 0.98, v)), 0.7), 0.15 * v, 0.03 * v * v + 0.02 * s * s] }, { col: (u, v) => rampa(['#8f9a52', '#9c5a45', '#8a3040'], v), dat: [CLASE.hoja, 0.3, 0.35, 0.5] }))
  for (let i = 0; i < 5; i++) M.con(petalo((i / 5) * TAU, mezcla(1.15, 1.62, abre), 0.06, -0.01, 1, 0.06 * (r() - 0.5)), () => tira(M, { L: 0.42, ancho: (t) => 0.165 * pow(sin(PI * mezcla(0.16, 0.95, pow(t, 0.9))), 0.62), curva: (t) => mezcla(1.7, 0.75, abre) * t, alza: (s, t) => 0.05 * s * s * (1 - t * t * t), nu: con(d, 12, 4, 2, 1), nv: con(d, 16, 5, 3, 1), col: (u, v) => funde(rampa(['#9a8a4c', '#8a3040', '#7d2436', '#6a1a2c'], v), '#a04a4a', 0.35 * nube(u * 6 + i, v * 6)), dat: liso }))
  M.verticilo = 2
  for (let i = 0; i < 5; i++) M.con(petalo(((i + 0.5) / 5) * TAU, mezcla(0.9, 1.3, abre), 0.07, 0.03, 1, 0.1 * (r() - 0.5)), () => {
    const w = (t) => 0.005 + (t < 0.48 ? mezcla(0.085, 0.05, suave(0.05, 0.46, t)) : mezcla(0.05, 0.15, suave(0.48, 0.76, t)) * sqrt(max(0, 1 - pow(max(0, (t - 0.74) / 0.26), 2.4)))), f = r() * 9
    tira(M, { L: 0.74, ancho: w, curva: (t) => mezcla(1.5, 1.28, abre) * suave(0.2, 0.66, t) - 0.42 * suave(0.7, 1, t) * abre, alza: (s, t) => w(t) * (0.35 * s * s * (1 - t) - 0.18 * s * s * t) + 0.012 * sin(t * 15 + s * 3 + f) * t, junta: d < 0 ? 1.5 : 1, nu: con(d, 12, 4, 2, 1), nv: con(d, 34, 8, 4, 2), col: (u, v) => funde(rampa(['#8a1a2c', '#8f1829', '#a81f38', '#bd3a4e'], limita(v + 0.25 * (nube(u * 5, v * 7 + i) - 0.5))), '#6f0f20', 0.45 * pow(0.5 + 0.5 * cos(u * 30), 6) * (1 - v * 0.5)), dat: [CLASE.petalo, d < 0 ? 0.75 : 0.3, 0.35, r()] })
  })
  M.verticilo = 3
  const n = con(d, 64, 16, 7, 0)
  for (let i = 0; i < n; i++) { const a = i * DORADO, q = ((i * 0.618) % 1), k = mezcla(0.13, 0.2, q), y = mezcla(0.06, 0.17, 1 - q) , p = [cos(a) * k, y + 0.03, sin(a) * k], t = [cos(a) * 0.1, 0.02, sin(a) * 0.1]; if (d < 0) M.tubo([[...t, 0.005], [p[0], p[1] - 0.03, p[2], 0.004], [...p, 0.004]], 5, { col: '#c9cf8a', dat: [CLASE.petalo, 0.4, 0.3, 0.5] }); M.con(coloca(p, [cos(a) * 0.4, 1, sin(a) * 0.4], 0, [0.015, 0.03, 0.015].map((x) => x * con(d, 1, 1.7, 2.6, 1))), () => (d < 0 ? M.esfera(1, 8, { col: rampa(['#c9742a', '#e0933a', '#f0b85a'], r()), dat: [CLASE.polen, 0.1, 0.1, 0.5] }) : M.torno(4, 2, (v) => [sin(v * PI), -cos(v * PI)], { col: '#e0933a', dat: [CLASE.polen, 0.1, 0.1, 0.5] }))) }
  M.verticilo = 4
  // La sombrilla volteada: su hueco mira hacia los estambres y guarda el polen que les cae.
  if (d < 1) { M.con(coloca([0, 0.075, 0], [0, 1, 0], 0, [0.1, 0.085, 0.1]), () => M.esfera(1, con(d, 20, 7), { col: (u, v) => rampa(['#8fa052', '#b5bf6c'], nube(u * 20, v * 20)), dat: [CLASE.polen, 0.15, 0.25, 0.5] })); M.tubo([[0, 0.14, 0, 0.022], [0, 0.26, 0, 0.018], [0, 0.35, 0, 0.03]], con(d, 12, 4), { col: '#a9b460', dat: [CLASE.hoja, 0.3, 0.3, 0.5] }) }
  const pico = (a) => pow(abs(cos(a * 2.5)), 2.2), U = con(d, 90, 20, 10, 5)
  M.parche(U, con(d, 12, 3, 2, 1), (u, v) => { const a = u * TAU, R = mezcla(0.27, 0.37, pico(a)) * v * mezcla(0.9, 1, abre) * (1 - 0.1 * pow(1 - pico(a), 6)); return [sin(a) * R, 0.35 - 0.12 * pow(v, 2.2) - 0.03 * pow(v, 6) * pico(a) + 0.014 * v * pow(abs(cos(a * 2.5)), 10), cos(a) * R] }, { cierra: true, col: (u, v) => { const k = pow(abs(cos(u * TAU * 2.5)), 24); return funde(funde(rampa(['#a5ad5a', '#b9b46a', '#c9bf7c'], v), '#8a9a48', k * 0.7), '#a86a4c', suave(0.9, 1, v) * 0.5) }, dat: [CLASE.hoja, 0.55, 0.35, 0.5], uv: (u, v) => [u * 5, v] })
  if (d < 1) for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU, R = 0.335 * mezcla(0.9, 1, abre); M.con(coloca([sin(a) * R, 0.2, cos(a) * R], [-sin(a) * 0.3, -1, -cos(a) * 0.3], 0, [0.013, 0.03, 0.013]), () => M.esfera(1, con(d, 9, 4), { col: '#dfe3a5', dat: [CLASE.polen, 0.2, 0.5, 0.5] })) }
  M.verticilo = 0
}
// Vara con la punta en gancho. Devuelve el marco de la flor que cuelga.
function varaSarr(M, r, d, { H, lado, seca = 0, baja = [0, -1, 0] }) {
  const x = cos(lado), z = sin(lado), s = H * 0.03, G = 0.034, P = [[0, 0, 0, 0.0032], [x * s, H * 0.35, z * s, 0.003], [x * s * 1.4, H * 0.7, z * s * 1.4, 0.0027], [x * s * 1.6, H * 0.93, z * s * 1.6, 0.0025], [x * (s * 1.6 + G * 0.35), H * 0.985, z * (s * 1.6 + G * 0.35), 0.0025], [x * (s * 1.6 + G), H, z * (s * 1.6 + G), 0.0026], [x * (s * 1.6 + G * 1.55), H * 0.985, z * (s * 1.6 + G * 1.55), 0.0028], [x * (s * 1.6 + G * 1.7), H * 0.955, z * (s * 1.6 + G * 1.7), 0.0034]]
  M.tubo(hilo(P, con(d, 40, 14, 8, 4)), con(d, 10, 5, 3, 3), { col: (u, v) => (seca ? rampa(['#7d6a44', '#8f7a4e'], v) : rampa(['#7f9a55', '#8f9a58', '#a06a4c'], v)), dat: tl(0.5, 0.15, 0.4) })
  const p = P[P.length - 1]
  return marco([p[0], p[1], p[2]], unidad([x * 0.28 + baja[0], baja[1], z * 0.28 + baja[2]]), [x, 0, z])
}
function matoSarr(M, r, d, ep, { n, R = 0.05, H0, H1, B = 0.03, flores = 0, verdes = 0.25, gira = 1 }) {
  const s0 = floor(r() * 9e5), P = Array.from({ length: n }, (_, i) => { const q = semilla(s0 + i * 77), a = i * DORADO + 0.6, k = R * sqrt((i + 0.5) / n); return { q, a, k, H: mezcla(H1, H0, pow(k / R, 1.2)) * mezcla(0.84, 1.06, q()) } })
  const verde = r() < verdes
  for (const [i, { q, a, k, H }] of P.entries()) {
    const lean = mezcla(0.03, 0.24, k / R) + 0.05 * q(), y = [cos(a) * lean, 1, sin(a) * lean], g = gira ? a + PI + (q() - 0.5) * 3.4 : PI / 2 + (q() - 0.5) * 1.7, joven = i === n - 1 && n > 5
    M.con(marco([cos(a) * k, -0.004, sin(a) * k], y, [cos(g), 0, sin(g)]), () => {
      if (joven) { const h = H * 0.62; M.parche(con(d, 14, 6, 4, 3), con(d, 20, 5, 3, 1), (u, v) => { const t = u * TAU, w = h * 0.032 * (0.3 + sin(PI * pow(v, 1.6)) * 0.9) * (1 - pow(v, 9)); return [sin(t) * w, h * v, cos(t) * w * 0.55] }, { cierra: true, voltea: true, col: (u, v) => rampa(['#6f9148', '#9db86a', '#c9cf9a', '#c9868a'], v), dat: [CLASE.petalo, 0.4, 0.3, 0.5] }) }
      else jarroBlanco(M, q, d, { H, B: B * mezcla(0.82, 1.08, q()) * mezcla(0.85, 1, H / H1), rojo: verde ? 0 : 1, arco: mezcla(0.02, 0.07, q()), viejo: i % 7 === 5 ? 0.9 : 0 })
    })
  }
  for (let j = 0; j < flores; j++) {
    const a = r() * TAU, H = H1 * mezcla(1.06, 1.2, r()), p = [cos(a) * R * 0.55, 0, sin(a) * R * 0.55], lado = gira ? a + (r() - 0.5) : 0.25 + j * 2.6
    ep('flor', 0.1 + 0.2 * r(), p, () => M.con(new Matrix4().makeTranslation(...p), () => { const m = varaSarr(M, r, d, { H, lado }); M.pega(unaVez('florSarr' + d, (F) => florSarracenia(F, semilla(3), 1, d)), m.multiply(escala(0.088))) }))
    ep('fruto', 0.1 + 0.2 * r(), p, () => M.con(new Matrix4().makeTranslation(...p), () => { const m = varaSarr(M, r, d, { H: H * 0.97, lado, seca: 1 }); M.pega(unaVez('frutoSarr' + d, (F) => capsulaSarr(F, semilla(3), con(d, 0.9, 0.35, 0.2, 0.1), false, [], true)), m.multiply(new Matrix4().makeRotationX(PI)).multiply(escala(0.026))) }))
  }
}
function charolaSarr(M, r, d, ep) {
  const R = 0.2
  charola(M, d, { R, alto: 0.1, col: ['#6d3f2c', '#9a5a3c', '#b3714e'], pie: 0.74 })
  const y = musgo(M, r, d, { R: R * 0.945, y: 0.082, alza: 0.014, n: 400, tonos: ESFAGNO, talla: 0.0105 })
  for (const [i, [x, z, n, H0, H1, B, flores]] of [[-0.065, 0.005, 8, 0.3, 0.5, 0.03, 1], [0.085, -0.03, 7, 0.28, 0.44, 0.0285, 1], [0.03, 0.105, 4, 0.2, 0.31, 0.024, 0]].entries()) M.con(new Matrix4().makeTranslation(x, y(x, z), z), () => matoSarr(M, semilla(i * 31 + floor(r() * 900)), d, ep, { n, R: 0.05, H0, H1, B, flores, verdes: i === 1 ? 0.5 : 0 }))
}
// Cápsula de cinco gajos con sus sépalos y la sombrilla, que no se cae. cuelga: la sombrilla queda del lado de la punta.
function capsulaSarr(M, r, fino, corte, partes = [], sola = false) {
  const n = round(mezcla(12, 60, limita(fino))), cafe = ['#4f3822', '#7d5a3a', '#99734a'], R = (a, v) => 0.5 * pow(sin(PI * mezcla(0.02, 1, v)), 0.62) * (1 - 0.14 * pow(abs(sin(a * 2.5)), 6)), al = (v) => 0.42 * cos(PI * v) * (1 - 0.1 * pow(1 - v, 4))
  const v0 = corte ? 0.5 : 0
  M.parche(n, max(5, n >> 2), (u, v) => { const t = mezcla(v0, 1, v), a = u * TAU, q = R(a, t); return [cos(a) * q, al(t), sin(a) * q] }, { cierra: true, col: (u, v) => funde(rampa(cafe, limita(0.15 + nubes(u * 30, v * 12))), '#3a2818', 0.7 * pow(abs(sin(u * TAU * 2.5)), 14)), dat: [CLASE.piel, 0.05, 0.15, 0.5], uv: (u, v) => [u * 9, v * 4] })
  if (fino > 0.5) for (let i = 0; i < 420; i++) { const a = i * DORADO, t = mezcla(v0, 1, (i + 0.5) / 420), q = R(a, t); M.con(coloca([cos(a) * q, al(t), sin(a) * q], [cos(a), cos(PI * t) * 0.8, sin(a)], 0, [0.011, 0.007, 0.011]), () => M.torno(6, 2, (v) => [cos(v * PI * 0.5), sin(v * PI * 0.5)], { col: '#a07c52', dat: [CLASE.piel, 0, 0.2, 0.5] })) }
  if (corte) {
    // Cinco cámaras, cada una con sus semillas pegadas al centro.
    M.parche(n, 10, (u, v) => { const a = u * TAU, q = R(a, 0.5) * v; return [cos(a) * q, 0.001 - 0.05 * suave(0.12, 0.3, v) * suave(0.95, 0.85, v) * (1 - pow(abs(sin(a * 2.5)), 9)), sin(a) * q] }, { cierra: true, voltea: true, col: (u, v) => { const t = pow(abs(sin(u * TAU * 2.5)), 9), k = suave(0.12, 0.22, v) * suave(0.95, 0.87, v) * (1 - t); return funde('#c9ab78', '#8a6a44', k) }, dat: [CLASE.seco, 0.1, 0.15, 0.5] })
    for (let i = 0; i < 90; i++) { const g = i % 5, a = (g / 5) * TAU + (r() - 0.5) * 0.85, q = mezcla(0.1, 0.38, sqrt(r())); M.con(coloca([cos(a) * q, 0.0 + r() * 0.02, sin(a) * q], [r() - 0.5, 0.4, r() - 0.5], r() * 6, [0.022, 0.034, 0.022]), () => M.torno(8, 6, (v) => [sin(v * PI) * (1.1 - 0.5 * v), -cos(v * PI)], { col: rampa(['#b98f5c', '#d9b98a', '#e6cda2'], r()), dat: [CLASE.seco, 0.1, 0.3, 0.5] })) }
  }
  if (!corte) for (let i = 0; i < 5; i++) M.con(petalo((i / 5) * TAU, 1.0, 0.08, 0.4, 1), () => tira(M, { L: 0.78, ancho: (t) => 0.3 * pow(sin(PI * mezcla(0.16, 0.96, t)), 0.65), curva: (t) => -1.15 * t + 0.35 * t * t, alza: (s, t) => 0.05 * s * s * (1 - t * t * t) + 0.015 * sin(t * 12 + i), nu: fino > 0.5 ? 10 : 2, nv: fino > 0.5 ? 16 : 3, col: (u, v) => rampa(['#6f4a34', '#7a4438', '#5a2f2a'], limita(v + 0.3 * (nube(u * 6 + i, v * 6) - 0.5))), dat: [CLASE.seco, 0.15, 0.2, 0.5] }))
  if (!corte) M.tubo([[0, 0.34, 0, 0.1], [0, 0.55, 0, 0.07], [0.02, 0.8, 0, 0.066]], max(4, n >> 2), { col: '#8a744a', dat: tl() })
  if (!corte && !sola) M.tubo([[0, -0.38, 0, 0.05], [0, -0.52, 0, 0.035]], 9, { col: '#8a6a44', dat: tl() })
  if (partes) partes.push(...(corte ? [{ n: 'Cáscara con granitos', p: [0.49, -0.03, 0.05] }, { n: 'Cinco cámaras', p: [0.12, 0, 0.24] }, { n: 'Semillas: miden dos milímetros', p: [-0.22, 0.02, 0.1] }, { n: 'Centro donde se pegan', p: [0, 0, 0.01] }] : [{ n: 'Sépalos secos: la tapan', p: [-0.5, 0.42, 0.2] }, { n: 'Cinco gajos', p: [0.1, -0.2, 0.44] }, { n: 'Aquí estaba la sombrilla', p: [0, -0.5, 0.03] }]))
}
const florRaraSarr = (M, r, abre) => {
  // La vara sube por detrás, da la vuelta y deja la flor colgando de frente.
  const D = unidad([0, -0.62, 0.78])
  M.verticilo = 0
  M.tubo(hilo([[0.03, -0.62, -0.3, 0.03], [0.015, -0.2, -0.33, 0.029], [0, 0.14, -0.33, 0.028], [0, 0.34, -0.26, 0.028], [0, 0.36, -0.12, 0.03], [0, 0.2, 0.0, 0.038]], 40), 14, { col: (u, v) => rampa(['#7f9a55', '#92a05c', '#a8704e'], v), dat: tl(0.5, 0.15, 0.4) })
  M.con(marco([0, 0.18, 0.02], D, [0, D[2], -D[1]]), () => florSarracenia(M, r, abre, -1))
}
// El mismo tubo visto de cerca y con una ventana: los pelos apuntan hacia abajo y en el fondo queda el líquido.
function tuboAbierto(M, r, { H, R0, R1 }) {
  const en = (u, v, g = 0) => { const a = u * TAU, R = mezcla(R0, R1, pow(v, 0.9)) - g; return [sin(a) * R, H * v, cos(a) * R] }, v0 = 0.07, v1 = 0.9, G = R1 * 0.07, mitad = (v) => 0.19 * pow(sin(PI * limita((v - v0) / (v1 - v0))), 0.3) + 0.0001, a = (u, t) => { const m = mitad(t); return m + u * (1 - 2 * m) }
  const fuera = (u, v) => funde(rampa(['#55793a', '#7fa252', '#a3bd74'], limita(v * 0.8 + 0.35 * (nubes(u * 9, v * 6) - 0.4))), '#a9505a', 0.35 * suave(0.6, 1, v) * nube(u * 22, v * 5)), dat = [CLASE.hoja, 0.4, 0.3, 0.5]
  M.parche(50, 5, (u, v) => en(u, v * v0), { cierra: true, voltea: true, col: (u, v) => fuera(u, v * v0), dat })
  M.parche(50, 6, (u, v) => en(u, mezcla(v1, 1, v)), { cierra: true, voltea: true, col: (u, v) => fuera(u, mezcla(v1, 1, v)), dat })
  for (const g of [0, 1]) M.parche(44, 44, (u, v) => { const t = mezcla(v0, v1, v); return en(a(u, t), t, g * G) }, { voltea: !g, col: (u, v) => (g ? funde(rampa(['#6b5532', '#a59a5c', '#cfd6a0', '#dfe5bd'], v), '#b9c489', 0.4 * nube(u * 20, v * 9)) : fuera(a(u, mezcla(v0, v1, v)), mezcla(v0, v1, v))), dat: g ? [CLASE.petalo, 0.3, 0.3, 0.5] : dat })
  M.parche(50, 4, (u, v) => en(u, mezcla(v1 - 0.02, 1, v), G), { cierra: true, col: '#dfe5bd', dat: [CLASE.petalo, 0.3, 0.3, 0.5] })
  for (const s of [0, 1]) M.parche(2, 50, (u, v) => { const t = mezcla(v0, v1, v); return en(a(s, t), t, u * G) }, { col: '#eef1d0', dat })
  M.parche(50, 1, (u, v) => en(u, 1, v * G), { cierra: true, col: '#eef1d0', dat })
  const yL = 0.3
  M.parche(40, 3, (u, v) => { const p = en(u, yL, G); return [p[0] * v, H * yL, p[2] * v] }, { cierra: true, voltea: true, col: (u, v) => rampa(['#8a7a48', '#7a6538'], v), dat: [CLASE.petalo, 0.3, 1, 0.5] })
  // Restos de insectos: cabezas, abdómenes y alas sueltas.
  for (let i = 0; i < 46; i++) { const t = mezcla(0.05, yL + 0.02, pow(r(), 0.8)), g = r() * TAU, R = (mezcla(R0, R1, t) - G) * 0.74 * sqrt(r()), k = mezcla(0.6, 1.1, r()) * R1; M.con(coloca([sin(g) * R, H * t, cos(g) * R], [r() - 0.5, r() - 0.5, r() - 0.5], r() * 6, [k * 0.1, k * 0.17, k * 0.1]), () => (i % 4 ? M.esfera(1, 10, { col: rampa(['#15110f', '#2f2119', '#5a3a22'], r()), dat: [CLASE.piel, 0, 0.8, 0.5] }) : foliolo(M, [0, 0, 0], 0, 2.4, 0.4, tono('#cfc6a6'), r(), CLASE.petalo, 0.1))) }
  for (let i = 0; i < 900; i++) { const t = mezcla(yL + 0.03, 0.97, pow(r(), 1.1)), u = a(r(), limita(t, v0, v1)), l = mezcla(0.05, 0.025, t), p = en(u, t, G), q = en(u, t - l * 0.55, G + R1 * 0.1), z = en(u, t - l, G + R1 * 0.13); M.tubo([[...p, R1 * 0.009], [...q, R1 * 0.006], [...z, R1 * 0.0015]], 4, { col: '#f6f5e2', dat: [CLASE.petalo, 0.8, 0.6, 0.5] }) }
}
const hojaSarr = (M, r) => { M.con(new Matrix4().makeTranslation(-0.2, 0, 0).multiply(new Matrix4().makeRotationY(0.5)).multiply(escala(2.3)), () => jarroBlanco(M, r, -1, { H: 0.33, B: 0.042, arco: 0.03 })); M.con(new Matrix4().makeTranslation(0.24, 0.08, 0).multiply(new Matrix4().makeRotationY(-0.12)), () => tuboAbierto(M, r, { H: 0.7, R0: 0.085, R1: 0.15 })) }

// ---------- Nepenthes gigante ----------
// Jarro de pie: la cuerda llega por atrás y por abajo, las alas con flecos van al frente y la tapa queda parada.
function jarroGigante(M, r, d, { H, edad = 1, corte = 0, fina = 0 }) {
  const f = r() * 9, lustre = d < 0 ? CLASE.piel : CLASE.petalo, W = H * 0.3, P = perfil([[0, 0.1], [0.07, 0.42], [0.24, 0.84], [0.46, 1], [0.7, 0.95], [0.9, 0.83], [1, 0.84]])
  const en = (u, v, g = 0) => { const a = u * TAU, c = cos(a), R = W * P(v) + g; return [sin(a) * R * 0.94, H * (v - 0.02 * sin(v * 9)) - c * W * 0.4 * pow(v, 5) + W * 0.42 * pow(max(0, -c), 5) * pow(v, 9), c * R * 1.02 - H * 0.16 * pow(1 - v, 3)] }
  const piel = (u, v) => { const h = nubes(u * 9 + f, v * 7), g = suave(0.5, 0.74, nubes(u * 13 + 4, v * 10 + f)); return funde(funde(rampa(['#5e1f2b', '#8c2f3a', '#a8483f'], limita(h * 1.2 - 0.05)), rampa(['#7d8a3c', '#a9ad52'], h), g * 0.72 * mezcla(1, 0.45, v)), '#c9a25a', 0.35 * suave(0.16, 0, v)) }, dat = [lustre, 0.2, 0.45, r()], uv = (u, v) => [u * 4, v * 2]
  if (edad < 0.4) {
    // Botón: cerrado, con la tapa pegada y cubierto de pelusa café.
    const c = (u, v) => funde(rampa(['#7a5a34', '#9a8246', '#8c6a42'], limita(nubes(u * 9 + f, v * 6) * 1.2 - 0.1)), '#a4503e', 0.3 * v), Q = perfil([[0, 0.12], [0.1, 0.5], [0.4, 0.95], [0.75, 0.9], [0.93, 0.62], [1, 0.04]])
    M.parche(con(d, 30, 10, 6, 4), con(d, 24, 8, 4, 2), (u, v) => { const a = u * TAU; return [sin(a) * W * 0.8 * Q(v), H * v + cos(a) * W * 0.1 * v, cos(a) * W * 0.86 * Q(v) - H * 0.16 * pow(1 - v, 3) + W * 0.12 * v * v] }, { cierra: true, voltea: true, col: c, dat: [CLASE.piel, 0.1, 0.2, 0.5] })
    if (d < 2) for (const s of [-1, 1]) M.parche(1, con(d, 20, 6, 3), (u, v) => { const t = mezcla(0.1, 0.8, v), a = s * 0.3, R = W * 0.84 * Q(t) + u * W * 0.14 * sin(PI * v); return [sin(a) * R, H * t, cos(a) * R - H * 0.16 * pow(1 - t, 3)] }, { col: '#8a5a3c', dat: [lustre, 0.4, 0.2, 0.5] })
    return
  }
  const nu = con(d, 48, 18, 10, 6), nv = con(d, 44, 14, 7, 3), a = (u) => (corte ? corte + u * (1 - 2 * abs(0.25)) : u)
  M.parche(nu, nv, (u, v) => en(a(u), v), { cierra: !corte, voltea: true, col: (u, v) => piel(a(u), v), dat, uv })
  if (d < 2 || corte) M.parche(nu, con(d, 40, 5, 2), (u, v) => en(a(u), mezcla(corte ? 0 : 0.55, 1, v), -W * 0.05), { cierra: !corte, col: (u, v) => { const t = mezcla(corte ? 0 : 0.55, 1, v), h = nubes(u * 9, t * 9 + f); return funde(rampa(['#a8ac4c', '#b9c65a', '#cfd07c'], limita(h)), '#7d2f4a', suave(0.5, 0.72, nubes(u * 7 + 3, t * 8)) * 0.7) }, dat: [lustre, 0.3, 0.6, 0.5], uv })
  if (!corte && d < 2) M.parche(con(d, 30, 12, 6), 2, (u, v) => { const p = en(u, 0.55, -W * 0.05), z = -H * 0.16 * pow(0.45, 3); return [p[0] * v, H * 0.55, z + (p[2] - z) * v] }, { cierra: true, voltea: true, col: (u, v) => rampa(['#3a3420', '#57502c'], v), dat: [lustre, 0.1, 1, 0.5] })
  // Dos alas al frente, con flecos.
  if (!corte) for (const s of [-1, 1]) {
    const A = (v) => s * mezcla(0.045, 0.075, v), ala = (t, u) => { const v = mezcla(0.1, 0.9, t); return en(A(v) + s * u * 0.012, v, u * W * 0.15 * pow(sin(PI * mezcla(0.1, 0.95, t)), 0.6)) }
    M.parche(1, con(d, 30, 9, 4, 2), (u, v) => ala(v, u), { col: (u, v) => funde(piel(A(v), v), '#c4604e', 0.5 * u), dat: [lustre, 0.5, 0.3, 0.5] })
    for (let i = 0, n = con(d, 30, 15, 6, 0); i < n; i++) { const t = (i + 0.5) / n, p = ala(t, 1), q = en(A(t) + s * 0.03, mezcla(0.1, 0.9, t) + 0.015 * sin(i * 5), W * mezcla(0.28, 0.4, r())); if (d < 0) M.tubo([[...p, W * 0.014], [...q, W * 0.005]], 5, { col: '#a8444a', dat: [lustre, 0.5, 0.3, 0.5] }); else M.parche(1, 1, (u, v) => { const w = (u - 0.5) * W * con(d, 0, 0.05, 0.1) * (1 - 0.6 * v); return [mezcla(p[0], q[0], v), mezcla(p[1], q[1], v) + w, mezcla(p[2], q[2], v)] }, { col: '#b04a4a', dat: [lustre, 0.5, 0.3, 0.5] }) }
  }
  // Labio ancho, festoneado y con costillas que por dentro acaban en dientes.
  const RO = perfil([[0, -0.2], [0.14, -0.15], [0.34, -0.04], [0.55, 0.12], [0.78, 0.31], [0.92, 0.4], [1, 0.38]]), AL = perfil([[0, -0.3], [0.14, -0.12], [0.34, 0.07], [0.55, 0.13], [0.78, 0.07], [0.92, -0.03], [1, -0.12]]), K = con(d, fina ? 76 : 46, 0, 0, 0), b0 = corte ? corte : 0
  const labio = (u, s) => { const t = b0 + u * (corte ? 0.5 : 1), g = t * TAU, c = cos(g), at = suave(-0.72, -0.96, c), fest = suave(0.35, 1, s) * (1 - at), p = en(t, 1), k = W * mezcla(1, 0.55, at), o = RO(s) + 0.085 * fest * sin(g * 9 + f) + 0.03 * fest * sin(g * 23 + f), h = AL(s) + 0.07 * fest * sin(g * 9 + f + 1.2) + (K ? 0.011 * cos(g * K) * sin(PI * s) : 0); return [p[0] + sin(g) * o * k, p[1] + h * k, p[2] + c * o * k] }
  M.parche(con(d, K * (fina ? 6 : 4), 44, 20, 9) >> (corte ? 1 : 0), con(d, fina ? 16 : 9, 6, 3, 2), labio, { cierra: !corte, voltea: true, col: (u, s) => { const h = K ? 0.5 + 0.5 * cos((b0 + u * (corte ? 0.5 : 1)) * TAU * K) : 0.35 + 0.65 * (round(u * 44) % 2), c = rampa(d < 0 ? ['#7d1420', '#b3202c', '#cf4a44'] : ['#5a0d17', '#94172a', '#b2303a'], limita(0.2 + 0.55 * h + 0.25 * nube(u * 17, s * 3))); return funde(c, '#d98a52', 0.25 * suave(0.85, 1, s)) }, dat: [lustre, 0.15, 1, 0.5], uv: (u, s) => [u * 30, s] })
  if (d < 0) for (let i = 0; i < K; i++) { const u = (i + 0.5) / K; if (cos((b0 + u * (corte ? 0.5 : 1)) * TAU) < -0.86) continue; const p = labio(u, 0.01), q = labio(u, 0.12); M.tubo([[...q, W * 0.012], [...p, W * 0.01], [p[0] * 0.965, p[1] - W * 0.1, p[2] * 0.965, W * 0.002]], 5, { col: '#8f1622', dat: [lustre, 0.1, 1, 0.5] }) }
  // Tapa enorme y abombada; por dentro lleva las glándulas de néctar.
  const o = en(0.5, 1), L = W * 2.55, w = (t) => W * (0.2 + 0.98 * pow(max(0, sin(PI * pow(mezcla(0.03, 1, t), 0.8))), 0.6)), T = edad < 0.9 ? 1.15 : 0.5
  M.con(marco([o[0], o[1] + W * 0.02, o[2] - W * 0.02], [0, cos(T), sin(T)], [0, -sin(T), cos(T)]), () => {
    const alza = (s, t) => { const q = sqrt(s * s + pow((t - 0.5) * 1.9, 2)); return W * (0.34 * pow(min(1.1, q), 2.4) - 0.3 - 0.035 * (pow(1 - abs(abs(s) - 0.34) / 0.34, 6) * (abs(s) < 0.68 ? 1 : 0)) * sin(PI * t) + 0.05 * sin(t * 11 + s * 5 + f) * q * q + 0.3 * pow(1 - t, 7)) }, curva = (t) => -0.15 + 0.5 * t, na = con(d, 30, 10, 5, 3), nb = con(d, 34, 11, 5, 3)
    const q = tira(M, { L, ancho: w, curva, alza, junta: 1.5, nu: na, nv: nb, col: (u, v) => { const h = nubes(u * 6 + f, v * 7); return funde(rampa(['#7d2430', '#a33a3e', '#bd5b4c'], limita(h * 1.2 - 0.05)), '#c98a50', 0.3 * pow(abs(u * 2 - 1), 4)) }, dat: [lustre, 0.35, 0.5, r()], uv: (u, v) => [u * 2, v * 2] })
    if (d < 2) tira(M, { L, ancho: (t) => w(t) * 0.995, curva, alza: (s, t) => alza(s, t) - W * 0.03, junta: 1.5, nu: na, nv: nb, col: (u, v) => funde(piel(u, v * 0.6), '#6a5a34', 0.25), dat, uv: (u, v) => [u * 2, v * 2] })
    if (d < 1) for (let i = 0, n = d < 0 ? (fina ? 260 : 80) : 26; i < n; i++) { const s = (r() * 2 - 1) * 0.85, t = mezcla(0.12, 0.92, r()); M.con(coloca(q.punto(s, t, W * 0.012), q.hacia(t)[1], r() * 6, W * con(d, 0.018, 0.035)), () => M.torno(con(d, fina ? 8 : 5, 4), con(d, fina ? 3 : 1, 1), (v) => [cos(v * PI * 0.5), sin(v * PI * 0.5)], { col: '#f0c9a0', dat: [lustre, 0.5, 1, 0.5] })) }
    if (d < 1) M.tubo([[0, W * 0.02, -W * 0.05, W * 0.035], [W * 0.03, W * 0.02, -W * 0.25, W * 0.028], [W * 0.06, W * 0.14, -W * 0.42, W * 0.008]], con(d, 8, 4), { col: '#8a4a3c', dat: [CLASE.piel, 0.3, 0.3, 0.5] })
  })
  if (corte) {
    // Canto de la pared y líquido del fondo.
    for (const s of [0, 1]) M.parche(2, 50, (u, v) => en(a(s), v, -u * W * 0.05), { col: '#dfe0a2', dat: [CLASE.hoja, 0.4, 0.3, 0.5] })
    M.parche(36, 5, (u, v) => { const y = 0.34, p = en(a(u), y, -W * 0.05), z = -H * 0.16 * pow(1 - y, 3); return [p[0] * v, H * y, z + (p[2] - z) * v] }, { voltea: true, col: (u, v) => rampa(['#8d8a4a', '#76733c'], v), dat: [lustre, 0.3, 1, 0.5] })
    for (let i = 0; i < 620; i++) { const t = mezcla(0.37, 0.95, r()), u = a(mezcla(0.02, 0.98, r())), p = en(u, t, -W * 0.055), c = [-sin(u * TAU), 0.25, -cos(u * TAU)]; M.con(coloca(p, c, 0, W * mezcla(0.013, 0.02, r())), () => M.torno(6, 2, (v) => [cos(v * PI * 0.5), sin(v * PI * 0.5) * 0.7], { col: '#7d2f3a', dat: [lustre, 0.2, 1, 0.5] })) }
    for (let i = 0; i < 26; i++) { const t = mezcla(0.06, 0.33, r()), u = a(r()), k = sqrt(r()) * 0.82, p = en(u, t, -W * 0.06); M.con(coloca([p[0] * k, p[1], p[2] * k - 0.0], [r() - 0.5, r() - 0.5, r() - 0.5], r() * 6, [W * 0.03, W * 0.06, W * 0.03]), () => M.esfera(1, 8, { col: rampa(['#1a1411', '#4a3020'], r()), dat: [CLASE.piel, 0, 0.5, 0.5] })) }
  }
}
// Hoja de cuero en arco. Devuelve de dónde sale la cuerda, en las coordenadas de la hoja.
function hojaCuero(M, r, d, { L, W, cae, vieja = 0 }) {
  const f = r() * 9, w = (t) => (t < 0.18 ? mezcla(L * 0.034, W * 0.36, pow(max(0, (t - 0.1) / 0.08), 1.5) * (t > 0.1 ? 1 : 0)) : W * mezcla(0.36, 1, sin(min(1, (t - 0.18) / 0.34) * PI * 0.5)) * sqrt(max(0, 1 - pow(max(0, (t - 0.66) / 0.34), 2.6)))) + 0.0008
  const col = (u, v) => { const h = nubes(u * 4 + f, v * 9), e = abs(u * 2 - 1); return funde(funde(rampa(d < 0 ? ['#35592a', '#4f7a3a', '#6f9448'] : ['#1c3416', '#2f5024', '#486a32'], limita(h * 1.1)), d < 0 ? '#9aa85c' : '#7d8c48', 0.45 * suave(0.07, 0.02, abs(u - 0.5))), '#8c3a3a', 0.4 * suave(0.9, 1, e) + vieja * 0.5 * h) }
  const op = { L, ancho: w, curva: (t) => -cae * t, alza: (s, t) => w(t) * (0.16 * abs(s) * (1 - t * 0.6) + 0.15 * sin(t * 21 + (s > 0 ? 1.8 : 0) + f) * s * s * (t > 0.2 ? 1 : 0)), nu: con(d, 20, 8, 4, 2), nv: con(d, 48, 16, 8, 4) }
  const q = tira(M, { ...op, col, dat: d < 0 ? [CLASE.hoja, 0.3, 0.6, r()] : [CLASE.paralela, 0.25, 0.42, r()] })
  if (d < 0) tira(M, { ...op, ancho: (t) => w(t) * 0.995, alza: (s, t) => op.alza(s, t) - L * 0.003, col: '#8b9a5a', dat: [CLASE.hoja, 0.3, 0.25, 0.5] })
  if (d < 2) M.tubo(Array.from({ length: con(d, 14, 6, 4) }, (_, i, n = con(d, 13, 5, 3)) => [...q.punto(0, (i / n) * 0.96, -L * 0.006), L * mezcla(0.02, 0.009, i / n)]), con(d, 10, 4, 3), { col: '#8a8a4e', dat: [CLASE.hoja, 0.3, 0.3, 0.5] })
  return q
}
// Bolita de anteras de la flor macho y gotitas de néctar en sus tépalos.
// Estambre como pieza de corona: así cierra junto con los pétalos y no los atraviesa en el botón.
const estambre = (q) => ({ caeCerrada: 0, cierra: 1, ...q, forma: (M, h, r, op) => {
  const v0 = M.verticilo, l = q.largo * mezcla(0.85, 1.1, r()), g = q.grueso, A = q.antera, c = -0.12 * l * h.cae, lados = (op?.fino ?? 1) < 0.7 ? 3 : 5
  M.verticilo = 3
  M.tubo([[0, 0, 0, g], [0, l * 0.5, c * 0.25, g * 0.85], [0, l, c, g * 0.7]], lados, { col: q.col, dat: [CLASE.petalo, 0.5, 0.2, 0.5] })
  M.tubo([-0.5, -0.3, 0.3, 0.5].map((u, j) => [0, l + A.largo * u, c, A.grueso * (j % 3 ? 1 : 0.35)]), lados + 1, { col: A.col, dat: [CLASE.polen, 0.1, 0.2, r()] })
  M.verticilo = v0
} })
// El motor pasa de botón a flor con los mismos vértices: en el botón el néctar va adentro y diminuto.
function gotasYAnteras(M, fino, abre) {
  const v0 = M.verticilo
  M.verticilo = 3
  M.con(coloca([0, 0.45, 0], [0, 1, 0]), () => { for (let i = 0, n = fino < 0.7 ? 20 : 44; i < n; i++) { const y = 1 - (2 * (i + 0.5)) / n, q = sqrt(1 - y * y), a = i * DORADO, D = [cos(a) * q, y, sin(a) * q]; if (y < -0.75) continue; M.con(coloca([D[0] * 0.085, D[1] * 0.07, D[2] * 0.085], D, 0, [0.03, 0.026, 0.021]), () => M.esfera(1, 9, { col: (u, v) => rampa(['#a8802a', '#e0bd48', '#f2d878'], v), dat: [CLASE.polen, 0.1, 0.1, 0.5] })) } })
  M.verticilo = 2
  for (let i = 0; i < 4; i++) for (let j = 0; j < 9; j++) {
    const a = (i / 4) * TAU + 0.3 * (az2(i, j) - 0.5) * 2 * abre, k = mezcla(0.12, 0.3, az2(j, i + 4)), R = mezcla(0.05, k, abre)
    M.con(coloca([cos(a) * R, mezcla(k, 0.025 - k * 0.5, abre), sin(a) * R], [cos(a) * 0.3, 1, sin(a) * 0.3], 0, mezcla(0.0005, 0.009, abre)), () => M.esfera(1, 8, { col: '#f6ecc4', dat: [CLASE.petalo, 0.8, 1, 0.5] }))
  }
  M.verticilo = v0
}
const TEPALO = ['#7a5a2c', '#a8873f', '#c9a95c']
// Florecita macho: cuatro tépalos hacia atrás y una columna con su bolita de anteras. Sale hacia +Y y mide uno.
function florNep(M, d) {
  for (let i = 0; i < 4; i++) M.con(petalo((i / 4) * TAU, d > 1 ? 1.5 : 1.75, 0.03, 0, 1), () => M.parche(con(d, 6, 2, 1, 1), con(d, 8, 2, 1, 1), (u, v) => { const s = u * 2 - 1, w = d > 0 ? 0.17 : 0.17 * pow(sin(PI * mezcla(0.16, 0.95, v)), 0.6); return [s * w, 0.46 * v, 0.05 * s * s - 0.16 * v * v] }, { col: (u, v) => rampa(TEPALO, 0.3 + 0.6 * v), dat: [CLASE.petalo, 0.3, 0.5, 0.5] }))
  if (d < 2) M.tubo([[0, 0, 0, 0.045], [0, 0.34, 0, 0.035]], con(d, 8, 3, 3), { col: '#9a5a3c', dat: [CLASE.petalo, 0.3, 0.3, 0.5] })
  M.con(coloca([0, d > 1 ? 0.2 : 0.4, 0], [0, 1, 0], 0, [0.12, 0.1, 0.12]), () => M.torno(con(d, 12, 5, 4, 3), con(d, 8, 3, 2, 2), (v) => [sin(v * PI), -cos(v * PI)], { col: '#d9b23a', dat: [CLASE.polen, 0.1, 0.1, 0.5] }))
}
function racimoNep(M, r, d, { alto, n, R = 0.032 }) {
  const lado = r() * TAU, en = (t) => [cos(lado) * 0.03 * t * t, alto * t, sin(lado) * 0.03 * t * t]
  M.tubo(con(d, [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1], [0, 0.25, 0.5, 0.75, 1], [0, 0.5, 1], [0, 1]).map((t) => [...en(t), 0.0045 * mezcla(1.1, 0.35, t)]), con(d, 10, 5, 3, 3), { col: (u, v) => rampa(['#6f6a3a', '#8a6a3c', '#9a6a40'], v), dat: tl(0.5, 0.1, 0.35) })
  const F = unaVez('florNep' + d, (Q) => florNep(Q, d))
  for (let i = 0; i < n; i++) {
    const par = i >> 1, t = mezcla(0.42, 1, pow(par / (n / 2), 0.92)), a = par * DORADO + (i % 2) * 0.55, o = en(t), l = R * mezcla(1, 0.42, pow(t, 4)) * mezcla(0.85, 1.1, r()), k = t > 0.93 ? 0.55 : 1, D = unidad([cos(a), 0.25 + 0.5 * pow(t, 3), sin(a)]), p = suma(o, D, l)
    if (d < 1) M.tubo([[...o, 0.0011], [...p, 0.0008]], con(d, 6, 3), { col: '#9a7a48', dat: tl(0.5, 0.2, 0.3) })
    M.pega(F, coloca(p, D, r() * 6, 0.0165 * k * con(d, 1, 1.05, 1.4, 2)), mezcla(0.85, 1.1, r()))
  }
}
function nep1(M, r, d, ep, { n = 8, L = 0.3, jarros, racimo = 0.5, giro = 0, piso = () => 0, R = 0.28, angulos = [], cara = 0 }) {
  // Tallo corto y grueso, tapado por las bases de las hojas.
  M.tubo([[0, -0.01, 0, 0.014], [0.004, 0.03, 0, 0.0135], [0, 0.065, 0.004, 0.011]], con(d, 16, 8, 5, 4), { col: (u, v) => rampa(['#6a4a30', '#7a5a3c', '#7f8a4a'], v), dat: tl(0.5, 0.05, 0.25) })
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), a = angulos[i] ?? giro + i * DORADO, e = mezcla(0.56, 1.25, pow(t, 1.4)) + (r() - 0.5) * 0.12, l = L * mezcla(1, 0.55, t * t) * mezcla(0.9, 1.08, r()), b = [cos(a) * 0.008, mezcla(0.012, 0.062, t), sin(a) * 0.008], D = [cos(a) * cos(e), sin(e), sin(a) * cos(e)], N = [-cos(a) * sin(e), cos(e), -sin(a) * sin(e)], J = jarros[i]
    let q
    M.con(marco(b, D, N), () => { q = hojaCuero(M, r, d, { L: l, W: l * 0.155, cae: mezcla(1.05, 0.7, t), vieja: i === 0 ? 0.7 : 0 }) })
    const mundo = (p) => [0, 1, 2].map((k) => b[k] + D[k] * p[1] + N[k] * p[2]), s = mundo(q.punto(0, 0.955, -L * 0.004)), z = q.hacia(0.95)[0], g = [0, 1, 2].map((k) => D[k] * z[1] + N[k] * z[2])
    if (!J) { // Hoja nueva: la cuerda apenas empieza y trae un botoncito.
      const h = suma(s, g, 0.05); M.tubo(hilo([[...s, 0.0022], [...suma(suma(s, g, 0.025), [0, -1, 0], 0.006), 0.0018], [...suma(h, [0, 1, 0], 0.006), 0.002], [...suma(h, [cos(a), 1.6, sin(a)], 0.012), 0.003]], con(d, 12, 6, 3, 2)), con(d, 8, 4, 3, 3), { col: '#9a7a44', dat: tl(0.5, 0.1, 0.3) }); continue
    }
    // La cuerda baja de la punta, toca el suelo y entra al jarro por atrás.
    const [h, edad, corre, ra] = J, A = a + corre, rho = R * ra, px = cos(A) * rho, pz = sin(A) * rho, y = piso(px, pz), F = cara ? PI / 2 + cara * (((A - PI / 2 + 9 * PI) % TAU) - PI) : A + (r() - 0.5) * 0.7, dir = [cos(F), 0, sin(F)], k = h * 0.3, base = [px - dir[0] * (h * 0.16), y + 0.004, pz - dir[2] * (h * 0.16)], atras = [px - dir[0] * (h * 0.36), piso(px - dir[0] * h * 0.36, pz - dir[2] * h * 0.36) + 0.006, pz - dir[2] * (h * 0.36)], m = suma(s, g, 0.045)
    M.tubo(hilo([[...s, 0.0026], [...suma(s, g, 0.022), 0.0024], [...suma(m, [0, -1, 0], 0.018), 0.0025], [(m[0] + atras[0]) / 2 + 0.02 * sin(i), mezcla(m[1], atras[1], 0.55), (m[2] + atras[2]) / 2 + 0.02 * cos(i), 0.003], [...atras, 0.0042], [...base, 0.0068 * (h / 0.2)], [...suma(base, suma([0, 1, 0], dir, 0.4), h * 0.05), h * 0.034]], con(d, 48, 16, 8, 5)), con(d, 12, 6, 4, 3), { col: (u, v) => rampa(['#8a8a4e', '#9a7a44', '#8c5a3c', '#8c3f3a'], v), dat: [CLASE.piel, 0.1, 0.4, 0.5] })
    M.con(marco([px, y - 0.003, pz], suma([0, 1, 0], dir, 0.07), dir), () => jarroGigante(M, semilla(floor(r() * 9e5)), d, { H: h, edad }))
  }
  if (racimo) ep('flor', 0.1 + 0.2 * r(), [0, 0.06, 0], () => M.con(new Matrix4().makeTranslation(0, 0.05, 0), () => racimoNep(M, semilla(31), d, { alto: racimo, n: con(d, 110, 76, 44, 22) })))
}
const JARROS = [[0.2, 1, 0.1, 0.98], [0.185, 1, -0.12, 0.92], [0.17, 1, 0.14, 1], [0.12, 0.8, -0.1, 0.86], [0.065, 0.2, 0.25, 0.72]]
function charolaNep(M, r, d, ep) {
  const R = 0.37
  charola(M, d, { R, alto: 0.06, col: ['#63392a', '#8d5138', '#aa6b4b'] })
  const y = musgo(M, r, d, { R: R * 0.945, y: 0.048, alza: 0.014, n: 560, tonos: MUSGO, talla: 0.0115 })
  M.con(new Matrix4().makeTranslation(0, y(0, 0), 0), () => nep1(M, r, d, ep, { n: 8, L: 0.3, jarros: JARROS, racimo: 0.46, giro: r() * 6, piso: (x, z) => y(x, z) - y(0, 0), R: 0.265 }))
}
// Cápsula en huso que se abre en cuatro; adentro, semillas como hilos.
function capsulaNep(M, r, fino, corte, partes = []) {
  const nu = round(mezcla(6, 14, limita(fino))), P = perfil([[0, 0.07], [0.12, 0.115], [0.4, 0.165], [0.7, 0.125], [0.92, 0.05], [1, 0.02]]), cafe = ['#7a4520', '#a8692f', '#c48a48'], abre = (v) => 0.16 * pow(max(0, v - 0.42) / 0.58, 1.5)
  const valva = (a0, g) => (u, v) => { const t = a0 + (u - 0.5) * (PI / 2) * (v > 0.42 ? mezcla(1, 0.84, suave(0.42, 0.8, v)) : 1), R = P(v) - g, e = abre(v); return [cos(t) * R + cos(a0) * e, -0.42 + v * 0.9, sin(t) * R + sin(a0) * e] }
  for (let i = 0; i < 4; i++) {
    const a0 = (i / 4) * TAU + PI / 4; if (corte && sin(a0) > 0) continue
    for (const g of [0, 0.014]) M.parche(nu, 30, valva(a0, g), { voltea: !g, col: (u, v) => (g ? rampa(['#d9a860', '#c4924c'], nube(u * 5, v * 20)) : funde(rampa(cafe, limita(0.2 + nubes(u * 5 + i * 3, v * 14))), '#5a3418', 0.5 * pow(abs(u * 2 - 1), 8))), dat: [CLASE.seco, 0.1, 0.3, 0.5], uv: (u, v) => [u, v * 3] })
  }
  for (let i = 0; i < (corte ? 110 : 150); i++) {
    const a = corte ? PI + r() * PI : r() * TAU, q = 0.1 * sqrt(r()), y = mezcla(-0.32, 0.22, r()), l = mezcla(0.16, 0.24, r()), x = cos(a) * q, z = sin(a) * q - (corte ? 0.012 : 0), s = [(r() - 0.5) * 0.06, 0, corte ? -0.01 : (r() - 0.5) * 0.06]
    M.tubo([[x, y, z, 0.0015], [x + s[0] * 0.4, y + l * 0.45, z + s[2] * 0.4, 0.004], [x + s[0] * 0.5, y + l * 0.55, z + s[2] * 0.5, 0.004], [x + s[0], y + l, z + s[2], 0.0012]], 5, { col: (u, v) => funde('#dcc594', '#7a5228', abs(v - 0.5) < 0.2 ? 1 : 0), dat: [CLASE.seco, 0.5, 0.3, 0.5] })
  }
  M.tubo([[0, -0.41, 0, 0.07], [0, -0.48, 0, 0.032], [0.01, -0.7, 0, 0.026]], 12, { col: '#8a5a34', dat: tl() })
  for (let i = 0; i < 4; i++) if (!corte || sin((i / 4) * TAU) < 0.5) M.con(petalo((i / 4) * TAU, 2.0, 0.05, -0.42, 1), () => lamina(M, { largo: 0.13, ancho: 0.6, beta: [0.6, 0.7], cae: 0.4, pasos: 8, cara: 4, clase: CLASE.seco, col: ['#6f4a28', '#8d6a3c'] }, r))
  partes.push(...(corte ? [{ n: 'Cáscara: se abre en cuatro', p: [0.14, 0.02, -0.01] }, { n: 'Semillas como hilos', p: [-0.04, 0.1, 0] }, { n: 'El granito va al centro del hilo', p: [0.03, -0.12, 0.06] }] : [{ n: 'Se abre en cuatro', p: [0.2, 0.4, 0.15] }, { n: 'Semillas: vuelan con el viento', p: [0.02, 0.2, 0.05] }]))
}
// Lámina de la hoja: un solo órgano, de la base al jarro. A un lado, el jarro partido.
const hojaNep = (M, r) => {
  let q
  M.con(new Matrix4().makeTranslation(-0.62, 0.02, -0.05).multiply(new Matrix4().makeRotationZ(0.16)), () => { q = hojaCuero(M, r, -1, { L: 1.0, W: 0.135, cae: 0.35 }) })
  const s = q.punto(0, 0.955, -0.01), c = cos(0.16), n = sin(0.16), e = [-0.62 + s[0] * c - s[1] * n, 0.02 + s[0] * n + s[1] * c, -0.05 + s[2]]
  M.tubo(hilo([[...e, 0.009], [e[0] + 0.02, e[1] + 0.06, e[2], 0.0085], [e[0] + 0.22, e[1] + 0.03, e[2] + 0.02, 0.009], [-0.3, 0.55, 0, 0.0095], [-0.24, 0.16, -0.05, 0.012], [-0.14, 0.02, -0.12, 0.016], [-0.06, 0.03, -0.09, 0.022]], 70), 14, { col: (u, v) => rampa(['#8a8a4e', '#9a7a44', '#8c5a3c', '#8c3f3a'], v), dat: tl(0.5, 0.1, 0.4) })
  M.con(new Matrix4().makeTranslation(-0.02, 0, 0).multiply(new Matrix4().makeRotationY(0.32)), () => jarroGigante(M, r, -1, { H: 0.56, fina: 1 }))
  M.con(new Matrix4().makeTranslation(0.52, 0, 0).multiply(new Matrix4().makeRotationY(-1.3)), () => jarroGigante(M, r, -1, { H: 0.56, corte: 0.5, fina: 1 }))
}

// ---------- Cápsulas que se abren en valvas: rocío de sol y violeta ----------
function valvas(M, r, fino, corte, { n, P, desde, cuanto, cafe, dentro, semilla: S, sepalos: Q, rabo }) {
  const abre = (v) => cuanto * pow(max(0, v - desde) / (1 - desde), 1.4), mitad = PI / n
  for (let i = 0; i < n; i++) for (const giro of corte ? [-TAU, 0] : [0]) {
    const c = PI * 1.5 + (i / n) * TAU + giro, lo = corte ? max(PI, c - mitad) : c - mitad, hi = corte ? min(TAU, c + mitad) : c + mitad
    if (hi - lo < 0.02) continue
    for (const g of [0, 0.022]) M.parche(max(3, round((fino > 0.5 ? 9 : 2) * (hi - lo))), fino > 0.5 ? 26 : 5, (u, v) => { const a = c + (mezcla(lo, hi, u) - c) * (v > desde ? mezcla(1, 0.8, suave(desde, 1, v)) : 1), R = P(v) - g, e = abre(v); return [cos(a) * R + cos(c) * e, -0.42 + v * 0.8, sin(a) * R + sin(c) * e] }, { voltea: !g, col: (u, v) => (g ? funde(dentro, cafe[0], 0.35 * nube(u * 6 + i, v * 12)) : funde(rampa(cafe, limita(nubes(u * 6 + i * 4, v * 9) * 1.2)), cafe[0], 0.5 * pow(abs(u * 2 - 1), 9))), dat: [CLASE.seco, 0.1, 0.35, 0.5], uv: (u, v) => [u, v * 2] })
  }
  // Semillas como polvo, pegadas a la pared.
  for (let i = 0, m = fino > 0.5 ? S.n : 0; i < m; i++) { const a = corte ? PI + r() * PI : r() * TAU, v = mezcla(0.1, 0.8, r()), q = P(v) * mezcla(0.15, 0.82, sqrt(r())); M.con(coloca([cos(a) * q, -0.42 + v * 0.8, sin(a) * q - (corte ? 0.01 : 0)], [(r() - 0.5) * 1.4, 1, (r() - 0.5) * 1.4], r() * 6, [S.grueso, S.largo, S.grueso]), () => M.torno(7, 5, (t) => [sin(t * PI), -cos(t * PI)], { col: rampa(S.col, r()), dat: [CLASE.seco, 0.05, 0.5, 0.5] })) }
  for (let i = 0; i < Q.n; i++) { const a = (i / Q.n) * TAU + PI / 2; if (corte && sin(a) > 0.35) continue; M.con(petalo(a, Q.teta, 0.07, -0.43, 1), () => tira(M, { L: Q.largo, ancho: (t) => Q.ancho * pow(sin(PI * mezcla(0.2, 0.995, t)), 0.7), curva: (t) => Q.curva * t, alza: (s, t) => 0.05 * s * s * (1 - t * t * t), nu: fino > 0.5 ? 8 : 2, nv: fino > 0.5 ? 14 : 3, col: (u, v) => rampa(Q.col, limita(v * 0.8 + 0.3 * nube(u * 6 + i, v * 8))), dat: [CLASE.seco, 0.2, 0.2, 0.5] })) }
  M.tubo([[0, -0.4, 0, 0.07], [0, -0.48, 0, 0.045], [0.015, -0.75, 0, 0.04]], fino > 0.5 ? 12 : 4, { col: rabo, dat: tl() })
}

// ---------- Rocío de sol ----------
// Mosquita de la fruta: la presa de siempre. Mide uno de largo y va acostada sobre el eje Y.
function mosquita(M, d) {
  const n = con(d, 16, 6, 4, 3), ojo = '#8a2a22', dat = [CLASE.piel, 0, 0.6, 0.5]
  M.con(coloca([0, -0.16, 0.14], [0, 1, 0], 0, [0.14, 0.27, 0.13]), () => M.esfera(1, n, { col: (u, v) => rampa(['#2a1d14', '#7a5a34', '#4a3422'], 0.5 + 0.5 * sin(v * 26)), dat }))
  M.con(coloca([0, 0.16, 0.17], [0, 1, 0], 0, [0.13, 0.16, 0.14]), () => M.esfera(1, n, { col: '#4a3422', dat }))
  M.con(coloca([0, 0.38, 0.17], [0, 1, 0], 0, [0.12, 0.08, 0.1]), () => M.esfera(1, n, { col: '#3a281c', dat }))
  for (const s of [-1, 1]) {
    if (d < 1) M.con(coloca([s * 0.09, 0.39, 0.2], [s, 0.2, 0.4], 0, 0.06), () => M.esfera(1, max(4, n >> 1), { col: ojo, dat }))
    M.con(marco([s * 0.05, 0.16, 0.28], [s * 0.34, -1, 0.06], [0, 0.1, 1]), () => foliolo(M, [0, 0, 0], 0, 0.62, 0.34, tono('#c9c4b4'), 0.5, CLASE.petalo, 0.1))
    if (d < 1) for (const [y, e] of [[0.24, 0.5], [0.12, 0.05], [0, -0.5]]) M.tubo([[s * 0.08, y, 0.12, 0.012], [s * 0.24, y + e * 0.2, 0.16, 0.01], [s * 0.38, y + e * 0.5, 0.0, 0.006]], con(d, 6, 3), { col: '#2a1d14', dat })
  }
}
const pegamento = (d) => gotaDe(d, '#b52d3a', '#eeb9ae')
// Hoja en tira: la mitad de abajo es un pecíolo plano y sin trampas; la otra mitad va cubierta de tentáculos.
function hojaRocio(M, r, d, { L, W, curva, n, presa = 0, vieja = 0, fina = 0, grande = 1 }) {
  const f = r() * 9, T0 = 0.46, w = (t) => (t < T0 ? W * mezcla(0.62, 0.55, sin(t / T0 * PI)) : W * mezcla(0.62, 1, suave(T0, T0 + 0.1, t)) * sqrt(max(0, 1 - pow(max(0, (t - 0.9) / 0.1), 2.4)))) + W * 0.02
  const col = (u, v) => (vieja ? rampa(['#2f2019', '#4a3226', '#6a4c34'], nubes(u * 5 + f, v * 12)) : funde(funde(rampa(d < 0 ? ['#8fae4a', '#a8bf5f', '#c3d27e'] : ['#6f8f3c', '#8fae4a', '#a8bf5f'], limita(nubes(u * 4 + f, v * 9) * 1.2)), '#b8c77a', 0.4 * suave(0.12, 0, abs(u - 0.5))), '#c2343f', suave(T0 + 0.02, T0 + 0.14, v) * (d > 0 ? 0.62 : d < 0 ? 0.34 : 0.3) * mezcla(0.5, 1, abs(u * 2 - 1))))
  const q = tira(M, { L, ancho: w, curva, alza: (s, t) => w(t) * (t < T0 ? 0.22 : 0.16) * s * s + (vieja ? W * 0.5 * sin(t * 12 + s * 3 + f) * t : 0), nu: con(d, 8, 2, 1, 1), nv: con(d, 46, 11, 5, 3), col, dat: vieja ? [CLASE.seco, 0.1, 0.1, r()] : [CLASE.hoja, 0.75, 0.3, r()] })
  if (vieja) return q
  if (d === 1) for (const s of [-1, 1]) M.parche(4, 1, (u, v) => { const t = mezcla(T0 + 0.04, 1, u), p = q.punto(s * 0.9, t), e = q.punto(s * (1 + v * 1.15), min(1, t + v * 0.03), v * W * 1.1); return v ? e : p }, { col: (u, v) => funde('#b32f3b', '#f0a9a4', v * (round(u * 4) % 2)), dat: [CLASE.petalo, 0.6, 0.6, 0.5] })
  if (d > 1) return q
  for (let i = 0; i < n; i++) {
    // Cortos al centro y largos en la orilla.
    const borde = i % 5 < 3, lado = i % 2 ? 1 : -1, t = mezcla(T0 + 0.05, 0.985, (i + 0.5 * r()) / n), punta = suave(0.9, 1, t), s = borde ? lado * mezcla(0.84, 1, r()) : (r() * 2 - 1) * 0.72, a = abs(s), l = W * mezcla(0.42, 1.75, pow(a, 2.2)) * mezcla(0.85, 1.15, r()) * (1 + 0.15 * punta), p = q.punto(s, min(t, 0.995)), [Y, Z] = q.hacia(t), cerca = presa ? Math.exp(-pow((t - presa) / 0.12, 2)) : 0
    let D = [s * mezcla(0.4, 1.25, a) * (1 - punta * 0.5), 0, 0]
    D = unidad(suma(suma(D, Z, mezcla(1, 0.62, a)), Y, punta * 1.1 + (r() - 0.5) * 0.3))
    if (cerca > 0.2) { const meta = suma(q.punto(0, presa), q.hacia(presa)[1], W * 0.9), g = [0, 1, 2].map((k) => meta[k] - p[k]); D = unidad(suma(D, unidad(g), cerca * 1.9)) }
    const e = suma(p, D, l), m = suma(suma(p, D, l * 0.55), Z, l * 0.07), gota = W * (borde ? 0.25 : 0.2) * mezcla(0.85, 1.2, r()) * con(d, 1, 1.45, 2.6) * grande
    if (d < 0) M.tubo([[...p, W * 0.055], [...m, W * 0.036], [...e, W * 0.032]], fina ? 7 : 3, { col: (u, v) => rampa(['#a9b560', '#c2343f', '#b52d3a'], v), dat: [CLASE.hoja, 0.7, 0.4, 0.5] })
    else if (d < 1) M.parche(1, 1, (u, v) => { const k = (u - 0.5) * W * 0.13; return [mezcla(p[0], e[0], v), mezcla(p[1], e[1], v) + k, mezcla(p[2], e[2], v)] }, { col: '#c2343f', dat: [CLASE.petalo, 0.7, 0.4, 0.5] })
    if (fina) { M.con(coloca(e, D, 0, [gota * 0.55, gota * 0.75, gota * 0.55]), () => M.esfera(1, 10, { col: '#a31f30', dat: [CLASE.piel, 0.2, 0.7, 0.5] })) }
    M.pega(fina ? unaVez('gotaFina', (G) => G.esfera(1, 14, { col: (u, v) => rampa(['#a8283a', '#c24a50', '#d97a74', '#efb5a8', '#ffffff'], pow(v, 1.25)), dat: [CLASE.piel, 0.9, 1, 0.5] })) : pegamento(d), coloca(suma(e, D, gota * 0.35), D, r() * 6, [gota, gota * 1.12, gota]))
  }
  if (presa) { const [Y, Z] = q.hacia(presa); M.pega(unaVez('mosca' + d, (F) => mosquita(F, d)), marco(q.punto(0.1, presa, W * 0.32), suma(Y, [1, 0, 0], 0.35), Z, W * 2.1)) }
  return q
}
function varaRocio(M, r, d, { alto, seca }) {
  const lado = r() * TAU, x = cos(lado), z = sin(lado), verde = seca ? ['#7a6a3c', '#6a4e34'] : ['#8f8a4a', '#9a7a4a', '#a0664a'], G = alto * 0.085, P = [[0, 0, 0], [x * alto * 0.05, alto * 0.25, z * alto * 0.05], [x * alto * 0.035, alto * 0.6, z * alto * 0.035], [x * alto * 0.03, alto * 0.86, z * alto * 0.03]]
  // La punta se enrosca y lleva todos los botones del mismo lado.
  for (let i = 0; i <= 9; i++) { const g = (i / 9) * (seca ? 1.2 : 3.9), R = G * (1 - 0.055 * i); P.push([x * (alto * 0.03 + G - cos(g) * R), alto * 0.9 + sin(g) * R * (seca ? 1.6 : 1), z * (alto * 0.03 + G - cos(g) * R)]) }
  const N = con(d, 60, 22, 11, 6), H = hilo(P.map((p, i) => [...p, 0.00115 * mezcla(1, 0.55, i / (P.length - 1))]), N), en = (t) => H[round(limita(t) * N)], k = P.length - 1, t0 = 2.5 / k
  M.tubo(H, con(d, 7, 4, 3, 3), { col: (u, v) => rampa(verde, v), dat: tl(0.5, 0.3, 0.3) })
  if (d < 0) for (let i = 0; i < 260; i++) { const p = en(r() * 0.9), a = r() * TAU; M.tubo([[p[0], p[1], p[2], 0.00012], [p[0] + cos(a) * 0.0022, p[1] + 0.0004, p[2] + sin(a) * 0.0022, 0.00005]], 3, { col: '#e9e4cc', dat: [CLASE.petalo, 0.8, 0.2, 0.5] }) }
  const n = con(d, 15, 13, 9, 5), abierta = con(d, 5, 4, 3, 2)
  for (let i = 0; i < n; i++) {
    const t = mezcla(t0, 1, i / (n - 1)), o = en(t), b = en(t - 0.04), T = unidad([o[0] - b[0], o[1] - b[1], o[2] - b[2]]), lat = i % 2 ? 1 : -1, fuera = unidad(suma(suma([-T[1] * x, T[0] * x + T[2] * z, -T[1] * z], [-z, 0, x], lat * 0.35), [0, 1, 0], seca ? 0.5 : 0.15)), p = suma(o, fuera, 0.0042)
    M.tubo([[o[0], o[1], o[2], 0.0006], [...p, 0.0007]], con(d, 6, 3, 3, 3), { col: verde[1], dat: tl(0.5, 0.3, 0.3) })
    if (!seca && i === abierta) M.pega(unaVez('florRocio' + d, (F) => (d < 0 ? dibujaFlor(F, 'rocio-de-sol', semilla(5), { sinPie: true, fino: 0.8 }) : florecita(F, semilla(5), d, { largo: 0.5, ancho: 0.24, abre: 0.3, hondo: 0.03, cols: ['#8f3f80', '#c463ab', '#d77fc0'], sepalo: '#7f8a48', centro: '#f0cf3a', estambres: 5, punta: 0.86 }))), coloca(p, fuera, 0, 0.021))
    else { const k = seca ? 0.0029 : i < abierta ? 0.0026 : mezcla(0.0026, 0.0011, (i - abierta) / (n - abierta)); M.con(coloca(suma(p, fuera, k), fuera, 0, [k * 0.72, k * 1.25, k * 0.72]), () => M.torno(con(d, 12, 5, 4, 3), con(d, 8, 3, 2, 2), (v) => [sin(v * PI), -cos(v * PI)], { col: (u, v) => (seca ? rampa(['#6a5234', '#3a2a22', '#2a1d18'], v) : rampa(['#7f8a48', '#9a9a54', i < abierta ? '#8a5a4a' : '#c96a9c'], v)), dat: [CLASE.piel, 0.3, 0.3, 0.5] })) }
  }
}
function rocio1(M, r, d, ep, { k = 1, n = 14, alto = 0.2, flor = 1, baya = 0, tallo = 0.022, lado = 0 }) {
  // Tallito cubierto por las hojas secas de otros años.
  M.tubo([[0, -0.003, 0, 0.0028 * k], [0, tallo * k, 0, 0.0026 * k]], con(d, 12, 5, 4, 3), { col: '#5a4030', dat: tl(0.5, 0, 0.1) })
  for (let i = 0, m = con(d, 16, 8, 4, 2); i < m; i++) { const a = i * DORADO + 1, e = -mezcla(0.5, 1.2, r()); M.con(marco([cos(a) * 0.002, tallo * k * mezcla(0.5, 0.9, i / m), sin(a) * 0.002], [cos(a) * cos(e), sin(e), sin(a) * cos(e)], [-cos(a) * sin(e), cos(e), -sin(a) * sin(e)]), () => hojaRocio(M, r, d, { L: tallo * k * mezcla(1, 1.35, r()), W: 0.0026 * k, curva: (t) => 0.3 * t, n: 0, vieja: 1 })) }
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), a = lado + i * DORADO, nueva = i === n - 1, presa = i === 3 || i === 8, e = mezcla(0.1, 1.28, pow(t, 0.95)) + (r() - 0.5) * 0.16, L = k * mezcla(0.088, 0.05, pow(t, 2)) * mezcla(0.88, 1.1, r()), c0 = mezcla(0.5, 0.25, t) * (r() > 0.3 ? 1 : -0.4)
    // La hoja nueva nace enrollada como un caracol; la que atrapó algo se dobla sobre la presa.
    const curva = nueva ? (s) => 8.5 * suave(0.35, 1, s) : presa ? (s) => c0 * s + 3.1 * suave(0.66, 0.98, s) : (s) => -0.36 * (1 - t) * sin(s * PI * 0.5) + c0 * s * s
    M.con(marco([cos(a) * 0.0025 * k, k * mezcla(tallo * 0.8, tallo * 1.12, t), sin(a) * 0.0025 * k], [cos(a) * cos(e), sin(e), sin(a) * cos(e)], [-cos(a) * sin(e), cos(e), -sin(a) * sin(e)]), () => hojaRocio(M, r, d, { L: nueva ? L * 0.8 : L, W: 0.0036 * k, curva, n: con(d, 76, 32, 0, 0), presa: presa ? 0.74 : 0 }))
  }
  if (flor) ep('flor', 0.1 + 0.25 * r(), [0, 0.02, 0], () => M.con(new Matrix4().makeTranslation(0.003, tallo * k, 0), () => varaRocio(M, semilla(floor(r() * 99)), d, { alto })))
  if (baya) ep('fruto', 0.1 + 0.25 * r(), [0, 0.02, 0], () => M.con(new Matrix4().makeTranslation(-0.003, tallo * k, 0), () => varaRocio(M, semilla(floor(r() * 99) + 7), d, { alto: alto * 0.9, seca: 1 })))
}
function charolaRocio(M, r, d, ep) {
  const R = 0.2
  charola(M, d, { R, alto: 0.05, col: ['#70432f', '#a06040', '#b97750'] })
  const y = musgo(M, r, d, { R: R * 0.945, y: 0.038, n: 430, tonos: ESFAGNO })
  for (const [i, [x, z, k, n, flor, baya]] of [[0.005, 0.0, 1.25, 15, 1, 0], [0.112, -0.03, 1.05, 12, 0, 1], [-0.108, 0.02, 1.12, 13, 1, 0], [0.035, 0.115, 0.95, 11, 0, 0], [-0.045, -0.11, 1.05, 12, 1, 1], [0.12, 0.078, 0.75, 9, 0, 0], [-0.07, 0.118, 0.7, 9, 0, 0]].entries()) M.con(new Matrix4().makeTranslation(x, y(x, z), z), () => rocio1(M, semilla(i * 57 + 9 + floor(r() * 500)), d, ep, { k, n, flor, baya, alto: 0.2 + 0.03 * (i % 3), lado: i * 1.3 }))
}
// Hoja abierta, hoja enrollada sobre su presa y un tentáculo muy de cerca.
const hojaDeRocio = (M, r) => {
  M.con(new Matrix4().makeTranslation(-0.3, 0, 0), () => hojaRocio(M, r, -1, { L: 1, W: 0.052, curva: (t) => 0.25 * t, n: 210, fina: 1 }))
  M.con(new Matrix4().makeTranslation(0.06, 0, -0.08).multiply(new Matrix4().makeRotationY(-1.32)), () => hojaRocio(M, r, -1, { L: 0.98, W: 0.052, curva: (t) => 0.1 * t + 3.0 * suave(0.6, 1, t), n: 180, presa: 0.72, fina: 1 }))
  M.con(new Matrix4().makeTranslation(0.5, 0.12, 0), () => {
    M.tubo(hilo([[0.02, 0, 0, 0.05], [0, 0.15, 0, 0.032], [-0.005, 0.32, 0, 0.026], [0, 0.48, 0, 0.03]], 24), 18, { col: (u, v) => rampa(['#a8bf5f', '#b98a52', '#c2343f', '#a32436'], v), dat: [CLASE.hoja, 0.5, 0.4, 0.5] })
    M.con(coloca([0, 0.56, 0], [0, 1, 0], 0, [0.068, 0.1, 0.068]), () => M.esfera(1, 34, { col: (u, v) => rampa(['#8f1c2c', '#c2343f', '#d8505a'], nubes(u * 12, v * 7)), dat: [CLASE.piel, 0.2, 0.8, 0.5] }))
    // La gota se dibuja abierta al frente para que se vea la cabeza que la fabrica.
    for (const s of [0, 1]) M.parche(30, 26, (u, v) => { const a = mezcla(0.95, TAU - 0.95, u), q = v * PI, R = 0.17 - s * 0.008; return [sin(q) * sin(a) * R, 0.57 - cos(q) * R * 1.12, sin(q) * cos(a) * R] }, { voltea: !s, col: (u, v) => funde('#f7e7de', '#ffffff', v), dat: [CLASE.petalo, 0.95, 1, 0.5] })
  })
}

// ---------- Violeta de barranca ----------
// Hoja ancha que se acuesta sobre el musgo. Brilla porque está untada de pegamento.
function hojaVioleta(M, r, d, { L, W, curva, rojiza = 0, presas = 0, gotas = 0 }) {
  const f = r() * 9, w = (t) => W * (t < 0.56 ? mezcla(0.3, 1, pow(sin((t / 0.56) * PI * 0.5), 1.15)) : sqrt(max(0, 1 - pow((t - 0.56) / 0.44, 2.3)))) + W * 0.01, q = tira(M, { L, ancho: w, curva, alza: (s, t) => w(t) * (0.2 * pow(abs(s), 5) - 0.05 * (1 - s * s) + 0.045 * sin(t * 9 + s * 3 + f)), junta: 1.5, nu: con(d, 24, 6, 3, 2), nv: con(d, 36, 8, 4, 2), col: (u, v) => { const h = nubes(u * 4 + f, v * 5), e = abs(u * 2 - 1); return funde(funde(rampa(d < 0 ? ['#93a840', '#b4c65a', '#cad578'] : ['#45591c', '#677c2b', '#8b9c42'], limita(h * 1.25 - 0.1 - 0.3 * suave(0.3, 0, v))), d < 0 ? '#d3db94' : '#9aa854', 0.5 * suave(0.09, 0.01, abs(u - 0.5)) * (1 - v * 0.6)), '#8c4a4f', rojiza * (0.25 + 0.75 * suave(0.55, 1, e)) * mezcla(0.6, 1, h)) }, dat: [d < 0 ? CLASE.hoja : CLASE.piel, 0.7, d < 0 ? 0.95 : 0.72, r()] })
  if (d < 0) tira(M, { L, ancho: (t) => w(t) * 0.99, curva, alza: (s, t) => w(t) * (0.2 * pow(abs(s), 5) - 0.05 * (1 - s * s) + 0.045 * sin(t * 9 + s * 3 + f)) - L * 0.012, junta: 1.5, nu: 12, nv: 24, col: '#c9d08a', dat: [CLASE.hoja, 0.5, 0.15, 0.5] })
  for (let i = 0; i < gotas; i++) { const s = (r() * 2 - 1) * 0.92, t = mezcla(0.1, 0.95, r()); M.pega(gotaDe(d, '#a9b85a', '#e4eab8'), coloca(q.punto(s, t, W * 0.012), q.hacia(t)[1], r() * 6, W * mezcla(0.012, 0.022, r()) * con(d, 1, 2.2))) }
  for (let i = 0; i < presas; i++) { const s = (r() * 2 - 1) * 0.6, t = mezcla(0.3, 0.85, r()), [Y, Z] = q.hacia(t); M.pega(unaVez('mosca' + (d < 0 ? 0 : 1), (F) => mosquita(F, d < 0 ? 0 : 1)), marco(q.punto(s, t, W * 0.01), suma(Y, [1, 0, 0], r() * 3 - 1.5), Z, 0.0042)) }
  return q
}
// Roseta de invierno: una bolita de hojitas gordas, sin pegamento.
function rosetaInvierno(M, r, d, { R }) {
  const n = con(d, 54, 24, 12, 6)
  for (let i = 0; i < n; i++) { const t = i / n, a = i * DORADO, e = mezcla(0.15, 1.45, pow(t, 0.8)), l = R * mezcla(0.95, 0.55, t), D = [cos(a) * cos(e), sin(e), sin(a) * cos(e)]; M.con(marco([cos(a) * R * 0.12, R * 0.1 * t, sin(a) * R * 0.12], D, [-cos(a) * sin(e), cos(e), -sin(a) * sin(e)], l), () => M.torno(con(d, 9, 5, 4, 3), con(d, 8, 4, 2, 2), (v, g) => [0.24 * pow(sin(PI * pow(mezcla(0.06, 1, v), 1.25)), 0.75), v], { col: (u, v) => funde(rampa(['#a9b57c', '#8fa06a', '#7a9058'], v), '#a06a5c', 0.5 * suave(0.72, 1, v)), dat: [CLASE.hoja, 0.4, 0.4, r()] })) }
}
// Flor de una sola pieza con dos labios y espolón. El eje Y sale hacia quien mira y el Z es «arriba».
function florVioleta(M, r, abre, d) {
  const T = (x) => mezcla(0.22, x, abre), tono2 = (u, v, i) => { const e = abs(u * 2 - 1), vetas = pow(0.5 + 0.5 * cos((u - 0.5) * 34 * (1.1 - 0.5 * v)), 5) * (1 - v) * 0.7; return funde(funde(rampa(d < 0 ? ['#8d3a98', '#a74fb0', '#c063b2', '#d98ac4'] : ['#85348f', '#a04aa8', '#b95cab', '#cb7bb6'], limita(v * 0.85 + 0.25 * (nube(u * 4 + i, v * 5) - 0.3) + 0.15 * e)), '#6a2478', vetas), '#fbf7f5', (i > 1 ? 0.95 : 0.2) * suave(0.3, 0.04, v) * suave(0.5, 0.1, e)) }
  M.verticilo = 1
  if (d < 2) for (let i = 0; i < 5; i++) { const a = PI / 2 + (i / 5) * TAU; M.con(petalo(a, 1.05, 0.03, -0.07, 1), () => M.parche(con(d, 6, 2, 1), con(d, 8, 2, 1), (u, v) => { const s = u * 2 - 1; return [s * 0.045 * pow(sin(PI * mezcla(0.25, 0.95, v)), 0.7), 0.15 * v, 0.02 * v * v] }, { col: (u, v) => rampa(['#8a9a52', '#7a7a48', '#7a4a4c'], v), dat: [CLASE.hoja, 0.4, 0.5, 0.5] })) }
  M.verticilo = 2
  // Dos lóbulos arriba y tres abajo, unidos en la garganta.
  for (const [i, [g, L, W]] of [[0.48, 0.36, 0.125], [-0.48, 0.36, 0.125], [1.72, 0.45, 0.15], [-1.72, 0.45, 0.15], [PI, 0.53, 0.175]].entries()) {
    const a = PI / 2 - g, w = (t) => W * mezcla(0.42, 1, suave(0, 0.62, t)) * sqrt(max(0, 1 - pow(max(0, (t - 0.68) / 0.32), 2.3))) + 0.002, f = r() * 9
    M.con(petalo(a, T(i < 2 ? 1.12 : 1.36), 0.045, 0.02, 1), () => tira(M, { L, ancho: w, curva: (t) => mezcla(1.0, i < 2 ? -0.5 : -0.35, abre) * t, alza: (s, t) => w(t) * (0.14 * s * s - 0.12 * s * s * t * 2) + 0.012 * sin(t * 10 + s * 4 + f) * t, junta: 1.7, nu: con(d, 16, 4, 2, 1), nv: con(d, 26, 6, 3, 2), col: (u, v) => tono2(u, v, i), dat: [CLASE.petalo, d < 0 ? 0.75 : 0.4, 0.2, r()] }))
  }
  // Garganta y espolón: el tubo donde está el néctar.
  if (d < 2) M.parche(con(d, 40, 10, 6), con(d, 6, 1), (u, v) => { const a = u * TAU, R = mezcla(0.05, 0.135, v); return [cos(a) * R, 0.012 + 0.014 * sin(v * PI * 0.6) * T(1), sin(a) * R] }, { cierra: true, voltea: true, col: (u, v) => funde('#fbf7f5', d < 0 ? '#94409f' : '#8a3a96', suave(0.35, 1, v)), dat: [CLASE.petalo, 0.6, 0.2, 0.5] })
  const P = hilo([[0, 0.014, 0, 0.056], [0, -0.03, -0.006, 0.054], [0, -0.12, -0.05, 0.042], [0, -0.26, -0.2, 0.024], [0, -0.36, -0.42, 0.019], [0, -0.4, -0.62, 0.013], [0, -0.41, -0.68, 0.004]], con(d, 36, 9, 5, 3))
  M.tubo(P, con(d, 20, 6, 4, 3), { col: (u, v) => rampa(['#fbf3f4', '#e6c3dd', '#c78ac6', '#b070b4', '#a3a070'], v), dat: [CLASE.petalo, 0.6, 0.25, 0.5] })
  M.verticilo = 3
  if (d < 1) for (const s of [-1, 1]) { M.tubo([[s * 0.012, -0.06, -0.03, 0.008], [s * 0.035, -0.03, -0.035, 0.008], [s * 0.022, 0.005, 0.0, 0.007]], con(d, 8, 3), { col: '#f4efe0', dat: [CLASE.petalo, 0.5, 0.3, 0.5] }); M.con(coloca([s * 0.02, 0.012, 0.004], [0, 1, 0.3], 0, [0.017, 0.012, 0.017]), () => M.esfera(1, con(d, 12, 4), { col: '#f3df8e', dat: [CLASE.polen, 0.1, 0.1, 0.5] })) }
  M.verticilo = 4
  if (d < 1) { M.con(coloca([0, -0.055, 0.005], [0, 1, 0], 0, [0.03, 0.03, 0.03]), () => M.esfera(1, con(d, 16, 5), { col: '#a9b96a', dat: [CLASE.piel, 0.2, 0.4, 0.5] })); M.tubo([[0, -0.03, 0.01, 0.01], [0, 0.015, 0.03, 0.009]], con(d, 8, 3), { col: '#e9dfc0', dat: [CLASE.petalo, 0.5, 0.3, 0.5] }); M.con(marco([0, 0.018, 0.034], [0, 0.5, -1], [0, 1, 0.5]), () => M.parche(con(d, 10, 2), con(d, 8, 2), (u, v) => { const s = u * 2 - 1; return [s * 0.04 * sqrt(max(0, 1 - pow(v * 0.98, 3))), 0.055 * v, 0.008 * s * s + 0.006 * v] }, { col: (u, v) => rampa(['#f6ecd6', '#e7b8d2'], v), dat: [CLASE.petalo, 0.6, 0.4, 0.5] })) }
  M.verticilo = 0
}
function violeta1(M, r, d, ep, { k = 1, n = 7, flores = 2, baya = 0, lado = 0, rojiza = 0, ver = 0 }) {
  rosetaInvierno(M, r, d, { R: 0.021 * k })
  const s0 = floor(r() * 9e5)
  const verano = () => { for (let i = 0; i < n; i++) { const q = semilla(s0 + i * 37), t = i / (n - 1), a = lado + i * DORADO, e = mezcla(0.16, 0.62, t * t) + (q() - 0.5) * 0.08, L = k * mezcla(0.076, 0.048, t * t) * mezcla(0.9, 1.08, q()), y = 0.005 + 0.011 * t; M.con(marco([cos(a) * 0.004 * k, y * k, sin(a) * 0.004 * k], [cos(a) * cos(e), sin(e), sin(a) * cos(e)], [-cos(a) * sin(e), cos(e), -sin(a) * sin(e)]), () => hojaVioleta(M, q, d, { L, W: L * mezcla(0.34, 0.41, q()), curva: (s) => -(e + 0.1) * suave(0, 0.75, s) + 0.1 * s, rojiza: rojiza * mezcla(0.5, 1, q()), presas: d < 1 ? (i % 2 ? 2 : 1) : 0, gotas: con(d, 110, 9, 0, 0) })) } }
  ep('flor', 0.02, [0, 0, 0], verano)
  for (let j = 0; j < flores; j++) {
    const a = ver ? PI / 2 + (j - (flores - 1) / 2) * 1.15 : lado + j * 2.4 + 0.5 * r(), H = mezcla(0.115, 0.17, r()) * sqrt(k), x = cos(a), z = sin(a), g = 0.011, p = [x * 0.006, 0.012, z * 0.006], c = [x * (0.006 + H * 0.16), H, z * (0.006 + H * 0.16)], tallo = (seca) => M.tubo(hilo([[...p, 0.0012], [x * (0.006 + H * 0.05), H * 0.5, z * (0.006 + H * 0.05), 0.0011], [c[0] - x * 0.002, H * 0.94, c[2] - z * 0.002, 0.001], [c[0] + x * g * 0.45, H, c[2] + z * g * 0.45, 0.001], [c[0] + x * g, H - g * 0.55, c[2] + z * g, 0.0012]], con(d, 30, 10, 6, 4)), con(d, 9, 4, 3, 3), { col: (u, v) => rampa(seca ? ['#8a7a48', '#7a5c3a'] : ['#8a9a50', '#9fae62', '#8a6a50'], v), dat: tl(0.5, 0.25, 0.4) }), f = [c[0] + x * (g + 0.002), H - g * 0.6, c[2] + z * (g + 0.002)]
    ep('flor', 0.08 + 0.3 * r(), p, () => { tallo(0); M.pega(unaVez('florVioleta' + d + (j % 2), (F) => florVioleta(F, semilla(3 + j), 1, d)), marco(f, [x, 0.02, z], [x * -0.02, 1, z * -0.02], 0.037)) })
    if (baya && j === 0) ep('fruto', 0.1 + 0.3 * r(), p, () => M.con(new Matrix4().makeRotationY(1.9), () => { tallo(1); M.pega(unaVez('frutoVioleta' + d, (F) => capsulaVioleta(F, semilla(3), con(d, 0.8, 0.3, 0.2, 0.2), false)), coloca([f[0], f[1], f[2]], [x * 0.5, 1, z * 0.5], 0, 0.0085)) }))
  }
}
// Piedra de barranca con verdín arriba.
function piedra(M, r, d, p, t) { const f = r() * 30; M.con(new Matrix4().makeTranslation(...p), () => M.parche(con(d, 30, 14, 8, 5), con(d, 20, 9, 5, 3), (u, v) => { const a = u * TAU, q = v * PI, n = 1 + 0.34 * (nubes(cos(a) * 1.6 + f, sin(a) * 1.6 + v * 3) - 0.5); return [cos(a) * sin(q) * t[0] * n, -cos(q) * t[1] * n, sin(a) * sin(q) * t[2] * n] }, { cierra: true, col: (u, v) => { const h = nubes(u * 14 + f, v * 9); return funde(rampa(['#4a463e', '#746d60', '#958c7a'], limita(h * 1.3 - 0.1)), rampa(MUSGO, h), suave(0.5, 0.85, v + (h - 0.5) * 0.7)) }, dat: [CLASE.tallo, 0, 0.05, 0.5], uv: (u, v) => [u * 4, v * 2] })) }
function charolaVioleta(M, r, d, ep) {
  const R = 0.225
  charola(M, d, { R, alto: 0.045, col: ['#6a4130', '#96593e', '#b0704e'] })
  const y = musgo(M, r, d, { R: R * 0.945, y: 0.034, alza: 0.018, n: 620, tonos: MUSGO })
  for (const [x, z, a, b, c] of [[0.165, 0.055, 0.04, 0.026, 0.033], [-0.06, -0.165, 0.05, 0.03, 0.034], [-0.17, 0.06, 0.03, 0.02, 0.026]]) piedra(M, r, d, [x, y(x, z) + b * 0.25, z], [a, b, c])
  for (const [i, [x, z, k, n, flores, baya, rojiza]] of [[0.0, 0.005, 1.15, 9, 3, 1, 0.1], [0.128, -0.052, 0.95, 8, 2, 0, 0.9], [-0.118, -0.045, 1, 8, 2, 1, 0], [0.062, 0.138, 0.85, 7, 2, 0, 0.3], [-0.072, 0.13, 0.9, 8, 2, 0, 0.7], [0.045, -0.155, 0.7, 7, 1, 0, 0]].entries()) M.con(new Matrix4().makeTranslation(x, y(x, z), z), () => violeta1(M, semilla(i * 43 + 5 + floor(r() * 500)), d, ep, { k, n, flores, baya, rojiza, lado: i * 1.7 }))
}
const florRaraVioleta = (M, r, abre) => {
  M.verticilo = 0
  M.tubo(hilo([[0.02, -0.72, -0.1, 0.02], [0.012, -0.35, -0.16, 0.018], [0, -0.04, -0.2, 0.017], [0, 0.07, -0.17, 0.017], [0, 0.07, -0.1, 0.019], [0, 0.02, -0.06, 0.026]], 40), 12, { col: (u, v) => rampa(['#9fae62', '#a9b56c', '#8a6a50'], v), dat: tl(0.5, 0.25, 0.4) })
  for (let i = 0; i < 90; i++) { const t = r(), a = r() * TAU, x = mezcla(0.02, 0.004, t), y = mezcla(-0.7, -0.08, t), z = mezcla(-0.1, -0.195, t), e = [x + cos(a) * 0.045, y + 0.006, z + sin(a) * 0.045]; M.tubo([[x, y, z, 0.002], [...e, 0.0013]], 3, { col: '#d9dcae', dat: [CLASE.petalo, 0.7, 0.3, 0.5] }); M.con(coloca(e, [0, 1, 0], 0, 0.0045), () => M.esfera(1, 6, { col: '#eef0c8', dat: [CLASE.petalo, 0.8, 1, 0.5] })) }
  M.con(marco([0, 0.02, 0.01], [0, -0.06, 1], [0, 1, 0.06]), () => florVioleta(M, r, abre, -1))
}
const hojaDeVioleta = (M, r) => hojaVioleta(M, r, -1, { L: 1, W: 0.37, curva: (t) => -0.12 * t, rojiza: 0.3, presas: 0, gotas: 420 })
const capsulaRocio = (M, r, fino, corte, partes = []) => { valvas(M, r, fino, corte, { n: 3, P: perfil([[0, 0.1], [0.15, 0.21], [0.45, 0.27], [0.75, 0.2], [0.94, 0.09], [1, 0.03]]), desde: 0.55, cuanto: 0.1, cafe: ['#231812', '#3a2a22', '#5a4332'], dentro: '#8a6c4c', semilla: { n: 170, largo: 0.045, grueso: 0.011, col: ['#1c1410', '#3a2a20', '#5a4230'] }, sepalos: { n: 5, largo: 0.62, ancho: 0.11, teta: 0.95, curva: 1.05, col: ['#7a6238', '#5f4630', '#3f2c20'] }, rabo: '#7a6a3c' }); partes.push(...(corte ? [{ n: 'Cáscara: se abre en tres', p: [0.25, 0, -0.02] }, { n: 'Semillas como polvo', p: [-0.05, 0.02, 0.06] }, { n: 'Sépalo seco', p: [-0.3, -0.08, 0.1] }] : [{ n: 'Se abre en tres', p: [0.1, 0.36, 0.1] }, { n: 'Sépalos secos: la abrazan', p: [-0.28, -0.1, 0.12] }])) }
const capsulaVioleta = (M, r, fino, corte, partes = []) => { valvas(M, r, fino, corte, { n: 2, P: perfil([[0, 0.12], [0.18, 0.28], [0.5, 0.37], [0.8, 0.26], [0.95, 0.1], [1, 0.03]]), desde: 0.45, cuanto: 0.2, cafe: ['#4f3822', '#7a5c3a', '#9c7c52'], dentro: '#c9a876', semilla: { n: 210, largo: 0.04, grueso: 0.013, col: ['#5a4028', '#8a6a42', '#b08c5c'] }, sepalos: { n: 5, largo: 0.3, ancho: 0.075, teta: 1.5, curva: 0.3, col: ['#7a7040', '#6a5234', '#4f3826'] }, rabo: '#7a6a44' }); partes.push(...(corte ? [{ n: 'Cáscara: se abre en dos', p: [0.34, 0, -0.02] }, { n: 'Semillas muy pequeñas', p: [-0.05, 0.02, 0.06] }] : [{ n: 'Se abre en dos', p: [0.05, 0.3, 0.3] }, { n: 'Cáliz seco', p: [-0.28, -0.42, 0.1] }])) }

// Los frutos de este grupo se dibujan aquí y también se parten en dos. El motor solo parte los frutos propios
// que conoce por nombre: por eso se cuelgan de uno de ellos.
if (!FRUTO_RARO.bellota.raras) { const de = FRUTO_RARO.bellota; FRUTO_RARO.bellota = Object.assign((M, f, r, corte, fino, partes) => (f.propio ? f.propio(M, r, fino, corte, partes) : de(M, f, r, corte, fino, partes)), { raras: true }) }
const fruto = (tipo, talla, propio, mas) => ({ especial: 'bellota', tipo, talla, propio, ...mas })

export default {
  formas: {
    venus: enMesa(0.25, 431, 0.036, (M, r, d, ep) => venus1(M, r, d, ep, { k: 1.2, n: 9, alto: 0.2, baya: true }), charolaVenus, { aire: 0.29 }),
    sarracenia: enMesa(0.62, 433, 0.09, (M, r, d, ep) => matoSarr(M, r, d, ep, { n: 9, R: 0.065, H0: 0.3, H1: 0.5, B: 0.036, flores: 2, verdes: 0, gira: 0 }), charolaSarr, { aire: 0.27, rigidez: 0.03 }),
    nepenthes: enMesa(0.52, 437, 0.056, (M, r, d, ep) => nep1(M, r, d, ep, { n: 8, L: 0.3, jarros: JARROS, racimo: 0.46, giro: 0.5, R: 0.265, cara: 0.35, angulos: [PI + 0.02, -0.02, PI + 0.95, -1.05, -PI / 2 + 0.3, PI + 0.5, -0.5, -PI / 2 - 0.4] }), charolaNep, { aire: 0.42 }),
    'rocio-de-sol': enMesa(0.24, 439, 0.046, (M, r, d, ep) => rocio1(M, r, d, ep, { k: 1.35, n: 15, alto: 0.2, baya: 1, tallo: 0.026, lado: 0.4 }), charolaRocio, { aire: 0.25 }),
    'violeta-de-barranca': enMesa(0.17, 443, 0.046, (M, r, d, ep) => violeta1(M, r, d, ep, { k: 1.05, n: 7, flores: 2, baya: 1, lado: 0.1, ver: 1 }), charolaVioleta, { aire: 0.28 }),
  },
  flores: {
    'violeta-de-barranca': { especial: 'espuela' },
    'rocio-de-sol': {
      pie: { largo: 0.55, grueso: 0.034, col: '#8f8a4a' },
      sepalos: { n: 5, giro: 36, largo: 0.27, ancho: 0.36, beta: [0.6, 0.85], col: ['#7f8a48', '#a3a860'], abre: 62, radio: 0.05, sube: -0.03, cae: 0.05 },
      petalos: [{ n: 5, largo: 0.5, ancho: 0.92, beta: [1.5, 0.34], abre: 66, radio: 0.045, cae: 0.2, copa: 0.25, onda: 0.06, muesca: 0.04, pasos: 12, cara: 9, trans: 0.85, pinta: (() => { const p = pinta({ base: '#c463ab', punta: '#e7a3d6', garganta: '#8f3f80' }); return (u, v, a) => funde(p(u, v, a), '#a4488f', 0.55 * pow(0.5 + 0.5 * cos(u * 24 * (1.1 - v * 0.4)), 6) * (1 - v * 0.6)) })() }, estambre({ n: 5, largo: 0.23, abre: 34, radio: 0.055, cae: 1, col: '#e9a8d6', grueso: 0.014, antera: { largo: 0.06, grueso: 0.03, col: '#f0cf3a' } })],
      pistilo: { ovario: { r: 0.07, alto: 0.1, col: '#a9b45a' }, largo: 0.05, grueso: 0.02, col: '#efd3e6', estigma: { n: 6, talla: 0.016, largo: 0.12, col: '#f4e3ee' } },
    },
    sarracenia: { especial: 'sombrilla' },
    nepenthes: {
      pie: { largo: 0.6, grueso: 0.035, col: '#8a6a3c' },
      petalos: [
        { n: 4, largo: 0.5, ancho: 0.62, beta: [0.62, 0.72], abre: 112, radio: 0.045, sube: 0, cae: 0.35, copa: 0.25, onda: 0.02, pasos: 14, cara: 8, trans: 0.35, brillo: 0.6, pinta: (u, v) => funde(rampa(['#8a5a2c', '#a8873f', '#c2a354', '#a8763a'], limita(v + 0.3 * (nube(u * 4 + 3, v * 7) - 0.5))), '#6f4a22', 0.4 * pow(0.5 + 0.5 * cos(u * 16), 5) * (1 - v)) },
        { n: 1, abre: 0, radio: 0, largo: 0.1, caeCerrada: 0, cae: 1, forma: (M, h, r, op) => gotasYAnteras(M, op?.fino ?? 1, h.cae) },
      ],
      columna: { r: 0.042, boca: 0.036, alto: 0.44, col: '#9a5a3c' },
    },
    venus: {
      pie: { largo: 0.7, grueso: 0.03, col: '#9dbb63' },
      sepalos: { n: 5, giro: 36, largo: 0.3, ancho: 0.34, beta: [0.6, 0.95], col: ['#7f9f4a', '#a9c06a'], abre: 74, radio: 0.05, sube: -0.03, cae: 0.1 },
      petalos: [{ n: 5, largo: 0.5, ancho: 0.74, beta: [1.35, 0.42], abre: 62, radio: 0.05, cae: 0.28, copa: 0.3, onda: 0.05, pasos: 12, cara: 8, trans: 0.9, pinta: (() => { const p = pinta({ base: '#dfe6c0', punta: '#fbfbf7', garganta: '#c5d6a0' }); return (u, v, a) => funde(p(u, v, a), '#a9c081', 0.75 * pow(0.5 + 0.5 * cos(u * 22 * (1.1 - v * 0.4)), 6) * (1 - v * 0.7)) })() }, estambre({ n: 15, largo: 0.25, abre: 42, suelto: 0.5, radio: 0.055, cae: 1, col: '#f4f5e4', grueso: 0.011, antera: { largo: 0.045, grueso: 0.022, col: '#edc73c' } })],
      pistilo: { ovario: { r: 0.085, alto: 0.1, col: '#a9c062' }, largo: 0.12, grueso: 0.022, col: '#dfe6b0', estigma: { n: 9, talla: 0.01, largo: 0.045, col: '#f2f3dc' } },
    },
  },
  florRara: { sombrilla: florRaraSarr, espuela: florRaraVioleta },
  deFrente: ['sarracenia', 'violeta-de-barranca'],
  mira: { nepenthes: 26 },
  frutos: { venus: fruto('Cápsula', 0.006, capsulaVenus), sarracenia: fruto('Cápsula', 0.018, capsulaSarr, { corte: 'ancho' }), nepenthes: fruto('Cápsula', 0.018, capsulaNep), 'rocio-de-sol': fruto('Cápsula', 0.007, capsulaRocio), 'violeta-de-barranca': fruto('Cápsula', 0.0065, capsulaVioleta) },
  hojas: {
    'rocio-de-sol': { t: 'trampa', real: 0.08, dibuja: hojaDeRocio, puntos: [['Pecíolo: plano y sin trampas', -0.3, 0.25], ['Tentáculo largo de la orilla', -0.4, 0.75], ['Tentáculos cortos del centro', -0.3, 0.7], ['Se enrolla sobre su presa', 0.02, 0.7], ['Un tentáculo, muy de cerca', 0.5, 0.35], ['Cabeza: fabrica el pegamento', 0.5, 0.68, 0.07], ['Gota de pegamento', 0.62, 0.78]] },
    'violeta-de-barranca': { t: 'simple', real: 0.07, dibuja: hojaDeVioleta, puntos: [['Gotitas de pegamento', 0.16, 0.6], ['Nervio central', 0, 0.4], ['Orilla doblada hacia arriba', 0.36, 0.5], ['Pecíolo corto', 0, 0.02]] },
    nepenthes: { t: 'trampa', real: 0.5, dibuja: hojaNep, puntos: [['Lámina: hace la fotosíntesis', -0.7, 0.6], ['Cuerda: nace por debajo de la hoja', -0.3, 0.55], ['Labio con costillas', 0.1, 0.5], ['Tapa: por dentro da néctar', -0.02, 0.85], ['Alas con flecos', 0.02, 0.25], ['Pared con glándulas', 0.52, 0.36, 0.14], ['Líquido: aquí digiere', 0.5, 0.17, 0.14]] },
    sarracenia: { t: 'trampa', real: 0.5, dibuja: hojaSarr, puntos: [['Tapa: un techo que no se cierra', -0.15, 0.93], ['Labio con néctar', -0.3, 0.78], ['Ventanas blancas y venas rojas', -0.22, 0.62], ['Ala', -0.17, 0.35], ['Por dentro, más grande: pelos hacia abajo', 0.25, 0.55, 0.1], ['Líquido: aquí digiere', 0.25, 0.28]] },
    venus: { t: 'trampa', real: 0.1, dibuja: hojaVenus, puntos: [['Pestañas: se entrelazan al cerrar', 0.42, 1.1], ['Pelo gatillo: cuenta los toques', 0.088, 0.875], ['Zona roja: aquí digiere', -0.1, 0.72, 0.16], ['Bisagra: el nervio central', 0.005, 0.8, 0.06], ['Franja con néctar', -0.205, 0.8], ['Pecíolo con alas: hace la fotosíntesis', 0.1, 0.33, 0.1]] },
  },
  anchoFlor: { venus: 0.022, sarracenia: 0.065, nepenthes: 0.016, 'rocio-de-sol': 0.02, 'violeta-de-barranca': 0.036 },
  diceRaiz: { 'rocio-de-sol': ['Raíces gruesas', 'Pocas raíces, gruesas y casi sin ramas. Llegan a medir de 15 a 20 centímetros. Sujetan a la planta y beben agua.', { 'Raíces todas parecidas': 'Pocas, gruesas y casi sin ramas' }] },
  partesFlor: { 'violeta-de-barranca': { 0: ['Pedúnculo', 'Largo y con la punta en gancho. Lleva una sola flor.'], 2: ['Corola', 'Es de una sola pieza, con cinco lóbulos. Atrás termina en un espolón.'] }, nepenthes: { 0: ['Pedicelo', 'Uno por flor. Suelen salir en pares.'], 2: ['Tépalos', 'Son cuatro y se doblan hacia atrás. Brillan porque tienen gotitas de néctar.'], 3: ['Estambres', 'Forman una columna con una bolita de anteras en la punta. Esta flor es macho: no tiene pistilo.'] }, sarracenia: { 0: ['Pedúnculo', 'Se dobla en la punta. Por eso la flor cuelga.'], 4: ['Pistilo', 'Su estilo se abre como sombrilla al revés. Guarda el polen que cae y lleva un estigma en cada pico.'] }, venus: { 0: ['Pedúnculo', 'Parte de una vara alta. Así las flores quedan lejos de las trampas.'] } },
  tallos: { venus: C(12, '#dfebb8', '#9dbb63'), sarracenia: C(15, '#ecdfc0', '#7a5638'), nepenthes: C(16, '#d9cf9c', '#7a5a3c'), 'rocio-de-sol': C(8, '#e0dba6', '#8f8a4a'), 'violeta-de-barranca': C(9, '#e3ebba', '#9fae62') },
  tonoHoja: { venus: '#8aa048', sarracenia: '#c9cfae', nepenthes: '#4f7a3a', 'rocio-de-sol': '#b8574c', 'violeta-de-barranca': '#b4c65a' },
  tonoFlor: { venus: '#eef0dc', sarracenia: '#9e1b32', nepenthes: '#a8873f', 'rocio-de-sol': '#d77fc0', 'violeta-de-barranca': '#a74fb0' },
}

// Árboles famosos del mundo: olivo, drago, eucalipto arcoíris, cedro del Líbano, higuera de Bengala y mezquite. Medidas en metros.
import { CLASE, DORADO, PI, RAD, TAU, Malla, abs, coloca, cos, cruz, exp, floor, funde, largo, limita, max, mezcla, min, normalA, pow, punto, rampa, resta, round, sin, sqrt, suave, suma, unidad } from '../vivo/base.js'
import { conHorqueta, dibujaFruto, foliolo, hoja, lamina, nervio, paniculas, tallo } from '../vivo/piezas.js'
import { pinta } from '../vivo/flor.js'
import { A } from '../tocon.js'

// ---------- Ruido suave en tres dimensiones: reparte bultos y manchas sin que se note la costura ----------
const azar = (i, j, k) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296 }
const ruido = (x, y, z) => {
  const i = floor(x), j = floor(y), k = floor(z), s = (t) => t * t * (3 - 2 * t), a = s(x - i), b = s(y - j), c = s(z - k), f = (p, q) => mezcla(azar(i, j + p, k + q), azar(i + 1, j + p, k + q), a)
  return mezcla(mezcla(f(0, 0), f(1, 0), b), mezcla(f(0, 1), f(1, 1), b), c)
}
const nube = (x, y, z) => ruido(x, y, z) * 0.55 + ruido(x * 2.1 + 9, y * 2.1, z * 2.1) * 0.3 + ruido(x * 4.3, y * 4.3 + 5, z * 4.3) * 0.15

// Tronco o rama con relieve propio. P: [x, y, z, radio]; forma(a, s, t) multiplica el radio; col(a, s, k) pinta según lo hundido.
// Engorda desde su eje, igual que la madera del motor: por eso cada vértice guarda su punto del centro.
function fuste(M, P, lados, forma, col, { nace = 0, uv = [3, 1], clase = CLASE.seco, brillo = 0.15 } = {}) {
  const n = P.length - 1, S = [0], m = []
  for (let i = 1; i <= n; i++) S.push(S[i - 1] + largo(resta(P[i], P[i - 1])))
  let X = normalA([0, 1, 0])
  for (let i = 0; i <= n; i++) {
    const d = unidad(resta(P[min(n, i + 1)], P[max(0, i - 1)]))
    X = unidad(suma(X, d, -punto(X, d)))
    m.push([X, cruz(d, X)])
  }
  const k0 = M.n, q = []
  M.parche(lados, n, (u, v) => {
    const i = round(v * n), a = u * TAU, p = P[i], f = forma(a, S[i], v, p), c = cos(a) * p[3] * f, s = sin(a) * p[3] * f, [A, B] = m[i]
    q.push(f)
    return [p[0] + A[0] * c + B[0] * s, p[1] + A[1] * c + B[1] * s, p[2] + A[2] * c + B[2] * s]
  }, { cierra: true, voltea: true, col: (u, v) => { const i = round(v * n); return col(u * TAU, S[i], q[i * (lados + 1) + round(u * lados)], P[i]) }, dat: [clase, 0, brillo, 0.37], uv: (u, v) => [u * uv[0], S[round(v * n)] * uv[1]] })
  if (nace) {
    M.ejes ??= []
    while (M.ejes.length < k0 * 3) M.ejes.push(0)
    for (let i = k0; i < M.n; i++) { const p = P[floor((i - k0) / (lados + 1))]; M.ver[i] = 10 + round(limita(nace) * 85); M.ejes.push(p[0], p[1], p[2]) }
  }
  return M
}
// Recorre una polilínea de la madera del motor y devuelve n puntos parejos, con radio.
function recorre(p, n, hasta = 1) {
  const s = [0]
  for (let i = 1; i < p.length; i++) s.push(s[i - 1] + largo(resta(p[i], p[i - 1])))
  const L = s[s.length - 1] * hasta, r = []
  for (let k = 0, i = 1; k <= n; k++) { const x = (L * k) / n; while (i < p.length - 1 && s[i] < x) i++; const t = limita((x - s[i - 1]) / (s[i] - s[i - 1] || 1)); r.push([0, 1, 2, 3].map((c) => mezcla(p[i - 1][c], p[i][c], t))) }
  return r
}
const lejosDe = (E) => { const B = E.brotes; return [0, 1, 2].map((k) => B.reduce((s, b) => s + b.p[k], 0) / max(1, B.length)) }
const gota = (w, col, n = 5, dat = [CLASE.piel, 0.05, 0.7, 0.5]) => { const M = new Malla(); M.torno(n, n < 5 ? 3 : 4, (v) => [sin(PI * mezcla(0.02, 0.98, v)) * w * 0.5, -0.5 * cos(PI * v)], { col, dat }); return M }

// ---------- Olivo ----------
// Tronco viejo: cordones que suben torcidos, bultos y huecos.
const PIEL_OLIVO = ['#1f1912', '#4d4232', '#7d705a', '#a39781', '#bdb39f']
function troncoDeOlivo(M, r, lod, E) {
  const f0 = r() * TAU, T = E.tallos[0].p, cima = T.findIndex((p) => p[1] > 1.45), h = r() * TAU
  const forma = (nivel) => (a, s) => {
    const g = nivel ? 0.5 : 1, tw = a + s * 1.15 + f0 + 0.5 * nube(s * 1.3, 2, 5), x = cos(a + s * 0.8) * 1.3, z = sin(a + s * 0.8) * 1.3
    const cordon = pow(0.5 + 0.5 * cos(tw * 3 + 1.3 * sin(s * 2.1)), 0.7), fino = 1 - abs(sin(tw * 3.5 + 3.4 * nube(x * 1.5, s * 1.9, z * 1.5 + 3))), hebra = 1 - abs(sin(tw * 9 + 5 * nube(x * 2, s * 1.6, z * 2 + 8)))
    let k = 0.66 + 0.4 * cordon * g + 0.24 * pow(fino, 1.5) + 0.08 * hebra + 0.42 * (nube(x * 1.4 + 7, s * 2.6, z * 1.4) - 0.5)
    if (!nivel) {
      // Huecos por donde el tronco se abrió con los años.
      for (const [g0, y, w, l, q] of [[h, 0.9, 0.3, 0.46, 0.62], [h + 2.4, 0.45, 0.24, 0.3, 0.45]]) { const d = Math.atan2(sin(a - g0 - s * 0.6), cos(a - g0 - s * 0.6)); k *= 1 - q * exp(-pow(d / w, 2) - pow((s - y) / l, 2)) }
      k *= 1 + 0.8 * exp(-s * 3.1) * (0.35 + 1.1 * cordon) + 0.1 * exp(-s * 1.1)
    }
    return k
  }
  const col = (nivel) => (a, s, k) => {
    const b = nivel ? 1 : 1.03 + 0.8 * exp(-s * 3.1), t = limita((k / b - 0.52) / 0.62), m = nube(cos(a) * 4, s * 3.1, sin(a) * 4 + 11)
    return funde(rampa(PIEL_OLIVO, limita(t * 0.8 + 0.5 * (m - 0.5))), '#6d7148', 0.4 * suave(0.52, 0.7, nube(cos(a) * 1.8 + 4, s * 1.6, sin(a) * 1.8)))
  }
  const base = recorre(T.slice(0, cima + 1), [34, 12, 6][lod]).map((p, i, l) => { const t = i / (l.length - 1); return [p[0], p[1] - (i ? 0 : 0.1), p[2], mezcla(0.47, max(p[3] * 1.5, 0.27), pow(t, 0.7))] })
  fuste(M, base, [66, 24, 9][lod], forma(0), col(0), { nace: 0.5, uv: [5, 1.4] })
  for (const t of E.tallos) {
    if (t === E.tallos[0]) { const p = recorre(t.p.slice(cima - 1), [12, 6, 3][lod], 0.5); fuste(M, p.map((q, i) => [q[0], q[1], q[2], q[3] * mezcla(1.5, 1.05, i / (p.length - 1))]), [14, 8, 5][lod], forma(1), col(1), { nace: 0.5, uv: [3, 1.4] }); continue }
    if (t.p[0][3] < 0.075) continue
    const p = recorre(t.p, [14, 6, 3][lod], 0.55)
    fuste(M, p.map((q, i) => [q[0], q[1], q[2], q[3] * mezcla(1.45, 1.02, i / (p.length - 1))]), [14, 8, 5][lod], forma(1), col(1), { nace: 0.5, uv: [3, 1.4] })
  }
  // Retoños delgados al pie: un olivo cortado vuelve a salir por aquí.
  if (lod < 2) for (let i = 0; i < 6; i++) {
    const a = r() * TAU, o = [cos(a) * 0.52, 0, sin(a) * 0.52], L = mezcla(0.35, 0.8, r()), d = unidad([cos(a) * 0.35, 1, sin(a) * 0.35]), e = suma(o, d, L)
    M.brota(0.7, 0, o, () => {
      M.tubo([[...o, 0.007], [...suma(o, d, L * 0.5), 0.005], [...e, 0.002]], 3, { col: '#8f8d74', dat: tallo() })
      for (let j = 0; j < 9; j++) { const t = 0.2 + 0.8 * (j / 8), p = suma(o, d, L * t); for (const s of [0, PI]) { const g = (j % 2) * PI * 0.5 + s + i, c = az2(r()); M.con(coloca(p, [cos(g) * 0.8, 0.8, sin(g) * 0.8], r() * 6), () => foliolo(M, [0, 0, 0], 0, 0.075, 0.008, rampa(c, r()), r())) } }
    })
  }
}
const az2 = (x) => (x < 0.3 ? ['#9aa590', '#b9c0ac'] : ['#56684a', '#84947a'])
// Casi un tercio de las hojas enseña la cara plateada: de ahí sale el gris del árbol.
const HOJA_OLIVO = { tipo: 'simple', largo: 0.06, ancho: 0.2, beta: [0.75, 0.8], cae: 0.18, pliegue: -0.25, onda: 0.002, peciolo: 0.08, pinta: (u, v, az) => (az < 0.34 ? funde('#9da48a', '#c3c7b1', limita(v * 0.6 + 0.3)) : rampa(['#52603c', '#737f5a', '#8f9a73'], limita(v * 0.5 + (az - 0.34) * 0.8))), col: ['#5b6c4b', '#96a384'], nervio: '#a8a794', brillo: 0.4, trans: 0.35, pasos: 6, cara: 2 }
const olivo = {
  alto: 5.8, semilla: 301, aire: 3.6, detalle: 1.75, lejos: [0.7, 0.72, 0.8, 0.2],
  tronco: { radio: 0.27, punta: 0.008, curva: 0.14, raiz: { sube: 0.5, fuera: 0.1, lobulos: 3 } },
  corteza: { tipo: 'fisurada', col: ['#4b453c', '#878172', '#a5a08f'], celdas: 9, talla: 0.7, liquen: 0.25 },
  copa: { perfil: 'esfera', radio: 2.75, base: 0.27, lobulos: 12, lobulo: 0.8, rota: 0.35, puntos: 900, finura: 36, horqueta: conHorqueta(3, 0.66, 50) },
  hoja: HOJA_OLIVO,
  ramita: { hojas: 72, talla: 0.115, laterales: 7, sub: 1, lateral: 1.1, madera: '#a19f8a', filo: 'opuesta', angulo: 48, fino: 0.6, grueso: 0.008 },
  follaje: { carta: 0.84, cada: 0.21, madera: 0.045, max: 2500, cuelga: 0.3, sombra: 0.34, pasa: [1.1, 1.15, 0.7] },
  florece: { conHoja: true, dibuja: paniculas({ id: 'olivo', n: 15, flores: 13, largo: 0.14, talla: 0.032, ancho: 0.032, col: '#a9b08a' }) },
  cuerpo(M, r, lod, E) {
    troncoDeOlivo(M, r, lod, E)
    const c = lejosDe(E), F = [['#8f9c45', '#a5ac5c'], ['#7c8a44', '#8a4f5e'], ['#5a3446', '#3a2c38'], ['#2d2530', '#43384a']].map((q) => gota(0.72, (u, v) => rampa(q, limita(v * 0.8 + 0.2 * sin(u * 9))), lod ? 4 : 6)), n = [230, 120, 46][lod]
    for (let i = 0; i < n; i++) {
      const b = E.brotes[floor(r() * E.brotes.length)], o = suma(b.p, unidad([b.p[0] - c[0], (b.p[1] - c[1]) * 0.3, b.p[2] - c[2]]), 0.06 + 0.24 * r()), q = 1 + floor(r() * 2.6), k = lod > 1 ? 1.7 : 1
      for (let j = 0; j < q; j++) { const p = [o[0] + (r() - 0.5) * 0.09, o[1] - 0.04 - r() * 0.05, o[2] + (r() - 0.5) * 0.09]; M.brota('fruto', r() * 0.9, suma(p, [0, 1, 0], 0.025), () => M.pega(F[floor(r() * 4)], coloca(p, [(r() - 0.5) * 0.5, 1, (r() - 0.5) * 0.5], 0, 0.046 * k * mezcla(0.8, 1.1, r())))) }
    }
  },
}

// ---------- Drago ----------
// Un paraguas: las puntas se reparten en una cúpula y desde ahí se juntan hacia abajo, rama por rama, hasta el tronco.
const DRAGO = { fuste: 2.5, ancho: 3.15, sube: 0.95, cupula: 2.35, puntas: 150 }
function agrupa(l, k) {
  // Reparte puntas vecinas en k ramas.
  let c = [l[0].p]
  while (c.length < k) c.push(l.reduce((m, q) => { const d = min(...c.map((x) => largo(resta(q.p, x)))); return d > m[0] ? [d, q.p] : m }, [-1, l[0].p])[1])
  let g = []
  for (let v = 0; v < 7; v++) {
    g = c.map(() => [])
    for (const q of l) { let b = 0, m = 1e9; c.forEach((x, i) => { const d = largo(resta(q.p, x)); if (d < m) ((m = d), (b = i)) }); g[b].push(q) }
    c = g.map((x, i) => (x.length ? [0, 1, 2].map((j) => x.reduce((s, q) => s + q.p[j], 0) / x.length) : c[i]))
  }
  return g.filter((x) => x.length)
}
const CORTEZA_DRAGO = ['#4a3f33', '#7a6d5c', '#a09280', '#b9ad9a']
function ramasDeDrago(r) {
  const D = DRAGO, C = [0.06, D.fuste, -0.04], P = [], S = []
  for (let i = 0; i < D.puntas; i++) {
    const t = (i + 0.5) / D.puntas, w = Math.acos(mezcla(1, -0.1, pow(t, 0.94))), a = i * DORADO + (r() - 0.5) * 0.35, k = mezcla(0.9, 1.05, r())
    P.push({ p: [C[0] + cos(a) * sin(w) * D.ancho * k, C[1] + D.sube + cos(w) * D.cupula * k + (r() - 0.5) * 0.12, C[2] + sin(a) * sin(w) * D.ancho * k] })
  }
  const f = [0.34, 0.6, 0.8, 0.92, 1], grosor = (n) => 0.37 * pow(n / D.puntas, 0.43)
  const abre = (l, de, nivel) => {
    const m = [0, 1, 2].map((j) => l.reduce((s, q) => s + q.p[j], 0) / l.length), fin = l.length === 1 || nivel === 4
    const en = fin ? l[0].p : suma([0, 1, 2].map((j) => mezcla(C[j], m[j], f[nivel])), [r() - 0.5, r() - 0.5, r() - 0.5], 0.16)
    S.push({ de, a: en, g: grosor(l.length), nivel, fin })
    if (fin) return
    for (const q of agrupa(l, min(l.length, l.length > 5 ? 2 + floor(r() * 1.8) : l.length))) abre(q, en, nivel + 1)
  }
  for (const q of agrupa(P, 6)) abre(q, C, 0)
  return { C, P, S }
}
// Hojas de espada en la pura punta: las nuevas paradas y las viejas caídas.
function penacho(M, r, p, eje, n, L, W, nv, sombra = 1) {
  const N = normalA(eje), B = cruz(eje, N), g0 = r() * TAU
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, a = g0 + i * DORADO + (r() - 0.5) * 0.2, inc = mezcla(6, 122, pow(t, 0.8)) * RAD + (r() - 0.5) * 0.12, l = L * mezcla(0.72, 1.06, sin(PI * min(1, t * 0.7 + 0.2))) * mezcla(0.9, 1.08, r()), cae = mezcla(0.02, 0.34, t) * mezcla(0.7, 1.3, r()), az = r(), seca = t > 0.95 && az < 0.5
    const fu = suma(N.map((c) => c * cos(a)), B, sin(a)), d = unidad(suma(eje.map((c) => c * cos(inc)), fu, sin(inc))), la = unidad(cruz(d, suma(eje, fu, 0.01))), o = suma(suma(p, eje, -0.11 * t), fu, 0.035)
    M.parche(1, nv, (u, v) => { const x = (u - 0.5) * W * (v > 0.99 ? 0.06 : mezcla(1, 0.62, v * v) * (v < 0.02 ? 1.25 : 1)), q = suma(suma(o, d, l * v), la, x); q[1] -= cae * l * v * v; return q }, { dat: [CLASE.paralela, 0.3, 0.45, az], uv: (u, v) => [0.08 + u * 0.36, v * 3], col: (u, v) => { const c = v < 0.02 ? [0.2, 0.1, 0.035] : rampa(seca ? ['#9a8a55', '#b59a5c'] : az < 0.5 ? ['#56704f', '#7b9270', '#93a581'] : ['#4e6a42', '#708a5c', '#8fa272'], limita(v * 0.8 + 0.1 * az)), k = mezcla(1.06, 0.6, pow(t, 1.4)) * mezcla(0.72, 1, min(1, v * 2.5)) * sombra; return [c[0] * k, c[1] * k, c[2] * k] } })
  }
}
const drago = {
  alto: 6.3, semilla: 303, rigidez: 0.0012, aire: 4, detalle: 1.8, hoja: {}, lejos: [0.6, 0.66, 0.62, 0.25],
  tronco: { radio: 0.42 }, corteza: { tipo: 'lisa', col: ['#5d5447', '#8f8677', '#ada392'], celdas: 6, talla: 0.9, liquen: 0.15 },
  cuerpo(M, r, lod) {
    const { C, P, S } = ramasDeDrago(r), f0 = r() * TAU
    // Anillos de cicatrices: cada hoja que cayó dejó su marca.
    const piel = (joven) => (a, s, k) => {
      const m = nube(cos(a) * 2.5, s * 4, sin(a) * 2.5 + joven * 7), an = pow(abs(sin(s * 31 + 5 * m + 0.7 * sin(a * 2 + joven))), 9) * suave(0.25, 0.6, nube(cos(a) * 3 + 6, s * 3, sin(a) * 3)), c = funde(rampa(CORTEZA_DRAGO, limita((k - 0.7) * 1.1 + 0.9 * (m - 0.5) + 0.25)), '#4b4034', an * 0.6)
      return funde(c, '#7d5a48', 0.3 * suave(0.6, 0.78, nube(cos(a) * 1.6 + 5, s * 1.3, sin(a) * 1.6)))
    }
    const T = [], nt = [36, 14, 7][lod]
    for (let i = 0; i <= nt; i++) { const t = i / nt; T.push([C[0] * t + 0.05 * sin(t * 3 + 1), mezcla(-0.1, D0 + 0.16, t), C[2] * t + 0.04 * sin(t * 4), mezcla(0.4, 0.37, t) * (1 + 0.1 * pow(t, 6))]) }
    fuste(M, T, [48, 20, 10][lod], (a, s) => { const l = pow(0.5 + 0.5 * cos(a * 5 + 0.8 * sin(a * 2 + f0) + s * 0.25), 0.8), l2 = 1 - abs(sin(a * 6.5 + 2 * nube(cos(a), s * 0.8, sin(a)))); return 0.8 + 0.2 * l + 0.13 * l2 + 0.55 * exp(-s * 3.4) * (0.3 + l) + 0.14 * (nube(cos(a) * 1.5, s * 2.2, sin(a) * 1.5 + 4) - 0.5) }, piel(0), { nace: 0.46, uv: [3, 1.5], clase: CLASE.tallo, brillo: 0.3 })
    for (const q of S) {
      // Cada tramo es una «salchicha»: parejo, hinchado al centro y apretado donde se divide.
      const d = unidad(resta(q.a, q.de)), L = largo(resta(q.a, q.de)), n = [q.nivel < 2 ? 9 : 4, q.nivel < 2 ? 4 : 2, 2][lod], nace = mezcla(0.5, 0.86, q.nivel / 4), arco = q.nivel < 2 ? 0.1 : 0.05
      if (lod === 2 && q.nivel > 2) continue
      fuste(M, Array.from({ length: n + 1 }, (_, i) => { const t = i / n, o = suma(q.de, d, mezcla(-q.g * 0.5, L + q.g * 0.15, t)); return [o[0], o[1] - arco * L * sin(PI * t), o[2], q.g * (0.84 + 0.24 * pow(sin(PI * mezcla(0.06, 0.94, t)), 0.8))] }), [q.nivel < 2 ? 12 : q.nivel < 3 ? 8 : 6, q.nivel < 2 ? 6 : 4, 4][lod], (a, s) => 0.96 + 0.1 * (nube(cos(a) * 1.5 + q.a[0], s * 4, sin(a) * 1.5) - 0.3), piel(q.nivel + 1), { nace, uv: [2, 2], clase: CLASE.tallo, brillo: 0.3 })
    }
    const c0 = suma(C, [0, 1, 0], 0.25), n = [33, 16, 8][lod], W = [0.05, 0.086, 0.16][lod], nv = [3, 2, 1][lod]
    P.forEach((q, i) => {
      const eje = unidad(suma(unidad(resta(q.p, c0)), [0, 1, 0], 0.35)), k0 = M.n, alta = suave(C[1] + D.sube - 0.4, C[1] + 2.2, q.p[1])
      if (i) return M.brota(0.9, 0, q.p, () => penacho(M, r, q.p, eje, n, 0.55, W, nv, mezcla(0.72, 1, alta)))
      penacho(M, r, q.p, [0, 1, 0], n, 0.56, W, nv)
      // De joven es un palo con un solo penacho: éste nace grande en la punta del tronco y se acomoda en la copa conforme el árbol crece.
      M.ejes ??= []
      while (M.ejes.length < k0 * 3) M.ejes.push(0)
      for (let j = k0; j < M.n; j++) { M.ver[j] = 10 + 42; for (const e of [0, 1, 2]) M.ejes[j * 3 + e] = (M.pos[j * 3 + e] - q.p[e]) * 2.2 + C[e] + (e === 1 ? 0.3 : 0) }
    })
    // Panículas: ramos muy ramosos de florecitas pálidas que salen del centro del penacho.
    P.forEach((q, i) => {
      if (i % 4 !== 1) return
      const eje = unidad(suma(unidad(resta(q.p, c0)), [0, 1, 0], 0.9)), H = mezcla(0.5, 0.78, r()), N = normalA(eje), B = cruz(eje, N)
      M.brota('flor', r() * 0.85, q.p, () => {
        M.tubo([[...q.p, 0.014], [...suma(q.p, eje, H), 0.004]], [5, 3, 3][lod], { col: '#b9b58a', dat: tallo() })
        for (let j = 0; j < [16, 10, 6][lod]; j++) {
          const t = mezcla(0.3, 1, (j + 0.5) / [16, 10, 6][lod]), a = j * DORADO, o = suma(q.p, eje, H * t), e = unidad(suma(suma(suma(eje.map((c) => c * 0.55), N, cos(a)), B, sin(a)), [0, -1, 0], 0.15)), l = H * mezcla(0.5, 0.12, t)
          if (!lod) M.tubo([[...o, 0.005], [...suma(o, e, l), 0.002]], 3, { col: '#c3c096', dat: tallo() })
          for (let m = 0; m < [7, 4, 2][lod]; m++) { const k = [0.03, 0.05, 0.1][lod] * mezcla(0.7, 1.1, r()), x = suma(suma(o, e, l * mezcla(0.25, 1.05, m / [6, 3, 1][lod])), [r() - 0.5, r() - 0.5, r() - 0.5], 0.05); M.con(coloca(x, [r() - 0.5, 0.3, r() - 0.5], r() * 6, k), () => foliolo(M, [0, -0.5, 0], 0, 1.1, 0.42, rampa(['#d3d6ae', '#efeed8', '#dcb7ad'], r()), r(), CLASE.petalo)) }
        }
      })
    })
  },
}
const D0 = DRAGO.fuste, D = DRAGO

// ---------- Eucalipto arcoíris ----------
// La corteza se pela en tiras: cada una guarda su edad, y la edad le da el color.
const EDADES = ['#a3c562', '#93bf52', '#7aa850', '#5b8f4d', '#4a7d50', '#4d7566', '#64807f', '#716a78', '#7b5565', '#82453f', '#9a4c38', '#b9643a', '#c97c42', '#bd9052', '#93775a', '#85795a']
const edadDe = (x, y, R) => {
  // Seis capas de tiras encimadas; x corre alrededor del tronco, en metros, sin costura.
  const C = TAU * R
  let t = 0.5 + 1.15 * (nube(cos(x / R) * 1.4, y * 0.16, sin(x / R) * 1.4 + 3) - 0.5), orilla = 0
  for (let k = 0; k < 6; k++) {
    const n = max(5, round(C / mezcla(0.34, 0.15, k / 5))), w = C / n, h = mezcla(3.4, 1.1, k / 5), i0 = floor(x / w)
    for (const di of [0, 1, -1]) {
      const i = (((i0 + di) % n) + n) % n, y1 = y / h + azar(i, k, 7) * 5
      for (const dj of [0, 1]) {
        const j = floor(y1) + dj - (y1 % 1 < 0.5 ? 1 : 0), a = azar(i, j, k * 13 + 1)
        if (a > 0.5) continue
        const cx = (i0 + di + 0.5 + (azar(i, j, k + 31) - 0.5) * 0.7) * w, cy = j + 0.5 + (azar(i, j, k + 57) - 0.5) * 0.3, dy = (y1 - cy) / mezcla(0.34, 0.62, azar(i, j, k + 77)), on = 0.16 * sin(y * 5 + i * 3) * w, dx = (x + on - cx) / (w * mezcla(0.28, 0.72, azar(i, j, k + 91))), d = dx * dx + pow(abs(dy), 2.6)
        if (d < 1) { t = azar(i, j, k + 113) * 0.92 + 0.07 * (dy + 1) * 0.5; orilla = suave(0.72, 1, d) }
      }
    }
  }
  return [limita(t), orilla]
}
const pielArcoiris = (R, s0) => (a, s, k, p) => {
  const [t, o] = edadDe(a * R, s + s0, R), c = funde(rampa(EDADES, t), '#8d8468', 0.16), h = nube(cos(a) * 5, s * 1.3, sin(a) * 5 + 2)
  // Abajo queda corteza vieja, café y áspera.
  const v = s0 ? 0 : 0.8 * (1 - suave(0.2, 2.2, s + 1.6 * (h - 0.5)))
  return funde(funde(c, '#5d4a3a', max(o * 0.34, v)), '#ffffff', 0.05 * h)
}
const eucalipto = {
  alto: 25, semilla: 305, aire: 9, detalle: 1.25,
  tronco: { radio: 0.56, punta: 0.01, curva: 0.035, raiz: { sube: 0.3, fuera: 0.02, lobulos: 1 } },
  corteza: { tipo: 'fibrosa', col: ['#7d8f5c', '#9db56c', '#bd7c50'], celdas: 4, talla: 2.6, musgo: '#7d6670', cubre: 0.75, liquen: 0 },
  copa: { perfil: 'huevo', radio: 6.4, base: 0.46, lobulos: 17, lobulo: 0.8, chato: 0.6, rota: 0.28, puntos: 2200, finura: 54, sube: 0.3, hueco: 0.3, horqueta: conHorqueta(3, 0.86, 30) },
  hoja: { tipo: 'simple', largo: 0.13, ancho: 0.48, beta: [0.72, 1.3], cae: 0.22, onda: 0.006, peciolo: 0.12, col: ['#31592b', '#4f7f43', '#7d9c58'], nervio: '#b4bd78', brillo: 0.6, trans: 0.7 },
  ramita: { hojas: 66, talla: 0.14, laterales: 7, sub: 1, madera: '#8a7a58', filo: 'opuesta', angulo: 66, fino: 0.7 },
  follaje: { carta: 1.4, cada: 0.34, madera: 0.06, max: 2600, plana: 0.45, sombra: 0.34 },
  lejos: [0.68, 0.64, 0.72, 0.2],
  florece: { conHoja: true, dibuja(M, S, r) {
    // Grupitos de pompones en la punta de las ramitas.
    for (const [en, , ang] of S.slice(0, 6)) {
      const o = en(1)
      for (let i = 0; i < 7; i++) { const a = ang + (r() - 0.5) * 1.6, l = 0.03 + 0.07 * r(), p = [o[0] + sin(a) * l, o[1] + cos(a) * l, 0.06 * r()]; M.tubo([[...o, 0.0025], [...p, 0.0015]], 3, { col: '#8a9a5c', dat: tallo() }); M.con(coloca(p, [0, 0.3, 1]), () => { for (let j = 0; j < 22; j++) { const g = j * DORADO, w = 0.3 + 0.9 * r(); M.con(coloca([0, 0, 0], [cos(g) * w, 0.7, sin(g) * w], r()), () => foliolo(M, [0, 0, 0], 0, 0.021, 0.0016, rampa(['#e9e6c0', '#fbf8ea'], r()), r(), CLASE.petalo)) } }) }
    }
  } },
  cuerpo(M, r, lod, E) {
    const T = E.tallos[0].p, n = [96, 40, 14][lod], R0 = 0.56, f0 = r() * TAU, H = T[T.length - 1][1]
    const P = recorre(T, n).map((p, i) => [p[0], p[1] - (i ? 0 : 0.15), p[2], p[3] * 1.05 + 0.006])
    // Contrafuertes bajos al pie del tronco.
    fuste(M, P, [84, 34, 12][lod], (a, s) => { const l = pow(0.5 + 0.5 * cos(a * 5 + f0 + 0.7 * sin(a * 2)), 1.6); return 1 + exp(-s * 0.85) * (0.14 + 0.62 * l) + 0.035 * (nube(cos(a) * 1.5, s * 0.5, sin(a) * 1.5) - 0.5) }, pielArcoiris(R0, 0), { nace: 0.02, uv: [5, 0.8], clase: CLASE.piel, brillo: 0.35 })
    for (const [k, t] of E.tallos.entries()) {
      if (!k || t.p[0][3] < [0.07, 0.12, 0.2][lod]) continue
      const R = max(0.16, t.p[0][3])
      fuste(M, recorre(t.p, [22, 9, 4][lod], 0.72).map((p) => [p[0], p[1], p[2], p[3] * 1.07 + 0.004]), [18, 9, 5][lod], () => 1, pielArcoiris(R, 5 + k * 3.7), { nace: 0.02, uv: [3, 0.8], clase: CLASE.piel, brillo: 0.35 })
    }
    // Tiras secas a medio caer, enroscadas.
    for (let i = 0; i < [26, 12, 0][lod]; i++) {
      const y = mezcla(1.2, H * 0.62, pow(r(), 0.8)), j = max(1, P.findIndex((p) => p[1] >= y)), q = P[j], a = r() * TAU, L = mezcla(0.4, 1.3, r()), w = mezcla(0.035, 0.09, r()), R = q[3] * (1 + 0.5 * exp(-y * 0.85)), d = [cos(a), sin(a)], ab = r() < 0.5 ? 1 : -1, c = r()
      M.parche(2, [7, 3][lod], (u, v) => { const x = (u - 0.5) * w * (1 - 0.6 * v * v), f = 0.006 + 0.3 * L * pow(v, 2.2) + abs(u - 0.5) * 0.02, g = v * v * 0.5 * ab; return [q[0] + d[0] * (R + f) - d[1] * (x + g * 0.2), y - ab * L * v * 0.94, q[2] + d[1] * (R + f) + d[0] * (x + g * 0.2)] }, { col: (u, v) => rampa(c < 0.6 ? ['#a5744a', '#8c6d52', '#6b4f3a'] : ['#8a5f4a', '#b98a5c', '#7a5a40'], v), dat: [CLASE.seco, 0.2, 0.15, c] })
    }
  },
}

// ---------- Cedro del Líbano ----------
// Cono de barril, parado sobre la rama. De cerca lleva sus escamas en espiral; en el jardín basta el relieve.
const perfilCono = (v) => pow(sin(PI * mezcla(0.1, 0.84, v)), 0.5) * (v > 0.94 ? 1 - (v - 0.94) * 7 : 1)
function conoDeCedro(M, lod, maduro) {
  const c = maduro ? ['#5d4636', '#8c7560', '#a48d74'] : ['#6f7f58', '#93a677', '#7d6a76']
  M.torno(lod ? 5 : 7, lod ? 3 : 6, (v) => [0.23 * perfilCono(v), v], { col: (u, v) => rampa(c, limita(0.5 + 0.5 * sin(v * 42 + floor(u * 8 + 0.5) * PI))), dat: [CLASE.piel, 0.05, 0.3, 0.5] })
}
const PIEL_CEDRO = ['#1d1713', '#3a2e28', '#57483d', '#736355']
const cortezaCedro = (a, s, k) => { const m = nube(cos(a) * 3, s * 1.6, sin(a) * 3 + 6); return funde(rampa(PIEL_CEDRO, limita((k - 0.82) * 2.6 + 0.6 * (m - 0.4))), '#7d8570', 0.3 * suave(0.56, 0.74, nube(cos(a) * 1.7 + 2, s * 0.5, sin(a) * 1.7))) }
const relieveCedro = (a, s) => { const g = a * 7 + 2.6 * nube(cos(a) * 2, s * 0.9, sin(a) * 2), x = 1 - pow(abs(cos(g)), 7) * 0.9, y = 1 - pow(abs(sin(s * 3.4 + 3 * nube(cos(a) * 2 + 3, s, sin(a) * 2))), 14) * 0.5; return 0.86 + 0.15 * x * y + 0.1 * (nube(cos(a) * 1.4, s * 0.7, sin(a) * 1.4 + 9) - 0.5) }
const cedro = {
  alto: 18, semilla: 312, aire: 10, lejos: [0.7, 0.72, 0.74, 0.13],
  tronco: { radio: 0.66, conicidad: 0.9, curva: 0.05, raiz: { sube: 0.9, fuera: 0.35, lobulos: 5 } },
  corteza: { tipo: 'placas', col: ['#2b2420', '#4a3d35', '#6b5c50'], celdas: 7, razon: 0.5, talla: 1.1, liquen: 0.25 },
  eje: { ramas: 51, verticilo: 3, base: 0.15, junta: 0.92, angulo: [70, 66], largo: (h) => mezcla(0.44, 0.33, pow(limita(h), 2)) * (h < 0.12 ? 0.8 : 1) * (0.84 + 0.34 * abs(sin(h * 19 + 0.6))), cae: 0.42, alza: 0.06, ramillas: 15, ancho: 0.4, abre: 56, desnuda: 0.26, fofo: 0.1, pende: 0.01, robusta: 0.022 },
  hoja: { tipo: 'agujas', largo: 0.16, n: 20, abre: 88, grueso: 0.012, col: ['#2c5a36', '#64925c'], peciolo: 0, brillo: 0.2 },
  ramita: { hojas: 44, talla: 0.15, laterales: 8, sub: 1, madera: '#8d7c66', punta: 0.3, angulo: 52, fino: 0.7 },
  follaje: { carta: 1, cada: 0.58, max: 5600, justo: true, sombra: 0.3, afuera: 0.12, revuelto: 0.34, sube: 0.16, cuelga: 0, plana: 0.5, pasa: [0.9, 1.05, 0.7] },
  cuerpo(M, r, lod, E) {
    // Brazos que se separan del tronco desde abajo y suben casi hasta el techo: el cedro viejo tiene varios troncos.
    const T = E.tallos[0].p, a0 = r() * TAU, H = 18, en = (y) => T[max(0, T.findIndex((p) => p[1] >= y))]
    for (let i = 0; i < 3; i++) {
      const a = a0 + (i / 3) * TAU + (r() - 0.5) * 0.7, y0 = mezcla(1.5, 3.6, r()), y1 = H * mezcla(0.7, 0.9, r()), o = en(y0), R = mezcla(1.5, 2.7, r()), g = mezcla(0.27, 0.36, r()), P = [], n = [24, 10, 5][lod]
      for (let j = 0; j <= n; j++) { const t = j / n, q = R * pow(sin(min(1, t * 1.25) * PI * 0.5), 0.8), w = a + 0.3 * sin(t * 4 + i); P.push([o[0] + cos(w) * q, mezcla(y0, y1, pow(t, 1.12)), o[2] + sin(w) * q, g * mezcla(1, 0.13, pow(t, 0.85)) * (1 + 0.25 * exp(-t * 14))]) }
      fuste(M, P, [20, 9, 5][lod], relieveCedro, cortezaCedro, { nace: 0.3, uv: [4, 0.8] })
    }
    // Tronco viejo: más gordo que el eje del motor y con la corteza partida.
    const top = T.findIndex((p) => p[1] > H * 0.34), P = recorre(T.slice(0, top + 1), [46, 18, 7][lod]).map((p, i, l) => [p[0], p[1] - (i ? 0 : 0.15), p[2], p[3] * mezcla(1.28, 1.06, i / (l.length - 1))])
    fuste(M, P, [64, 22, 9][lod], (a, s) => relieveCedro(a, s) * (1 + exp(-s * 1.5) * (0.12 + 0.4 * pow(0.5 + 0.5 * cos(a * 5 + a0), 1.3))), cortezaCedro, { nace: 0.02, uv: [7, 0.8] })
    const B = E.brotes.filter((b) => b.p[1] > 4), n = [110, 50, 0][lod], F = [0, 1].map((m) => { const Q = new Malla(); conoDeCedro(Q, lod, m); return Q })
    for (let i = 0; i < n; i++) { const b = B[floor(r() * B.length)], p = suma(b.p, b.d, r() * 0.3); M.brota('fruto', r() * 0.8, p, () => M.pega(F[r() < 0.45 ? 0 : 1], coloca(suma(p, [0, 1, 0], 0.03), [(r() - 0.5) * 0.25, 1, (r() - 0.5) * 0.25], r() * 6, mezcla(0.12, 0.17, r())))) }
    // Conos de polen: dedos parados, café amarillento.
    if (lod < 2) for (let i = 0; i < n * 1.5; i++) { const b = B[floor(r() * B.length)], p = suma(suma(b.p, b.d, r() * 0.45), [0, 1, 0], 0.05), k = 0.08; M.brota('flor', r() * 0.8, p, () => M.con(coloca(p, [(r() - 0.5) * 0.3, 1, (r() - 0.5) * 0.3], 0, k), () => M.torno(5, 3, (v) => [0.13 * pow(sin(PI * mezcla(0.12, 0.96, v)), 0.5), v], { col: rampa(['#a59356', '#c9bb80'], r()), dat: [CLASE.polen, 0, 0.1, r()] }))) }
  },
}

// ---------- Higuera de Bengala ----------
// Las raíces bajan de las ramas; la que toca el suelo engorda y se vuelve columna.
const PIEL_HIGUERA = ['#40342a', '#6b5d4d', '#9a8a75', '#b8ab96']
const pielHiguera = (tono = 0) => (a, s, k) => { const m = nube(cos(a) * 2.4, s * 0.9 + tono * 5, sin(a) * 2.4); return funde(rampa(PIEL_HIGUERA, limita((k - 0.62) * 1.25 + 0.7 * (m - 0.5))), '#7f8262', 0.28 * suave(0.55, 0.75, nube(cos(a) * 1.5 + 8, s * 0.5, sin(a) * 1.5))) }
// Haz de raíces fundidas: surcos hondos que se tuercen y se juntan.
const hazRaices = (n, hondo, f = 0) => (a, s) => { const x = a * n + f + 1.8 * nube(cos(a) * 1.3, s * 0.45, sin(a) * 1.3 + f) + 0.25 * s, y = a * (n * 2 + 1) - 0.4 * s + 3 * nube(cos(a) * 2, s * 0.7, sin(a) * 2 + 4); return 1 - hondo * pow(abs(cos(x * 0.5)), 5) - hondo * 0.5 * pow(abs(cos(y * 0.5)), 7) + 0.12 * (nube(cos(a), s * 0.6, sin(a) + 3) - 0.5) }
const higuera = {
  alto: 13, semilla: 309, aire: 15, rigidez: 0.008, lejos: [0.66, 0.64, 0.66, 0.16],
  tronco: { radio: 1.05, punta: 0.014, curva: 0.05, acanala: 0.4, raiz: { sube: 1, fuera: 0.5, lobulos: 7, filo: 1.3 } },
  corteza: { tipo: 'lisa', col: ['#5d5143', '#8d7f6c', '#a89a85'], celdas: 5, talla: 1.6, liquen: 0.3, musgo: '#6f7254', cubre: 0.3 },
  copa: { perfil: 'parasol', radio: 13, base: 0.33, lobulos: 30, lobulo: 0.62, chato: 0.6, rota: 0.12, puntos: 3000, finura: 50, sube: 0.05, horqueta: conHorqueta(6, 0.72, 62) },
  hoja: { tipo: 'simple', largo: 0.2, ancho: 0.66, beta: [0.55, 0.62], cae: 0.2, pliegue: 0.14, onda: 0.008, peciolo: 0.16, col: ['#2c5a20', '#4b7c30', '#86a445'], nervio: '#d6dba6', brillo: 0.35, trans: 0.6 },
  ramita: { hojas: 46, talla: 0.2, laterales: 7, sub: 1, madera: '#8d8570', angulo: 58, punta: 0.35, fino: 0.8 },
  follaje: { carta: 1.5, cada: 0.42, madera: 0.06, max: 3000, sombra: 0.3, plana: 0.5 },
  cuerpo(M, r, lod, E) {
    const T = E.tallos[0].p, cima = max(3, T.findIndex((p) => p[1] > 3.4)), f = r() * TAU
    // Tronco: muchas raíces viejas soldadas.
    const P = recorre(T.slice(0, cima + 1), [44, 18, 7][lod]).map((p, i, l) => [p[0], p[1] - (i ? 0 : 0.15), p[2], p[3] * mezcla(1.2, 1.12, i / (l.length - 1))]), h0 = hazRaices(9, 0.34, f)
    fuste(M, P, [96, 32, 12][lod], (a, s) => h0(a, s) * (1 + exp(-s * 1.3) * (0.15 + 0.5 * pow(0.5 + 0.5 * cos(a * 7 + f), 1.3))), pielHiguera(0), { nace: 0.02, uv: [8, 0.7] })
    for (const [i, t] of E.tallos.entries()) if (i && t.p[0][3] > [0.2, 0.28, 0.45][lod]) fuste(M, recorre(t.p, [16, 7, 4][lod], 0.62).map((p, j, l) => [p[0], p[1], p[2], p[3] * mezcla(1.2, 1.04, j / (l.length - 1))]), [20, 10, 6][lod], hazRaices(5, 0.2, i), pielHiguera(i), { nace: 0.02, uv: [4, 0.7] })
    // Sitios de las ramas de donde puede bajar una raíz.
    const S = []
    for (const t of E.tallos) for (let i = 1; i < t.p.length; i++) { const p = t.p[i], d = Math.hypot(p[0], p[2]); if (p[3] > 0.035 && p[1] > 3 && d > 1.7 && d < 10.8) S.push([p, d]) }
    S.sort((a, b) => b[0][3] - a[0][3])
    const cols = []
    for (const [p, d] of S) { if (cols.length >= 20) break; if (cols.every((q) => Math.hypot(q[0][0] - p[0], q[0][2] - p[2]) > 1.9)) cols.push([p, d]) }
    cols.forEach(([p, d], i) => {
      const g = mezcla(0.34, 0.07, pow(r(), 0.75)) * mezcla(1.1, 0.7, limita(d / 11)), a = r() * TAU, dx = cos(a) * 0.35 * r(), dz = sin(a) * 0.35 * r(), n = [18, 7, 3][lod], H = p[1]
      const Q = Array.from({ length: n + 1 }, (_, j) => { const t = j / n; return [mezcla(p[0] + dx, p[0], t) + 0.07 * sin(t * 6 + i), mezcla(-0.12, H, t), mezcla(p[2] + dz, p[2], t) + 0.07 * cos(t * 5 + i * 2), g * (1 + 0.9 * exp(-t * H * 2.4) + 0.5 * exp(-(1 - t) * H * 1.8))] })
      if (lod === 2 && g < 0.12) return
      // Nace en la rama y crece hacia abajo: primero delgada, al final poste.
      const k0 = M.n, hz = hazRaices(g > 0.18 ? 5 : 3, 0.3, i)
      fuste(M, Q, [g > 0.15 ? 18 : 11, 8, 5][lod], (x, s) => hz(x, s), pielHiguera(i + 1), { nace: mezcla(0.55, 0.85, r()), uv: [3, 0.8] })
      // Raíces delgadas que se le enredan.
      if (!lod) for (let j = 0; j < 2; j++) { const b = r() * TAU, w = (r() - 0.5) * 5, e = mezcla(0.012, 0.035, r()); M.brota(0.8, 0, p.slice(0, 3), () => M.tubo(Array.from({ length: 10 }, (_, m) => { const t = m / 9, q = Q[round((1 - t) * n)], u = b + w * t, l = q[3] * 1.02 + e * 0.4; return [q[0] + cos(u) * l, mezcla(H, -0.05, t), q[2] + sin(u) * l, e] }), 5, { col: (u, v) => rampa(['#a59d8f', '#8c7a64', '#9a9080'], v), dat: [CLASE.seco, 0, 0.15, r()] })) }
    })
    // Mechones que todavía no llegan al suelo: café rojizo, con la punta clara.
    const mech = [95, 50, 20][lod]
    for (let i = 0; i < mech; i++) {
      const [p] = S[floor(pow(r(), 0.8) * S.length)], L = min(p[1] - 0.7, mezcla(0.6, 3.4, pow(r(), 1.3))), n = [5, 3, 2][lod]
      if (L < 0.4) continue
      M.brota(0.55 + 0.35 * r(), 0, p.slice(0, 3), () => {
        for (let j = 0; j < n; j++) { const a = r() * TAU, e = 0.16 * r() + 0.02, l = L * mezcla(0.5, 1, r()), g = [0.011, 0.016, 0.03][lod] * mezcla(0.6, 1.4, r()), x = p[0] + cos(a) * e * 0.3, z = p[2] + sin(a) * e * 0.3; M.tubo([[x, p[1], z, g * 1.3], [x + cos(a) * e * 0.8, p[1] - l * 0.4, z + sin(a) * e * 0.8, g], [x + cos(a) * e + 0.05 * sin(i), p[1] - l * 0.85, z + sin(a) * e, g * 0.8], [x + cos(a) * e, p[1] - l, z + sin(a) * e, g * 0.35]], lod ? 3 : 4, { col: (u, v) => rampa(['#7f6a55', '#8c5a3c', '#9a6444', '#e3cfae'], pow(v, 1.4)), dat: [CLASE.seco, 0.1, 0.15, r()] }) }
      })
    }
    // Higos de dos en dos, sin tallito, pegados a la ramita.
    const c = lejosDe(E), F = ['#cf3b22', '#d9682c', '#8ea552'].map((q) => gota(0.98, (u, v) => funde(q, '#f0c070', v < 0.18 ? 0.4 : 0.12 * v), lod ? 4 : 5, [CLASE.piel, 0.1, 0.4, 0.5])), nf = [130, 80, 30][lod]
    for (let i = 0; i < nf; i++) {
      const b = E.brotes[floor(r() * E.brotes.length)], o = suma(b.p, unidad([b.p[0] - c[0], (b.p[1] - c[1]) * 0.8 + 1, b.p[2] - c[2]]), 0.15 + 0.5 * r()), a = r() * TAU, m = r() < 0.55 ? 0 : r() < 0.6 ? 1 : 2, k = [0.04, 0.055, 0.085][lod]
      for (const s of [-1, 1]) { const q = suma(o, [cos(a) * s, 0.15, sin(a) * s], k * 0.6); M.brota('fruto', r() * 0.8, o, () => M.pega(F[m], coloca(q, [cos(a) * s, 0.4, sin(a) * s], 0, k))) }
    }
  },
}

// ---------- Mezquite ----------
// Uno o dos pares de brazos en V, cada uno con dos filas de hojitas.
function hojaMezquite(M, h, r, { fino = 1 } = {}) {
  const L = h.largo, n = fino >= 1.3 ? 24 : 9, g = fino >= 1.3 ? 1 : 1.05
  nervio(M, L * 0.44, L * 0.009, '#9aa068')
  for (const [y, w, l] of [[0.3, 47, 0.52], [0.43, 27, 0.6]]) for (const s of [-1, 1]) {
    const a = s * (w + (r() - 0.5) * 8) * RAD, k = l * L, en = (t) => [sin(a) * k * t, y * L + cos(a) * k * t, L * 0.05 * sin(t * PI) - 0.05 * L * t * t], az = r()
    M.tubo([0, 0.35, 0.7, 1].map((t) => [...en(t), L * mezcla(0.0068, 0.003, t)]), 5, { col: '#9aa068', dat: tallo() })
    if (fino >= 1.3) M.con(coloca(en(0)), () => M.esfera(L * 0.013, 8, { col: '#a9a05c', dat: [CLASE.piel, 0.1, 0.4, 0.5] }))
    for (let i = 0; i < n; i++) for (const o of [-1, 1]) { const t = mezcla(0.06, 1, i / (n - 1)); foliolo(M, en(t), a + o * mezcla(74, 44, t * t) * RAD, L * 0.125 * mezcla(1, 0.72, t * t) * mezcla(0.7, 1, min(1, t * 6)), L * 0.0125 * g, rampa(h.col, limita(0.25 + 0.45 * az + 0.3 * t + (r() - 0.5) * 0.25)), az) }
  }
}
const PIEL_MEZQUITE = ['#120e0b', '#2b231d', '#453a31', '#62554a']
const relieveMezquite = (a, s) => { const g = a * 5 + 1.3 * s + 3 * nube(cos(a) * 2, s * 2.2, sin(a) * 2), x = 1 - pow(abs(cos(g)), 5), y = 1 - pow(abs(sin(s * 11 + 4 * nube(cos(a) * 3 + 3, s * 2, sin(a) * 3))), 12) * 0.6; return 0.78 + 0.26 * x * y + 0.18 * (nube(cos(a) * 1.3, s * 1.9, sin(a) * 1.3 + 9) - 0.5) }
const cortezaMezquite = (a, s, k) => { const m = nube(cos(a) * 4, s * 5, sin(a) * 4 + 6); return funde(rampa(PIEL_MEZQUITE, limita((k - 0.74) * 2.5 + 0.7 * (m - 0.45))), '#7f8468', 0.35 * suave(0.56, 0.72, nube(cos(a) * 2 + 2, s * 1.6, sin(a) * 2))) }
const mezquite = {
  alto: 6, semilla: 313, aire: 5.2, detalle: 1.5, caduca: true, otono: ['#a9a25a', '#c2ab62'], lejos: [0.7, 0.68, 0.66, 0.14],
  tronco: { radio: 0.25, punta: 0.005, curva: 0.34, raiz: { sube: 0.35, fuera: 0.1, lobulos: 4 } },
  corteza: { tipo: 'fisurada', col: ['#1f1a18', '#3a302b', '#5a4d44'], celdas: 9, talla: 0.55, liquen: 0.3 },
  copa: { perfil: 'parasol', radio: 5.6, base: 0.36, lobulos: 17, lobulo: 0.72, chato: 0.5, rota: 0.4, hueco: 0.3, puntos: 1500, finura: 48, sube: 0.02, inercia: 0.26, horqueta: conHorqueta(4, 0.36, 62) },
  hoja: { tipo: 'propia', dibuja: hojaMezquite, largo: 0.13, col: ['#3e5a2c', '#658241', '#86a05a'], nervio: '#9aa068', peciolo: 0, sinPeciolo: true, brillo: 0.2, trans: 0.8 },
  ramita: { hojas: 40, talla: 0.24, laterales: 7, sub: 1, lateral: 1.1, zig: 0.06, madera: '#7a7350', angulo: 56, punta: 0.2, fino: 0.7, grueso: 0.008 },
  follaje: { carta: 0.92, cada: 0.32, madera: 0.035, max: 2600, cuelga: 0.24, sube: 0, afuera: 0.5, sombra: 0.42, pasa: [0.95, 1.15, 0.75] },
  florece: { conHoja: true, dibuja(M, S, r) {
    for (const [en, , ang] of S.slice(0, 7)) for (let i = 0; i < 3; i++) { const o = en(1 - 0.1 * i), a = ang + (r() - 0.5) * 2.2, L = 0.1 * mezcla(0.7, 1.1, r()), e = [o[0] + sin(a) * L, o[1] + cos(a) * L, 0.05]; M.tubo([[o[0], o[1], 0.04, 0.004], [(o[0] + e[0]) / 2, (o[1] + e[1]) / 2, 0.06, 0.0105], [...e, 0.005]], 6, { col: (u, v) => rampa(['#c9c880', '#efeab8', '#fdf8da'], limita(0.5 + 0.5 * sin(u * 23 + v * 37))), dat: [CLASE.polen, 0.4, 0.05, r()] }) }
  } },
  cuerpo(M, r, lod, E) {
    const T = E.tallos[0].p, c = lejosDe(E), B = E.brotes, h0 = T[T.length - 1]
    const gordas = E.tallos.filter((t, i) => i && t.p[0][3] > [0.055, 0.09, 0.15][lod])
    const P = recorre(T, [40, 16, 6][lod], 0.8).map((p, i, l) => [p[0], p[1] - (i ? 0 : 0.08), p[2], p[3] * mezcla(1.34, 1.1, i / (l.length - 1))])
    fuste(M, P, [48, 18, 8][lod], (a, s) => relieveMezquite(a, s) * (1 + 0.45 * exp(-s * 5) * (0.4 + pow(0.5 + 0.5 * cos(a * 4 + 1), 1.3))), cortezaMezquite, { nace: 0.12, uv: [6, 2.4] })
    for (const t of gordas) fuste(M, recorre(t.p, [20, 8, 3][lod], 0.66).map((p, i, l) => [p[0], p[1], p[2], p[3] * mezcla(1.3, 1.06, i / (l.length - 1))]), [20, 9, 5][lod], relieveMezquite, cortezaMezquite, { nace: 0.3, uv: [4, 2.4] })
    // Goma ámbar que sale de las heridas.
    if (!lod) for (let i = 0; i < 16; i++) { const q = P[4 + floor(r() * (P.length - 8))], a = r() * TAU, k = mezcla(0.02, 0.042, r()); M.brota(0.9, 0, [q[0] + cos(a) * q[3], q[1], q[2] + sin(a) * q[3]], () => M.con(coloca([q[0] + cos(a) * q[3] * 0.98, q[1], q[2] + sin(a) * q[3] * 0.98], [0, 1, 0], 0, [k, k * mezcla(1, 1.9, r()), k]), () => M.esfera(1, 7, { col: rampa(['#8a4a14', '#d08a2c'], r()), dat: [CLASE.piel, 0.7, 1, r()] }))) }
    const sitio = (k = 0.5) => { const b = B[floor(r() * B.length)]; return suma(b.p, unidad([b.p[0] - c[0], (b.p[1] - c[1]) * 0.9 + 0.2, b.p[2] - c[2]]), 0.3 + k * r()) }
    // Espinas rectas, de dos en dos.
    if (!lod) for (let i = 0; i < 260; i++) { const b = B[floor(r() * B.length)], a = r() * TAU, q = suma(b.p, b.d, -0.3 * r()); for (const s of [-1, 1]) M.brota(0.9, 0, q, () => M.tubo([[...q, 0.003], [q[0] + cos(a) * 0.035 * s, q[1] + 0.02, q[2] + sin(a) * 0.035 * s, 0.0006]], 3, { col: '#c9bb90', dat: [CLASE.tallo, 0, 0.5, 0.5] })) }
    // Espigas: gusanitos afelpados, color crema, que cuelgan de las puntas.
    const ne = [360, 140, 44][lod]
    let racimo
    for (let i = 0; i < ne; i++) {
      racimo = i % 3 ? suma(racimo, [r() - 0.5, r() * 0.3 - 0.15, r() - 0.5], 0.14) : sitio(0.6)
      const o = racimo, L = [0.09, 0.12, 0.18][lod] * mezcla(0.75, 1.3, r()), g = [0.0105, 0.014, 0.022][lod], d = unidad([(r() - 0.5) * 0.9, -1, (r() - 0.5) * 0.9]), az = r()
      M.brota('flor', r() * 0.85, o, () => { M.tubo([[...o, g * 0.3], [...suma(o, d, L * 0.18), g], [...suma(o, d, L * 0.55), g * 1.08], [...suma(o, d, L), g * 0.45]], lod ? 4 : 6, { col: (u, v) => rampa(['#b9b970', '#ebe6b4', '#fbf5d2'], limita(0.3 + 0.5 * sin(u * 23 + v * 31 + az * 9) + 0.3 * v)), dat: [CLASE.polen, 0.4, 0.05, az] }) })
    }
    // Vainas en manojos, derechas o apenas curvas, con cintura entre semilla y semilla.
    const nv = [95, 46, 20][lod]
    for (let i = 0; i < nv; i++) {
      const o = sitio(0.5), q = 2 + floor(r() * 4)
      for (let j = 0; j < (lod > 1 ? 2 : q); j++) {
        const a = r() * TAU, ab = mezcla(0.1, 0.42, r()), L = mezcla(0.13, 0.22, r()), cu = (r() - 0.5) * 0.35, n = [6, 3, 2][lod], w = [0.0066, 0.009, 0.016][lod], m = r(), az = r()
        M.brota('fruto', r() * 0.85, o, () => M.tubo(Array.from({ length: n + 1 }, (_, k) => { const t = k / n, x = ab * L * t * (1 - 0.35 * t) + cu * L * t * t; return [o[0] + cos(a) * x, o[1] - L * t * (1 - 0.1 * ab), o[2] + sin(a) * x, w * (t < 0.01 ? 0.35 : t > 0.99 ? 0.25 : 1 + 0.16 * (k % 2 ? 1 : -1))] }), lod ? 3 : 4, { col: (u, v) => rampa(m < 0.4 ? ['#8f9f52', '#9fae5c', '#b7b56a'] : ['#c2a055', '#d8b868', '#cfa98a'], limita(v + 0.25 * sin(v * 40 + u * 6))), dat: [CLASE.piel, 0.1, 0.35, az] }))
      }
    }
  },
}

// La tapa de la flor: sépalos y pétalos soldados. Al abrir se ladea y se cae.
function tapita(M, q, r, { fino = 1 } = {}) {
  const a = limita(q.cae), g = 2.3 * a
  M.con(coloca([0.34 * a, 0.02 - 0.3 * a * a, 0.3 * a], [sin(g), cos(g), 0.3 * a]), () => { for (const k of [1, 0.86]) M.torno(round(24 * min(1.4, fino)), 10, (v) => [0.118 * k * pow(1 - v, 0.55) * (1 + 0.06 * sin(v * PI)), 0.2 * k * pow(v, 0.9)], { col: (u, v) => rampa(k < 1 ? ['#dfe0ae', '#c9c88c'] : ['#9db366', '#c3cb84', '#b98f62'], v), dat: [CLASE.piel, 0.15, 0.45, 0.5] }) })
}
// La copita que sostiene a los estambres; después será la cápsula.
function copita(M, q, r, { fino = 1 } = {}) {
  const n = round(28 * min(1.4, fino))
  M.torno(n, 14, (v) => [mezcla(0.03, 0.118, pow(sin(v * PI * 0.5), 0.8)), mezcla(-0.19, 0.05, v)], { col: (u, v) => funde(rampa(['#7f9a52', '#94aa62', '#b3bf7c'], v), '#6f8a48', 0.3 * nube(cos(u * TAU) * 3, v * 5, sin(u * TAU) * 3)), dat: [CLASE.piel, 0.12, 0.5, 0.5] })
  M.parche(n, 4, (u, v) => { const a = u * TAU, x = 0.118 * (1 - v); return [cos(a) * x, 0.05 - 0.035 * sin(v * PI * 0.5), sin(a) * x] }, { cierra: true, voltea: true, col: '#c3cb8a', dat: [CLASE.piel, 0.12, 0.5, 0.5] })
}
// Muchos estambres blancos: eso es lo que se ve de la flor. En el botón van doblados hacia adentro.
function pompon(M, q, r, { fino = 1 } = {}) {
  const n = round(150 * limita(fino / 1.6, 0.2, 1)), ab = limita(q.cae), antes = M.verticilo
  M.verticilo = 3
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, a = i * DORADO, R = mezcla(0.1, 0.07, t), w = mezcla(104, 12, pow(t, 0.8)) * RAD + (r() - 0.5) * 0.25, L = mezcla(0.34, 0.4, r()), g = mezcla(0.0042, 0.0036, t), P = []
    for (let j = 0; j <= 3; j++) { const k = j / 3, c = w * ab + (1 - ab) * (j ? -2.2 * k : 0), l = L * k * mezcla(0.28, 1, ab), x = R * (1 - (1 - ab) * k) + sin(mezcla(0, c, 0.55 + 0.45 * k)) * l * mezcla(0, 1, ab), y = mezcla(0.13 * sin(k * PI * 0.5), cos(c * (0.8 + 0.2 * k)) * l, ab); P.push([cos(a) * x, y, sin(a) * x, g]) }
    M.tubo(P, 4, { col: (u, v) => rampa(['#e8ebc0', '#faf7e6', '#fffdf4'], v), dat: [CLASE.petalo, 0.6, 0.2, 0.5] })
    const e = P[3]
    M.con(coloca([e[0], e[1], e[2]], [cos(a), 0.3, sin(a)], 0, [0.0095, 0.012, 0.0095]), () => M.esfera(1, 5, { col: '#efe0a0', dat: [CLASE.polen, 0.1, 0.2, r()] }))
  }
  M.verticilo = antes
}

// Higo partido: una copa carnosa llena de florecitas que miran hacia adentro.
const figo = (v) => 0.45 * pow(sin(PI * mezcla(0.035, 0.97, v)), 0.62)
function higoAbierto(M, r, fino, flores, cols) {
  const A0 = PI * 0.5 + 0.98, A1 = PI * 2.5 - 0.98, Y = (v) => -0.44 + 0.88 * v, nu = round(54 * min(1, fino)), P = [CLASE.piel, 0.12, 0.45, 0.5], g = (u) => mezcla(A0, A1, u), dentro = 0.76
  M.verticilo = 1
  M.parche(nu, 30, (u, v) => { const a = g(u), q = figo(v) * (1 + 0.02 * sin(a * 7 + v * 5)); return [cos(a) * q, Y(v), sin(a) * q] }, { voltea: true, col: (u, v) => funde(funde(rampa(cols, limita(0.5 + 0.9 * (nube(cos(g(u)) * 2, v * 4, sin(g(u)) * 2) - 0.5) + 0.25 * (v - 0.5))), '#f1cf8a', 0.75 * pow(max(0, sin(u * 90) * sin(v * 61 + 2 * sin(u * 31))), 14)), '#6b2a1c', 0.4 * suave(0.93, 1, v)), dat: P })
  // Cara del corte: pared carnosa, color crema.
  for (const u of [0, 1]) { const a = g(u), d = [cos(a), sin(a)]; M.parche(6, 30, (x, v) => { const q = figo(v) * mezcla(1, dentro, x) ; return [d[0] * q, Y(v) * mezcla(1, 0.86, x), d[1] * q] }, { voltea: u === 1, col: (x, v) => funde(x < 0.12 ? cols[1] : rampa(['#efd9a8', '#e7c9a0', '#d9a98a'], x), '#a85a48', v > 0.94 ? 0.4 : 0), dat: P }) }
  M.parche(nu, 24, (u, v) => { const a = g(u), q = figo(v) * dentro; return [cos(a) * q, Y(v) * 0.86, sin(a) * q] }, { col: (u, v) => rampa(['#b98a68', '#c99a76', '#a8705a'], v), dat: P })
  if (!flores) return
  // Cientos de flores diminutas: las de abajo y los lados, femeninas; cerca del agujerito, masculinas.
  const n = round(620 * min(1, fino))
  for (let i = 0; i < n; i++) {
    const v = mezcla(0.06, 0.93, (i + 0.5) / n), a = A0 + 0.06 + ((i * DORADO) % TAU) / TAU * (A1 - A0 - 0.12), q = figo(v) * dentro, p = [cos(a) * q, Y(v) * 0.86, sin(a) * q], d = unidad([-cos(a) * 0.9, (0.5 - v) * 1.3, -sin(a) * 0.9]), L = 0.125 * mezcla(0.75, 1.1, r()) * mezcla(1, 0.8, v), m = v > 0.83
    M.verticilo = m ? 3 : 4
    const e = suma(p, d, L), w = (r() - 0.5) * 0.03
    M.tubo([[...p, 0.008], [p[0] + d[0] * L * 0.5 + w, p[1] + d[1] * L * 0.5, p[2] + d[2] * L * 0.5 + w, 0.009], [...e, 0.0045]], 4, { col: (u, t) => rampa(m ? ['#d9b88a', '#efe0b0'] : ['#c9826a', '#e8b79a', '#f4dfc2'], t), dat: [CLASE.petalo, 0.4, 0.3, r()] })
    if (m) M.con(coloca(e, d, 0, [0.013, 0.02, 0.013]), () => M.esfera(1, 6, { col: '#e8c552', dat: [CLASE.polen, 0.1, 0.2, r()] }))
    else { M.con(coloca(suma(p, d, L * 0.42), d, 0, [0.017, 0.022, 0.017]), () => M.esfera(1, 6, { col: rampa(['#e6c07a', '#d99a58'], r()), dat: [CLASE.piel, 0.2, 0.5, r()] })); M.con(coloca(e, d, 0, [0.008, 0.012, 0.008]), () => M.esfera(1, 5, { col: '#fbf1dc', dat: [CLASE.petalo, 0.5, 0.3, r()] })) }
  }
}
// Las tres escamas de la base y el agujerito de arriba, cerrado con escamitas.
function adornoHigo(M, r) {
  M.verticilo = 2
  for (let i = 0; i < 3; i++) { const a0 = (i / 3) * TAU + 0.52 + 0.04 * i; for (const k of [1, -1]) M.parche(16, 8, (u, v) => { const x = u * 2 - 1, t = 0.012 + v * mezcla(0.24, 0.12, x * x) * 1.0, a = a0 + x * 1.06, q = figo(t) * 1.02 + 0.012 + k * 0.006 + 0.03 * v * v; return [cos(a) * q, -0.45 + 0.88 * t, sin(a) * q] }, { voltea: k > 0, col: (u, v) => funde(rampa(['#6f7a3e', '#96924f', '#c2a468'], v), '#8a5a34', 0.5 * suave(0.85, 1, v)), dat: [CLASE.piel, 0.15, 0.25, 0.5] }) }
  for (let i = 0; i < 9; i++) { const a = i * DORADO, k = 0.02 + 0.006 * i; M.con(coloca([cos(a) * k, 0.425 - i * 0.002, sin(a) * k], [cos(a) * 0.9, 0.7, sin(a) * 0.9], 0), () => lamina(M, { largo: 0.055, ancho: 1, beta: [0.5, 0.9], cae: 0.2, copa: 0.4, pasos: 4, cara: 2, varia: 0.05, col: ['#b9482c', '#7c3220'] }, r)) }
  M.verticilo = 0
  M.tubo([[-0.5, -0.56, 0.02, 0.05], [0, -0.49, 0, 0.062], [0.5, -0.53, -0.02, 0.05]], 12, { col: (u, v) => funde('#8d8570', '#b5ad98', 0.5 + 0.5 * sin(v * 37 + u * 9)), dat: tallo() })
}

export default {
  florRara: {
    flordeHigo(M, r, abre, f) { M.con(coloca([0, 0, 0], [0, 1, 0], 0, mezcla(0.72, 1, abre)), () => { higoAbierto(M, r, 1, true, ['#7f9a48', '#9db35c', '#b5bd70']); adornoHigo(M, r) }) },
  },
  formas: { olivo, drago, 'eucalipto-arcoiris': eucalipto, 'cedro-del-libano': cedro, 'higuera-de-bengala': higuera, mezquite },
  flores: {
    mezquite: {
      pie: { largo: 0.3, grueso: 0.028, col: '#9aa860' },
      sepalos: { n: 5, largo: 0.17, ancho: 0.95, beta: [0.5, 0.75], abre: 26, radio: 0.08, sube: -0.04, copa: 0.5, trans: 0.5, col: ['#96a858', '#c9cf92'] },
      petalos: { n: 5, giro: 36, largo: 0.33, ancho: 0.34, beta: [0.55, 0.7], abre: 32, radio: 0.06, cae: 0.28, copa: 0.5, pasos: 10, cara: 4, pinta: pinta({ base: '#c3cc86', punta: '#eeebc0', veta: 0.08, orilla: '#f7f4d8' }) },
      estambres: { n: 10, largo: 0.5, abre: 27, radio: 0.045, sube: 0.01, curva: 0.12, col: '#f3efcf', grueso: 0.011, antera: { largo: 0.075, grueso: 0.024, col: '#e2b53e' } },
      pistilo: { sube: 0.02, ovario: { r: 0.04, alto: 0.16, col: '#b9c98a' }, largo: 0.34, grueso: 0.012, col: '#dfe3b4', estigma: { talla: 0.016, col: '#cfd58c' } },
    },
    'higuera-de-bengala': { especial: 'flordeHigo' },
    olivo: {
      pie: { largo: 0.35, grueso: 0.03, col: '#a3ad7a' },
      sepalos: { n: 4, largo: 0.17, ancho: 0.95, beta: [0.45, 0.7], abre: 30, radio: 0.075, sube: -0.03, copa: 0.5, col: ['#8fa060', '#c2cc96'], giro: 45, trans: 0.5 },
      petalos: { n: 4, largo: 0.44, ancho: 0.66, beta: [0.62, 0.55], abre: 70, radio: 0.05, cae: 0.45, copa: 0.8, onda: 0.02, pasos: 10, cara: 6, brillo: 0.35, pinta: pinta({ base: '#d3dcae', punta: '#ffffff', veta: 0.14 }) },
      estambres: { n: 2, largo: 0.1, abre: 36, radio: 0.06, giro: 45, curva: 0.1, col: '#f1edd0', grueso: 0.022, antera: { largo: 0.2, grueso: 0.058, col: '#ecd35a' } },
      pistilo: { ovario: { r: 0.06, alto: 0.1, col: '#8fa852' }, largo: 0.05, grueso: 0.026, col: '#b9c97a', estigma: { n: 2, talla: 0.03, largo: 0.035, col: '#dfe3a0' } },
    },
    drago: {
      pie: { largo: 0.45, grueso: 0.022, col: '#b9b88a' },
      tubo: { largo: 0.16, radio: 0.06, boca: 0.075, curva: 1, pinta: (u, v) => rampa(['#c9d0a2', '#e6e9cc'], v) },
      petalos: [{ n: 3, largo: 0.46, ancho: 0.21, beta: [0.5, 0.6], abre: 92, radio: 0.062, sube: 0.15, cae: 0.75, caeCerrada: -0.1, copa: 0.4, pasos: 11, cara: 5, pinta: pinta({ base: '#dfe5bf', punta: '#f4f2de', veta: 0.1, orilla: '#e6c6ba' }) }, { n: 3, giro: 60, largo: 0.45, ancho: 0.23, beta: [0.5, 0.6], abre: 86, radio: 0.055, sube: 0.155, cae: 0.8, caeCerrada: -0.1, copa: 0.4, pasos: 11, cara: 5, pinta: pinta({ base: '#e3e8c6', punta: '#f7f5e6', veta: 0.08 }) }],
      estambres: { n: 6, largo: 0.4, abre: 30, radio: 0.05, sube: 0.13, curva: 0.06, col: '#f2f1d9', grueso: 0.016, antera: { largo: 0.1, grueso: 0.02, col: '#dcb54a', cruza: true } },
      pistilo: { ovario: { r: 0.045, alto: 0.15, col: '#9db064' }, largo: 0.4, grueso: 0.014, col: '#e4e7c0', estigma: { n: 3, talla: 0.016, largo: 0.03, col: '#dfe0a8' } },
    },
    'eucalipto-arcoiris': {
      pie: { largo: 0.4, grueso: 0.028, col: '#8a9a5c' },
      sepalos: { n: 1, abre: 0, cierra: 0, radio: 0, sube: 0, baila: 0, caeCerrada: 0, cae: 1, forma: copita },
      petalos: [{ n: 1, abre: 0, cierra: 0, radio: 0, sube: 0.045, baila: 0, caeCerrada: 0, cae: 1, forma: tapita }, { n: 1, abre: 0, cierra: 0, radio: 0, sube: 0.045, baila: 0, caeCerrada: 0, cae: 1, forma: pompon }],
      pistilo: { sube: 0.03, ovario: { r: 0.07, alto: 0.05, col: '#a9b862' }, largo: 0.2, grueso: 0.012, col: '#cfd792', estigma: { talla: 0.017, col: '#dfe3a8' } },
    },
  },
  frutos: {
    mezquite: { especial: 'vainaDeMezquite', tipo: 'Vaina', talla: 0.17 },
    'higuera-de-bengala': { especial: 'higoDeBengala', tipo: 'Higo (sicono)', talla: 0.018 },
    'cedro-del-libano': { especial: 'conoDesarmado', tipo: 'Cono (no es fruto)', talla: 0.1 },
    'eucalipto-arcoiris': { especial: 'copitaLenosa', tipo: 'Cápsula', talla: 0.005 },
    drago: { tipo: 'Baya', talla: 0.014, w: 1, e: 0.96, hunde: 0.03, piel: (u, v) => funde('#c9661c', '#efa545', limita(0.5 + 0.35 * sin(u * TAU + 0.8) + 0.3 * (v - 0.5) + 0.5 * (nube(cos(u * TAU) * 2, v * 5, sin(u * TAU) * 2) - 0.5))), dat: [CLASE.piel, 0.15, 0.6, 0.5], corte: 'largo', capas: [['Piel anaranjada', 1, '#d9772a'], ['Pulpa delgada y dulce', 0.94, ['#eda552', '#f4c17c']], ['Semilla dura', { x: 0, y: -0.01, a: 0.31, b: 0.31 }, '#e3d6b6']], colgante: 0.3 },
    olivo: { tipo: 'Drupa', talla: 0.02, w: 0.72, e: 0.9, punta: -0.02, piel: (u, v) => funde(funde('#2b222f', '#5d3a52', limita(0.5 + 0.6 * sin(u * TAU + 1))), '#9a92a6', 0.22 * suave(0.45, 0.7, nube(cos(u * TAU) * 2, v * 5, sin(u * TAU) * 2))), dat: [CLASE.piel, 0.05, 0.6, 0.9], corte: 'largo', capas: [['Piel con cera', 1, '#3b2b3b'], ['Pulpa con gotitas de aceite', 0.94, ['#c3b76c', '#a7a452']], ['Hueso duro, con surcos', { x: 0, y: -0.01, a: 0.185, b: 0.36 }, ['#8a6a48', '#b8946a']], ['Semilla', { x: 0, y: -0.01, a: 0.075, b: 0.19 }, '#f0e5c8']], rabo: 0.016, colgante: 0.3 },
  },
  frutoRaro: {
    // A la izquierda, la vaina entera; a la derecha, un pedazo ampliado y abierto.
    vainaDeMezquite(M, f, r, corte, fino, partes) {
      const P = [CLASE.piel, 0.1, 0.4, 0.5], ns = 13, X0 = -0.34
      const piel = (u, v) => funde(funde(rampa(['#cfa95c', '#d8b868', '#e2c987'], limita(0.5 + 0.9 * (nube(u * 7, v * 22, 3) - 0.5) + 0.3 * sin(u * TAU))), '#b9695a', 0.5 * suave(0.5, 0.72, nube(u * 5 + 9, v * 13, 1))), '#a9ab62', 0.45 * suave(0.5, 0.7, nube(u * 3, v * 5 + 30, 7)))
      const eje = (v) => [X0 + 0.09 * sin(v * 2.5) + 0.05 * v, 0.5 - v, 0.05 * sin(v * 3)], g = (v) => 0.037 * (1 + 0.13 * cos(v * ns * TAU)) * (v < 0.05 ? mezcla(0.3, 1, v / 0.05) : v > 0.95 ? mezcla(1, 0.12, (v - 0.95) / 0.05) : 1)
      M.parche(18, 130, (u, v) => { const a = u * TAU, e = eje(v), q = g(v); return [e[0] + cos(a) * q * 1.08, e[1], e[2] + sin(a) * q * 0.8] }, { cierra: true, col: piel, dat: P })
      M.tubo([[X0, 0.49, 0, 0.012], [X0 - 0.03, 0.6, 0, 0.013], [X0 - 0.02, 0.7, 0, 0.016]], 8, { col: '#8a8550', dat: tallo() })
      // Pedazo abierto: cáscara, pulpa, cajitas duras y semillas.
      const X = 0.2, H = 0.74, W = 0.2, cinta = (v) => W * (1 + 0.07 * cos((v * 3 - 0.5) * TAU)), Y = (v) => -H / 2 + H * v
      M.parche(30, 50, (u, v) => { const a = PI + u * PI, q = cinta(v); return [X + cos(a) * q, Y(v), sin(a) * q * 0.72] }, { voltea: true, col: piel, dat: P })
      const capa = (k0, k1, z, col) => { for (const s of [-1, 1]) M.parche(5, 50, (u, v) => [X + s * cinta(v) * mezcla(k0, k1, u), Y(v), z], { voltea: s < 0, col, dat: P }) }
      capa(1, 0.9, 0.001, (u, v) => rampa(['#a8743e', '#c9985a'], u))
      M.parche(30, 60, (u, v) => { const x = u * 2 - 1, q = cinta(v) * 0.9; return [X + x * q, Y(v), -0.012 + 0.012 * nube(x * 9, v * 26, 1)] }, { col: (u, v) => funde(rampa(['#e6cf96', '#f1e2b6', '#dcc07e'], nube(u * 16, v * 42, 2)), '#b98f50', 0.55 * suave(0.55, 0.78, nube(u * 26, v * 60, 8))), dat: [CLASE.piel, 0.2, 0.1, 0.5] })
      for (const y of [-H / 2, H / 2]) for (const [k, z0, c] of [[1, 0, '#b98650'], [0.9, 0.002, '#ecdaa8']]) M.parche(24, 3, (u, v) => { const a = PI + u * PI, q = cinta(y < 0 ? 0 : 1) * k * v; return [X + cos(a) * q, y + Math.sign(y) * z0, sin(a) * q * 0.72] }, { voltea: y < 0, col: c, dat: P })
      for (let i = 0; i < 3; i++) {
        const y = Y((i + 0.5) / 3)
        // Cajita dura: la de en medio se ve entera; las otras, abiertas.
        M.con(coloca([X, y, 0.004], [0.06 * (i - 1), 1, 0]), () => {
          const caja = (a) => { const c = cos(a), s = sin(a), e = 0.62; return [Math.sign(c) * pow(abs(c), e) * 0.118, Math.sign(s) * pow(abs(s), e) * 0.098] }
          if (i === 1) M.parche(36, 9, (u, v) => { const [x, b] = caja(u * TAU), k = sin(v * PI * 0.5); return [x * k, b * k, 0.034 * cos(v * PI * 0.5)] }, { cierra: true, voltea: true, col: (u, v) => funde(rampa(['#c79a5e', '#a9763f', '#86562c'], v), '#6a4222', 0.4 * pow(abs(sin(u * 40)), 6) * v), dat: P })
          else {
            M.parche(36, 2, (u, v) => { const [x, b] = caja(u * TAU), k = mezcla(0.82, 1, v); return [x * k, b * k, 0.012] }, { cierra: true, voltea: true, col: '#8a5a30', dat: P })
            M.parche(36, 6, (u, v) => { const [x, b] = caja(u * TAU), k = 0.83 * v; return [x * k, b * k, 0.006 - 0.008 * (1 - v * v)] }, { cierra: true, voltea: true, col: '#dcb987', dat: P })
            M.con(coloca([0, 0, 0.012], [0.25, 1, 0], 0, [0.052, 0.07, 0.022]), () => M.esfera(1, 20, { col: (u, v) => funde(rampa(['#7a4522', '#9c5f30', '#b47a42'], limita(0.5 + 0.4 * sin(u * 5 + v * 3))), '#5a3018', 0.5 * pow(abs(sin(v * PI * 2)), 20)), dat: [CLASE.piel, 0.1, 0.8, 0.5] }))
          }
        })
      }
      partes.push({ n: 'Vaina entera: no se abre sola', p: [eje(0.42)[0] - 0.02, 0.08, 0.06] }, { n: 'Cáscara como cuero', p: [X + cinta(0.9) * 0.97, Y(0.9), 0.006] }, { n: 'Pulpa dulce', p: [X - 0.13, Y(0.335), 0.01] }, { n: 'Cajita dura que guarda la semilla', p: [X - 0.05, Y(0.5) + 0.03, 0.036] }, { n: 'Semilla', p: [X + 0.005, Y(0.17), 0.035] })
    },
    higoDeBengala(M, f, r, corte, fino, partes) {
      higoAbierto(M, r, fino, true, ['#b52f1c', '#cf3b22', '#dd6a30'])
      adornoHigo(M, r)
      partes.push({ n: 'Piel rojiza', p: [-0.4, 0.06, 0.16] }, { n: 'Pared carnosa', p: [0.22, -0.22, 0.3] }, { n: 'Cientos de florecitas que ya son frutos', p: [0.04, -0.08, -0.09] }, { n: 'Agujerito: por aquí entra la avispa', p: [0, 0.44, 0.03] }, { n: 'Tres escamas; no tiene tallito', p: [0.16, -0.42, 0.14] })
    },
    // El cono nunca se abre ni se cae entero: suelta sus escamas de arriba hacia abajo y deja el eje en la rama.
    conoDesarmado(M, f, r, corte, fino, partes) {
      const lena = [CLASE.piel, 0.03, 0.3, 0.5], X = -0.13, n = round(150 * min(1, fino)), hasta = 0.88, R = (v) => 0.3 * pow(sin(PI * mezcla(0.14, 0.93, v)), 0.62), Y = (v) => -0.46 + v * 0.8
      const escama = (k, c, fina = 1) => { for (const s of [1, -1]) M.parche(round(16 * fina), round(9 * fina), (u, v) => { const x = u * 2 - 1, w = 0.5 * pow(limita(mezcla(0.1, 1.02, v)), 0.75), y = v * (1 - 0.2 * x * x * v); return [x * w * k, y * 0.78 * k, (0.16 * x * x * v * -1 + 0.1 * v * v + s * 0.016 * (1 - v * v * 0.6)) * k] }, { voltea: s < 0, col: (u, v) => { const x = u * 2 - 1, b = funde(rampa(c, limita(v * 1.05)), '#5b4334', 0.5 * suave(0.86, 1, v)); return funde(b, '#3d2c22', 0.25 * pow(abs(sin(x * 15 + v * 2)), 8)) }, dat: [CLASE.seco, 0.05, 0.3, 0.5], uv: (u, v) => [u * 0.4, v] }) }
      M.con(coloca([X, 0, 0], [0.04, 1, 0]), () => {
        M.torno(20, 20, (v) => [R(v * hasta) * 0.9, Y(v * hasta)], { col: '#4b382b', dat: lena })
        for (let i = 0; i < n; i++) {
          const v = (i + 0.5) / n, a = i * DORADO, suelta = suave(0.76, hasta, v * hasta), vv = v * hasta, q = R(vv), W = 0.6, h = 0.13, c = rampa(['#7b6450', '#8c7560', '#9a856c'], r())
          M.parche(12, 5, (u, w) => { const x = u * 2 - 1, b = a + x * W * pow(mezcla(0.35, 1, w), 0.5), g = q + 0.001 + 0.024 * w - 0.006 * x * x + suelta * 0.02 * w, y = Y(vv) + h * (1 - 0.35 * suelta) * (w - 0.7) - 0.03 * x * x * w; return [cos(b) * g, y, sin(b) * g] }, { voltea: true, col: (u, w) => { const x = u * 2 - 1; return funde(funde(c, '#8a9470', 0.25 * (1 - w)), '#4a3429', max(0.95 * suave(0.8, 0.97, w), 0.5 * pow(abs(x), 4))) }, dat: lena })
        }
        // Eje que se queda clavado en la rama, con las marcas de las escamas.
        M.tubo([[0, Y(hasta) - 0.06, 0, 0.05], [0, Y(0.97), 0, 0.042], [0.004, Y(1.17), 0, 0.022], [0.004, Y(1.2), 0, 0.006]], 14, { col: (u, v) => funde('#a07c56', '#6a4c34', pow(abs(sin(v * 46 + floor(u * 7) * 1.6)), 3) * 0.8), dat: lena })
        for (let i = 0; i < 34; i++) { const t = i / 33, a = i * DORADO, y = mezcla(Y(hasta), Y(1.17), t), g = mezcla(0.045, 0.02, t); M.con(coloca([cos(a) * g, y, sin(a) * g], [cos(a), 0.5, sin(a)], 0, [0.016, 0.014, 0.01]), () => M.esfera(1, 6, { col: '#8a6443', dat: lena })) }
        // Gotas de resina.
        for (const [a, v] of [[1.2, 0.34], [1.45, 0.3], [1.95, 0.46], [0.9, 0.5]]) M.con(coloca([cos(a) * (R(v) + 0.032), Y(v), sin(a) * (R(v) + 0.032)], [0, 1, 0], 0, [0.013, 0.026, 0.01]), () => M.esfera(1, 8, { col: '#f0e2b8', dat: [CLASE.piel, 0.6, 1, 0.5] }))
        M.tubo([[0, -0.44, 0, 0.05], [0, -0.53, 0, 0.046]], 12, { col: '#6f5a46', dat: lena })
      })
      M.tubo([[-0.56, -0.56, 0.02, 0.03], [X, -0.55, 0, 0.042], [0.2, -0.53, -0.02, 0.03]], 10, { col: (u, v) => rampa(['#8d7c66', '#a08f78', '#8d7c66'], 0.5 + 0.5 * sin(v * 40)), dat: tallo() })
      // Una escama suelta, por dentro: dos semillas, cada una con su ala.
      M.con(coloca([0.4, -0.28, 0.04], [0.08, 1, -0.06]), () => {
        escama(0.52, ['#a58a6c', '#b79c7c', '#8c7560'])
        for (const s of [-1, 1]) M.con(coloca([s * 0.035, 0.05, 0.035], [s * 0.34, 1, 0.16], 0), () => {
          lamina(M, { largo: 0.27, ancho: 0.58, beta: [0.34, 0.85], cae: 0.05, pasos: 12, cara: 5, varia: 0.02, clase: CLASE.petalo, trans: 0.85, brillo: 0.4, col: ['#a9743f', '#d9b27c'] }, r)
          M.con(coloca([0, 0.03, 0.012], [0, 1, 0], 0, [0.032, 0.05, 0.016]), () => M.esfera(1, 12, { col: (u, v) => rampa(['#7a4f2c', '#a8733f'], v), dat: [CLASE.piel, 0.05, 0.6, 0.5] }))
        })
      })
      partes.push({ n: 'Escamas apretadas, en espiral', p: [X - 0.17, -0.12, 0.22] }, { n: 'Eje: se queda en la rama', p: [X + 0.01, 0.4, 0.04] }, { n: 'Escama suelta, por dentro', p: [0.5, 0.05, 0.17] }, { n: 'Dos semillas con ala', p: [0.45, -0.12, 0.17] })
    },
    // Copita de madera con cuatro dientes; le falta un pedazo para ver las cámaras.
    copitaLenosa(M, f, r, corte, fino, partes) {
      const lena = [CLASE.tallo, 0, 0.3, 0.5], n = round(40 * fino), A0 = 0.62, A1 = TAU - 0.5, R = (v) => 0.36 * pow(sin(PI * 0.5 * limita(0.1 + v * 1.0)), 0.75) * (v > 0.9 ? 1.04 - (v - 0.9) * 0.9 : 1), y = (v) => -0.36 + 0.52 * v, g = (u) => mezcla(A0, A1, u) + 1.22
      M.parche(n, 16, (u, v) => { const a = g(u), q = R(v) * (1 + 0.025 * sin(a * 9)); return [cos(a) * q, y(v), sin(a) * q] }, { voltea: true, col: (u, v) => funde(rampa(['#5a3f2c', '#7b5a40', '#94745a', '#7a5a42'], v), '#a89a80', 0.3 * nube(cos(u * 6) * 4, v * 8, sin(u * 6) * 4)), dat: lena })
      M.parche(n, 10, (u, v) => { const a = g(u), q = R(mezcla(0.25, 1, v)) * 0.8; return [cos(a) * q, mezcla(-0.22, 0.16, v), sin(a) * q] }, { col: (u, v) => rampa(['#8a6a48', '#b99a70'], v), dat: lena })
      for (const u of [0, 1]) { const a = g(u), d = [cos(a), sin(a)]; M.parche(8, 14, (x, v) => { const q = mezcla(0.03, R(v), x), b = min(1, mezcla(0, 1, x) * 1.2); return [d[0] * q, v < 0.2 ? y(v) : mezcla(y(v), y(v), b), d[1] * q] }, { col: (x, v) => (x > 0.8 || v < 0.24 || x < 0.12 ? funde('#d9bd92', '#a9835a', v) : funde('#3b2a1e', '#5d4632', x)), dat: [CLASE.piel, 0, 0.25, 0.5] }) }
      M.parche(n, 3, (u, v) => { const a = g(u), q = mezcla(R(1), R(1) * 0.72, v); return [cos(a) * q, 0.16 + 0.03 * sin(v * PI), sin(a) * q] }, { voltea: true, col: '#a5835f', dat: lena })
      for (let i = 0; i < 4; i++) { const a = g((i + 0.5) / 4); M.con(coloca([cos(a) * 0.24, 0.14, sin(a) * 0.24], [cos(a) * 0.12, 1, sin(a) * 0.12], -a + PI / 2), () => M.con(coloca([0, 0, 0], [0, 1, 0], 0, [1, 1, 1]), () => lamina(M, { largo: 0.27, ancho: 0.95, beta: [0.28, 0.85], cae: 0.1, copa: 0.3, pasos: 9, cara: 5, varia: 0.05, clase: CLASE.seco, trans: 0, col: ['#7a5a40', '#b08e66'] }, r))) }
      M.tubo([[0, -0.2, 0, 0.03], [0, 0.1, 0, 0.022]], 7, { col: '#a9835a', dat: lena })
      // Semillas diminutas y planas, con una orillita que las ayuda a volar.
      for (let i = 0; i < 26; i++) { const a = 1.22 + (r() - 0.5) * 0.95, q = 0.09 + 0.17 * r(), p = [cos(a) * q, -0.2 + 0.1 * r() + i * 0.003, sin(a) * q]; M.con(coloca(p, [r() - 0.5, 1, r() - 0.5], r() * 6, [0.032, 0.007, 0.022]), () => M.esfera(1, 7, { col: rampa(['#6b4527', '#a8764a'], r()), dat: [CLASE.piel, 0.1, 0.4, r()] })) }
      M.tubo([[0, -0.33, 0, 0.045], [0.01, -0.52, 0, 0.034], [0.03, -0.72, 0, 0.032]], 8, { col: '#7a6048', dat: lena })
      partes.push({ n: 'Dientes: se abren al secarse', p: [cos(g(0.125)) * 0.24, 0.3, sin(g(0.125)) * 0.24] }, { n: 'Copa leñosa', p: [cos(g(0.08)) * 0.33, -0.06, sin(g(0.08)) * 0.33] }, { n: 'Semillas como polvo', p: [cos(1.22) * 0.2, -0.14, sin(1.22) * 0.2] })
    },
  },
  hojas: {
    mezquite: { t: 'bicompuesta', real: 0.11, dibuja(M, r) { M.con(coloca([0, -0.06, 0]), () => hojaMezquite(M, { largo: 1.08, col: ['#6f8a48', '#8fa56a', '#a5b87a'] }, r, { fino: 2 })) }, puntos: [['Hojita', 0.47, 0.6, 0.03], ['Brazo con dos filas de hojitas', -0.24, 0.72, 0.03], ['Pecíolo', 0, 0.12], ['Glándula, donde se juntan los brazos', 0, 0.28, 0.02]] },
    'eucalipto-arcoiris': { t: 'simple', real: 0.13, h: { ...eucalipto.hoja, largo: 1, pasos: 44, cara: 10, cae: 0.16, varia: 0 } },
    'higuera-de-bengala': { t: 'simple', real: 0.2, h: { ...higuera.hoja, largo: 1, beta: [0.42, 0.5], ancho: 0.68, pasos: 48, cara: 12, cae: 0.16, varia: 0 } },
    'cedro-del-libano': { t: 'aguja', real: 0.034, dibuja(M, r) {
      // Una ramita corta: no se alarga, pero cada año estrena su ramillete de agujas.
      const o = [0, 0.14, 0]
      M.tubo([[-0.62, -0.06, -0.04, 0.05], [-0.25, 0, 0, 0.058], [0.2, 0.01, 0, 0.056], [0.6, -0.04, -0.03, 0.046]], 14, { col: (u, v) => funde(rampa(['#8d7c66', '#a08f78', '#b3a38b'], limita(0.5 + 0.5 * sin(u * 19 + v * 9))), '#5f4f40', 0.5 * pow(abs(sin(v * 21)), 12)), dat: [CLASE.seco, 0, 0.2, 0.5], uv: (u, v) => [u * 2, v * 3] })
      M.torno(16, 12, (v) => [0.062 * (1 + 0.16 * abs(sin(v * 15))) * (v > 0.9 ? 1 - (v - 0.9) * 4 : 1), 0.01 + v * 0.14], { col: (u, v) => funde('#8a6d50', '#5a4331', pow(abs(sin(v * 15)), 6) * 0.7), dat: [CLASE.seco, 0, 0.2, 0.5] })
      for (let i = 0; i < 30; i++) {
        const t = (i + 0.5) / 30, a = i * DORADO, w = mezcla(7, 84, pow(t, 0.72)) * RAD, L = mezcla(0.66, 0.86, r()), d = [cos(a) * sin(w), cos(w), sin(a) * sin(w) * 0.92], c = r(), P = []
        for (let j = 0; j <= 5; j++) { const k = j / 5; P.push([o[0] + d[0] * (0.03 + L * k), o[1] + d[1] * (0.01 + L * k) + 0.05 * k * k * sin(w), o[2] + d[2] * (0.03 + L * k), 0.0135 * (k > 0.9 ? 0.12 : mezcla(0.85, 1, sin(k * PI)))]) }
        M.tubo(P, 4, { col: (u, v) => rampa(c < 0.4 ? ['#48694c', '#5d7c70', '#7d9a86'] : ['#3b5d42', '#4f7553', '#7a9a68'], limita(v * 0.9 + (u < 0.5 ? 0.15 : 0))), dat: [CLASE.aguja, 0.25, 0.55, c] })
      }
    }, puntos: [['Aguja corta y tiesa', 0.34, 0.66, 0.1], ['Ramillete: de 20 a 35 agujas', -0.16, 0.5, 0.3], ['Ramita corta: crece milímetros al año', 0, 0.1, 0.07], ['Rama', -0.42, -0.01, 0.04]] },
    olivo: { t: 'simple', real: 0.075, dibuja(M, r) {
      const H = (cara) => ({ ...HOJA_OLIVO, largo: 0.86, pasos: 22, cara: 8, cae: 0.14, varia: 0, pinta: cara ? (u, v) => funde('#a9b2a0', '#ccd1c2', limita(0.35 + 0.5 * v)) : (u, v) => rampa(['#4f6242', '#6a7c58', '#82926c'], limita(0.15 + 0.75 * v)), trans: 0.3, brillo: cara ? 0.15 : 0.6 })
      M.tubo([[0, -0.16, 0, 0.02], [0.004, 0.05, 0, 0.018], [0, 0.3, 0, 0.013], [0.01, 0.42, 0, 0.008]], 9, { col: '#a8a794', dat: tallo() })
      // Van de dos en dos: una enseña la cara de arriba y la otra, la de abajo.
      for (const s of [-1, 1]) M.con(coloca([0, 0.02, 0], [s * 0.42, 1, 0.06], s > 0 ? PI : 0), () => hoja(M, { ...H(s > 0), peciolo: 0.08 }, r, { fino: 1.4 }))
      for (const s of [-1, 1]) M.con(coloca([0.008, 0.4, 0], [s * 0.2, 1, s * 0.25], s), () => hoja(M, { ...H(false), largo: 0.2 }, r, { fino: 1 }))
    }, puntos: [['Cara de arriba: cera que guarda el agua', -0.24, 0.52], ['Cara de abajo: escamas que la hacen plateada', 0.24, 0.52], ['Salen de dos en dos', 0, 0.03, 0.02], ['Ramita', 0, -0.1]] },
    drago: { t: 'paralela', real: 0.55, dibuja(M, r) {
      const H = { tipo: 'simple', largo: 1.1, ancho: 0.1, beta: [0.16, 0.5], vaina: 0, cae: 0.16, varia: 0, pliegue: 0.3, onda: 0.006, pasos: 34, cara: 8, clase: CLASE.paralela, trans: 0.3, brillo: 0.55, pinta: (u, v) => funde(rampa(['#c2713b', '#b98a58', '#7f9b88', '#7a9a80', '#8fa98c'], limita(pow(v, 0.62) * 1.05)), '#a9bda6', 0.35 * pow(abs(u), 6)) }
      M.con(coloca([0, -0.02, 0], [0.05, 1, 0]), () => lamina(M, H, r, { fino: 1.4 }))
      M.con(coloca([0, -0.03, 0], [0, 1, 0], 0, [1, 1, 0.5]), () => M.torno(14, 4, (v) => [0.062 * (1 - 0.25 * v), v * 0.05], { col: (u, v) => rampa(['#a8552a', '#cf8450'], v), dat: [CLASE.piel, 0.1, 0.5, 0.5] }))
    }, puntos: [['Punta', 0.06, 1.04], ['Nervios paralelos', 0.05, 0.62], ['Borde liso, sin dientes', 0.075, 0.4], ['Base anaranjada: abraza a la rama', 0.01, 0.03]] },
  },
  anchoFlor: { mezquite: 0.007, olivo: 0.006, drago: 0.016, 'eucalipto-arcoiris': 0.015, 'higuera-de-bengala': 0.016 },
  diceRaiz: { 'eucalipto-arcoiris': ['Raíces tabulares', 'A veces la base del tronco se abre en paredes de hasta 4 metros. Sostienen al gigante en la tierra que dejan los ríos.'] },
  partesFlor: {
    mezquite: { 2: ['Corola', 'Cinco pétalos diminutos, color crema verdoso.'], 3: ['Estambres', 'Diez, el doble de largos que los pétalos. Juntos afelpan la espiga.'] },
    'higuera-de-bengala': { 0: ['Ramita', 'El higo va pegado a ella, sin tallito.'], 1: ['Higo', 'Es una copa carnosa y cerrada. Las flores están adentro y nunca se ven desde afuera.'], 2: ['Escamas', 'Tres lo abrazan en la base. Otras tapan el agujerito de arriba.'], 3: ['Flores con polen', 'Son pocas y están repartidas entre las demás. Al salir, la avispa se lleva su polen.'], 4: ['Flores con ovario', 'Cubren casi toda la pared. Cada una puede dar una semilla.'] },
    'eucalipto-arcoiris': { 1: ['Copa', 'Una copita verde sostiene a la flor. Cuando se seque, será el fruto.'], 2: ['Tapa', 'Sépalos y pétalos forman la tapita. Al abrir la flor, se cae.'], 3: ['Estambres', 'Son muchísimos y hacen de anuncio: forman el pompón blanco.'] },
    olivo: { 2: ['Corola', 'Cuatro pétalos unidos abajo, en forma de cruz.'], 3: ['Estambres', 'Solo dos, muy gordos. Su polen ligero viaja con el viento.'] } },
  mira: { mezquite: 24, 'higuera-de-bengala': 12, drago: 34, 'eucalipto-arcoiris': 26 },
  tallos: { mezquite: { ...A('#e6d2a4', '#8a5636', '#4a2c1e', 0.78, 34, 0.6), dice: ['Capas de madera dura', 'El árbol añade madera debajo de la corteza, capa sobre capa. Una raya fina separa una de otra.'] }, 'higuera-de-bengala': A('#e8dcc2', '#cdb994', '#b59c78', 0.55, 26, 0.4), 'cedro-del-libano': A('#ecd6ae', '#c89a68', '#b67c52', 0.62, 46), drago: { tipo: 'haces', fondo: '#efe6d2', haz: '#a8553c', orilla: '#a39a8e', n: 900, dice: ['Una rareza entre sus parientes', 'Casi ninguna monocotiledónea engorda año con año. El drago sí: cerca de la corteza tiene una capa viva que va sumando manojos nuevos. Como no forma anillos, su edad se calcula contando cuántas veces se ha ramificado.'] }, 'eucalipto-arcoiris': A('#e6d2b4', '#c29a74', '#b07a58', 0.6, 28, 0.45), olivo: { ...A('#e6d2ac', '#a98a62', '#8c6a4a', 0.62, 40, 0.6), rot: { 1: 'Cámbium: aquí engorda el tronco' }, dice: ['Anillos difíciles de contar', 'Los anillos del olivo engañan: en un mismo año puede formar más de uno, y casi no se distinguen. Unos expertos contaron los de la misma madera y cada quien llegó a un número distinto.'] } },
}

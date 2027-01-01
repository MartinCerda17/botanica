import { CLASE, DORADO, Malla, PI, RAD, TAU, abs, acos, coloca, cos, cruz, exp, floor, funde, limita, max, mezcla, min, normalA, pow, punto, rampa, round, semilla, sin, sqrt, suave, suma, unidad } from '../vivo/base.js'
import { conHorqueta, dibujaFlor, foliolo, frutosEnRama, hoja, junta, lamina, tallo } from '../vivo/piezas.js'
import { pinta } from '../vivo/flor.js'
import { A } from '../tocon.js'

// Ocho árboles de los bosques y selvas de México. Cada bloque junta todo lo de una planta.
const piel = (br = 0.35, r = 0.5) => [CLASE.piel, 0.08, br, r], lena = [CLASE.tallo, 0, 0.25, 0.5], polen = (r = 0.5) => [CLASE.polen, 0.15, 0.2, r]
// Marco con +Y hacia «y» y la cara hacia «z».
const marco = (p, y, z, k = 1) => { const Y = unidad(y), X = unidad(cruz(Y, z)), Z = cruz(X, Y), [a, b, c] = Array.isArray(k) ? k : [k, k, k]; return coloca([0, 0, 0]).set(X[0] * a, Y[0] * b, Z[0] * c, p[0], X[1] * a, Y[1] * b, Z[1] * c, p[1], X[2] * a, Y[2] * b, Z[2] * c, p[2], 0, 0, 0, 1) }
const bola = (M, p, k, col, { dir = [0, 1, 0], n = 8, dat = piel() } = {}) => M.con(coloca(p, dir, 0, k), () => M.esfera(1, n, { col, dat }))
// Lugares de la copa donde asoman flores y frutos, del lado de la luz.
const orilla = (E, r, n, fuera = 0.5, alto = 0.6) => {
  const B = E.brotes.filter((b) => b.p[1] > alto), c = [0, 1, 2].map((k) => B.reduce((s, b) => s + b.p[k], 0) / max(1, B.length)), l = []
  for (let i = 0; i < n && B.length; i++) { const b = B[floor(r() * B.length)], d = unidad([b.p[0] - c[0], (b.p[1] - c[1]) * 0.4, b.p[2] - c[2]]); l.push({ b, d, p: suma(b.p, d, fuera * (0.4 + 0.8 * r())) }) }
  return l
}
// Dibuja la carta completa de una vez, en vez de hoja por hoja: así manda el acomodo verdadero de la rama.
const enCarta = (f) => (M, h, r) => { if (M.hecha) return; M.hecha = true; const g = M.m; M.m = coloca([0, 0, 0]); f(M, r); M.m = g }
// Hoja con base de corazón. oreja: cuánto bajan los dos lóbulos; b0: qué tan ancha es la base.
function corazon(M, r, { largo: L, ancho, beta: [a, b], oreja = 0.06, b0 = 0.3, cae = 0.3, onda = 0.02, pliegue = 0.1, col, pasos = 12, cara = 4, trans = 0.75, brillo = 0.35, peciolo = 0.06, tallito = '#9aa860', pinta: P }) {
  const t0 = a / (a + b), k0 = pow(t0, a) * pow(1 - t0, b), az = r(), f = r() * TAU, W = (ancho * L) / 2, c = cae * (0.8 + 0.4 * r()), E = [[0, 0, 0]]
  for (let j = 1; j <= pasos; j++) { const g = (c * ((j - 0.5) / pasos) * PI) / 2, [y, z] = E[j - 1]; E.push([y + (cos(g) * L) / pasos, z - (sin(g) * L) / pasos, g]) }
  const o = peciolo * L
  if (o) M.tubo([[0, 0, 0, L * 0.014], [0, o * 1.3, 0.001, L * 0.012]], 4, { col: tallito, dat: tallo() })
  M.parche(cara, pasos, (u, v) => {
    const s = u * 2 - 1, [y, z, g] = E[round(v * pasos)], w = W * sqrt(pow((pow(max(v, 0.0001), a) * pow(max(1 - v, 0), b)) / k0, 2) + pow(b0 * (1 - suave(0, 0.26, v)), 2)), q = abs(s), sube = pliegue * q * w + onda * L * q * (sin(v * 13 + f + s * 2) + 0.5 * sin(v * 23 + f * 2))
    return [s * w, o + y - oreja * L * sin(min(1, q * 1.08) * 2.35) * (1 - suave(0, 0.24, v)) + sin(g) * sube, z + cos(g) * sube]
  }, { dat: [CLASE.hoja, trans, brillo, az], col: P ? (u, v) => P(u * 2 - 1, v, az) : (u, v) => rampa(col, limita(v * 0.7 + (az - 0.5) * 0.5 + 0.15)) })
}
// Reparte copias de una malla que solo existen en su temporada.
const brotan = (M, epoca, r, p, malla, dir, talla, tinte = 1) => M.brota(epoca, r() * 0.95, p, () => M.pega(malla, coloca(p, dir, r() * TAU, talla), tinte))
// Su madera no cambia de color en el centro: no se habla de duramen.
const CENTRO = { 3: 'Centro: sostiene al árbol' }
const F = { diceRaiz: { fresno: ['Raíces extendidas', 'Corren cerca de la superficie y se ponen muy gruesas. A veces levantan las banquetas.'] }, formas: {}, hojas: {}, flores: {}, florRara: {}, frutos: {}, frutoRaro: {}, tallos: {}, anchoFlor: {}, partesFlor: {}, mira: {}, hojaDelMotor: {} }

// ---------- Cedro blanco ----------
// Las escamas no se distinguen de lejos: se ven hilos de cuatro lados que salen en varios planos.
const hilos = (M, h, r) => {
  const tira = (p, a, l, w, t, z = 0) => foliolo(M, p, a, l, w, rampa(h.col, limita(t)), r(), CLASE.aguja, z)
  tira([0, 0, 0], 0, 1, 0.024, 0.25)
  for (let i = 0; i < 9; i++) {
    const t = 0.05 + i * 0.1, s = i % 2 ? 1 : -1, l = mezcla(0.52, 0.17, t) * (0.75 + 0.5 * r()), a = s * mezcla(54, 34, t) * RAD, z = (r() - 0.5) * 0.5, p = [0, t, 0]
    tira(p, a, l, 0.021, 0.25 + 0.4 * r(), z)
    for (let k = 0; k < 4; k++) { const u = 0.2 + k * 0.2, q = [sin(a) * l * u, t + cos(a) * l * u, z * l * u]; tira(q, a + (k % 2 ? 1 : -1) * mezcla(50, 32, u) * RAD, l * mezcla(0.5, 0.26, u) * (0.8 + 0.4 * r()), 0.017, 0.35 + 0.65 * r(), (r() - 0.4) * 0.5) }
  }
}
// Ramita cubierta de escamas en pares cruzados, para verla de cerca.
function escamas(M, r, o, d, l, comba, g, col) {
  const lado = unidad(cruz(d, [0, 0, 1])), en = (t) => suma(suma(o, d, l * t), lado, comba * l * t * t), n = round(l / 0.027)
  M.tubo([0, 0.3, 0.6, 0.9, 1].map((t) => [...en(t), g * mezcla(0.78, 0.45, t)]), 8, { col: rampa(col, 0.3), dat: [CLASE.hoja, 0.2, 0.3, 0.5] })
  for (let i = 0; i < n; i++) {
    const t = i / n, p = en(t), e = unidad([0, 1, 2].map((k) => en(t + 0.02)[k] - p[k])), N = unidad(cruz(e, [0.3, 0, 1])), B = cruz(e, N), q = g * mezcla(1, 0.62, t)
    for (const s of [-1, 1]) {
      const f = (i % 2 ? N : B).map((x) => x * s), k = 0.056 * mezcla(1.1, 0.78, t)
      M.con(marco(suma(p, f, q * 0.78), suma(e, f, 0.15), f), () => lamina(M, { largo: k, ancho: 0.8, beta: [0.34, 0.56], cae: 0.1, copa: -0.55, pliegue: -0.14, varia: 0.08, pasos: 7, cara: 4, trans: 0.25, brillo: 0.3, clase: CLASE.piel, pinta: (u, v, az) => funde(rampa(col, limita(0.25 + 0.35 * v + 0.35 * az + 0.3 * t)), '#dfe9dc', 0.55 * suave(0.6, 1, abs(u)) + 0.2 * suave(0.85, 1, v)) }, r))
    }
  }
  return en
}
// Cono de ciprés: una bola cuya superficie se reparte entre ocho escudos.
const ESCUDOS = [[0.86, 0.3], [0.86, 0.3 + PI], [0.3, 0.3 + PI / 2], [0.3, 0.3 + PI * 1.5], [-0.28, 0.35], [-0.28, 0.35 + PI], [-0.82, 0.3 + PI / 2], [-0.82, 0.3 + PI * 1.5]].map(([y, a]) => { const q = sqrt(1 - y * y); return [cos(a) * q, y, sin(a) * q] })
const escudo = (d) => { let a = -2, b = -2, k = 0; ESCUDOS.forEach((e, i) => { const q = punto(d, e); if (q > a) ((b = a), (a = q), (k = i)); else if (q > b) b = q }); return [acos(min(1, a)), acos(min(1, b)) - acos(min(1, a)), k] }
function cono(M, { abre = 0, col, n = 60, medio = false }) {
  const forma = (d) => { const [c, o] = escudo(d), borde = suave(0, mezcla(0.1, 0.34, abre), o); return 0.5 * (mezcla(mezcla(0.93, 0.66, abre), 1, borde) - 0.05 * suave(0.2, 0.62, c) + 0.13 * exp(-pow(c / 0.13, 2))) }
  const en = (u, v) => { const a = medio ? PI + u * PI : u * TAU, y = -cos(v * PI), q = sin(v * PI); return [cos(a) * q, y, sin(a) * q] }
  M.parche(medio ? n >> 1 : n, round(n * 0.62), (u, v) => { const d = en(u, v), R = forma(d); return d.map((x) => x * R) }, { cierra: !medio, voltea: true, dat: piel(0.3), col: (u, v) => { const d = en(u, v), [c, o, k] = escudo(d), b = suave(0, mezcla(0.1, 0.3, abre), o); return funde(rampa(col, limita(0.3 + 0.5 * b + 0.12 * sin(k * 7) + 0.12 * sin(d[0] * 31 + d[2] * 23) * sin(d[1] * 27))), col[col.length - 1], 0.5 * exp(-pow(c / 0.2, 2))) } })
}
const CONO_JOVEN = ['#4f6d62', '#86a59a', '#b9cabf'], CONO_MADURO = ['#2c1710', '#6b3f2c', '#9a6a4c']
function semillaCedro(M, p, d, r, k = 1) { M.con(coloca(p, d, r() * 0.4, k), () => { bola(M, [0, 0, 0], [0.036, 0.05, 0.02], rampa(['#6b4226', '#a0693c'], r()), { n: 9 }); M.parche(14, 3, (u, v) => { const a = u * TAU; return [cos(a) * mezcla(0.03, 0.056, v), sin(a) * mezcla(0.045, 0.062, v), 0.002] }, { cierra: true, voltea: true, col: '#c08a55', dat: [CLASE.petalo, 0.7, 0.3, r()] }) }) }

F.formas['cedro-blanco'] = {
  alto: 17, semilla: 301, rigidez: 0.009, aire: 8.5,
  tronco: { radio: 0.42, conicidad: 0.82, curva: 0.03, acanala: 0.1, raiz: { sube: 1, fuera: 0.5, lobulos: 6 } },
  corteza: { tipo: 'fibrosa', col: ['#4a3227', '#8a6350', '#a8948a'], celdas: 9, talla: 1, liquen: 0.35 },
  eje: { ramas: 104, base: 0.07, junta: 0.84, angulo: [92, 30], largo: (h) => 0.31 * pow(1 - h, 0.84) * min(1, 0.74 + h * 2) + 0.008, cae: 0.12, alza: 0.52, ramillas: 11, ancho: 0.38, abre: 46, desnuda: 0.26, fofo: 1.1, pende: 0.2, robusta: 0.016, falta: 0.12 },
  hoja: { tipo: 'propia', dibuja: hilos, largo: 1, col: ['#2d4a32', '#587a58', '#97b08a'], peciolo: 0, sinPeciolo: true, nervio: '#6a7a5a' },
  ramita: { hojas: 76, talla: 0.27, laterales: 8, sub: 2, madera: '#75543f', angulo: 50, fondo: 1.1, tuerce: 2.4, arco: 0.3 },
  follaje: { justo: true, carta: 1.12, cada: 0.5, max: 3300, sombra: 0.26, cuelga: 0.5, sube: -0.12, revuelto: 0.8, pasa: [1, 1.1, 0.62] },
  // En febrero las puntas se llenan de conitos de polen del tamaño de un grano de arroz.
  florece: { conHoja: true, dibuja(M, S, r) { for (const [en, l] of S) for (let i = 0; i < 9; i++) { const p = en(0.45 + 0.6 * r()); bola(M, [p[0] + (r() - 0.5) * 0.2, p[1] + (r() - 0.2) * 0.16, p[2] + 0.1 + 0.1 * r()], [0.0045, 0.008, 0.0045], rampa(['#a8923e', '#d9b84a', '#e6cf7a'], r()), { n: 5, dat: polen(r()) }) } } },
  cuerpo(M, r, lod, E) {
    if (lod > 1) return
    const C = [new Malla(), new Malla()]
    cono(C[0], { col: CONO_JOVEN, n: lod ? 4 : 6 }); cono(C[1], { col: CONO_MADURO, n: lod ? 4 : 6 })
    for (const { p } of orilla(E, r, lod ? 30 : 110, 0.35)) for (let k = 0; k < 3; k++) { const q = suma(p, [r() - 0.5, r() - 0.9, r() - 0.5], 0.16); M.brota(0.75, 0, q, () => M.pega(C[r() < 0.45 ? 0 : 1], coloca(q, [r() - 0.5, 1, r() - 0.5], r() * 6, 0.045))) }
  },
}
F.hojas['cedro-blanco'] = { t: 'escama', real: 0.05, dibuja(M, r) {
  const V = ['#37604d', '#6c9680', '#a7c2a8'], en = escamas(M, r, [0, -0.5, 0], [0.04, 1, 0], 1, 0.06, 0.032, V)
  for (let i = 0; i < 7; i++) { const t = 0.16 + i * 0.115, s = i % 2 ? 1 : -1, l = mezcla(0.5, 0.2, t) * (0.9 + 0.2 * r()), d = unidad([s * 0.85, 0.72, [0.5, -0.45, 0.1][i % 3]]), e2 = escamas(M, r, en(t), d, l, -s * 0.16, 0.025, V); if (i < 6) for (const [u, q] of [[0.3, 1], [0.5, -1], [0.7, 1]]) escamas(M, r, e2(u), unidad([d[0] + q * 0.55 * s, d[1] + q * 0.2 + 0.35, d[2] + q * 0.5]), l * mezcla(0.5, 0.34, u), 0.05, 0.02, V) }
}, puntos: [['Escama: mide 2 milímetros', 0.02, -0.28], ['Van en pares cruzados', -0.22, 0.02], ['Ramita nueva, más clara', 0.02, 0.5]] }
F.frutos['cedro-blanco'] = { especial: 'ciprés', tipo: 'Cono (no es fruto)', talla: 0.028 }
F.frutoRaro.ciprés = (M, f, r, corte, fino, partes) => {
  // Dos tiempos: cerrado el primer año y partido, ya maduro, al siguiente.
  M.con(coloca([-0.58, 0.02, 0], [0.1, 1, 0.1], 0.4, 0.9), () => { cono(M, { col: CONO_JOVEN, n: 90 }); M.tubo([[0, 0.42, 0, 0.05], [0.02, 0.7, 0, 0.04]], 8, { col: '#7f8f6a', dat: lena }) })
  M.con(coloca([0.54, 0, 0], [-0.06, 1, 0]), () => {
    cono(M, { col: CONO_MADURO, n: 90, abre: 0.5, medio: true })
    M.tubo([[0, -0.3, 0, 0.035], [0, 0.44, 0, 0.055], [0.01, 0.7, 0, 0.045]], 9, { col: '#7a5238', dat: lena })
    for (const [x, y, a] of [[0.3, 0.3, 50], [0.42, -0.02, 92], [0.27, -0.33, 138], [-0.3, 0.28, -50], [-0.42, -0.06, -92], [-0.25, -0.34, -138]]) {
      const d = unidad([sin(a * RAD), cos(a * RAD), 0]), n = [d[1], -d[0]], L = sqrt(x * x + y * y)
      M.parche(10, 9, (u, v) => { const w = mezcla(0.035, 0.2, pow(v, 3)) * (1 + 0.12 * sin(v * 9)), q = 0.04 + v * (L + 0.06) - 0.05 * pow(abs(u * 2 - 1), 2) * v, s = (u - 0.5) * 2 * w; return [d[0] * q + n[0] * s, d[1] * q + n[1] * s, 0.02 - 0.03 * pow(abs(u * 2 - 1), 3)] }, { col: (u, v) => rampa(['#c79a68', '#a8764c', '#6f4430'], limita(pow(v, 2.4) + 0.12 * sin(u * 40 + v * 9))), dat: piel(0.25), voltea: true })
    }
    for (const [x, y, g] of [[0.16, 0.13, 0.9], [0.24, 0.17, 1.2], [0.17, -0.14, 2], [0.25, -0.18, 1.9], [0.06, 0.3, 0.2], [0.09, -0.3, 2.9], [-0.16, 0.11, -0.9], [-0.25, 0.13, -1.2], [-0.17, -0.17, -2], [-0.26, -0.22, -1.8], [-0.07, 0.31, -0.2], [-0.07, -0.32, 3.3]]) semillaCedro(M, [x, y, 0.035], [sin(g), cos(g), 0.1], r, 1.05)
  })
  partes.push({ n: 'Cono joven, con polvito de cera', p: [-0.68, 0.05, 0.4] }, { n: 'Piquito de cada escama', p: [-0.56, -0.1, 0.5] }, { n: 'Escama en forma de escudo', p: [0.9, -0.03, 0.3] }, { n: 'Semilla con ala angosta', p: [0.76, 0.16, 0.05] }, { n: 'Eje del cono', p: [0.54, 0.02, 0.06] })
}
F.tallos['cedro-blanco'] = A('#eedcb0', '#c6a064', '#d9b27c', 0.5, 46)

// ---------- Fresno ----------
// La primera variante es hembra y la segunda macho: solo una lleva frutos.
const HEMBRA = semilla(302 * 53)()
// Una sámara como remo: la semilla arriba y el ala abajo.
const remo = (M, p, d, l, col, az, r) => foliolo(M, p, 0, l, l * 0.13, col, az, CLASE.seco)
function racimoSamaras(r, n, col) {
  const M = new Malla()
  M.tubo([[0, 0, 0, 0.012], [0.02, -0.5, 0, 0.007], [0, -0.85, 0, 0.003]], 3, { col: '#8a8a50', dat: tallo() })
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, a = i * DORADO, w = 0.2 * sin(PI * mezcla(0.25, 0.9, t)), l = 0.34 * (0.85 + 0.3 * r()); M.con(coloca([cos(a) * w * 0.5, -0.08 - t * 0.66, sin(a) * w * 0.5], [cos(a) * 0.5, -1, sin(a) * 0.5], a), () => remo(M, [0, 0, 0], 0, l, rampa(col, r()), r())) }
  return M
}
F.formas.fresno = {
  alto: 17, semilla: 302, aire: 9,
  tronco: { radio: 0.42, punta: 0.012, curva: 0.04, raiz: { sube: 1, fuera: 0.5, lobulos: 6 } },
  corteza: { tipo: 'placas', col: ['#5f564c', '#968d82', '#aea599'], celdas: 16, razon: 0.66, talla: 1, liquen: 0.5 },
  copa: { perfil: 'huevo', radio: 5.3, base: 0.24, lobulos: 24, lobulo: 0.78, rota: 0.16, puntos: 1900, finura: 46, horqueta: conHorqueta(4, 0.7, 40), sube: 0.18 },
  hoja: { tipo: 'pinnada', largo: 0.2, foliolos: 3, folio: { largo: 0.44, ancho: 0.35, beta: [0.78, 1.25], pasos: 7, cara: 2, cae: 0.45 }, abre: 60, col: ['#2f5f2a', '#5a8b3c', '#8db858'], nervio: '#a3b568', brillo: 0.5, trans: 0.8, peciolo: 0.28, cae: 0.4 },
  ramita: { hojas: 17, talla: 0.185, laterales: 6, sub: 1, madera: '#857a6a', filo: 'opuesta', angulo: 64, grueso: 0.013, fino: 0.7, fondo: 1 },
  follaje: { carta: 1.35, cada: 0.42, madera: 0.07, max: 2500, sombra: 0.34, revuelto: 0.9 },
  caduca: true, otono: ['#d9a83a', '#b5523a'],
  florece: { dibuja(M, S, r) {
    // Racimos en pares junto a las yemas oscuras de la punta.
    for (const [en, l, ang] of S) {
      const o = en(1)
      bola(M, suma(o, [sin(ang), cos(ang), 0], 0.008), [0.009, 0.014, 0.009], '#4a3426', { n: 6, dir: [sin(ang), cos(ang), 0] })
      for (const s of [-1, 1]) if (r() < 0.7) M.con(coloca(en(1), [sin(ang + s * 0.5), cos(ang + s * 0.5), 0.2 * s], r() * 2, 0.3 + 0.16 * r()), () => hoja(M, { tipo: 'pinnada', largo: 0.2, foliolos: 3, folio: { largo: 0.44, ancho: 0.34, beta: [0.8, 1.2], pasos: 5, cara: 2, cae: 0.5 }, abre: 46, col: ['#7f9a44', '#a3bb5c', '#c3cc7c'], nervio: '#a3b568', trans: 0.85, peciolo: 0.2 }, r, { fino: 0.6 }))
      for (const [t, s] of [[0.97, -1], [0.97, 1], [0.6, r() < 0.5 ? -1 : 1]]) {
        const p = en(t), a = ang + s * mezcla(0.6, 1.1, r()), L = mezcla(0.055, 0.1, r())
        M.tubo([[...p, 0.0028], [p[0] + sin(a) * L, p[1] + cos(a) * L, p[2] + 0.02, 0.001]], 3, { col: '#8f8a4e', dat: tallo() })
        for (let i = 0; i < 20; i++) { const u = mezcla(0.2, 1.1, r()), g = r() * TAU, w = L * 0.36 * (1.25 - u); bola(M, [p[0] + sin(a) * L * u + cos(g) * w, p[1] + cos(a) * L * u + sin(g) * w, p[2] + 0.02 + 0.03 * r()], [0.0042, 0.0062, 0.0042], rampa(['#7a5a3c', '#8f8a46', '#a3a85a', '#a87a48'], r()), { n: 4, dat: polen(r()) }) }
      }
    }
  } },
  cuerpo(M, r, lod, E) {
    if (r() !== HEMBRA) return
    const R = [['#8fae58', '#b3bf72'], ['#b9b66c', '#cfae74'], ['#c9a468', '#a88350']].map((c) => racimoSamaras(r, [20, 10, 5][lod], c))
    for (const { p, d } of orilla(E, r, [420, 200, 90][lod], 0.75)) brotan(M, 'fruto', r, p, R[floor(r() * 3)], [(r() - 0.5) * 0.3, 1, (r() - 0.5) * 0.3], [0.32, 0.38, 0.55][lod] * mezcla(0.8, 1.2, r()), mezcla(0.85, 1.1, r()))
  },
}
F.hojaDelMotor.fresno = ['compuesta', 0.28]
F.flores.fresno = { especial: 'fresnoDos' }
F.anchoFlor.fresno = 0.008
F.mira.fresno = 10
F.florRara.fresnoDos = (M, r, abre) => {
  // A la izquierda la de un árbol macho; a la derecha la de un árbol hembra.
  const X = [-0.27, 0.27]
  for (const [i, x] of X.entries()) {
    M.verticilo = 0
    M.tubo([[x + (i ? 0.04 : -0.04), -0.52, 0, 0.016], [x, -0.3, 0, 0.018], [x, -0.17, 0, 0.026]], 9, { col: '#8a9a55', dat: tallo() })
    M.verticilo = 1
    const g = i ? 0.11 : 0.055, h = i ? 0.15 : 0.06
    M.con(coloca([x, 0, 0]), () => M.torno(20, 6, (v) => [mezcla(0.028, g, pow(v, 0.7)), -0.19 + h * v], { col: (u, v) => rampa(['#7d9148', '#a3b56a'], v), dat: piel(0.3) }))
    for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU + 0.5; M.con(coloca([x + cos(a) * g * 0.94, -0.2 + h, sin(a) * g * 0.94], [cos(a) * 0.35, 1, sin(a) * 0.35], -a + PI / 2, 1), () => lamina(M, { largo: i ? 0.1 : 0.045, ancho: 0.85, beta: [0.35, 0.9], cae: 0.2, pasos: 8, cara: 5, varia: 0.1, col: ['#93a85c', '#c3cc8a'], trans: 0.5 }, r)) }
  }
  // Dos anteras grandes, casi sin filamento. Al abrir, una raja deja salir el polen.
  M.verticilo = 3
  for (const s of [-1, 1]) {
    const w = mezcla(0.05, 0.32, abre), d = unidad([s * w, 1, 0.1 * s])
    M.tubo([[X[0] + s * 0.016, -0.16, 0, 0.014], [X[0] + s * 0.03, -0.07, 0, 0.012]], 7, { col: '#d9d7a0', dat: tallo() })
    for (const q of [-1, 1]) M.con(coloca([X[0] + s * 0.035, -0.09, 0], d, 0), () => M.parche(18, 20, (u, v) => { const a = u * TAU, R = 0.046 * pow(sin(PI * mezcla(0.04, 0.985, v)), 0.45); return [q * 0.036 + cos(a) * R, v * 0.44, sin(a) * R * 1.15] }, { cierra: true, voltea: true, col: (u, v) => funde(rampa(['#8f4a34', '#b58a4a', '#c99a52'], limita(0.3 + 0.6 * v + 0.2 * sin(u * 19 + v * 23))), '#f0d878', abre * 0.85 * pow(0.5 - 0.5 * cos((u + 0.5) * TAU * 1 + PI), 14)), dat: piel(0.15, r()) }))
  }
  M.verticilo = 4
  const c = X[1]
  M.con(coloca([c, -0.16, 0]), () => {
    M.parche(26, 18, (u, v) => { const a = u * TAU, R = 0.07 * pow(sin(PI * mezcla(0.1, 0.86, v)), 0.9) + 0.012 * v; return [cos(a) * R * 1.1, v * 0.3, sin(a) * R * 0.85] }, { cierra: true, voltea: true, col: (u, v) => rampa(['#6f8f3c', '#8fa04a', '#a9b866'], v), dat: piel(0.5) })
    M.tubo([[0, 0.27, 0, 0.022], [0, 0.4, 0, 0.018], [0, 0.48, 0, 0.022]], 10, { col: '#a3ad5c', dat: piel(0.4) })
    for (const s of [-1, 1]) M.tubo([[0, 0.45, 0, 0.022], [s * 0.05, 0.56, 0.01, 0.03], [s * mezcla(0.05, 0.13, abre), 0.63, 0.02, 0.03], [s * mezcla(0.06, 0.19, abre), 0.64, 0.03, 0.012]], 9, { col: (u, v) => rampa(['#a3ad5c', '#b56a4a', '#8f3f3a'], v), dat: piel(0.1, 0.6) })
  })
}
F.partesFlor.fresno = { 1: ['Cáliz chiquito', 'Cuatro dientes verdes. No hay pétalos: el viento no los necesita.'], 3: ['Dos estambres', 'Son de un árbol macho. Cada antera es larga y suelta mucho polen.'], 4: ['Pistilo', 'Es de un árbol hembra. Sus dos puntas atrapan polen del aire.'] }
F.frutos.fresno = { especial: 'remo', tipo: 'Sámara', talla: 0.045 }
F.frutoRaro.remo = (M, f, r, corte, fino, partes) => {
  const ala = (col, abierta) => {
    const W = (v) => mezcla(0.034, 0.108, suave(0.16, 0.74, v)) * pow(limita((1 - v) / 0.13), 0.5) * suave(-0.05, 0.03, v)
    M.parche(12, 46, (u, v) => { const s = u * 2 - 1, w = W(v), sem = exp(-pow((v - 0.24) / 0.17, 4)); return [s * w, 0.42 - v * 0.96, 0.014 * sin(v * 5 + s * 2) + 0.028 * sem * sqrt(max(0, 1 - s * s))] }, { voltea: false, uv: (u, v) => [u, v], col: (u, v) => funde(rampa(col, limita(0.25 + 0.6 * v + 0.16 * sin(u * 31 + v * 4))), '#8a6a3a', 0.5 * exp(-pow((v - 0.24) / 0.15, 4)) * (1 - abs(u * 2 - 1))), dat: [CLASE.paralela, 0.9, 0.35, 0.5] })
    // Costillas finas sobre la parte de la semilla.
    for (let k = -2; k <= 2; k++) M.tubo([0.04, 0.2, 0.34, 0.48, 0.62].map((v) => [k * 0.36 * W(v), 0.42 - v * 0.96, 0.01 + 0.014 * sin(v * 5 + k * 0.4) + 0.028 * exp(-pow((v - 0.24) / 0.17, 4)), mezcla(0.0028, 0.0008, v)]), 4, { col: rampa(col, 0.15), dat: lena })
    if (abierta) { M.parche(24, 20, (u, v) => { const a = u * TAU, R = 0.027 * pow(sin(PI * mezcla(0.03, 0.97, v)), 0.6); return [cos(a) * R, 0.36 - v * 0.34, 0.05 + sin(a) * R * 0.7] }, { cierra: true, voltea: false, col: (u, v) => rampa(['#a8743e', '#7a4c28', '#a06a38'], limita(v + 0.2 * sin(u * 30))), dat: piel(0.5) }); for (const s of [-1, 1]) M.parche(4, 18, (u, v) => { const b = sin(PI * v); return [s * (0.028 + 0.03 * u) * pow(b, 0.5), 0.37 - v * 0.36, 0.045 + 0.03 * sin(PI * u) * b] }, { col: rampa(col, 0.6), voltea: s > 0, dat: [CLASE.seco, 0.5, 0.3, 0.4] }) }
    // El cáliz seco se queda pegado al pie.
    M.torno(12, 4, (v) => [mezcla(0.014, 0.036, v), 0.47 - v * 0.05], { col: '#7a6238', dat: lena })
    for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU + 0.4; M.con(coloca([cos(a) * 0.032, 0.43, sin(a) * 0.032], [cos(a) * 0.4, -1, sin(a) * 0.4]), () => lamina(M, { largo: 0.045, ancho: 0.7, beta: [0.3, 1], pasos: 4, cara: 2, clase: CLASE.seco, col: ['#8a7040', '#b39a62'] }, r)) }
    M.tubo([[0, 0.45, 0, 0.011], [0.01, 0.58, 0, 0.009], [0.03, 0.66, 0, 0.01]], 7, { col: '#8a7a4a', dat: lena })
  }
  M.con(coloca([-0.4, 0, 0], [0.12, 1, 0], 0.15), () => ala(['#7f9f48', '#a9c46a', '#cddb9a'], false))
  M.con(coloca([0, -0.03, 0.04], [-0.02, 1, 0], -0.1), () => ala(['#a8834a', '#cfae74', '#e6cf9c'], true))
  M.con(coloca([0.38, 0.02, 0], [-0.13, 1, 0], 0.5), () => ala(['#9a7640', '#c9a468', '#dfc48c'], false))
  partes.push({ n: 'Ala: la hace girar en el aire', p: [0.03, -0.36, 0.06] }, { n: 'Semilla alargada', p: [0, 0.14, 0.11] }, { n: 'Restos del cáliz', p: [0.02, 0.41, 0.07] }, { n: 'Sámara tierna', p: [-0.41, -0.2, 0.03] })
}
F.tallos.fresno = A('#ecdfc4', '#bda680', '#d0b88e', 0.4, 36)

// ---------- Aile ----------
// Colita de polen. En el jardín basta un cordón con nudos; en la lámina lleva cada escama y sus anteras.
const colita = (M, r, o, l, g, lados, pasos, col = ['#8f9a42', '#dcb83e', '#c99a34']) => { const f = r() * TAU, w = 0.12 * l; M.tubo(Array.from({ length: pasos + 1 }, (_, i) => { const t = i / pasos; return [o[0] + cos(f) * w * sin(t * 2), o[1] - l * t, o[2] + sin(f) * w * sin(t * 2), g * (t < 0.06 ? 0.4 : t > 0.96 ? 0.4 : 1)] }), lados, { col: (u, v) => rampa(col, limita(0.5 + 0.4 * sin(v * 47 + u * 19))), dat: polen(r()) }) }
const HOJA_AILE = { tipo: 'simple', largo: 1, ancho: 0.56, beta: [0.72, 1.05], lobulos: [11, 0.1], dientes: [33, 0.1], pasos: 100, cara: 8, cae: 0.16, pliegue: 0.06, onda: 0.012, varia: 0, col: ['#2f6a34', '#5f9444'], trans: 0.75, brillo: 0.45, peciolo: 0.14, nervio: '#a8b86a', grueso: 0.016 }
F.formas.aile = {
  alto: 17, semilla: 303, rigidez: 0.014, aire: 7.5,
  tronco: { radio: 0.25, punta: 0.01, curva: 0.03, raiz: { sube: 1, fuera: 0.4, lobulos: 5 } },
  corteza: { tipo: 'lenticelas', col: ['#cbc2ac', '#7f786a', '#989080'], celdas: 6, talla: 0.9, liquen: 0.5 },
  copa: { perfil: 'huevo', radio: 3.7, base: 0.15, lobulos: 46, lobulo: 0.64, chato: 0.46, rota: 0.2, puntos: 2100, finura: 46, sube: 0.1, inercia: 0.45, horqueta: conHorqueta(2, 0.05, 7, 0.16) },
  hoja: { tipo: 'simple', largo: 0.11, ancho: 0.54, beta: [0.72, 1.05], dientes: [9, 0.14], col: ['#2d5f2e', '#5f9040', '#98b85a'], nervio: '#a3ad62', brillo: 0.45, trans: 0.8, peciolo: 0.14, cae: 0.4 },
  ramita: { hojas: 74, talla: 0.125, laterales: 7, sub: 1, madera: '#7a5a48', angulo: 62, fondo: 1 },
  follaje: { justo: true, carta: 1.05, cada: 0.36, madera: 0.04, max: 2100, sombra: 0.4, cuelga: 0.25 },
  cuerpo(M, r, lod, E) {
    const C = new Malla()
    for (let i = 0; i < 3; i++) colita(C, r, [(i - 1) * 0.16, 0, (r() - 0.5) * 0.2], [1, 0.8, 0.9][i], [0.055, 0.065, 0.11][lod], 3, lod ? 1 : 3)
    if (!lod) { C.tubo([[0, 0.45, 0, 0.025], [0, 0.1, 0, 0.025], [0, -0.02, 0, 0.02]], 3, { col: '#7a5a48', dat: lena }) }
    for (const { p } of orilla(E, r, [280, 150, 80][lod], 0.55)) brotan(M, 'flor', r, p, C, [(r() - 0.5) * 0.25, 1, (r() - 0.5) * 0.25], [0.14, 0.15, 0.2][lod] * mezcla(0.8, 1.2, r()), mezcla(0.85, 1.1, r()))
    if (lod > 1) return
    const K = ['#6f9440', '#4a3323'].map((c) => { const q = new Malla(); for (let i = 0; i < 3; i++) bola(q, [(i - 1) * 0.7, 0.3 * (i % 2), 0.3 * (r() - 0.5)], [0.36, 0.58, 0.36], (u, v) => funde(c, '#1f150e', 0.45 * pow(abs(sin(u * 19 + v * 15)), 3)), { n: lod ? 3 : 5, dir: [(i - 1) * 0.4, 1, 0] }); return q })
    for (const { p } of orilla(E, r, lod ? 40 : 130, 0.45)) brotan(M, 'fruto', r, p, K[r() < 0.5 ? 0 : 1], [(r() - 0.5) * 0.6, 1, (r() - 0.5) * 0.6], 0.045)
  },
}
F.hojas.aile = { t: 'simple', real: 0.13, dibuja: (M, r) => hoja(M, HOJA_AILE, r, { fino: 1.6 }), puntos: [['Ápice: la punta', 0, 1.13], ['Nervio central', 0, 0.5], ['Nervios paralelos: 10 a 16 pares', -0.14, 0.72], ['Doble diente: grandes y chiquitos', 0.27, 0.6], ['Limbo: atrapa la luz', -0.1, 0.36], ['Pecíolo: la une al tallo', 0, 0.05]] }
F.flores.aile = { especial: 'colitas' }
F.anchoFlor.aile = 0.085
F.mira.aile = 6
F.florRara.colitas = (M, r, abre) => {
  // Una ramita con sus dos tipos de flor: colitas que cuelgan y conitos rojos parados.
  const R = (t) => [mezcla(-0.42, 0.46, t), 0.3 + 0.1 * sin(t * 3), 0]
  M.verticilo = 0
  M.tubo([0, 0.25, 0.5, 0.75, 1].map((t) => [...R(t), mezcla(0.024, 0.014, t)]), 9, { col: (u, v) => rampa(['#6a4a3a', '#8a6250'], 0.5 + 0.5 * sin(v * 40)), dat: lena })
  for (const [x, l, z, g] of [[0.66, 0.72, 0.05, 0.1], [0.78, 0.84, -0.04, -0.06], [0.92, 0.66, 0.03, 0.12]]) {
    const o = R(x), L = l * mezcla(0.62, 1, abre), en = (t) => [o[0] + g * sin(t * 2.4), o[1] - 0.05 - L * t, o[2] + z * sin(t * 3)]
    M.verticilo = 3
    M.tubo([[...o, 0.011], [...en(0), 0.01], ...[0.3, 0.6, 1].map((t) => [...en(t), 0.012 * (1 - t * 0.7)])], 6, { col: '#8a8a4e', dat: tallo() })
    const n = 84
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, a = i * DORADO, p = en(t), q = 0.042 * pow(sin(PI * mezcla(0.1, 0.95, t)), 0.4), d = [cos(a), -0.25, sin(a)]
      M.verticilo = 1
      M.con(marco(suma(p, d, q * 0.75), [-sin(a), 0, cos(a)], d), () => lamina(M, { largo: 0.05, ancho: 0.8, beta: [0.5, 0.5], cae: 0, copa: -0.6, pasos: 5, cara: 3, clase: CLASE.seco, trans: 0.2, col: ['#8a7a3c', '#a8a452'] }, r))
      M.verticilo = 3
      for (let k = 0; k < 4; k++) { const b = (k / 4) * TAU + 0.4, e = suma(suma(p, d, q + 0.012 * abre), [-sin(a) * cos(b), sin(b), cos(a) * cos(b)], 0.014); bola(M, e, [0.0075, 0.011, 0.0075], rampa(['#dcb83e', '#eed06a'], r()), { n: 5, dir: d, dat: polen(r()) }) }
    }
  }
  for (const [x, k] of [[0.12, 1], [0.24, 0.86], [0.37, 0.95]]) {
    const o = R(x), h = 0.17 * k, c = suma(o, [0.02, 0.07, 0.02])
    M.verticilo = 4
    M.tubo([[...o, 0.011], [...c, 0.012]], 7, { col: '#7a6a44', dat: tallo() })
    for (let i = 0; i < 40; i++) {
      const t = (i + 0.5) / 40, a = i * DORADO, w = 0.042 * k * pow(sin(PI * mezcla(0.12, 0.93, t)), 0.6), d = [cos(a), 0.5, sin(a)], p = [c[0] + cos(a) * w, c[1] + h * t, c[2] + sin(a) * w]
      M.verticilo = 1
      M.con(marco(p, [cos(a) * 0.35, 1, sin(a) * 0.35], [cos(a), 0.1, sin(a)]), () => lamina(M, { largo: 0.038, ancho: 0.85, beta: [0.4, 0.55], cae: 0.1, copa: -0.4, pasos: 5, cara: 3, col: ['#7a5a38', '#a87a4a'], trans: 0.3 }, r))
      M.verticilo = 4
      for (const s of [-1, 1]) M.tubo([[...p, 0.0035], [p[0] + d[0] * 0.022 - sin(a) * s * 0.008, p[1] + 0.02, p[2] + d[2] * 0.022 + cos(a) * s * 0.008, 0.0034], [p[0] + d[0] * 0.045 * mezcla(0.6, 1, abre) - sin(a) * s * 0.014, p[1] + 0.026, p[2] + d[2] * 0.045 + cos(a) * s * 0.014, 0.0012]], 4, { col: rampa(['#8f2f2c', '#c2504a'], r()), dat: polen(r()) })
    }
  }
}
F.partesFlor.aile = { 0: ['Ramita', 'Lleva las dos clases de flor: las colitas en la punta y los conitos un poco más atrás.'], 1: ['Escamas', 'Cada una tapa a unas flores diminutas.'], 3: ['Colitas: flores masculinas', 'Cada bolsita amarilla suelta polen. El viento mueve la colita y se lo lleva.'], 4: ['Flores femeninas', 'Los hilitos rojos atrapan el polen del aire. Después se vuelven un conito de madera.'] }
F.frutos.aile = { especial: 'conito', tipo: 'Conito con sámaras', talla: 0.03 }
F.frutoRaro.conito = (M, f, r, corte, fino, partes) => {
  const C = [-0.2, 0, 0], n = 128
  bola(M, C, [0.175, 0.42, 0.175], '#2a1b12', { n: 14, dat: lena })
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, y = 1 - 2 * t, R = pow(1 - y * y, 0.5), a = i * DORADO, p = [C[0] + cos(a) * R * 0.15, y * 0.42, sin(a) * R * 0.15], d = [cos(a), mezcla(-0.25, 0.7, limita(0.5 + y * 0.5)), sin(a)], k = mezcla(0.62, 0.86, R)
    // Escama leñosa de cinco puntas: más gruesa y ondulada en la orilla.
    M.con(marco(p, d, [0, 1, 0.001], k), () => {
      const filo = (s) => 0.155 + 0.022 * abs(cos(s * PI * 2.5)) - 0.03 * s * s
      M.parche(16, 6, (u, v) => { const s = u * 2 - 1, w = mezcla(0.03, 0.098, suave(0, 0.9, v)); return [s * w, filo(s) * v, 0.012 * v + 0.016 * pow(v, 5) * cos(s * 7.8) - 0.03 * s * s * v] }, { col: (u, v) => rampa(['#33221a', '#5a3f2c', '#8a6a4a'], limita(v * 0.85 + 0.12 * sin(u * 31))), dat: lena })
      M.parche(16, 1, (u, v) => { const s = u * 2 - 1; return [s * 0.098, filo(s), 0.028 + 0.016 * cos(s * 7.8) - 0.03 * s * s - v * 0.026] }, { col: '#8f6f4e', dat: lena, voltea: true })
    })
  }
  M.tubo([[C[0], -0.38, 0, 0.03], [C[0] + 0.02, -0.55, 0, 0.026], [C[0] + 0.07, -0.68, 0, 0.024]], 9, { col: '#5f4632', dat: lena })
  // Dos frutitos, ampliados.
  const alado = (x, y, g, k) => M.con(coloca([x, y, 0.1], [sin(g), cos(g), 0], 0, k), () => {
    for (const s of [-1, 1]) M.parche(8, 14, (u, v) => { const b = pow(sin(PI * mezcla(0.06, 0.94, v)), 0.6); return [s * (0.07 * b + u * 0.055 * b), -0.14 + v * 0.28, 0.004] }, { voltea: s < 0, col: (u, v) => rampa(['#c9a86e', '#ecd9aa'], limita(u + 0.1 * sin(v * 40))), dat: [CLASE.petalo, 0.9, 0.3, 0.5] })
    M.parche(20, 14, (u, v) => { const a = u * TAU, R = 0.08 * pow(sin(PI * mezcla(0.03, 0.97, v)), 0.7); return [cos(a) * R, -0.15 + v * 0.3, sin(a) * R * 0.35] }, { cierra: true, voltea: true, col: (u, v) => rampa(['#8a5f34', '#b0834c', '#8a5f34'], limita(v + 0.1 * sin(u * 30))), dat: piel(0.4) })
    for (const s of [-1, 1]) M.tubo([[s * 0.01, 0.13, 0, 0.009], [s * 0.03, 0.2, 0, 0.006], [s * 0.05, 0.23, 0, 0.002]], 5, { col: '#6a4028', dat: lena })
  })
  alado(0.26, 0.2, 0.25, 1); alado(0.33, -0.22, -0.5, 0.9)
  partes.push({ n: 'Escama de madera, con cinco puntas', p: [-0.05, -0.05, 0.24] }, { n: 'Aquí se esconden los frutitos', p: [-0.33, 0.2, 0.16] }, { n: 'Frutito con dos alas, ampliado', p: [0.27, 0.19, 0.13] })
}
F.tallos.aile = { ...A('#ecd6c2', '#cfa78e', '#deb9a0', 0.3, 26), rot: CENTRO }

// ---------- Tepozán ----------
// Una de cada tres hojas enseña el envés blanco: de ahí sale el gris plateado del árbol.
const HAZ_TEPOZAN = ['#3b6136', '#5f8750', '#98ab7c'], ENVES_TEPOZAN = ['#9fa68b', '#bfc4af', '#d3d6c4']
const CREMA = ['#f4ecd0', '#ece0b8', '#e6d097', '#deb066', '#d4913f']
const hojaTepozan = (M, h, r, op) => { const blanco = r() < 0.26; lamina(M, { ...h, col: blanco ? ENVES_TEPOZAN : HAZ_TEPOZAN, brillo: blanco ? 0.05 : 0.3, trans: blanco ? 0.2 : 0.42 }, r, op) }
// Ramo en pirámide: pisos de bolitas de flores, más angosto arriba.
const ramoTepozan = (M, r, o, ang, L) => {
  const d = [sin(ang), cos(ang), 0.12], en = (t) => suma(o, d, L * t), viejo = r()
  M.tubo([[...en(0), 0.006], [...en(0.6), 0.004], [...en(1), 0.0015]], 4, { col: '#a8ab8a', dat: tallo() })
  for (let i = 0; i < 7; i++) {
    const t = mezcla(0.14, 0.98, i / 6), w = L * 0.46 * pow(1 - t, 0.75) + L * 0.05, p = en(t)
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * TAU + i * 0.8, e = unidad([cos(a) * cos(ang), 0.55, sin(a)]), l = w * (0.85 + 0.3 * r())
      if (i < 5) M.tubo([[...p, 0.0028], [...suma(p, e, l), 0.0014]], 3, { col: '#a8ab8a', dat: tallo() })
      for (let j = 1; j < 4; j++) for (let s = 0; s < 6; s++) bola(M, suma(suma(p, e, l * mezcla(0.3, 1, j / 3)), [r() - 0.5, r() - 0.5, r() - 0.5], 0.015), 0.0062 * mezcla(0.7, 1.1, r()), rampa(CREMA, limita(viejo * 0.75 + (r() - 0.5) * 0.5)), { n: 4, dat: [CLASE.petalo, 0.5, 0.1, r()] })
    }
  }
}
// Ramo ya seco, con sus cápsulas: se queda en el árbol entre las hojas.
const ramoSeco = (r, lod) => {
  const M = new Malla(), n = lod ? 5 : 11
  M.tubo([[0, 0, 0, 0.035], [0, 0.95, 0, 0.012]], 3, { col: '#6a4f38', dat: lena })
  for (let i = 0; i < n; i++) { const t = (i + 0.3) / n, a = i * DORADO, w = 0.26 * pow(1 - t, 0.8) * (0.8 + 0.4 * r()), k = mezcla(0.085, 0.05, t) * (lod ? 1.4 : 1); bola(M, [cos(a) * w, 0.16 + t * 0.84, sin(a) * w], [k, k * 1.2, k], rampa(['#4f3a2a', '#7d6044'], r()), { n: 3, dat: piel(0.1, r()) }) }
  return M
}
F.formas.tepozan = {
  alto: 6.6, semilla: 304, rigidez: 0.016, aire: 4.4, detalle: 1.15,
  tronco: { radio: 0.17, punta: 0.008, curva: 0.3, raiz: { sube: 0.8, fuera: 0.45, lobulos: 5 } },
  corteza: { tipo: 'fisurada', col: ['#54483c', '#96856f', '#b3a592'], celdas: 12, talla: 0.7, liquen: 0.75 },
  copa: { perfil: 'domo', radio: 3, base: 0.3, lobulos: 15, lobulo: 0.82, rota: 0.36, chato: 0.8, puntos: 900, finura: 34, horqueta: conHorqueta(4, 0.06, 36, 0.2), inercia: 0.2, reparto: 2 },
  hoja: { tipo: 'propia', dibuja: hojaTepozan, largo: 1, ancho: 0.36, beta: [0.72, 1.15], dientes: [16, 0.04], cae: 0.45, pliegue: 0.1, onda: 0.02, peciolo: 0.16, nervio: '#c9cbb0', col: HAZ_TEPOZAN },
  ramita: { hojas: 27, talla: 0.215, laterales: 5, sub: 1, madera: '#8f8a74', filo: 'opuesta', angulo: 62, punta: 0.3, tuerce: 1.6, fondo: 1 },
  follaje: { justo: true, carta: 0.92, cada: 0.27, madera: 0.05, max: 1900, sombra: 0.34, revuelto: 0.9, pasa: [0.8, 0.85, 0.42] },
  florece: { conHoja: true, dibuja(M, S, r) { for (const [en, l, ang] of S.filter((x) => x[1] > 0.13).slice(-2)) ramoTepozan(M, r, suma(en(0.96), [0, 0, 0.06]), ang + (r() - 0.5) * 0.4, 0.21) } },
  cuerpo(M, r, lod, E) {
    if (lod > 1) return
    const S = ramoSeco(r, lod)
    for (const { p, d } of orilla(E, r, lod ? 30 : 75, 0.36)) brotan(M, 'fruto', r, p, S, suma(d, [0, 1, 0]), 0.2 * mezcla(0.8, 1.15, r()))
  },
}
F.hojas.tepozan = { t: 'simple', real: 0.19, dibuja(M, r) {
  // Dos hojas frente a frente: una enseña el haz y la otra el envés con su pelusa.
  const q = { tipo: 'simple', largo: 1, ancho: 0.4, beta: [0.62, 1.1], dientes: [26, 0.03], pasos: 60, cara: 8, cae: 0.12, pliegue: 0.08, onda: 0.014, varia: 0, peciolo: 0 }
  M.parche(24, 8, (u, v) => { const a = u * TAU, w = 0.026 * (1 + 0.22 * pow(abs(cos(a * 2)), 6)); return [cos(a) * w, -0.3 + v * 0.36, sin(a) * w] }, { cierra: true, voltea: true, col: '#b9b79f', dat: piel(0.05) })
  for (const s of [-1, 1]) {
    M.tubo([[0, 0, 0, 0.016], [s * 0.07, 0.1, 0.02, 0.012], [s * 0.13, 0.2, 0.02, 0.011]], 8, { col: s < 0 ? '#a3ad7c' : '#cfd0bd', dat: tallo() })
    M.con(coloca([s * 0.13, 0.19, 0.02], [s * 0.36, 1, 0], 0), () => {
      lamina(M, { ...q, col: s < 0 ? HAZ_TEPOZAN : ENVES_TEPOZAN, brillo: s < 0 ? 0.25 : 0.02, trans: s < 0 ? 0.6 : 0.35 }, r, { fino: 1.6 })
      if (s < 0) return
      // Nervios saltados del envés y su pelusa de estrellitas.
      const W = (t) => 0.2 * pow(t / 0.36, 0.62) * pow((1 - t) / 0.64, 1.1)
      M.tubo([0, 0.3, 0.6, 0.97].map((t) => [0, t, 0.008 - 0.05 * t * t, mezcla(0.0085, 0.002, t)]), 6, { col: '#eeecdc', dat: tallo() })
      for (let i = 1; i < 13; i++) for (const k of [-1, 1]) { const t = i / 14.5, w = W(t + 0.06) * 0.9; M.tubo([[0, t, 0.006 - 0.05 * t * t, 0.0042], [k * w * 0.55, t + 0.045, 0.012 - 0.05 * t * t, 0.003], [k * w, t + 0.1, 0.014 - 0.05 * t * t, 0.0012]], 4, { col: '#e9e7d4', dat: tallo() }) }
    })
  }
}, puntos: [['Haz: verde, casi sin pelo', -0.25, 0.72], ['Envés blanco: pelusa que atrapa polvo', 0.33, 0.62], ['Nervios saltados, en red', 0.27, 0.45], ['Nacen de dos en dos', 0, 0.01], ['Tallo nuevo, de cuatro lados', 0.02, -0.2]] }
F.flores.tepozan = {
  pie: { largo: 0.3, grueso: 0.03, col: '#b9bd96' },
  sepalos: { n: 4, largo: 0.24, ancho: 1, beta: [0.3, 0.6], abre: 14, cae: 0.1, radio: 0.13, sube: -0.04, pasos: 10, cara: 5, clase: CLASE.piel, trans: 0.2, brillo: 0.02, col: ['#b9c09a', '#dfe0cc'] },
  tubo: { radio: 0.12, boca: 0.2, largo: 0.34, curva: 1.1, lados: 32, pinta: (u, v) => funde('#d07f2c', '#f3e2b0', suave(0.15, 0.85, v)) },
  petalos: { n: 4, largo: 0.3, ancho: 1.12, beta: [0.42, 0.42], abre: 74, cae: 0.35, caeCerrada: -0.9, cierra: -18, radio: 0.19, sube: 0.325, giro: 45, pasos: 14, cara: 8, copa: 0.12, onda: 0.02, pinta: pinta({ base: '#f3dfa0', punta: '#f8f2da', garganta: '#dc9238' }) },
  estambres: { n: 4, largo: 0.1, abre: 12, radio: 0.135, sube: 0.26, grueso: 0.014, col: '#e8c98a', antera: { largo: 0.11, grueso: 0.03, col: '#d9a83e' } },
  pistilo: { sube: 0.02, ovario: { r: 0.075, alto: 0.15, col: '#a9b078' }, largo: 0.1, grueso: 0.02, col: '#cfcf98', estigma: { talla: 0.038, col: '#9aa85a' } },
}
F.anchoFlor.tepozan = 0.004
F.mira.tepozan = 32
F.partesFlor.tepozan = { 1: ['Cáliz con pelusa', 'Copita blanquecina con cuatro puntas.'], 2: ['Corola de cuatro lóbulos', 'Nace crema y se pone anaranjada. El fondo pintado le dice al insecto dónde está el néctar.'], 3: ['Cuatro estambres', 'Van pegados a la pared del tubo y apenas asoman.'] }
F.frutos.tepozan = { tipo: 'Cápsula', talla: 0.005, w: 0.56, e: 0.72, n: 2, hondo: 0.1, piel: (u, v) => funde(rampa(['#5f452c', '#8a6844', '#a88a62'], limita(v * 0.7 + 0.2 + 0.16 * sin(u * 37 + v * 11))), '#33241a', 0.6 * pow(1 - abs(sin(u * PI * 2)), 12)), dat: piel(0.12), corte: 'ancho', gajos: 2, capas: [['Pared seca', 1, ['#7a5a3a', '#94724a']], ['Dos cámaras con semillas', 0.87, ['#d9c69a', '#e9dcb8']]], pared: '#a07c50', centro: 0.16, ancha: 0.08, semillas: { n: 150, r: [0.24, 0.8], a: 0.011, b: 0.024, col: '#a8793f' }, rabo: 0.035 }
F.tallos.tepozan = { ...A('#e9dab6', '#c0a474', '#b89562', 0.5, 18), rot: CENTRO }

// ---------- Eloxóchitl ----------
const HOJA_ELOX = { largo: 1, ancho: 0.49, beta: [1.08, 0.72], oreja: 0.045, b0: 0.3, cae: 0.32, onda: 0.02, pliegue: 0.06, col: ['#3a6c31', '#5f9444', '#8bb056'], trans: 0.7, brillo: 0.25, peciolo: 0.12, tallito: '#b9c48a' }
// Sombrilla de hojas vista un poco desde arriba: todas salen de la punta de la rama y se doblan por su peso.
const sombrilla = (M, r, { n = 11, largo = 0.45, y = 0.3, tierna = 0 }) => {
  const mira = 0.62, c = cos(mira), s = sin(mira)
  for (let i = 0; i < n; i++) {
    const a = i * DORADO + 0.5, sube = mezcla(0.05, 0.85, pow(i / n, 1.6)), l = largo * mezcla(1.06, 0.66, pow(i / n, 2)) * mezcla(0.9, 1.1, r()), d = unidad([cos(a), sube, sin(a)]), cara = unidad([-cos(a) * sube, 1, -sin(a) * sube]), gira = ([x, q, z]) => [x, q * c - z * s * 0.9, z * c + q * s]
    M.con(marco([0, y + 0.02 * (i / n), 0], gira(d), gira(cara), l), () => corazon(M, r, { ...HOJA_ELOX, pasos: 9, col: tierna ? ['#86a84e', '#a8c46a', '#c9d98e'] : HOJA_ELOX.col, cae: mezcla(0.62, 0.25, i / n) }))
  }
}
const petaloElox = { n: 3, largo: 0.56, ancho: 0.6, beta: [0.72, 0.46], pasos: 16, cara: 8, clase: CLASE.petalo, trans: 0.55, brillo: 0.2, onda: 0.022, radio: 0.05 }
F.flores.eloxochitl = {
  pie: { largo: 0.34, grueso: 0.03, col: '#8fa060' },
  receptaculo: { r: 0.052, alto: 0.1, y: -0.06, col: '#a9b070' },
  sepalos: { n: 3, largo: 0.45, ancho: 0.4, beta: [0.6, 0.62], abre: 122, cae: 0.42, radio: 0.05, sube: -0.03, pasos: 14, cara: 7, clase: CLASE.petalo, trans: 0.5, pliegue: 0.05, copa: 0.2, pinta: pinta({ base: '#a9b878', punta: '#d9dfb4', veta: 0.12 }) },
  petalos: [
    { ...petaloElox, abre: 78, giro: 30, cae: 0.05, copa: 0.5, caeCerrada: -0.5, pinta: pinta({ base: '#efe6c6', punta: '#fdfaee', veta: 0.07 }) },
    { ...petaloElox, largo: 0.5, ancho: 0.54, abre: 50, giro: -28, cae: -0.28, copa: 0.55, caeCerrada: -0.5, sube: 0.02, pinta: pinta({ base: '#ece2c0', punta: '#fefcf2', veta: 0.07 }) },
  ],
  estambres: { n: 150, largo: 0.06, abre: [30, 78], espiral: true, radio: 0.085, sube: 0.0, escalon: 0.07, grueso: 0.007, curva: 0.05, col: '#f3e6b8', antera: { largo: 0.05, grueso: 0.0085, col: '#ecd9a0' } },
  pistilo: { sube: 0.06, cono: { n: 86, alto: 0.2, r: 0.062, talla: 0.026 }, col: '#c3bf68' },
}
F.anchoFlor.eloxochitl = 0.36
F.mira.eloxochitl = 42
F.partesFlor.eloxochitl = { 1: ['Tres piezas de afuera', 'Verdosas. Cuidaron al botón y ahora se doblan hacia atrás.'], 2: ['Seis pétalos', 'Gruesos como cucharas. Cada uno puede medir más que tu mano.'], 3: ['Cientos de estambres', 'Son tiras carnosas, sin hilito. Van en espiral.'], 4: ['Cono de carpelos', 'Cada pieza será una bolsita del fruto, con sus semillas.'] }
// La misma flor con menos caras, para un árbol lleno.
const florJardin = (r, lod) => {
  const M = new Malla(), o = (p) => ({ ...p, cara: lod ? 1 : 2, pasos: [5, 3, 2][lod] }), f = F.flores.eloxochitl
  dibujaFlor(M, { ...(lod > 1 ? {} : { sepalos: o(f.sepalos) }), petalos: f.petalos.map(o) }, r, { fino: 1, sinPie: true })
  M.verticilo = 0
  M.ver.fill(0)
  bola(M, [0, 0.03, 0], [0.095, 0.055, 0.095], '#ecdca6', { n: [7, 4, 3][lod], dat: polen() })
  if (lod < 2) bola(M, [0, 0.15, 0], [0.055, 0.13, 0.055], '#c3bf68', { n: lod ? 3 : 6 })
  return M
}
// Piña vista desde el suelo: bastan la forma, las hileras y las semillas.
const pinaLejos = (r, lod) => {
  const M = new Malla()
  bola(M, [0, 0, 0], [0.27, 0.48, 0.27], (u, v) => rampa(['#6a4028', '#b06a5a', '#a8804a'], limita(0.5 + 0.5 * sin(u * TAU * 4 + v * 21) * sin(u * TAU * 3 - v * 19))), { n: [9, 6, 4][lod], dat: lena })
  for (let i = 0; i < [14, 7, 0][lod]; i++) { const a = i * DORADO, y = 0.36 - (i / 14) * 0.7; bola(M, [cos(a) * 0.3, y, sin(a) * 0.3], [0.05, 0.07, 0.05], '#c8321f', { n: 3, dat: piel(0.7) }) }
  return M
}
// Piña de carpelos. Los maduros se rajan y dejan colgando sus semillas rojas.
function pinaElox(M, r, { n = 84, abre = 0.4 }) {
  bola(M, [0, 0, 0], [0.24, 0.44, 0.24], '#7d4f3c', { n: 18, dat: lena })
  const L = []
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, y = 1 - 2 * t, R = pow(1 - y * y, 0.46), a = i * DORADO, d = unidad([cos(a), 0.32 + y * 0.5, sin(a)]), p = [cos(a) * R * 0.235, y * 0.44, sin(a) * R * 0.235], k = mezcla(0.72, 1, R) * sqrt(84 / n), madura = r() < abre && abs(y) < 0.86
    M.con(marco(p, unidad([-d[0] * d[1] * 0.4, 1, -d[2] * d[1] * 0.4]), [cos(a), 0.2, sin(a)], k), () => {
      M.parche(14, 12, (u, v) => { const g = u * TAU, q = pow(sin(PI * mezcla(0.03, 0.97, v)), 0.7), raja = madura ? exp(-pow(cos(g - PI / 2) < 0 ? 9 : (g - PI / 2) / 0.34, 2)) * 0.5 * q : 0; return [cos(g) * 0.058 * q, -0.075 + v * 0.15, sin(g) * 0.062 * q * (1 - raja)] }, { cierra: true, voltea: true, col: (u, v) => { const raja = madura ? exp(-pow((u * TAU - PI / 2) / 0.3, 2)) : 0; return funde(rampa(['#8a5a3c', '#b06a5a', '#b98a58', '#a8804a'], limita(0.5 * r() + 0.5 * v)), '#3a1d14', raja * 0.85) }, dat: piel(0.15, r()) })
      M.tubo([[0, 0.055, 0.03, 0.016], [0, 0.09, 0.055, 0.009], [0, 0.1, 0.085, 0.002]], 4, { col: '#6a4630', dat: lena })
    })
    if (madura) for (const s of r() < 0.5 ? [0] : [-1, 1]) { const o = suma(p, [cos(a), 0.1, sin(a)], 0.06), q = [o[0] + cos(a) * 0.055 - sin(a) * s * 0.03, o[1] - 0.05 - 0.09 * r(), o[2] + sin(a) * 0.055 + cos(a) * s * 0.03]; M.tubo([[...o, 0.0018], [q[0], q[1] + 0.04, q[2], 0.0018]], 3, { col: '#f3efe0', dat: piel() }); bola(M, q, [0.027, 0.04, 0.022], rampa(['#a8160f', '#c8321f', '#e04a30'], r()), { n: 11, dir: [s * 0.3, 1, 0.1], dat: piel(0.85, r()) }); L.push(q, p) }
  }
  return L
}
F.formas.eloxochitl = {
  alto: 13, semilla: 305, rigidez: 0.01, aire: 6.5,
  tronco: { radio: 0.27, punta: 0.022, curva: 0.05, raiz: { sube: 0.9, fuera: 0.4, lobulos: 5 } },
  corteza: { tipo: 'lisa', col: ['#665f56', '#918878', '#aca290'], talla: 0.9, liquen: 0.55 },
  // Pocas ramas gruesas: cada una acaba en su sombrilla de hojas.
  copa: { perfil: 'huevo', radio: 3.9, base: 0.34, lobulos: 0, puntos: 240, finura: 25, llega: 1.15, hueco: 0.25, reparto: 2.35, sube: 0.2, inercia: 0.3, horqueta: conHorqueta(3, 0.86, 30) },
  hoja: { tipo: 'propia', dibuja: enCarta((M, r) => sombrilla(M, r, {})), largo: 1, col: HOJA_ELOX.col, nervio: '#a8ae80', peciolo: 0, sinPeciolo: true },
  ramita: { hojas: 2, laterales: 0, sub: 0, madera: '#9a988c', eje: 0.31, grueso: 0.016, zig: 0.004, arco: 0.02 },
  follaje: { justo: true, carta: 1.3, proporcion: 1.06, cada: 1.5, madera: 0.03, max: 900, dobles: 2, afuera: 0.3, sube: 0.35, revuelto: 0.45, cuelga: 0.05, mete: 0.16, sombra: 0.42, pasa: [0.95, 1.05, 0.38] },
  caduca: true, otono: ['#8f7740', '#6f5230'],
  cuerpo(M, r, lod, E) {
    const B = E.brotes.filter((b) => b.fin), V = florJardin(r, lod), P = pinaLejos(r, lod)
    for (const b of B) {
      const az = r(), d = unidad(suma(b.d, [0, 1.1, 0])), p = suma(b.p, d, 0.2)
      if (az < [0.62, 0.55, 0.38][lod]) brotan(M, 'flor', r, p, V, suma(d, [(r() - 0.5) * 0.5, 0, (r() - 0.5) * 0.5]), [0.5, 0.52, 0.6][lod] * mezcla(0.85, 1.1, r()))
      if (az > 0.62) brotan(M, 'fruto', r, p, P, d, 0.2)
      // Yema grande que pasa el invierno en la punta.
      if (lod < 2) M.con(coloca(suma(b.p, b.d, 0.03), b.d, 0, [0.014, 0.05, 0.014]), () => M.esfera(1, 4, { col: '#b9b6a0', dat: piel(0.1) }))
    }
  },
}
F.hojas.eloxochitl = { t: 'simple', real: 0.5, dibuja: (M, r) => corazon(M, r, { ...HOJA_ELOX, pasos: 60, cara: 22, cae: 0.14 }), puntos: [['Ápice: la punta', 0, 1.1], ['Nervio central grueso', 0, 0.5], ['Nervios secundarios', -0.13, 0.82], ['Más ancha arriba de la mitad', 0.245, 0.74], ['Dos orejitas en la base', -0.055, 0.09], ['Pecíolo: la une a la rama', 0, 0.04]] }
F.frutos.eloxochitl = { especial: 'pinaRoja', tipo: 'Polifolículo', talla: 0.13 }
F.frutoRaro.pinaRoja = (M, f, r, corte, fino, partes) => {
  const L = pinaElox(M, r, { n: 92, abre: 0.42 }), ve = L.filter((_, i) => i % 2 === 0).sort((a, b) => b[2] + b[0] * 0.3 - a[2] - a[0] * 0.3)
  // En el cabo quedan las cicatrices de los estambres, en espiral.
  M.tubo([[0, -0.4, 0, 0.1], [0, -0.52, 0, 0.085], [0.01, -0.6, 0, 0.05], [0.02, -0.76, 0, 0.045]], 18, { col: (u, v) => rampa(['#8a6a44', '#a3854f', '#7d8a4e'], v), dat: lena })
  for (let i = 0; i < 90; i++) { const t = i / 90, a = i * DORADO, R = mezcla(0.1, 0.082, t); bola(M, [cos(a) * R, -0.41 - 0.12 * t, sin(a) * R], [0.008, 0.011, 0.005], '#5f452c', { n: 5, dir: [0, 1, 0] }) }
  partes.push({ n: 'Folículo con pico: cada uno fue un carpelo', p: [-0.16, 0.26, 0.2] }, { n: 'Semilla de cubierta roja', p: ve[0] }, { n: 'Raja por donde se abre', p: suma(L[1 + 2 * 3], [0, 0, 0.07]) }, { n: 'Marcas de los estambres que cayeron', p: [0.03, -0.48, 0.09] })
}
F.tallos.eloxochitl = A('#efe6c6', '#cdbc8c', '#bcb47e', 0.45, 30)

// ---------- Chicozapote ----------
F.formas.chicozapote = {
  alto: 18, semilla: 306, rigidez: 0.008, aire: 9.5,
  tronco: { radio: 0.48, punta: 0.012, curva: 0.025, acanala: 0.28, raiz: { sube: 1.2, fuera: 0.45, lobulos: 7, filo: 1.2 } },
  corteza: { tipo: 'placas', col: ['#30261f', '#67574a', '#827365'], celdas: 15, razon: 0.55, talla: 1, liquen: 0.35 },
  // Ramas casi horizontales: la copa se arma por pisos.
  copa: { perfil: 'domo', radio: 6, base: 0.34, lobulos: 26, lobulo: 0.66, chato: 0.42, rota: 0.14, puntos: 2000, finura: 44, sube: 0.02, inercia: 0.3, horqueta: conHorqueta(5, 0.84, 62) },
  hoja: { tipo: 'simple', largo: 0.115, ancho: 0.36, beta: [0.95, 0.78], col: ['#1f4622', '#3f7034', '#7f9a50'], brillo: 1, trans: 0.4, nervio: '#a3a85e', peciolo: 0.2, cae: 0.16, pliegue: 0.16 },
  ramita: { hojas: 96, talla: 0.125, laterales: 8, sub: 2, madera: '#6a5444', punta: 0.66, angulo: 88, fondo: 1.1 },
  follaje: { carta: 1.2, cada: 0.42, madera: 0.07, max: 2700, sombra: 0.26, sube: 0.3, revuelto: 0.8, pasa: [1, 1.15, 0.45] },
  florece: { conHoja: true, dibuja(M, S, r) { for (const [en, , ang] of S) for (let i = 0; i < 4; i++) { const p = en(0.72 + 0.2 * r()), a = ang + (r() - 0.5) * 3.4, l = 0.03; M.tubo([[...p, 0.0018], [p[0] + sin(a) * l, p[1] + cos(a) * l, p[2] + 0.05, 0.0014]], 3, { col: '#8a6a45', dat: tallo() }); M.con(coloca([p[0] + sin(a) * l, p[1] + cos(a) * l, p[2] + 0.06], [sin(a), cos(a), 0.4], 0, [0.006, 0.0095, 0.006]), () => M.esfera(1, 5, { col: (u, v) => rampa(['#8a6a45', '#f3efe0', '#fbf8ee'], v), dat: [CLASE.petalo, 0.5, 0.2, r()] })) } } },
  cuerpo: frutosEnRama({ id: 'chicozapote', n: 170, talla: 0.1, baja: 1, fuera: 0.62 }),
}
F.hojaDelMotor.chicozapote = 'simple'
F.flores.chicozapote = {
  pie: { largo: 0.42, grueso: 0.03, col: '#8a7048' },
  sepalos: { n: 3, vueltas: 2, largo: 0.4, ancho: 0.62, beta: [0.5, 0.7], abre: [13, 9], radio: [0.15, 0.135], cae: -0.06, copa: 0.55, pasos: 12, cara: 6, clase: CLASE.piel, trans: 0.1, brillo: 0.1, colores: [{ base: '#6f5232', punta: '#9a784e' }, { base: '#7a5c3a', punta: '#a88a5e' }, { base: '#8a6a45', punta: '#b39868' }] },
  tubo: { radio: 0.12, boca: 0.165, largo: 0.5, curva: 0.7, lados: 36, pinta: (u, v) => funde('#d3d6a8', '#f6f2e4', suave(0.1, 0.7, v)) },
  petalos: [
    { n: 6, largo: 0.17, ancho: 0.86, beta: [0.34, 0.62], abre: 15, cae: 0.25, caeCerrada: -0.6, cierra: -14, radio: 0.162, sube: 0.49, pasos: 9, cara: 6, copa: 0.1, pinta: pinta({ base: '#f3efe0', punta: '#fffdf4' }) },
    { n: 6, largo: 0.13, ancho: 0.52, beta: [0.45, 0.9], abre: 4, cierra: -16, giro: 30, radio: 0.13, sube: 0.48, pasos: 8, cara: 4, pinta: pinta({ base: '#efe9d2', punta: '#f8f4e2' }) },
  ],
  estambres: { n: 6, largo: 0.06, abre: 4, radio: 0.11, sube: 0.45, grueso: 0.01, col: '#efe6c8', antera: { largo: 0.085, grueso: 0.018, col: '#c9a45a' } },
  pistilo: { sube: 0.0, ovario: { r: 0.1, alto: 0.17, col: '#b8a06a' }, largo: 0.66, grueso: 0.024, col: '#c9d09a', estigma: { talla: 0.03, col: '#a8b46a' } },
}
F.anchoFlor.chicozapote = 0.011
F.mira.chicozapote = 14
F.partesFlor.chicozapote = { 1: ['Dos vueltas de tres sépalos', 'Los de afuera llevan pelo café, como abrigo.'], 2: ['Jarrita de seis lóbulos', 'Los pétalos están unidos y casi no se abren. Adentro hay seis escamitas que parecen otros pétalos.'], 3: ['Seis estambres', 'Van pegados a la pared de la jarrita.'], 4: ['Pistilo', 'El estilo se asoma por la boca. Abajo, el ovario tiene pelitos.'] }
F.frutos.chicozapote = { tipo: 'Baya', talla: 0.065, w: 0.96, e: 0.9, hunde: 0.03, punta: -0.045, piel: (u, v) => funde(rampa(['#8a6440', '#a37c54', '#8f6b46', '#7a5636'], limita(0.5 + 0.3 * sin(u * TAU * 2 + v * 5) + 0.2 * sin(u * 41) * sin(v * 37))), '#b8996e', 0.4 * pow(0.5 + 0.5 * sin(u * 113 + sin(v * 71) * 3), 3)), dat: [CLASE.piel, 0, 0.08, 0.9], corte: 'largo', capas: [['Piel áspera', 1, ['#7d5a3a', '#94704a']], ['Pulpa dulce, con granitos', 0.96, ['#b06f38', '#d3a067']], ['Centro más claro', { x: 0, y: 0, a: 0.07, b: 0.34 }, ['#dcb480', '#ecd2a6']]], semillas: { en: [[-0.14, 0.05], [0.15, 0.02]], gira: 1.2, a: 0.048, b: 0.13, sale: 0.03, col: '#0f0b09' }, rabo: 0.03, colgante: 0.3 }
F.tallos.chicozapote = A('#dcae90', '#a06248', '#7f4030', 0.72, 34, 0.45)

// ---------- Hule ----------
const HOJA_HULE = { largo: 1, ancho: 0.46, beta: [0.62, 0.6], oreja: 0.05, b0: 0.34, cae: 0.2, onda: 0.012, pliegue: 0.07, col: ['#2f5a2c', '#4f7c3c', '#86a452'], trans: 0.75, brillo: 0.25, peciolo: 0.05, tallito: '#a8a35c' }
// Ramilla con sus hojas colgadas en dos filas.
const cortina = (M, r, { n = 8, largo = 0.46, tierna = false }) => {
  const en = (t) => [0.05 * sin(t * 3 + 0.4), 0.02 + t * 0.62, 0.04 * sin(t * 4)]
  M.tubo([0, 0.3, 0.6, 1].map((t) => [...en(t), mezcla(0.0125, 0.006, t)]), 5, { col: (u, v) => rampa(['#8d8172', '#a88e58'], v), dat: lena })
  for (let i = 0; i < n; i++) {
    const t = mezcla(0.06, 1, i / (n - 1)), s = i % 2 ? 1 : -1, a = s * mezcla(58, 20, t) * RAD * mezcla(0.85, 1.15, r()), l = largo * mezcla(1, 0.74, t) * mezcla(0.86, 1.1, r()), enves = r() < 0.24
    M.con(marco(en(t), [sin(a), cos(a), -0.1 + 0.3 * r()], [s * (0.2 + 0.5 * r()), 0.1, 1], l), () => corazon(M, r, { ...HOJA_HULE, pasos: 9, col: tierna ? ['#65883a', '#86a548', '#adb960'] : enves ? ['#7f9450', '#a3b06a', '#b9b878'] : HOJA_HULE.col }))
  }
}
// Disco de frutitos: conos de cuatro aristas apretados sobre un plato. Cara hacia +Y.
function discoHule(M, r, { n = 26, col = ['#c8321f', '#e2622b', '#ee8a3c'], fino = 1, medio = false, h = 0.3 }) {
  const plato = (v) => [0.44 * pow(sin(PI * 0.5 * v), 0.8), -0.16 * (1 - v * v)], bordes = medio ? [PI, TAU] : [0, TAU]
  M.parche(fino < 0.6 ? 6 : 48, fino < 0.6 ? 1 : 8, (u, v) => { const a = mezcla(...bordes, u), [R, y] = plato(v); return [cos(a) * R, y, sin(a) * R] }, { cierra: !medio, col: '#7d8f4a', dat: piel(0.2) })
  M.parche(fino < 0.6 ? 6 : 48, fino < 0.6 ? 1 : 3, (u, v) => { const a = mezcla(...bordes, u); return [cos(a) * 0.44 * v, 0, sin(a) * 0.44 * v] }, { cierra: !medio, voltea: true, col: '#c9602e', dat: piel(0.3) })
  for (let i = 0; i < n; i++) {
    const q = 0.42 * sqrt((i + 0.35) / n), a = i * DORADO + 0.4, x = cos(a) * q, z = sin(a) * q, w = 0.088 * sqrt(26 / n), l = h * mezcla(1, 0.74, q / 0.42) * mezcla(0.88, 1.1, r()), c = mezcla(0.1, 0.9, r())
    if (medio && z > 0.01) continue
    M.con(coloca([x, -0.01, z], [x * 0.9, 1, z * 0.9], i * 1.7), () => M.parche(fino < 0.6 ? 4 : 24, fino < 0.6 ? 1 : 12, (u, v) => { const g = u * TAU, k = 1 / (pow(pow(abs(cos(g)), 3) + pow(abs(sin(g)), 3), 1 / 3)), R = w * pow(1 - v, 0.62) * (1 + 0.16 * sin(v * PI)) * mezcla(k * 0.86, 1, v * 0.5); return [cos(g) * R, l * v, sin(g) * R] }, { cierra: true, voltea: true, col: (u, v) => rampa(col, limita(c * 0.55 + 0.45 * (1 - v) + 0.1 * cos(u * TAU * 4))), dat: piel(0.5, r()) }))
  }
  if (fino < 0.6) return
  // Escamas verdes que lo rodean por abajo.
  for (let j = 0; j < 3; j++) for (let i = 0; i < 22; i++) { const a = ((i + j * 0.5) / 22) * TAU; if (medio && sin(a) > 0.03) continue; const [R, y] = plato(0.42 + j * 0.25); M.con(marco([cos(a) * R, y - 0.01, sin(a) * R], [cos(a), 0.55 - j * 0.1, sin(a)], [-cos(a) * 0.2, -1, -sin(a) * 0.2]), () => lamina(M, { largo: 0.12, ancho: 0.85, beta: [0.35, 0.8], pasos: 7, cara: 4, cae: -0.4, copa: 0.3, clase: CLASE.piel, trans: 0.1, brillo: 0.1, col: ['#66793c', '#8f9f58', '#a39a5c'] }, r)) }
}
// Lugares sobre las ramas donde cayeron hojas: ahí brotan flores y frutos.
const enRamas = (E, r, n, lo = 0.25, hi = 0.95) => { const T = E.tallos.filter((t) => t.nivel && t.p.length > 2), l = []; for (let i = 0; i < n && T.length; i++) { const t = T[floor(r() * T.length)], x = mezcla(lo, hi, r()) * (t.p.length - 1), j = min(t.p.length - 2, floor(x)), a = t.p[j], b = t.p[j + 1], f = x - j, d = unidad([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), g = r() * TAU, N = normalA(d), B = cruz(d, N), o = suma(N.map((v) => v * cos(g)), B, sin(g)); l.push({ p: suma([0, 1, 2].map((k) => mezcla(a[k], b[k], f)), o, mezcla(a[3], b[3], f)), o }) } return l }
F.formas.hule = {
  alto: 20, semilla: 307, rigidez: 0.011, aire: 9,
  tronco: { radio: 0.34, conicidad: 0.9, curva: 0.03, raiz: { sube: 1.1, fuera: 0.55, lobulos: 6, filo: 1.5 } },
  corteza: { tipo: 'lenticelas', col: ['#c9bda8', '#877b6c', '#a39786'], celdas: 6, talla: 1, liquen: 0.5 },
  // Ramas separadas y casi horizontales, que bajan y vuelven a subir como una S acostada.
  eje: { ramas: 27, base: 0.33, junta: 0.9, angulo: [82, 34], largo: (h) => 0.285 * pow(1 - h, 0.4) * min(1, 0.7 + h * 1.6) + 0.012, cae: 0.46, alza: 0.9, ramillas: 10, ancho: 0.42, abre: 52, desnuda: 0.3, fofo: 0.35, pende: 0.14, robusta: 0.013 },
  hoja: { tipo: 'propia', dibuja: enCarta((M, r) => cortina(M, r, {})), largo: 1, col: HOJA_HULE.col, nervio: '#a88e58', peciolo: 0, sinPeciolo: true },
  ramita: { hojas: 2, laterales: 0, sub: 0, madera: '#8d8172', eje: 0.6, grueso: 0.011, zig: 0.01, arco: 0.1 },
  follaje: { justo: true, carta: 1.12, proporcion: 0.9, cada: 0.56, max: 1350, afuera: 0.15, sube: -0.62, revuelto: 0.55, cuelga: 0.3, mete: 0.04, sombra: 0.42, pasa: [1.15, 1.2, 0.5] },
  caduca: true, otono: ['#b3a04a', '#8f7a38'],
  florece: { dibuja(M, S, r) {
    // Con la flor brota la hoja nueva, tierna y todavía chica.
    M.hecha = false
    enCarta((N, q) => cortina(N, q, { n: 7, largo: 0.38, tierna: true }))(M, null, r)
  } },
  cuerpo(M, r, lod, E) {
    const V = new Malla(), D = new Malla()
    // Bolsitas aplanadas, de cuatro en cuatro.
    for (let i = 0; i < (lod ? 2 : 4); i++) { const a = (i / 4) * TAU + 0.4; V.con(coloca([cos(a) * 0.42, 0.34, sin(a) * 0.42], [cos(a) * 0.6, 1, sin(a) * 0.6], a, [0.4, 0.42, 0.18]), () => V.esfera(1, lod ? 3 : 4, { col: (u, v) => rampa(['#8f9a52', '#c3c07a', '#f0e4b0'], v), dat: piel(0.2) })) }
    discoHule(D, r, { n: [11, 7, 4][lod], fino: 0.3 })
    for (const { p, o } of enRamas(E, r, [190, 90, 0][lod])) brotan(M, 'flor', r, p, V, o, [0.06, 0.07, 0.11][lod] * mezcla(0.8, 1.2, r()))
    for (const { p, o } of enRamas(E, r, [170, 80, 36][lod])) brotan(M, 'fruto', r, p, D, suma(o, [0, -0.2, 0]), [0.12, 0.13, 0.19][lod] * mezcla(0.8, 1.15, r()))
  },
}
F.hojas.hule = { t: 'simple', real: 0.36, dibuja(M, r) {
  corazon(M, r, { ...HOJA_HULE, pasos: 64, cara: 22, cae: 0.12, peciolo: 0.07 })
  // Pelitos dorados del borde.
  const W = (t) => 0.23 * sqrt(pow((pow(t, 0.62) * pow(1 - t, 0.6)) / (pow(0.508, 0.62) * pow(0.492, 0.6)), 2) + pow(0.3 * (1 - suave(0, 0.26, t)), 2))
  for (let i = 0; i < 170; i++) for (const s of [-1, 1]) { const t = mezcla(0.03, 0.97, (i + r() * 0.5) / 170), x = s * W(t), y = 0.07 + t * 0.995 - 0.055 * (1 - suave(0, 0.28, t)), l = 0.016 * (0.7 + 0.6 * r()); M.tubo([[x, y, -0.09 * t * t, 0.0013], [x + s * l, y + l * (t - 0.35), -0.09 * t * t + 0.003, 0.0004]], 3, { col: '#c9b070', dat: tallo() }) }
}, puntos: [['Ápice: punta corta', 0, 1.05], ['Nervio central', 0, 0.55], ['Nervios secundarios, casi rectos', -0.13, 0.75], ['Orilla con pelitos', 0.235, 0.55], ['Base de corazón', -0.06, 0.06], ['Pecíolo muy corto', 0, 0.03]] }
F.flores.hule = { especial: 'bolsita' }
F.anchoFlor.hule = 0.045
F.mira.hule = 32
F.florRara.bolsita = (M, r, abre) => {
  const escama = (p, d, n, k) => M.con(marco(p, d, n), () => lamina(M, { largo: k, ancho: 0.85, beta: [0.38, 0.75], pasos: 8, cara: 5, cae: 0.12, copa: -0.35, clase: CLASE.piel, trans: 0.1, brillo: 0.1, col: ['#7d8a48', '#a8ab66', '#c9bd80'] }, r))
  // Un pedazo de rama con las dos flores sentadas encima.
  M.verticilo = 0
  M.tubo([[-0.62, -0.3, -0.02, 0.1], [-0.2, -0.27, 0, 0.1], [0.25, -0.28, 0, 0.095], [0.62, -0.25, -0.02, 0.085]], 20, { col: (u, v) => rampa(['#6f6456', '#8d8172', '#a89c88'], limita(0.5 + 0.3 * sin(u * 29 + v * 11) + 0.2 * sin(v * 67))), dat: lena })
  // Bolsita masculina: concha de dos tapas llena de estambres.
  const C = [-0.3, -0.19, 0.02], g = mezcla(0.05, 0.5, abre)
  M.tubo([[C[0], C[1] - 0.04, C[2], 0.04], [C[0], C[1] + 0.06, C[2], 0.035]], 10, { col: '#8a8a50', dat: tallo() })
  for (const s of [-1, 1]) {
    M.verticilo = 1
    const en = (u, v) => { const a = (u - 0.5) * PI * 1.25, R = 0.27 * pow(v, 0.8), f = s * (0.02 + g * 0.24 * pow(v, 1.3) + 0.05 * sin(PI * v) * cos(a * 0.7)); return [C[0] + sin(a) * R * 1.05, C[1] + 0.05 + cos(a) * R * 1.12, C[2] + f] }
    M.parche(28, 12, en, { voltea: s < 0, col: (u, v) => rampa(['#8a9450', '#b3b46c', '#d8cf8e'], limita(v + 0.1 * sin(u * 40))), dat: piel(0.15) })
    for (let j = 1; j < 6; j++) for (let i = 0; i < 4 + j * 2; i++) { const u = (i + 0.5) / (4 + j * 2), v = j / 6.2, p = en(u, v), q = en(u, v + 0.1); escama(suma(p, [0, 0, s], 0.006), [q[0] - p[0], q[1] - p[1], q[2] - p[2] + s * 0.012], [0, 0, s], 0.085) }
  }
  M.verticilo = 3
  for (let i = 0; i < 130; i++) { const a = (r() - 0.5) * PI * 1.05, R = mezcla(0.08, 0.3, pow(r(), 0.6)) * mezcla(0.8, 1, abre), z = (r() - 0.5) * 0.2 * g * (R / 0.27) * 1.6, p = [C[0] + sin(a) * R * 0.95, C[1] + 0.06 + cos(a) * R * 1.06, C[2] + z]; M.tubo([[C[0] + sin(a) * R * 0.5, C[1] + 0.06 + cos(a) * R * 0.5, C[2] + z * 0.5, 0.0045], [...p, 0.004]], 4, { col: '#f3ecd0', dat: [CLASE.petalo, 0.5, 0.2, 0.5] }); bola(M, p, [0.012, 0.016, 0.01], rampa(['#ecdca6', '#f6ecc6', '#dcc07a'], r()), { n: 6, dir: [sin(a), cos(a), 0], dat: piel(0.1, r()) }) }
  // Disco femenino: muchas flores en un plato, cada una con su estilo de dos puntas.
  const K = [0.32, -0.16, 0.03]
  M.verticilo = 1
  M.con(coloca(K, [0.1, 1, 0.45]), () => {
    M.torno(40, 8, (v) => [0.255 * pow(sin(PI * 0.5 * mezcla(0.1, 1, v)), 0.8), -0.06 + 0.12 * v], { col: '#8f9a55', dat: piel(0.2) })
    for (let j = 0; j < 3; j++) for (let i = 0; i < 20; i++) { const a = ((i + j * 0.5) / 20) * TAU, R = 0.17 + j * 0.035; escama([cos(a) * R, -0.045 + j * 0.035, sin(a) * R], [cos(a), 0.75, sin(a)], [cos(a) * 0.6, -1, sin(a) * 0.6], 0.1) }
    M.verticilo = 4
    M.parche(40, 4, (u, v) => { const a = u * TAU; return [cos(a) * 0.245 * v, 0.06 + 0.02 * (1 - v * v), sin(a) * 0.245 * v] }, { cierra: true, voltea: true, col: '#b3b864', dat: piel(0.3) })
    for (let i = 0; i < 24; i++) {
      const q = 0.215 * sqrt((i + 0.4) / 24), a = i * DORADO, p = [cos(a) * q, 0.07, sin(a) * q], d = [cos(a) * q * 1.6, 1, sin(a) * q * 1.6]
      M.con(coloca(p, d), () => { M.torno(10, 6, (v) => [0.03 * pow(1 - v * 0.8, 0.6), 0.06 * v], { col: (u, v) => rampa(['#9aa84e', '#c9cc80'], v), dat: piel(0.35) }); for (const s of [-1, 1]) M.tubo([[0, 0.05, 0, 0.009], [s * 0.012, 0.09, 0, 0.0085], [s * mezcla(0.016, 0.05, abre), 0.125, 0.006, 0.003]], 6, { col: '#e3dca6', dat: piel(0.2) }) })
    }
  })
}
F.partesFlor.hule = { 0: ['Rama', 'Las flores brotan de ella, en los meses en que el árbol tira sus hojas.'], 1: ['Escamas verdes', 'Hacen la bolsita y el plato. No hay pétalos.'], 3: ['Bolsita masculina', 'Guarda muchos estambres apretados. Unos insectos diminutos, los trips, entran por el polen.'], 4: ['Disco femenino', 'Son muchas flores juntas. Cada una saca dos puntitas para atrapar polen.'] }
F.frutos.hule = { especial: 'panal', tipo: 'Infrutescencia', talla: 0.065 }
F.frutoRaro.panal = (M, f, r, corte, fino, partes) => {
  // A la izquierda el disco entero, de frente; a la derecha partido, con una semilla en cada frutito.
  M.con(coloca([-0.6, -0.02, 0], [-0.12, 0.55, 1], 0.3), () => discoHule(M, r, {}))
  M.con(coloca([0.58, -0.1, 0], [0.04, 1, 0], 0, 1.1), () => {
    discoHule(M, r, { medio: true })
    M.parche(40, 6, (u, v) => { const x = (u * 2 - 1) * 0.43, h = -0.16 * sqrt(max(0, 1 - pow(x / 0.44, 2))); return [x, mezcla(h, 0.02, v), 0.012] }, { voltea: true, col: (u, v) => rampa(['#a3ad66', '#ecdcae', '#f0b878'], limita(v * 1.1)), dat: piel(0.5) })
    for (let i = 0; i < 6; i++) {
      const x = -0.35 + i * 0.14, l = 0.3 * mezcla(1, 0.76, abs(x) / 0.36), g = x * 1.1, d = [sin(g), cos(g)], n = [d[1], -d[0]]
      M.parche(10, 12, (u, v) => { const w = 0.074 * pow(1 - v, 0.6) * (1 + 0.14 * sin(PI * v)), s = (u * 2 - 1) * w; return [x + d[0] * l * v + n[0] * s, d[1] * l * v + n[1] * s, 0.02] }, { voltea: true, col: (u, v) => rampa(['#f3b070', '#e8823c', '#c8321f'], limita(pow(abs(u * 2 - 1), 3) + v * v * 0.5)), dat: [CLASE.piel, 0.4, 0.6, 0.5] })
      bola(M, [x + d[0] * l * 0.3, d[1] * l * 0.3, 0.026], [0.042, 0.062, 0.024], '#c9b487', { n: 14, dir: [d[0], d[1], 0], dat: piel(0.25) }); bola(M, [x + d[0] * l * 0.3, d[1] * l * 0.3, 0.042], [0.031, 0.049, 0.018], '#f3ead2', { n: 12, dir: [d[0], d[1], 0], dat: piel(0.4) })
    }
  })
  partes.push({ n: 'Cada pico es el fruto de una flor', p: [-0.68, 0.08, 0.3] }, { n: 'Escamas de la base', p: [-1.02, -0.1, 0.02] }, { n: 'Plato carnoso', p: [0.58, -0.19, 0.04] }, { n: 'Semilla con cáscara de papel', p: [0.665, 0.01, 0.07] })
}
F.tallos.hule = { ...A('#f0e8d0', '#d6c7a4', '#dfd0ae', 0.2, 24, 0.45), rot: CENTRO }

// ---------- Palo mulato ----------
// Láminas de corteza que se despegan y enrollan la orilla, como papel.
function laminas(M, r, E, n, lod) {
  const T = E.tallos.filter((t) => t.p[0][3] > 0.05), peso = T.map((t) => t.s[t.s.length - 1] - t.s[0]), total = peso.reduce((a, b) => a + b, 0), R0 = E.tallos[0].p[0][3]
  for (const [q, t] of T.entries()) for (let i = 0, m = round((n * peso[q]) / total); i < m; i++) {
    const x = r() * (t.p.length - 1), j = min(t.p.length - 2, floor(x)), a = t.p[j], b = t.p[j + 1], f = x - j, p = [0, 1, 2].map((k) => mezcla(a[k], b[k], f)), d = unidad([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), N = normalA(d), B = cruz(d, N)
    let R = mezcla(a[3], b[3], f)
    if (R < 0.045) continue
    if (!q) R *= 1 + 0.95 * 0.6 * exp(-p[1] / (R0 * 0.9 * 2.2))
    const g0 = r() * TAU, W = min(2.2, mezcla(0.05, 0.2, r()) / R), H = mezcla(0.05, 0.22, r()) * min(1, R / 0.14), s = r() < 0.5 ? -1 : 1, rizo = mezcla(0.012, 0.055, r() * r()), c = r()
    M.brota(0.35 * r(), 0, p, () => M.parche(lod ? 3 : 5, lod ? 1 : 2, (u, v) => {
      const w = v * 2 - 1, k = u * (1 - 0.18 * sin(v * 9 + c * 9)), e = pow(u, 2.2), g = g0 + s * W * k * (1 - 0.3 * e), h = H * w * (1 - 0.3 * u * u), q2 = R * 1.01 + 0.003 + rizo * e * (1.3 - 0.5 * w * w)
      return [0, 1, 2].map((i) => p[i] + d[i] * h + (N[i] * cos(g) + B[i] * sin(g)) * q2)
    }, { col: (u, v) => rampa([c < 0.3 ? '#7f4a32' : '#96563a', '#b87850', '#dfae86'], limita(pow(u, 1.6) + 0.12 * sin(v * 17))), dat: [CLASE.seco, 0.5, 0.45, r()] }))
  }
}
const FOLIO_PALO = { largo: 0.46, ancho: 0.42, beta: [0.72, 1.3], pasos: 7, cara: 2, cae: 0.4 }
F.formas['palo-mulato'] = {
  alto: 10.5, semilla: 308, rigidez: 0.01, aire: 8.5,
  tronco: { radio: 0.36, punta: 0.014, curva: 0.2, raiz: { sube: 0.9, fuera: 0.6, lobulos: 5, filo: 1.5 } },
  // La capa verde de abajo asoma en manchas donde la roja ya se cayó.
  corteza: { tipo: 'lisa', col: ['#6f4029', '#a5694a', '#bd8763'], talla: 1.1, liquen: 0.06, musgo: '#7c8750', cubre: 0.9 },
  copa: { perfil: 'parasol', radio: 6.4, base: 0.26, lobulos: 15, lobulo: 0.74, chato: 0.56, rota: 0.5, puntos: 1000, finura: 30, inercia: 0.12, sube: 0.1, reparto: 1.95, horqueta: conHorqueta(3, 0.66, 64) },
  hoja: { tipo: 'pinnada', largo: 0.19, foliolos: 3, folio: FOLIO_PALO, abre: 64, col: ['#2b5a28', '#4f8038', '#93ac55'], nervio: '#a8ad66', brillo: 0.75, trans: 0.75, peciolo: 0.3 },
  ramita: { hojas: 25, talla: 0.19, laterales: 5, sub: 1, madera: '#9a5a3e', punta: 0.55, angulo: 78, grueso: 0.017, fino: 0.7, fondo: 1 },
  follaje: { justo: true, carta: 1.2, cada: 0.42, madera: 0.07, max: 1500, sombra: 0.38, revuelto: 0.9 },
  caduca: true, otono: ['#d9b548', '#b8943a'],
  florece: { dibuja(M, S, r) {
    // Panículas crema en la punta y hojas apenas brotando.
    for (const [en, l, ang] of S) {
      const o = en(1), L = mezcla(0.09, 0.14, r()), a = ang + (r() - 0.5) * 0.4, d = [sin(a), cos(a), 0.1]
      M.tubo([[...o, 0.0036], [...suma(o, d, L), 0.0012]], 3, { col: '#a3a860', dat: tallo() })
      for (let i = 0; i < 34; i++) { const t = mezcla(0.15, 1.02, r()), g = r() * TAU, w = L * 0.34 * (1.1 - t); bola(M, suma(suma(o, d, L * t), [cos(g) * w, sin(g) * w * 0.7, sin(g) * w + 0.02]), 0.0052 * mezcla(0.7, 1.2, r()), rampa(['#a9b56c', '#d9d9a8', '#eae7c6', '#c6c47c'], r()), { n: 4, dat: [CLASE.petalo, 0.5, 0.1, r()] }) }
      for (let k = 0; k < 3; k++) { const b = a + [-0.9, 0.8, 0.25][k] * mezcla(0.8, 1.2, r()), t = [0.9, 0.95, 1][k]; M.con(coloca(en(t), [sin(b), cos(b), 0.3 * (k - 1)], r(), mezcla(0.5, 0.72, r())), () => hoja(M, { tipo: 'pinnada', largo: 0.19, foliolos: 3, folio: { ...FOLIO_PALO, ancho: 0.34, cae: 0.7 }, abre: 46, col: ['#6f9038', '#97b04e', '#b0ab5c'], nervio: '#b08a5a', brillo: 0.7, trans: 0.85, peciolo: 0.2 }, r, { fino: 0.6 })) }
    }
  } },
  cuerpo(M, r, lod, E) {
    if (lod < 2) laminas(M, r, E, lod ? 260 : 900, lod)
    const C = ['#7f9448', '#8f4a34', '#a8402c'].map((c) => { const q = new Malla(); for (let i = 0; i < [6, 3, 2][lod]; i++) { const a = i * DORADO, p = [cos(a) * 0.55, -0.35 * i, sin(a) * 0.55]; bola(q, p, [0.34, 0.48, 0.34], c, { n: lod ? 3 : 4, dat: piel(0.35, r()) }) } return q })
    for (const { p } of orilla(E, r, [170, 90, 44][lod], 0.45, 2)) brotan(M, 'fruto', r, p, C[floor(r() * 3)], [(r() - 0.5) * 0.5, 1, (r() - 0.5) * 0.5], [0.05, 0.055, 0.085][lod])
  },
}
F.hojaDelMotor['palo-mulato'] = ['compuesta', 0.26]
F.flores['palo-mulato'] = {
  pie: { largo: 0.3, grueso: 0.022, col: '#a3ab6a' },
  sepalos: { n: 5, largo: 0.12, ancho: 0.8, beta: [0.45, 0.9], abre: 62, radio: 0.05, cae: 0.1, pasos: 7, cara: 4, col: ['#8fa05a', '#c3c88a'], trans: 0.5 },
  petalos: { n: 5, largo: 0.46, ancho: 0.42, beta: [0.55, 0.8], abre: 78, cae: 0.85, caeCerrada: -0.3, radio: 0.05, giro: 36, pasos: 16, cara: 6, copa: -0.15, pinta: pinta({ base: '#cfd39a', punta: '#f3f1d2', garganta: '#a9b56a' }) },
  disco: { radio: 0.1, alto: 0.03, sube: 0.0, n: 40, talla: 0.016, col: ['#c3b95a', '#dccf72'], fondo: '#b3b060', v: 2 },
  estambres: { n: 10, largo: 0.27, abre: [26, 44], radio: 0.085, grueso: 0.0085, curva: 0.05, col: '#f0edcc', antera: { largo: 0.075, grueso: 0.019, col: '#e0bb45' } },
  pistilo: { sube: 0.0, ovario: { r: 0.045, alto: 0.1, col: '#8fa04e' }, largo: 0.03, grueso: 0.016, col: '#a9b56a', estigma: { n: 3, talla: 0.012, largo: 0.025, col: '#c9c07a' } },
}
F.anchoFlor['palo-mulato'] = 0.006
F.mira['palo-mulato'] = 38
F.partesFlor['palo-mulato'] = { 1: ['Cáliz', 'Cinco puntitas muy cortas en la base de la flor.'], 2: ['Cinco pétalos', 'Color crema y con la punta doblada hacia atrás. Así es la flor masculina; la femenina suele tener tres.'], 3: ['Diez estambres', 'El doble que los pétalos. En esta flor son los que trabajan.'], 4: ['Pistilo chiquito', 'En la flor masculina no da fruto. En la femenina es verde y de tres lados.'] }
F.frutos['palo-mulato'] = { tipo: 'Cápsula de tres tapas', talla: 0.013, w: 0.8, e: 0.86, n: 3, hondo: 0.13, punta: -0.05, piel: (u, v) => funde(rampa(['#8a8a46', '#9a5a3a', '#8f4a34', '#a8583a'], limita(0.25 + v * 0.35 + 0.3 * sin(u * TAU + 1) + 0.1 * sin(u * 43) * sin(v * 31))), '#4f281c', 0.75 * pow(1 - abs(sin(u * PI * 3)), 16)), dat: piel(0.45, 0.9), corte: 'ancho', capas: [['Tapa carnosa: son tres', 1, ['#8f4a34', '#c98a68']], ['Arilo: la cubierta roja', 0.72, ['#b3221a', '#d8402e']], ['Hueso de tres esquinas', 0.56, ['#d9c79c', '#efe4c8']], ['Semilla', 0.34, ['#f3ecd2', '#faf6e6']]], rabo: 0.03, colgante: 0.24 }
F.tallos['palo-mulato'] = { ...A('#f3ead4', '#dccba6', '#e3d5b2', 0.2, 20, 0.45), rot: CENTRO }

export default F

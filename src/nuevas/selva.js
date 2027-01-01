// Plantas de la selva: monstera, heliconia, pitahaya, papaya, árbol del viajero y aro gigante. Medidas en metros.
import { CLASE, DORADO, PI, RAD, TAU, Malla, abs, coloca, cos, cruz, exp, floor, funde, largo, limita, max, mezcla, min, normalA, pow, punto, rampa, resta, round, semilla, sign, sin, sqrt, suave, suma, unidad } from '../vivo/base.js'
import { dibujaFlor, dibujaFruto, tallo } from '../vivo/piezas.js'
import { ESPECIAL } from '../vivo/fruto.js'
import { pinta } from '../vivo/flor.js'
import { C, H } from '../tocon.js'

// La lámina del fruto solo parte a la mitad cinco dibujos propios; uno de ellos es «pina». Por ahí entran los de este grupo.
const pinaDeSiempre = ESPECIAL.pina
ESPECIAL.pina = (M, f, ...q) => (f.dibuja ? f.dibuja(M, f, ...q) : pinaDeSiempre(M, f, ...q))

// ---------- Ruido suave en tres dimensiones ----------
const azar = (i, j, k) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296 }
const ruido = (x, y, z) => {
  const i = floor(x), j = floor(y), k = floor(z), s = (t) => t * t * (3 - 2 * t), a = s(x - i), b = s(y - j), c = s(z - k), f = (p, q) => mezcla(azar(i, j + p, k + q), azar(i + 1, j + p, k + q), a)
  return mezcla(mezcla(f(0, 0), f(1, 0), b), mezcla(f(0, 1), f(1, 1), b), c)
}
const nube = (x, y, z) => ruido(x, y, z) * 0.6 + ruido(x * 2.3 + 9, y * 2.3, z * 2.3) * 0.28 + ruido(x * 5.1, y * 5.1 + 5, z * 5.1) * 0.12
const frac = (x) => x - floor(x)

// ---------- Utilería ----------
// Curva suave que pasa por todos los puntos de una lista.
function pasa(P, t) {
  const n = P.length - 1, x = limita(t) * n, i = min(n - 1, floor(x)), f = x - i, a = P[max(0, i - 1)], b = P[i], c = P[i + 1], d = P[min(n, i + 2)]
  return b.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f))
}
const curva = (P, n) => Array.from({ length: n + 1 }, (_, i) => pasa(P, i / n))
// Marco con +Y hacia d, y +Z lo más cerca posible de n.
function marco(p, d, n, k = 1) {
  const y = unidad(d), x = unidad(cruz(y, n)), z = cruz(x, y), m = coloca([0, 0, 0])
  return m.set(x[0] * k, y[0] * k, z[0] * k, p[0], x[1] * k, y[1] * k, z[1] * k, p[1], x[2] * k, y[2] * k, z[2] * k, p[2], 0, 0, 0, 1)
}
const gira2 = (a) => [cos(a), 0, sin(a)]
// Una planta entera hecha de volumen en todos sus niveles. En la lámina se dibuja por «mata», que señala cada parte por su tejido.
// dibuja(M, r, lod, pon): pon('flor' | 'fruto' | 0 a 1, azar, punto, f) decide si la pieza se ve en esa época.
const entera = (alto, sem, dibuja, resto = {}) => ({
  alto, semilla: sem, rigidez: 0.004, detalle: 2.6, hoja: {}, florece: true, fructifica: true, angosta: 0.03,
  mata: {
    n: 1, radio: 0, alto, ancho: 0.5, abre: 0, dibujos: 1, desde: 9,
    dibuja(M, r, i, flor, fruto) {
      // Nunca se ve como carta: al hornear basta un hilo.
      if (M.m.elements[5] < 1.01) return M.tubo([[0, 0, 0, 0.01], [0, 1, 0, 0.01]], 3, { col: '#4a7034' })
      M.con(coloca([0, 0, 0], [0, 1, 0], 0, 1 / alto), () => dibuja(M, r, 0, (cual, az, p, f) => (cual === 'flor' ? flor : cual === 'fruto' ? fruto : 1) && f()))
    },
  },
  cuerpo: (M, r, lod) => dibuja(M, r, lod, (...q) => M.brota(...q)),
  ...resto,
})
// Flor con piezas propias que sí se abre y se desarma: dibuja(M, abre 0 a 1, r, fino) pone M.verticilo en cada pieza.
const propia = (dibuja) => ({ n: 1, suelto: 0, baila: 0, tuerce: 0, abre: 0, cierra: 0, radio: 0, caeCerrada: 0, cae: 1, forma(M, h, r, { fino = 1 } = {}) { const v = M.verticilo; M.con(coloca([0, 0, 0], [0, 1, 0], PI / 2), () => dibuja(M, h.cae, r, fino)); M.verticilo = v } })
const hecha = new Map()
// Copia ya armada de una flor o un fruto, con tantas caras como pida la distancia.
const copia = (id, lod, fruto, i = 0) => {
  const k = id + lod + fruto + i
  if (!hecha.has(k)) { const M = new Malla(); fruto ? dibujaFruto(M, id, semilla(7 + i), { fino: [0.62, 0.4, 0.26][lod] }) : dibujaFlor(M, id, semilla(7 + i), { sinPie: true, fino: [0.62, 0.4, 0.26][lod] }); hecha.set(k, M) }
  return hecha.get(k)
}
// Tronco viejo que sirve de apoyo: corteza con surcos, musgo del lado húmedo y la punta rota.
function apoyo(M, r, lod, { alto, radio, punta = 0.8, col = ['#2b2118', '#57473a', '#85725c', '#a8967c'], musgo = '#5d6b35', curva: cu = 0.05 }) {
  const nv = [34, 14, 6][lod], nu = [34, 16, 8][lod], f = r() * 9, g = r() * TAU, eje = (v) => [cu * sin(v * 2.6 + f), v * alto, cu * cos(v * 2.1 + f) - cu * cos(f)]
  const R = (a, v) => {
    const y = v * alto, x = cos(a) * 1.6, z = sin(a) * 1.6, s = 1 - abs(2 * nube(x * 2.2 + f, y * 1.5, z * 2.2) - 1)
    return radio * mezcla(1, punta, v) * (1 + 0.55 * exp(-y * 4.5) * (0.6 + 0.4 * sin(a * 4 + f)) + 0.16 * (nube(x, y * 1.1, z + f) - 0.5) - (lod ? 0.05 : 0.14) * pow(s, 5)) * (1 - 0.12 * suave(0.9, 1, v))
  }
  // El último anillo cierra la punta: madera quebrada, no un pico.
  M.parche(nu, nv + 1, (u, w) => { const tapa = w > 0.999, v = min(1, (w * (nv + 1)) / nv), a = u * TAU, c = eje(v), q = tapa ? 0 : R(a, v), roto = v > 0.999 ? (nube(cos(a) * 2 + f, 3, sin(a) * 2) - 0.5) * radio * (tapa ? 0 : 2.4) - (tapa ? radio * 0.4 : 0) : 0; return [c[0] + cos(a) * q, c[1] + roto - (v ? 0 : 0.12), c[2] + sin(a) * q] }, {
    cierra: true, voltea: true, dat: [CLASE.seco, 0, 0.1, f / 9], uv: (u, v) => [u * 4, v * alto * 1.6],
    col: (u, w) => { if (w > 0.999) return rampa(col, 0.25); const v = min(1, (w * (nv + 1)) / nv), a = u * TAU, y = v * alto, t = nube(cos(a) * 3.5 + f, y * 2.2, sin(a) * 3.5), s = R(a, min(v, 0.99)) / (radio * mezcla(1, punta, v)); return funde(rampa(col, limita(0.9 * t + 1.6 * (s - 1.02) + 0.05)), musgo, 0.62 * suave(0.42, 0.66, nube(cos(a) * 1.3, y * 0.9 + f, sin(a) * 1.3) + 0.14 * cos(a - g) - 0.05 * y)) },
  })
  return { en: (a, y, fuera = 0) => { const v = limita(y / alto), c = eje(v), q = R(a, v) + fuera; return [c[0] + cos(a) * q, y, c[2] + sin(a) * q] } }
}

// ---------- Monstera ----------
// Media silueta, del seno de la base a la punta. Cada dedo es una tira que nace en el nervio central:
// donde dos tiras vecinas se separan queda un hoyo, y si ya no se vuelven a juntar, un corte.
const ORILLA = [[0.015, 0.0], [0.06, -0.11], [0.19, -0.18], [0.35, -0.14], [0.475, 0.01], [0.52, 0.2], [0.5, 0.41], [0.425, 0.62], [0.3, 0.8], [0.14, 0.935], [0, 1.03]],
  PARTE = [0, 0.13, 0.25, 0.37, 0.485, 0.6, 0.72, 0.85, 1], NACE = [0, 0.012, 0.05, 0.14, 0.27, 0.41, 0.56, 0.73, 1.03],
  PASOS = [[0, 0.07, 0.11, 0.14, 0.18, 0.22, 0.25, 0.31, 0.38, 0.45, 0.53, 0.62, 0.72, 0.82, 0.9, 0.96, 1], [0, 0.1, 0.17, 0.25, 0.4, 0.55, 0.78, 0.94, 1], [0, 0.42, 0.62, 1]]
function hojaMonstera(M, r, lod, { edad = 1, fino = 0, trans = 0.5, tonos = ['#25441c', '#456e2c'] } = {}) {
  const U = PASOS[lod], nu = U.length - 1, nv = fino || [2, 1, 1][lod], az = r(), caida = mezcla(0.1, 0.26, r()), vuelo = mezcla(0.1, 0.3, r()), onda = r() * 9
  const P = (s, u, b) => {
    const k = limita(b) * 8, i = min(7, floor(k)), nace = PARTE.findIndex((x) => x >= b - 1e-6), j = max(1, nace), y0 = mezcla(NACE[j - 1], NACE[j], limita((b - PARTE[j - 1]) / (PARTE[j] - PARTE[j - 1]))), c = pasa(ORILLA, b), m = [c[0] * 0.52, mezcla(y0, c[1], 0.5) - 0.055 * sin(PI * limita(b * 1.1))], q = 1 - u
    return [s * (2 * u * q * m[0] + u * u * c[0]), q * q * y0 + 2 * u * q * m[1] + u * u * c[1]]
  }
  for (const s of [-1, 1]) {
    const cortes = PARTE.map((_, k) => ({ f: k < 4 ? 0.62 : 1, uc: k > 1 && k < 8 && edad > 0.55 && r() < [0, 0, 0.4, 0.95, 0.95, 0.95, 0.9, 0.45][k] ? mezcla(0.34, 0.56, r()) + (1 - edad) * 0.3 : 9, g: mezcla(0.019, 0.029, r()), h: k > 1 && k < 8 && edad > 0.75 && r() < 0.8 ? mezcla(0.014, 0.027, r()) : 0, h2: r() < 0.3 ? 0.016 : 0 }))
    const hueco = (k, u) => {
      const c = cortes[k]
      if (!k || k === 8) return 0
      let g = c.uc < 1 ? c.f * c.g * pow(limita((u - c.uc) / 0.2), 0.55) * (1 - 0.3 * suave(0.6, 0.95, u)) + 0.014 * pow(suave(0.84, 1, u), 2) : 0
      if (c.h && lod < 2) g = max(g, c.h * sqrt(max(0, 1 - pow((u - 0.18) / (lod ? 0.075 : 0.07), 2))))
      if (c.uc > 1 && c.h2 && edad > 0.8 && !lod) g = max(g, c.h2 * sqrt(max(0, 1 - pow((u - 0.45) / 0.09, 2))))
      return g
    }
    for (let k = 0; k < 8; k++) {
      const tw = (r() - 0.5) * 0.09 * edad, ca = r() * 0.06 * edad, t0 = r()
      M.parche(nu, nv, (i, v) => {
        const u = U[round(i * nu)], b = mezcla(PARTE[k] + hueco(k, u), PARTE[k + 1] - hueco(k + 1, u), v), [x, y] = P(s, u, b)
        return [x, y, 0.13 * abs(x) - (0.3 + vuelo) * x * x - caida * y * abs(y) + 0.02 * sin(PI * v) * suave(0, 0.25, u) * (nv > 1 ? 1 : 0) + (v - 0.5) * tw * u * u - ca * u * u + 0.012 * sin(u * 5 + k * 2 + onda) * u]
      }, {
        voltea: s < 0, dat: [CLASE.hoja, trans, 0.85, t0], uv: (i, v) => [v, 0.12 + 0.8 * U[round(i * nu)]],
        col: (i, v) => { const u = U[round(i * nu)]; return funde(rampa(tonos, limita(0.15 + 0.5 * az + 0.35 * t0 * (0.4 + u))), '#8fb267', 0.3 * exp(-u * 16)) },
      })
    }
  }
  if (lod < 2) M.tubo((lod ? [0, 0.4, 1] : [0, 0.12, 0.3, 0.5, 0.7, 0.88, 1]).map((t) => [0, t * 1.02, 0.005 - caida * t * t * 1.04, mezcla(0.0125, 0.002, t)]), lod ? 3 : 5, { col: (u, v) => rampa(['#9dbb78', '#86aa62'], v), dat: [CLASE.tallo, 0.3, 0.5, 0.5] })
}
// De la altura del nudo sale el pecíolo; al final tiene un codo que pone la hoja de cara a la luz.
function ramaMonstera(M, r, lod, o, fuera, lado, { L, pec, edad = 1, tonos }) {
  const arriba = mezcla(0.12, 0.42, r()), q = suma(suma(suma(o, fuera, pec * 0.7), lado, pec * mezcla(0.45, 0.75, r())), [0, 1, 0], pec * arriba), c = suma(suma(suma(o, fuera, pec * 0.3), lado, pec * 0.22), [0, 1, 0], pec * (arriba + 0.18))
  const n = unidad(suma(suma(suma([0, 0, 0], fuera, 0.7), [0, 1, 0], mezcla(0.6, 1.25, r())), lado, mezcla(0.0, 0.55, r()))), d = suma(suma(suma([0, 0, 0], lado, mezcla(0.3, 0.9, r())), fuera, 0.55), [0, 1, 0], -mezcla(0.35, 0.85, r())), y = unidad(suma(d, n, -punto(d, n)))
  const fin = suma(suma(q, y, 0.03), n, -0.012)
  M.tubo(lod > 1 ? [[...o, 0.01], [...c, 0.009], [...fin, 0.008]] : [...curva([[...o, 0.014], [...c, 0.0095], [...suma(q, n, -0.03), 0.0085]], lod ? 3 : 6), [...suma(q, y, 0.004), 0.0115], [...fin, 0.008]], [6, 4, 3][lod], { col: (u, v) => rampa(['#4f7a3a', '#6d9a4c', '#8ab061'], v), dat: [CLASE.tallo, 0.15, 0.5, r()] })
  M.con(marco(fin, y, n, L), () => hojaMonstera(M, r, lod, { edad, tonos }))
}
function monstera(M, r, lod, pon) {
  const alto = 3.1, T = apoyo(M, r, lod, { alto, radio: 0.17, punta: 0.8 })
  // Dos guías trepan por lados distintos: la planta se ve llena desde cualquier lugar.
  for (const [a0, y0, y1, n, vira] of [[1.35, 0.05, 3.5, 16, 0.55], [4.55, 0.05, 3.15, 13, -0.5]]) {
    const A = (y) => a0 + vira * sin(y * 0.9 + a0), nudo = (y) => { const t = suave(alto - 0.15, alto + 0.25, y), p = T.en(A(y), min(y, alto - 0.05), 0.026); return [p[0] * (1 - 0.5 * t), y, p[2] * (1 - 0.5 * t)] }, m = lod ? [0, 14, 7][lod] : n * 5
    M.tubo(Array.from({ length: m + 1 }, (_, i) => { const t = i / m; return [...nudo(mezcla(y0, y1, t)), mezcla(0.03, 0.021, t) * (lod ? 1 : 1 + 0.13 * pow(abs(cos(t * m * PI / 2.5)), 6))] }), [9, 5, 3][lod], { col: (u, v) => funde(rampa(['#6f6a45', '#557a3c', '#5f8f42'], v), '#a1916a', lod ? 0.1 : 0.75 * pow(abs(cos(v * m * PI / 2.5)), 8)), dat: [CLASE.tallo, 0.1, 0.45, r()] })
    for (let i = 0; i < n; i++) {
      const t = (i + 0.35 + 0.4 * r()) / n, y = mezcla(y0, y1, pow(t, 0.9)), a = A(y), o = nudo(y), fuera = gira2(a), s = i % 2 ? 1 : -1, lado = [-sin(a) * s, 0, cos(a) * s], chica = suave(0, 0.32, t), nueva = suave(0.82, 1, t)
      // Abajo quedan las hojas enteras de cuando era joven; arriba, las grandes y recortadas.
      ramaMonstera(M, r, lod, o, fuera, lado, { L: (lod > 1 ? 1.12 : 1) * mezcla(0.22, 0.6, chica) * mezcla(0.86, 1.14, r()) * (1 - 0.3 * nueva), pec: mezcla(0.16, 0.5, chica) * mezcla(0.8, 1.2, r()) * (1 - 0.35 * nueva), edad: mezcla(0.3, 1, suave(0.05, 0.28, t)), tonos: nueva > 0.75 ? ['#4f7d33', '#7ba547'] : t < 0.2 ? ['#35592a', '#557f3c'] : undefined })
      if (lod > 1) continue
      // Raíces que abrazan el tronco.
      for (let k = 0; k < (lod ? 1 : 2); k++) if (r() < 0.75) { const g = (k ? 1 : -1) * mezcla(0.9, 2.1, r()), ba = mezcla(0.05, 0.3, r()); M.tubo(Array.from({ length: lod ? 4 : 9 }, (_, j, q = lod ? 3 : 8) => [...T.en(a + (g * j) / q, max(0.02, y - ba * pow(j / q, 1.4) + 0.015 * sin(j * 1.7 + i)), 0.006), 0.0065 * (1 - 0.6 * (j / q))]), lod ? 3 : 5, { col: (u, v) => rampa(['#8a6c4c', '#6a4f36'], v), dat: [CLASE.seco, 0, 0.2, r()] }) }
      // Otras cuelgan como cuerdas hasta el suelo.
      if (i > 2 && i % 3 === (n > 14 ? 0 : 1)) {
        const p = suma(o, suma(fuera.map((x) => x * 0.16), lado, mezcla(-0.05, 0.2, r()) * (r() < 0.5 ? -1 : 1))), baja = r() < 0.6 ? 0 : mezcla(0.3, 0.8, r()) * y, f = r() * 9, l = [[...o, 0.006], [...suma(p, [0, 1, 0], -0.05), 0.0062]]
        for (let j = 1; j <= (lod ? 3 : 7); j++) { const q = j / (lod ? 3 : 7); l.push([p[0] + 0.035 * sin(q * 5 + f), mezcla(p[1] - 0.05, baja, q), p[2] + 0.035 * cos(q * 4 + f), 0.0062 * (1 - 0.3 * q)]) }
        M.tubo(l, lod ? 3 : 5, { col: (u, v) => rampa(['#7a5c40', '#94765a', '#6a4f38'], frac(v * 2.3)), dat: [CLASE.seco, 0, 0.2, r()] })
      }
    }
    // Ramos y mazorcas: salen de las axilas de arriba, medio escondidos entre las hojas.
    const axila = (t, az, cual, k, abre) => {
      const y = mezcla(y0, y1, t), a = A(y) + az, o = nudo(y), d = unidad([cos(a) * 0.75, 0.9, sin(a) * 0.75]), e = suma(o, d, 0.2), id = 'monstera'
      pon(cual, r() * 0.9, o, () => {
        M.tubo([[...o, 0.011], [...suma(suma(o, gira2(a), 0.1), [0, 1, 0], 0.06), 0.0105], [...e, 0.012]], lod ? 4 : 7, { col: '#6f9a4c', dat: tallo() })
        if (cual === 'flor') M.pega(copia(id, lod, 0), marco(e, suma(d, [0, 1, 0], 0.5), gira2(a + 0.3), k))
        else if (lod > 1) M.con(marco(e, d, gira2(a), k), () => M.torno(5, 3, (v) => [0.13 * sin(PI * mezcla(0.15, 0.95, v)), v], { col: '#5f8a3c', dat: tallo() }))
        else M.pega(copia(id, lod, 1), marco(suma(e, unidad(suma(d, [0, 1, 0], 0.5)), k * 0.46), suma(d, [0, 1, 0], 0.5), gira2(a), k))
      })
    }
    axila(0.62, 0.35, 'flor', 0.17); axila(0.8, -0.3, 'flor', 0.19); axila(0.5, -0.45, 'fruto', 0.2); if (n > 11) { axila(0.71, 0.5, 'fruto', 0.22); axila(0.93, 0.2, 'flor', 0.18) }
  }
}
// Ramo: la espata es una sola hoja crema y las flores van apretadas en la espiga.
const florMonstera = propia((M, abre, r, fino) => {
  const fina = fino > 0.9, A = mezcla(3.0, 1.62, suave(0, 1, abre)), nu = fino < 0.5 ? 10 : fina ? 36 : 18, nv = fino < 0.5 ? 9 : fina ? 30 : 15
  M.verticilo = 2
  for (const cara of fina ? [0, 1] : [0]) M.parche(nu, nv, (u, v) => {
    const s = u * 2 - 1, W = mezcla(0.13, 0.4, suave(0, 1, abre)) * pow(sin(PI * pow(mezcla(0.004, 0.995, v), 0.8)), 0.72) + 0.02 * (1 - v), a = s * min(PI, A * (1 - 0.35 * pow(v, 5)) * (1 + 0.9 * exp(-v * 9))), g = cara * -0.014, h = 0.02 * sin(v * 9 + s * 3) * abs(s) * abre
    return [sin(a) * (W + g) * (1 + 0.1 * abre), v * 1.24 - 0.04 * abre * s * s * (1 - v), 0.07 * abre - cos(a) * (W * mezcla(0.85, 0.6, abre) + g) + 0.16 * pow(v, 4) * (1 - abre * 0.3) + h - 0.1 * abre * v * v]
  }, { voltea: !cara, dat: [CLASE.petalo, 0.45, 0.4, 0.3], col: (u, v) => funde(rampa(cara ? ['#ecead2', '#faf7ea', '#f9f6e8'] : ['#d3d9b0', '#f3efd9', '#f6f2e0'], limita(v * 1.5)), '#b9c48a', 0.3 * pow(v, 9) + 0.18 * pow(abs(u * 2 - 1), 14)) })
  M.verticilo = 4
  const R = 0.094, alto = 0.84, y0 = 0.07, radio = (v) => R * mezcla(0.9, 1, suave(0, 0.3, v)) * sqrt(max(0.02, 1 - pow(limita((v - 0.62) / 0.385), 2.2)))
  M.torno(fina ? 24 : 12, fina ? 14 : 8, (v) => [radio(v) * (fina ? 0.95 : 1.05), y0 + v * alto], { col: fina ? '#b9b27c' : (u, v) => funde('#e9dfac', '#c3ba7c', 0.5 + 0.5 * sin(u * TAU * 12 + floor(v * 9) * PI)), dat: [fina ? CLASE.piel : CLASE.polen, 0.1, 0.25, 0.5] })
  if (fina) {
    const filas = 21, por = 13
    for (let j = 0; j < filas; j++) for (let i = 0; i < por; i++) {
      const v = (j + 0.5) / filas, a = ((i + (j % 2) / 2) / por) * TAU, q = radio(v), t = (TAU * q) / por, p = [cos(a) * q, y0 + v * alto, sin(a) * q]
      M.verticilo = 4
      // Pistilo plano de seis lados, con una raya al centro.
      M.con(coloca(p, [cos(a), 0.05, sin(a)], 0, 1), () => {
        M.parche(6, 3, (u, w) => { const b = u * TAU + PI / 6, k = [0.56, 0.5, 0.36, 0][round(w * 3)] * t, h = [-0.01, 0.007, 0.012, 0.012][round(w * 3)]; return [cos(b) * k * 1.02, h, sin(b) * k * 1.12] }, { cierra: true, voltea: true, col: (u, w) => rampa(['#a9a566', '#e2d79c', '#efe6b8', '#efe6b8'], w), dat: [CLASE.piel, 0.15, 0.4, r()] })
        M.tubo([[0, 0.0125, -t * 0.2, 0.0022], [0, 0.0145, 0, 0.0032], [0, 0.0125, t * 0.2, 0.0022]], 3, { col: '#9a8a4a', dat: [CLASE.piel, 0, 0.6, 0.5] })
        M.verticilo = 3
        // Cuatro estambres asoman entre pistilo y pistilo.
        if (v < 0.95) for (let k = 0; k < 4; k++) { const b = k * (PI / 2) + PI / 4, l = 0.006 + 0.012 * abre * (j < 15 ? 1 : 0.4); M.tubo([[cos(b) * t * 0.5, 0.002, sin(b) * t * 0.56, 0.0028], [cos(b) * t * 0.52, 0.004 + l, sin(b) * t * 0.58, 0.0044], [cos(b) * t * 0.52, 0.009 + l, sin(b) * t * 0.58, 0.0012]], 3, { col: '#f6e59a', dat: [CLASE.polen, 0.1, 0.2, r()] }) }
      })
    }
  }
})
// Mazorca verde: placas de seis lados que se caen de abajo hacia arriba.
function frutoMonstera(M, f, r, corte, fino, partes) {
  const alto = 1, R = (v) => 0.145 * pow(sin(PI * mezcla(0.12, 0.965, v)), 0.34) * mezcla(1.06, 0.9, v), fina = fino > 0.9, filas = fina ? 20 : fino > 0.5 ? 13 : 7, por = fina ? 13 : fino > 0.5 ? 10 : 7, suelto = 0.34
  const nu = fina ? 30 : por
  M.parche(corte ? nu >> 1 : nu, fina ? 24 : 6, (u, v) => { const a = corte ? PI + u * PI : u * TAU, q = R(v) * 0.9; return [cos(a) * q, -0.5 + v * alto, sin(a) * q] }, { cierra: !corte, voltea: true, col: (u, v) => funde('#f6efd8', '#8a9a5a', suave(suelto - 0.02, suelto + 0.03, v)), dat: [CLASE.piel, 0.4, 0.5, 0.5] })
  // Cara del corte: gajos de pulpa apretados alrededor de un eje duro.
  if (corte) {
    M.parche(60, 90, (u, v) => { const x = u * 2 - 1; return [x * R(v) * 1.0, -0.5 + v * alto, 0.002] }, { voltea: true, dat: [CLASE.piel, 0.35, 0.6, 0.4], col: (u, v) => {
      const x = abs(u * 2 - 1), e = frac(v * filas * 1.0 + 0.16 * x), pared = suave(0.1, 0.02, min(e, 1 - e)), verde = suave(suelto - 0.02, suelto + 0.06, v)
      if (x < 0.36) return funde(funde('#e3d9ac', '#cdbf86', 0.5 + 0.5 * sin(u * 190 + sin(v * 40))), '#b9ac74', suave(0.3, 0.36, x))
      const pulpa = funde(rampa(['#f1e8c4', '#faf5e3', '#f7f1da'], (x - 0.36) / 0.5), '#cfc08a', pared * 0.8)
      return funde(pulpa, rampa(['#dfe2b4', '#9cb56c', '#4f7f42'], (x - 0.55) / 0.42), verde * suave(0.55, 0.9, x))
    } })
    partes.push({ n: 'Eje duro: no se come', p: [0.02, 0.1, 0.01] })
  }
  for (let j = 0; j < filas; j++) for (let i = 0; i < por; i++) {
    const v = (j + 0.5) / filas, a = ((i + (j % 2) / 2) / por) * TAU, q = R(v), t = (TAU * q) / por, h = (alto / filas) * 0.62, cae = v < suelto + 0.05 * sin(a * 2 + 1)
    if (corte && sin(a) > 0.05) continue
    if (cae && fino < 0.5) continue
    M.con(coloca([cos(a) * q * 0.9, -0.5 + v * alto, sin(a) * q * 0.9], [cos(a), 0, sin(a)], 0, 1), () => {
      // El eje local +Y mira hacia afuera: se busca cuál de los otros dos corre a lo largo de la mazorca.
      const pz = (k, y) => (u, w) => { const b = u * TAU + PI / 6, c = k[round(w * (k.length - 1))], e = [cos(b) * t * 0.58 * c, y[round(w * (y.length - 1))], sin(b) * h * 1.12 * c]; return e }
      if (cae) return M.parche(6, 2, pz([1, 0.8, 0], [0, q * 0.13, q * 0.16]), { cierra: true, voltea: true, col: funde('#f8f1da', '#e9dcae', r() * 0.6), dat: [CLASE.piel, 0.5, 0.7, r()] })
      const c = funde(rampa(['#9fb35a', '#6b9650', '#5a8a4a', '#54824a'], limita((v - suelto) * 1.5)), '#3f6a38', r() * 0.3)
      M.parche(6, 3, pz([0.99, 0.97, 0.7, 0], [0, q * 0.2, q * 0.27, q * 0.28]), { cierra: true, voltea: true, col: (u, w) => (w < 0.4 ? funde(c, '#2f4a26', 0.5) : funde(c, '#c9d69a', 0.16 * w)), dat: [CLASE.piel, 0.1, 0.5, r()] })
      if (fina) M.tubo([[0, q * 0.285, -h * 0.25, 0.002], [0, q * 0.29, 0, 0.0035], [0, q * 0.285, h * 0.25, 0.002]], 3, { col: '#4a4a2c', dat: [CLASE.piel, 0, 0.3, 0.5] })
    })
  }
  M.tubo([[0, -0.5, 0, 0.05], [0, -0.6, 0, 0.05], [0.012, -0.78, 0, 0.046]], 10, { col: '#6f9450', dat: tallo() })
  partes.push({ n: 'Escama: se cae al madurar', p: [-R(0.7) * 1.05, 0.2, corte ? 0 : 0.05] }, { n: 'Pulpa madura', p: [R(0.16) * 0.62, -0.33, corte ? 0.01 : 0.12] })
}

// ---------- Hojas largas de nervios paralelos (heliconia y árbol del viajero) ----------
// Nace en p, inclinada «ang» radianes desde la vertical hacia «hacia», y cae «cae» radianes hasta la punta.
// La lámina se dibuja por tiras: donde el viento la rasgó, cada tira cuelga a su modo.
function hojaLarga(M, r, lod, { p, hacia, ang, cae, largo: L, ancho: W, pec, grueso = 0.009, rasga = 3, rota = 0, venas = 5, tonos, nervio = ['#9db86a', '#c3d492'], pie = nervio, trans = 0.6, brillo = 0.5, seca = 0, peso = 0, copa = 0.3, fino = 1, curva: cu = 1.5 }) {
  if (seca > 0.7) { trans = 0.15; brillo = 0.1 }
  const N = 26, T = pec + L, lat = [-hacia[2], 0, hacia[0]], E = [[p, ang]]
  for (let i = 1; i <= N; i++) { const t = (i - 0.5) / N, g = ang + cae * pow(t, cu), q = E[i - 1][0]; E.push([suma(suma(q, hacia, (sin(g) * T) / N), [0, 1, 0], (cos(g) * T) / N), ang + cae * pow(i / N, cu)]) }
  const en = (t) => { const x = limita(t) * N, i = min(N - 1, floor(x)), f = x - i, a = E[i], b = E[i + 1], g = mezcla(a[1], b[1], f), n = suma([0, sin(g), 0], hacia, -cos(g)); return { p: [0, 1, 2].map((k) => mezcla(a[0][k], b[0][k], f)), s: suma(lat.map((x) => x * cos(rota)), n, sin(rota)), n: suma(n.map((x) => x * cos(rota)), lat, -sin(rota)) } }
  const t0 = pec / T, pasos = round([20, 8, 4][lod] * fino), nu = [3, 2, 1][lod] + (fino > 1 ? 2 : 0), az = r(), onda = r() * 9
  const w = (s) => W * 0.5 * pow(limita(s / 0.16), 0.5) * pow(max(0, 1 - pow(limita((s - 0.45) / 0.56), 2.6)), 0.62)
  for (const lado of [-1, 1]) {
    const q = lod > 1 ? 0 : round(rasga * mezcla(0.4, 1.5, r())), B = [0]
    for (let i = 0; i < q; i++) B.push(mezcla(0.1, 0.94, (i + r()) / q))
    B.push(1)
    for (let k = 0; k < B.length - 1; k++) {
      const a = B[k], b = B[k + 1], m = max(1, round(pasos * (b - a))), baja = mezcla(0.1, 0.85, r()) * (q ? 1 : 0.4), g = q ? mezcla(0.004, 0.018, r()) : 0, tz = r(), vira = (r() - 0.5) * 0.05 * (q ? 1 : 0)
      M.parche(nu, m, (u, v) => {
        const c = g * pow(u, 1.4), s = mezcla(a + (k ? c : 0), b - (b < 1 ? c : 0), v) + vira * u * u, e = en(t0 + (1 - t0) * limita(s)), x = w(limita(s)) * u, f = copa - baja * u - 0.1 * sin(s * 11 + onda) * u
        const q0 = suma(suma(e.p, e.s, lado * x * cos(f)), e.n, x * sin(f) + 0.002)
        return [q0[0], q0[1] - peso * x * u * baja, q0[2]]
      }, {
        voltea: lado > 0, dat: [CLASE.paralela, trans, brillo, tz], uv: (u, v) => [1.1 + mezcla(a, b, v) * venas + u * 0.12, u],
        col: (u, v) => { const s = mezcla(a, b, v), orilla = suave(0.86, 1, u) * suave(0.35, 0.75, ruido(s * 9, tz * 9, lado + 2)); return funde(rampa(tonos, limita(0.5 * az + 0.25 * tz + 0.25 * s + 0.1 * u)), seca > 0.7 ? '#6f5a42' : '#a08a52', limita(seca * (0.25 + 0.75 * ruido(s * 7, u * 3, az * 9)) + (seca > 0.7 ? 0.45 : 0) + orilla * 0.55)) },
      })
    }
  }
  // Pecíolo y nervio central, de una sola pieza.
  const Q = [[7, 4, 2][lod], [6, 4, 2][lod]], l = []
  for (let i = 0; i <= Q[0]; i++) { const t = (t0 * i) / Q[0]; l.push([...en(t).p, grueso * mezcla(1.35, 1, i / Q[0])]) }
  if (pec > 0.01) M.tubo(l, [7, 5, 3][lod], { col: (u, v) => rampa(pie, v), dat: [CLASE.piel, 0.15, 0.45, az] })
  if (lod < 2) M.tubo(Array.from({ length: Q[1] + 1 }, (_, i) => { const e = en(t0 + ((1 - t0) * i) / Q[1]); return [...suma(e.p, e.n, grueso * 0.25), mezcla(grueso, grueso * 0.14, i / Q[1])] }), lod ? 3 : 5, { col: (u, v) => rampa(nervio, v), dat: [CLASE.piel, 0.3, 0.45, az] })
  return en
}

// ---------- Heliconia ----------
const ROJO = '#c41f2a', ORO = '#f2c22e', PUNTA = '#6a9a3a'
// Una bráctea doblada como pinza: crece hacia +Y, la quilla mira a +Z y la boca a -Z.
function bractea(M, { L = 1, hondo = 0.2, gordo = 0.085, abre = 0.3, nu = 10, nv = 8, cara = 0, d = 0, pinta: pin }) {
  const P = (v) => pow(limita(v / 0.09), 0.5) * pow(max(0, 1 - pow(v, 1.9)), 0.85) + 0.012
  M.parche(nu, nv, (u, v) => {
    const s = u * 2 - 1, q = abs(s), k = P(v), D = hondo * L * k, W = (gordo * k + abre * 0.1 * k * q * q) * L - cara * 0.006 * L
    return [sign(s) * W * sin(PI * mezcla(0, 0.84, pow(q, 0.8))) + sign(s) * abre * 0.13 * L * k * q * q, v * L, D * (0.62 - 1.5 * pow(q, 1.35)) + 0.16 * L * v * v * d - cara * 0.006 * L * (1 - q)]
  }, { voltea: !!cara, dat: [CLASE.petalo, 0.3, 0.45, 0.4], uv: (u, v) => [u, v * 0.8], col: pin || ((u, v) => { const q = abs(u * 2 - 1), rojo = cara ? funde('#e0604a', '#d8452f', v) : funde(ROJO, '#a8141f', 0.4 * (1 - v) + 0.2 * sin(v * 9)); return funde(funde(rojo, ORO, limita(suave(0.74, 0.93, q + 0.1 * v) + 0.9 * suave(0.62, 0.84, v))), PUNTA, limita(suave(0.8, 0.97, v) + 0.45 * suave(0.93, 1, q))) }) })
}
const pinza = new Map(), pinzaDe = (lod) => { if (!pinza.has(lod)) { const M = new Malla(); bractea(M, { L: 1, nu: [10, 6, 2][lod], nv: [8, 4, 2][lod], hondo: lod > 1 ? 0.34 : 0.27, gordo: 0.1, abre: 0.5, d: -0.45 }); pinza.set(lod, M) } return pinza.get(lod) }
// Cadena colgante: el eje va en zigzag y de cada codo sale una pinza, una a cada lado.
function cadena(M, r, lod, o, hacia, k, n, pon, fruta) {
  const f = r() * TAU, lat = unidad([cos(f), 0, sin(f)]), cae = [...o], eje = [], paso = 0.036 * k, P = pinzaDe(lod)
  const sube = suma(suma(o, [0, 1, 0], 0.16 * k), hacia, 0.07 * k), cima = suma(suma(o, [0, 1, 0], 0.2 * k), hacia, 0.18 * k), baja = suma(suma(o, [0, 1, 0], 0.06 * k), hacia, 0.27 * k)
  const cabo = curva([[...o, 0.009], [...sube, 0.009], [...cima, 0.0085], [...baja, 0.0085]], [9, 5, 3][lod])
  for (let i = 0; i < n; i++) { const t = i / n, s = i % 2 ? 1 : -1; eje.push([...suma(suma(baja, lat, s * 0.011 * k), [0, 1, 0], -paso * (i + 0.6) * (1 - 0.22 * t)), 0.0082 * (1 - 0.55 * t)]) }
  M.tubo([...cabo, ...(lod > 1 ? [eje[floor(n / 2)], eje[n - 1]] : eje)], [7, 4, 3][lod], { col: (u, v) => rampa(['#6f8f4a', '#b5392f', '#b5222b', '#c9442c'], limita(v * 1.6)), dat: [CLASE.piel, 0.1, 0.35, r()] })
  for (let i = 0; i < n; i++) {
    const t = i / n, s = i % 2 ? 1 : -1, d = unidad(suma(suma(lat.map((x) => x * s), [0, 1, 0], mezcla(0.1, -0.75, pow(t, 1.6)) + (r() - 0.5) * 0.16), cruz(lat, [0, 1, 0]), (r() - 0.5) * 0.3)), L = mezcla(0.115, 0.05, pow(t, 1.3)) * k * mezcla(0.93, 1.07, r()) * (lod > 1 ? 1.15 : 1)
    M.pega(P, marco(suma(eje[i], lat, -s * 0.004), d, [0, 1, 0], L), mezcla(0.86, 1.1, r()))
    if (lod || i > n * 0.8) continue
    const boca = suma(suma(eje[i], d, L * 0.38), [0, 1, 0], -L * 0.19)
    if (i % 2 === 0) M.tubo([[...boca, 0.002], [...suma(suma(boca, d, 0.008), [0, 1, 0], -0.016), 0.0027], [...suma(suma(boca, d, 0.02), [0, 1, 0], -0.026), 0.0007]], 4, { col: '#f0e39a', dat: [CLASE.petalo, 0.5, 0.3, 0.5] })
    else if (i < n * 0.6) pon('fruto', r() * 0.9, boca, () => M.con(coloca(suma(boca, [0, 1, 0], -0.008), [0, 1, 0], 0, [0.0075, 0.0085, 0.0075]), () => M.esfera(1, 7, { col: (u, v) => rampa(['#2f3590', '#3f43a4', '#d8cf9a'], v * v), dat: [CLASE.piel, 0, 0.9, 0.5] })))
  }
}
function heliconia(M, r, lod, pon) {
  const n = 12
  for (let i = 0; i < n; i++) {
    const a = i * DORADO + r() * 0.5, d = 0.43 * sqrt((i + 0.5) / n), o = [cos(a) * d, -0.03, sin(a) * d], joven = i > 9, alto = (joven ? 0.5 : mezcla(0.95, 1.3, r())), plano = a + mezcla(-0.9, 0.9, r()) + PI / 2, inc = mezcla(0.03, 0.14, r()) * (0.4 + d * 2), fuera = gira2(a)
    const punta = suma(suma(o, [0, 1, 0], alto), fuera, alto * inc), en = (t) => pasa([o, suma(suma(o, [0, 1, 0], alto * 0.5), fuera, alto * inc * 0.3), punta], t), az = r() * 9
    // Falso tallo: vainas enrolladas una dentro de otra, con manchas cafés.
    const hojas = joven ? 3 : 4 + (r() < 0.5 ? 1 : 0), m = [14, 6, 3][lod]
    M.tubo(Array.from({ length: m + 1 }, (_, j) => [...en(j / m), mezcla(0.024, 0.012, pow(j / m, 1.2)) * (joven ? 0.7 : 1)]), [10, 5, 3][lod], { col: (u, v) => funde(rampa(['#5f6a3c', '#6f8f4a', '#86a558'], v), '#5f4430', (lod ? 0.35 : 0.8) * suave(0.5, 0.66, nube(cos(u * TAU) * 1.5 + az, v * alto * 11, sin(u * TAU) * 1.5))), dat: [CLASE.tallo, 0.05, 0.4, r()] })
    for (let j = 0; j < hojas; j++) {
      const t = hojas > 1 ? j / (hojas - 1) : 1, s = j % 2 ? 1 : -1, g = plano + (s > 0 ? 0 : PI) + (r() - 0.5) * 0.5, p = en(mezcla(0.55, 0.985, t)), L = mezcla(0.85, 1.2, r()) * (joven ? 0.62 : 1) * mezcla(0.9, 1, t), tierna = j === hojas - 1 && r() < 0.5
      // Cada vaina sube por el tallo hasta donde se separa el pecíolo.
      hojaLarga(M, r, lod, { p: suma(p, gira2(g), 0.004), hacia: gira2(g), ang: mezcla(0.5, 0.12, t) * mezcla(0.8, 1.3, r()), cae: mezcla(1.25, 0.75, t) * mezcla(0.75, 1.25, r()), largo: L, ancho: L * mezcla(0.2, 0.25, r()), pec: mezcla(0.16, 0.34, r()) * (joven ? 0.7 : 1), grueso: 0.0075, rasga: t < 0.5 ? 2.4 : 0.8, rota: (r() - 0.5) * 0.9, tonos: tierna ? ['#57873a', '#86ad52'] : ['#2f5c26', '#4a7a33', '#5f8c3f'], pie: ['#6f8f4a', '#8fac5c'], seca: t < 0.1 && r() < 0.3 ? 0.35 : 0 })
    }
    if (!joven && i % 2 === 0) { const h = gira2(a + (r() - 0.5) * 0.8), p = en(0.97), k = mezcla(1.15, 1.45, r()); pon('flor', r() * 0.9, p, () => cadena(M, r, lod, p, h, k, 15 + floor(r() * 6), pon)) }
  }
}
// La lámina enseña una bráctea volteada, con la boca hacia arriba, para ver a las flores de verdad.
const florHeliconia = propia((M, abre, r, fino) => {
  const fina = fino > 0.9, nu = fina ? 34 : 12, nv = fina ? 26 : 9
  M.verticilo = 1
  for (const cara of [0, 1]) M.con(marco([-0.52, 0.02, 0], [1, 0.05, 0], [0, -1, 0]), () => bractea(M, { L: 1.02, hondo: 0.24, gordo: 0.1, abre: mezcla(0.35, 0.95, abre), nu, nv, cara, d: -0.35 }))
  M.verticilo = 0
  M.tubo([[-0.62, 0.3, 0, 0.042], [-0.53, 0.06, 0, 0.05], [-0.6, -0.26, 0, 0.042]], 12, { col: (u, v) => rampa(['#c2342c', '#b5222b'], v), dat: tallo() })
  // Flor: cinco piezas soldadas en un canal y una suelta que se dobla hacia atrás.
  const una = (x, z, k, incl, ab, grande) => M.con(coloca([x, 0.0, z], [incl, 1, z * 0.6], 0, k), () => {
    const A = 0.072, h = mezcla(0.42, 0.56, ab), w = (v) => A * mezcla(0.55, 1, pow(sin(PI * mezcla(0.12, 0.93, v)), 0.7)), comba = (v) => 0.1 * v * v
    M.verticilo = 4
    M.torno(grande ? 24 : 10, 7, (v, a) => [0.058 * pow(sin(PI * mezcla(0.1, 0.9, v)), 0.6) * (1 + 0.07 * cos(a * 3)), -0.04 + 0.13 * v], { col: (u, v) => rampa(['#dfe2a8', '#eee6ac', '#f0d76a'], v), dat: [CLASE.piel, 0.3, 0.5, 0.5] })
    M.verticilo = 2
    M.parche(grande ? 26 : 10, grande ? 20 : 8, (u, v) => { const a = PI * 0.5 + 0.5 + u * (TAU - 1.0), q = w(v), punta = 0.05 * (0.5 - 0.5 * cos(u * TAU * 5)) * suave(0.72, 1, v); return [comba(v) + cos(a + PI / 2) * q, 0.08 + v * (h + punta), sin(a + PI / 2) * q] }, { voltea: true, dat: [CLASE.petalo, 0.7, 0.35, 0.4], col: (u, v) => funde(rampa(['#f1e08a', '#f5eab0', '#efdf86', '#c9cf6a'], v), '#d9c25a', 0.3 * pow(0.5 + 0.5 * cos(u * TAU * 5), 8)) })
    M.parche(grande ? 8 : 4, grande ? 16 : 6, (u, v) => { const s = u * 2 - 1, e = ab * 1.9 * v, q = 0.03 * pow(sin(PI * mezcla(0.1, 0.99, v)), 0.5); return [comba(v) * (1 - ab) - 0.066 - sin(e * 0.9) * h * 0.42 * v, 0.08 + (sin(e) / (e || 1)) * v * h * 0.92 + (ab < 0.02 ? v * h * 0.04 : 0), s * q - 0] }, { dat: [CLASE.petalo, 0.7, 0.35, 0.6], col: (u, v) => rampa(['#f1e08a', '#f6ecb6', '#cdd070'], v) })
    if (!grande) return
    M.verticilo = 3
    for (let i = 0; i < 5; i++) { const a = PI * 0.62 + (i / 4) * PI * 0.76 + PI / 2 - PI / 2, q = 0.036, l = h + mezcla(0.0, 0.1, ab) + 0.012 * (i % 2); const b = (v) => [comba(v) + cos(a + PI / 2) * q - 0.01, 0.1 + v * l, sin(a + PI / 2) * q]; M.tubo([0, 0.3, 0.6, 1].map((v) => [...b(v), 0.0055]), 5, { col: '#f7f0cf', dat: [CLASE.petalo, 0.5, 0.3, 0.5] }); const e = b(1); M.tubo([[...suma(e, [0, 1, 0], -0.05), 0.003], [...suma(e, [0, 1, 0], -0.035), 0.0095], [...suma(e, [0, 1, 0], 0.05), 0.0095], [...suma(e, [0, 1, 0], 0.062), 0.002]], 6, { col: '#e7c65a', dat: [CLASE.polen, 0.1, 0.2, r()] }) }
    // Estaminodio: el sexto, cortito y sin polen.
    M.parche(4, 6, (u, v) => [-0.035 + 0.01 * v, 0.1 + v * 0.13, (u * 2 - 1) * 0.016 * pow(sin(PI * mezcla(0.2, 0.97, v)), 0.6)], { dat: [CLASE.petalo, 0.6, 0.3, 0.5], col: '#fbf6df' })
    M.verticilo = 4
    const l = h + mezcla(0.03, 0.15, ab)
    M.tubo([0, 0.35, 0.7, 1].map((v) => [comba(v) + 0.0, 0.09 + v * l, 0, 0.0068]), 6, { col: '#f3ecc4', dat: [CLASE.petalo, 0.4, 0.4, 0.5] })
    M.con(coloca([comba(1), 0.09 + l, 0], [0, 1, 0], 0, 1), () => { for (let i = 0; i < 3; i++) { const b = (i / 3) * TAU; M.con(coloca([cos(b) * 0.007, 0.004, sin(b) * 0.007], [0, 1, 0], 0, 0.0095), () => M.esfera(1, 7, { col: '#d9dd94', dat: [CLASE.piel, 0.2, 0.8, 0.5] })) } })
  })
  una(-0.06, 0, 1, 0.1, abre, true)
  una(-0.25, 0.03, 0.82, -0.06, abre * 0.55, false); una(0.13, -0.02, 0.72, 0.22, abre * 0.2, false); una(0.26, 0.02, 0.5, 0.3, 0, false)
  // Bractéolas: papelitos que separan a las flores.
  M.verticilo = 1
  for (const x of [-0.15, 0.05, 0.2]) M.parche(6, 6, (u, v) => { const s = u * 2 - 1, q = 0.075 * pow(sin(PI * mezcla(0.25, 0.98, v)), 0.7); return [x + 0.03 * s * s + 0.05 * v, 0.0 + v * 0.3, s * q] }, { dat: [CLASE.petalo, 0.9, 0.2, 0.5], col: (u, v) => rampa(['#f0dcc0', '#f6ead6', '#e9c9a8'], v) })
})

// ---------- Pitahaya ----------
// Tallo de tres aletas: en cada muesca de la orilla hay una areola. P: lista de puntos; gira cuenta su torcedura.
const ALETA = [[-0.62, 0.34, 0], [-0.13, 0.9, 0.4], [0, 1, 0.5], [0.13, 0.9, 0.6]], FILO = [[-0.62, 0.34, 0], [-0.06, 0.97, 0.44], [0.06, 1, 0.56]]
function aletas(M, r, lod, P, { ancho = 0.033, giro = 0, tuerce = 0.5, col = ['#39602a', '#4f7f38', '#749f50'], orilla = '#8a6b45', clase = CLASE.espina, paso = 0.062, nudos = 0, punta = true, fino = 1 }) {
  const al = fino > 1 ? ALETA : FILO, N = al.length
  let L = 0
  for (let i = 1; i <= 24; i++) L += largo(resta(pasa(P, i / 24), pasa(P, (i - 1) / 24)))
  const n = lod ? max(3, round(L * [0, 9, 4][lod])) : max(4, round(L / paso)) * 3 * fino, lados = lod ? [0, 6, 3][lod] : N * 3, pts = curva(P, n), per = max(4, round(L / paso)), m = []
  let X = normalA(unidad(resta(pts[1], pts[0])))
  for (let i = 0; i <= n; i++) { const d = unidad(resta(pts[min(n, i + 1)], pts[max(0, i - 1)])); X = unidad(suma(X, d, -punto(X, d))); m.push([X, cruz(d, X)]) }
  const az = r(), R = (i, k) => {
    const t = i / n, junta = nudos ? 1 - 0.55 * exp(-pow((frac(t * nudos + 0.5) - 0.5) / (0.09 * nudos * 0.16 + 0.02), 2)) * (t > 0.06 && t < 0.94 ? 1 : 0) : 1
    return ancho * junta * min(1, 0.45 + t * 9) * (punta ? sqrt(max(0.01, 1 - pow(t, 14))) : 1) * (lod || k < 0.95 ? 1 : 0.8 + 0.24 * pow(abs(sin(PI * t * per)), 0.7))
  }
  M.parche(lados, n, (u, v) => {
    const i = round(v * n), j = round(u * lados) % lados, [a0, k] = lod ? (lod > 1 ? [0, 1] : j % 2 ? [PI / 3, 0.36] : [0, 1]) : al[j % N], c = lod ? (lod > 1 ? j : floor(j / 2)) : floor(j / N), a = (c * TAU) / 3 + a0 + giro + tuerce * v * L, q = R(i, k) * k, p = pts[i]
    return [0, 1, 2].map((e) => p[e] + (m[i][0][e] * cos(a) + m[i][1][e] * sin(a)) * q)
  }, {
    cierra: true, voltea: true, dat: [clase, clase ? 1 : 0.05, 0.4, az],
    uv: (u, v) => { const j = round(u * lados), k = lod ? 1 : al[j % N][2]; return [lod ? 0.2 : floor(j / N) * 2 + k, v * per + 0.5] },
    col: (u, v) => { const j = round(u * lados) % lados, k = lod ? (lod > 1 ? 0.7 : j % 2 ? 0.1 : 0.9) : [0, N > 3 ? 0.75 : 1, 1, 0.75][j % N], c = rampa(col, limita(0.15 + 0.55 * k + 0.3 * (nube(v * L * 5, az * 50, j % 4) - 0.4))); return k > 0.95 && !lod ? funde(c, orilla, N > 3 ? 0.85 : 0.22) : c },
  })
  return { pts, m, R }
}
function pitahaya(M, r, lod, pon) {
  const alto = 1.95, T = apoyo(M, r, lod, { alto, radio: 0.13, punta: 0.86, col: ['#3a2d21', '#6b5846', '#94806a', '#b3a288'] }), flores = []
  // Los tallos viejos suben abrazados al tronco.
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + r() * 0.5, g = (r() - 0.5) * 1.5, sube = alto * mezcla(0.92, 1.04, r()), q = [0, 0.15, 0.32, 0.5, 0.68, 0.85, 1].map((t) => T.en(a + g * t + 0.12 * sin(t * 9 + i), max(-0.04, min(t * sube, alto - 0.01)), 0.024).map((x, k) => (k === 1 ? t * sube - 0.05 * (1 - t) : x)))
    aletas(M, r, lod, q, { ancho: 0.036, giro: r() * TAU, tuerce: 1.1, nudos: 3, clase: CLASE.tallo, col: ['#4c6632', '#6d8847', '#8f9f5c'] })
    if (lod < 2) for (let k = 0; k < (lod ? 2 : 6); k++) { const y = mezcla(0.1, 0.95, (k + r()) / 6) * alto, b = a + (g * y) / alto, d = (r() < 0.5 ? -1 : 1) * mezcla(0.5, 1.3, r()), f = r() * 9; M.tubo(Array.from({ length: lod ? 3 : 6 }, (_, j, w = lod ? 2 : 5) => [...T.en(b + (d * j) / w, max(0.02, y - 0.1 * pow(j / w, 1.5) + 0.02 * sin(j * 2 + f)), 0.004), 0.0035 * (1 - 0.6 * (j / w))]), 4, { col: '#a58a66', dat: [CLASE.seco, 0, 0.1, r()] }) }
  }
  // Arriba se doblan y cuelgan, como fuente.
  const n = 25
  for (let i = 0; i < n; i++) {
    const t = i / n, a = i * DORADO + r() * 0.5, e = gira2(a), lat = [-e[2], 0, e[0]], D = mezcla(0.5, 1.02, r()) * (t > 0.75 ? 0.75 : 1), y0 = alto * mezcla(0.9, 1.03, t), sube = mezcla(0.1, 0.5, t) * mezcla(0.7, 1.2, r()), baja = mezcla(0.35, 1.3, pow(r(), 1.3)) * (t > 0.85 ? 0.3 : 1), w = (r() - 0.5) * 0.75, sale = mezcla(-0.12, 0.2, r()), o = suma([e[0] * 0.05, y0 - 0.06, e[2] * 0.05], lat, (r() - 0.5) * 0.08)
    const q = (x, y, z) => suma(suma(suma(o, e, D * x), [0, 1, 0], y), lat, z), P = [o, q(0.3, sube * 0.75, w * 0.2), q(0.66, sube, w * 0.5), q(0.93, sube * 0.55 - baja * 0.2, w * 0.8 + 0.05 * sin(i * 5)), q(1.04 + sale * 0.4, -baja * 0.62, w - 0.04 * sin(i * 5)), q(1.0 + sale, -baja, w * 1.15)].map((x) => [x[0], max(0.12, x[1]), x[2]])
    const nuevo = i % 9 === 4, A = aletas(M, r, lod, P, { ancho: mezcla(0.04, 0.055, r()), giro: r() * TAU, tuerce: mezcla(-1.3, 1.3, r()), nudos: 2 + floor(r() * 2), ...(nuevo ? { col: ['#6f9f45', '#9cc46a', '#b3d07c'], orilla: '#b0705a' } : r() < 0.25 ? { col: ['#55702f', '#7a9446', '#a0ab60'] } : 0) })
    if (!nuevo) flores.push([A, e, i])
    // Brotes tiernos en la parte alta del arco.
    if (lod < 2 && i % 3 === 1) { const j = round(A.pts.length * mezcla(0.3, 0.55, r())), b = A.pts[j], d = unidad(suma([e[0] * 0.3, 1, e[2] * 0.3], lat, (r() - 0.5) * 1.2)), l = mezcla(0.1, 0.3, r()); aletas(M, r, lod, [b, suma(b, d, l * 0.5), suma(suma(b, d, l), e, l * 0.15)], { ancho: 0.026, giro: r() * 6, tuerce: 0.4, col: ['#7fa94c', '#a3c76c', '#bcd685'], orilla: '#b5654f' }) }
  }
  // Flores hacia afuera y arriba; frutos en la orilla de los tallos que cuelgan.
  flores.forEach(([A, e, i], k) => {
    const en = (t) => { const j = round((A.pts.length - 1) * t); return A.pts[j] }
    if (k % 7 === 1) { const p = en(0.6), d = unidad([e[0], 0.5 + 0.35 * r(), e[2]]), o = suma(p, e, 0.03); pon('flor', r() * 0.9, o, () => M.pega(florPit(lod), coloca(suma(o, d, 0.155), d, r() * TAU, 0.3))) }
    if (k % 3 === 2) { const p = en(mezcla(0.62, 0.9, r())), d = unidad([-e[0] * 0.7, 0.8, -e[2] * 0.7]), o = suma(p, e, 0.03); pon('fruto', r() * 0.9, o, () => M.pega(copia('pitahaya', lod, 1), coloca(suma(o, d, -0.075), d, r() * TAU, 0.145))) }
  })
}
// Flor del jardín: la misma forma que la de la lámina, con pocas caras. Mide 1 de alto y abre hacia +y.
const florP = new Map(), florPit = (lod) => {
  if (florP.has(lod)) return florP.get(lod)
  const M = new Malla(), r = semilla(5), petalo = (a, L, W, g0, g, c, y, nv, nu) => { const e = gira2(a), lat = [-e[2], 0, e[0]]; M.parche(nu, nv, (u, v) => { const s = u * 2 - 1, h = (g * v) / 2, q = L * v * (h > 0.01 || h < -0.01 ? sin(h) / h : 1), w = W * pow(sin(PI * mezcla(0.16, 0.985, v)), 0.7); return suma(suma(suma([0, y, 0], e, 0.05 + sin(g0 + h) * q), lat, s * w), [0, 1, 0], cos(g0 + h) * q + 0.5 * w * s * s) }, { dat: [CLASE.petalo, 0.55, 0.3, r()], col: (u, v) => rampa(c, v) }) }
  const k = [1, 0.62, 0.4][lod], nv = [5, 3, 2][lod], nu = lod ? 1 : 2, n1 = round(17 * k), n2 = round(13 * k), n3 = round(15 * k)
  M.tubo([[0, -0.52, 0, 0.055], [0, -0.3, 0, 0.066], [0, -0.1, 0, 0.062], [0, 0.08, 0, 0.1]], [9, 5, 3][lod], { col: (u, v) => rampa(['#6f9444', '#8aa955', '#c9d27a'], v), dat: [CLASE.piel, 0.1, 0.4, 0.5] })
  if (lod < 2) for (let i = 0; i < 26 * k; i++) { const t = (i + 0.5) / (26 * k), a = i * DORADO, e = gira2(a), y = -0.46 + 0.5 * t, l = mezcla(0.07, 0.24, t * t); M.parche(1, 2, (u, v) => { const s = (u * 2 - 1) * 0.045 * (1 - v * 0.9), q = 0.062 + 0.1 * v * v * (0.4 + t); return [e[0] * q - e[2] * s, y + l * v, e[2] * q + e[0] * s] }, { voltea: true, dat: [CLASE.piel, 0.3, 0.4, r()], col: (u, v) => rampa(['#86a850', '#b3c26c', '#a87a55'], v) }) }
  for (let i = 0; i < n3; i++) petalo((i / n3) * TAU + r() * 0.3, mezcla(0.4, 0.5, r()), 0.03, 0.9, mezcla(1.3, 2.3, r()), ['#a9b95c', '#cfd27c', '#dcd88e'], 0.04, nv, 1)
  for (let i = 0; i < n1; i++) petalo((i / n1) * TAU, mezcla(0.42, 0.5, r()), 0.072, 0.55, mezcla(0.75, 1.15, r()), ['#eef0cf', '#fbf9ee', '#f7f3e2'], 0.05, nv, nu)
  for (let i = 0; i < n2; i++) petalo((i / n2) * TAU + 0.2, mezcla(0.38, 0.44, r()), 0.075, 0.3, mezcla(0.5, 0.85, r()), ['#eef0cf', '#fdfcf4', '#fbf8ea'], 0.06, nv, nu)
  const m = [56, 16, 0][lod]
  for (let i = 0; i < m; i++) { const a = i * DORADO, q = 0.15 * sqrt((i + 0.5) / m), b = [cos(a) * (0.05 + q), 0.24 + 0.07 * (q / 0.15) * (0.6 + r() * 0.6), sin(a) * (0.05 + q)]; M.tubo([[cos(a) * 0.06, 0.05, sin(a) * 0.06, 0.004], [...suma(b, [0, 1, 0], -0.02), 0.004], [...b, 0.0105], [...suma(b, [0, 1, 0], 0.022), 0.004]], 3, { col: (u, v) => rampa(['#f0eab8', '#eadf9a', '#e3bd45', '#d9a92f'], v), dat: [CLASE.polen, 0.2, 0.2, r()] }) }
  if (lod > 1) M.esfera(0.12, 4, { col: '#e3c65a', dat: [CLASE.polen, 0.1, 0.2, 0.5] })
  else M.tubo([[0, 0.05, 0, 0.012], [0, 0.34, 0, 0.012], [0, 0.37, 0, 0.045], [0, 0.39, 0, 0.02]], lod ? 4 : 8, { col: '#e6e0a0', dat: [CLASE.piel, 0.2, 0.3, 0.5] })
  florP.set(lod, M); return M
}
// Tubo verde cubierto de brácteas en espiral y, hasta abajo, el ovario.
const tuboPitahaya = propia((M, abre, r, fino) => {
  const y0 = -0.34, y1 = 0.2, R = (v) => mezcla(0.075, 0.062, suave(0, 0.35, v)) + 0.05 * pow(v, 3)
  M.verticilo = 4
  M.torno(fino < 0.5 ? 7 : 18, 5, (v) => [R(v * 0.24) * (0.35 + 0.65 * sqrt(limita(v * 3))), y0 + v * 0.24 * (y1 - y0)], { col: (u, v) => rampa(['#6f9444', '#86a854'], v), dat: [CLASE.piel, 0.1, 0.45, 0.5] })
  M.verticilo = 1
  M.torno(fino < 0.5 ? 7 : 18, 6, (v) => [R(0.24 + v * 0.76), y0 + (0.24 + v * 0.76) * (y1 - y0)], { col: (u, v) => rampa(['#86a854', '#a3b964', '#c9d27a'], v), dat: [CLASE.piel, 0.15, 0.4, 0.5] })
  const n = fino < 0.35 ? 12 : fino < 0.9 ? 26 : 74
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, a = i * DORADO, q = R(t) * 0.95, l = mezcla(0.055, 0.26, pow(t, 1.5)) * (n < 30 ? 1.2 : 1), w = mezcla(0.03, 0.042, t) * (n < 30 ? 1.5 : 1), fuera = mezcla(0.35, 0.16, t) + 0.5 * abre * pow(t, 4)
    M.verticilo = t < 0.24 ? 4 : 1
    M.con(marco([cos(a) * q, y0 + t * (y1 - y0) * 0.97, sin(a) * q], [cos(a) * fuera, 1, sin(a) * fuera], [cos(a), 0, sin(a)]), () => M.parche(n < 30 ? 1 : 2, n < 30 ? 2 : 4, (u, v) => { const s = u * 2 - 1, k = pow(1 - v, 0.7) * (0.75 + 0.5 * v); return [s * w * k, v * l, 0.008 - 0.35 * w * s * s * k + l * 0.35 * v * v * (0.3 + t * abre)] }, { voltea: true, dat: [CLASE.piel, 0.35, 0.4, r()], uv: (u, v) => [u, v * 0.4], col: (u, v) => funde(rampa(['#7fa24c', '#a9bd66', '#cfd184'], limita(t * 0.7 + v * 0.35)), '#b0604e', 0.5 * suave(0.75, 1, v) * (1 - t * 0.6)) }))
  }
})
// Fruto: cada lengüeta es una bráctea que se quedó pegada y engordó.
function frutoPitahaya(M, f, r, corte, fino, partes) {
  const fina = fino > 0.9, R = (v) => 0.315 * pow(sin(PI * mezcla(0.02, 0.975, v)), 0.58) * mezcla(0.96, 1.03, v), nu = fina ? 40 : fino > 0.5 ? 16 : 8, nv = fina ? 26 : fino > 0.5 ? 10 : 5, n = fina ? 27 : fino > 0.3 ? 17 : 9, bulto = (a, v) => 1 + 0.05 * sin(a * 3 + v * 7)
  M.parche(corte ? nu >> 1 : nu, nv, (u, v) => { const a = corte ? PI + u * PI : u * TAU, q = R(v) * bulto(a, v); return [cos(a) * q, 0.5 - v, sin(a) * q] }, { cierra: !corte, dat: [CLASE.piel, 0.1, 0.55, 0.4], col: (u, v) => funde(rampa(['#b9356a', '#d81b72', '#dd2a78', '#c8186a'], v), '#ee6a9a', 0.35 * ruido(u * 9, v * 7, 2)) })
  for (let i = 0; i < n; i++) {
    const t = (i + 0.6) / n, v = 0.06 + 0.9 * pow(t, 0.92), a = i * DORADO + 0.6, q = R(v) * bulto(a, v)
    if (corte && sin(a) > 0.12) continue
    const l = mezcla(0.17, 0.33, t) * mezcla(0.85, 1.12, r()), w = mezcla(0.095, 0.064, t), ab = mezcla(0.85, 0.45, t), d = unidad([cos(a) * ab, -1, sin(a) * ab])
    M.con(marco([cos(a) * q * 0.965, 0.5 - v + 0.02, sin(a) * q * 0.965], d, [cos(a), 0.3, sin(a)]), () => M.parche(fina ? 6 : 2, fina ? 9 : 3, (u, x) => { const s = u * 2 - 1, k = pow(1 - pow(x, 1.5), 0.75) * (1 - 0.25 * x); return [s * w * k, x * l, 0.01 + 0.2 * l * x * x * x + 0.012 * sin(x * 7 + i) - 0.5 * w * s * s * (1 - x)] }, { voltea: true, dat: [CLASE.piel, 0.2, 0.45, r()], col: (u, x) => funde(rampa(['#d92476', '#cf3f74', '#a9a458', '#7fb04a', '#5f9440'], limita(x * 1.15 + 0.1 * (r() - 0.5))), '#f08ab0', 0.15 * (1 - x)) }))
  }
  // Abajo queda lo que fue la flor, ya seco.
  if (fino > 0.35) for (let i = 0; i < (fina ? 9 : 4); i++) { const a = i * DORADO; M.tubo([[cos(a) * 0.02, -0.46, sin(a) * 0.02, 0.014], [cos(a) * 0.04, -0.55, sin(a) * 0.035, 0.011], [cos(a) * 0.05 + 0.02, -0.64, sin(a) * 0.05, 0.003]], 4, { col: rampa(['#6b5336', '#a08358'], r()), dat: [CLASE.seco, 0, 0.1, r()] }) }
  M.tubo([[0, 0.47, 0, 0.05], [0, 0.53, 0, 0.042], [0.01, 0.6, 0, 0.05]], fina ? 9 : 5, { col: '#6f9450', dat: [CLASE.piel, 0.1, 0.3, 0.5] })
  if (corte) {
    M.parche(64, 60, (u, v) => { const x = u * 2 - 1; return [x * R(v) * bulto(x > 0 ? 0 : PI, v), 0.5 - v, 0.003] }, { dat: [CLASE.piel, 0.45, 0.7, 0.4], col: (u, v) => { const x = abs(u * 2 - 1), b = (1 - x) * R(v), e = min(b, min(v, 1 - v) * 0.9); return funde(funde('#d81b72', '#f6a9c8', suave(0.01, 0.03, e)), funde('#f7f4f1', '#e9e4dc', 0.5 * ruido(u * 30, v * 40, 1)), suave(0.024, 0.036, e)) } })
    for (let i = 0; i < 330; i++) { const q = sqrt((i + 0.5) / 330) * 0.86, a = i * DORADO, v = 0.5 - sin(a) * q * 0.47, x = cos(a) * q * R(v) + (r() - 0.5) * 0.012; M.con(coloca([x, 0.5 - v, 0.004], [r() - 0.5, r() - 0.5, 0.2], 0, [0.0062, 0.0085, 0.0062]), () => M.esfera(1, 5, { col: '#151515', dat: [CLASE.piel, 0, 0.9, 0.5] })) }
    partes.push({ n: 'Cáscara rosa: no se come', p: [R(0.45) * 0.965, 0.05, 0.005] }, { n: 'Pulpa blanca', p: [-0.06, 0.12, 0.01] }, { n: 'Cientos de semillas', p: [0.09, -0.14, 0.012] })
  }
  partes.push({ n: 'Lengüeta: fue una bráctea de la flor', p: [-0.36, -0.02, corte ? -0.03 : 0.05] })
}

// ---------- Papaya ----------
// Un lóbulo: borde a cada altura. Abajo se junta con sus vecinos y luego se recorta en picos.
const PICOS = [[0, 0], [0.12, 0.045], [0.24, 0.09], [0.34, 0.118], [0.41, 0.085], [0.47, 0.1], [0.53, 0.15], [0.585, 0.212], [0.6, 0.12], [0.625, 0.07], [0.68, 0.078], [0.74, 0.12], [0.785, 0.158], [0.8, 0.085], [0.825, 0.045], [0.88, 0.045], [0.94, 0.03], [1, 0.001]],
  LOBULOS = [[0, 1], [37, 0.97], [-37, 0.97], [75, 0.86], [-75, 0.86], [113, 0.68], [-113, 0.68], [150, 0.45], [-150, 0.45]]
function hojaPapaya(M, r, lod, { tonos = ['#39722f', '#4d8a3c'], amarilla = 0, trans = 0.65, caras = 0, cae = 0.3 } = {}) {
  const S = lod > 1 ? [0, 0.34, 0.58, 1] : lod ? [0, 0.34, 0.41, 0.585, 0.625, 0.785, 0.825, 1] : PICOS.map((q) => q[0]), nv = S.length - 1, nu = caras || (lod ? 2 : 4), az = r(), anch = (s) => { let i = 1; while (i < PICOS.length - 1 && PICOS[i][0] < s) i++; const [a, x] = PICOS[i - 1], [b, y] = PICOS[i]; return mezcla(x, y, (s - a) / (b - a)) }
  for (const [g, l] of LOBULOS) {
    const a = (g + (r() - 0.5) * 7) * RAD, e = [sin(a), cos(a)], p = [cos(a), -sin(a)], L = l * mezcla(0.9, 1.08, r()), baja = cae * mezcla(0.5, 1.6, r()), onda = r() * 9, t0 = r(), vira = (r() - 0.5) * 0.14
    M.parche(nu, nv, (u, i) => {
      const s = S[round(i * nv)], x = u * 2 - 1, q = abs(x), w = x * anch(s) * (s < 0.35 ? 1 / max(0.4, L) * 0.94 : 1) * L * mezcla(0.9, 1, L), y = (s + (s > 0.35 ? 0.075 * q * q * (anch(s) > 0.1 ? 1 : 0.2) : 0)) * L, v = vira * s * s * L
      return [e[0] * y + p[0] * (w + v), e[1] * y + p[1] * (w + v), 0.03 * s - baja * s * s * L + 0.22 * abs(w) - 0.5 * w * w + 0.012 * sin(s * 15 + onda) * q]
    }, {
      voltea: true, dat: [CLASE.hoja, trans, 0.45, t0], uv: (u, i) => [u, S[round(i * nv)] * 0.95],
      col: (u, i) => { const s = S[round(i * nv)], q = abs(u * 2 - 1); return funde(funde(rampa(tonos, limita(0.5 * az + 0.3 * t0 + 0.3 * s)), '#d9d98a', 0.45 * exp(-s * 9) * (1 - q * 0.5)), rampa(['#c9bd4a', '#c2a53f', '#9c7638'], limita(s * q + 0.3 * ruido(s * 9, u * 5, az * 9))), limita(amarilla * (0.5 + 0.5 * s + 0.5 * q))) },
    })
    if (caras) M.tubo([0, 0.2, 0.45, 0.7, 0.97].map((s) => [e[0] * s * L + p[0] * vira * s * s * L, e[1] * s * L + p[1] * vira * s * s * L, 0.034 * s - baja * s * s * L + 0.003, mezcla(0.0085, 0.0015, s)]), 6, { col: (u, v) => rampa(['#dcdc94', '#b9c878'], v), dat: [CLASE.tallo, 0.3, 0.4, 0.5] })
  }
}
const PAPAYA = { verde: ['#3f7534', '#4f8a3c', '#5f9844'], pinta: ['#5f9440', '#a9a83a', '#dfa234'], madura: ['#b3a83a', '#eda52f', '#ef9a35'] }, perfilPapaya = (v, a) => { const s = sin(PI * mezcla(0.01, 0.99, v)); return [0.24 * pow(s, mezcla(0.6, 0.85, v)) * (1 + 0.24 * (0.5 - v) * 2 * s) * (1 - 0.035 * (1 - pow(abs(sin(a * 2.5)), 0.8))), 0.5 * -cos(PI * v) * (1 - 0.0)] }
function frutoPapaya(M, f, r, corte, fino, partes) {
  const fina = fino > 0.9, nu = fina ? 50 : fino > 0.5 ? 15 : 8, nv = fina ? 28 : fino > 0.5 ? 9 : 5, col = PAPAYA[f.color || 'madura'], tope = corte ? 0.5 : 1
  M.parche(nu, corte ? nv >> 1 : nv, (u, v) => { const a = u * TAU, [R, y] = perfilPapaya(v * tope, a); return [cos(a) * R, y, sin(a) * R] }, { cierra: true, voltea: true, dat: [CLASE.piel, 0.08, 0.6, 0.4], col: (u, v) => { const h = v * tope, raya = nube(u * 14, h * 2.2, 3); return funde(rampa(col, limita((f.color === 'verde' ? 0.4 : 1.0 - 0.95 * pow(h, 1.7)) + 1.5 * (raya - 0.45) + (fina && azar(round(u * nu * 3), round(h * 60), 5) > 0.9 ? -0.12 : 0))), '#4d6a2e', f.color === 'verde' ? 0.25 * raya : 0.75 * suave(0.72, 1, h + 0.25 * (raya - 0.5))) } })
  if (!corte) { M.tubo([[0, 0.475, 0, 0.05], [0, 0.53, 0, 0.032], [0.012, 0.62, 0, 0.034]], fina ? 10 : 5, { col: '#7f9450', dat: tallo() }); for (let i = 0; i < (fina ? 5 : 0); i++) { const a = (i / 5) * TAU; M.con(coloca([cos(a) * 0.018, -0.497, sin(a) * 0.018], [0, 1, 0], 0, 0.012), () => M.esfera(1, 5, { col: '#5a4a2a', dat: [CLASE.seco, 0, 0.1, 0.5] })) } return partes.push({ n: 'Piel lisa con cinco lados suaves', p: [0.2, -0.05, 0.1] }) }
  // Corte a lo ancho: el hueco del centro es una estrella de cinco puntas.
  const fuera = (a) => perfilPapaya(0.5, a)[0], estrella = (a) => mezcla(0.083, 0.148, pow(0.5 + 0.5 * cos(a * 5 + PI / 2 + PI), 1.6))
  const anillo = (q0, q1, c, h = 0) => M.parche(100, 5, (u, v) => { const a = u * TAU; return [cos(a) * mezcla(q0(a), q1(a), v), h * sin(PI * v) + 0.001, sin(a) * mezcla(q0(a), q1(a), v)] }, { cierra: true, dat: [CLASE.piel, 0.4, 0.65, 0.4], uv: (u, v) => [u * 5, v], col: (u, v) => rampa(c, limita(v + 0.14 * sin(u * 190) * sin(v * 7))) })
  anillo(fuera, (a) => fuera(a) * 0.965, ['#d9a032', '#e8b04a'])
  anillo((a) => fuera(a) * 0.965, estrella, ['#f08a3e', '#f0703a', '#ea6232', '#ef7f45'], 0.004)
  M.parche(100, 9, (u, v) => { const a = u * TAU, q = estrella(a) * cos(v * PI * 0.5); return [cos(a) * q, -0.17 * sin(v * PI * 0.5), sin(a) * q] }, { cierra: true, dat: [CLASE.piel, 0.3, 0.6, 0.4], col: (u, v) => rampa(['#ee8a4a', '#d96a34', '#b94f28'], v) })
  const sem = new Malla()
  sem.esfera(1, 9, { col: (u, v) => rampa(['#0f0f0d', '#2d2c27', '#45433b'], limita(0.4 + 0.5 * sin(u * 40) * sin(v * 22))), dat: [CLASE.piel, 0, 0.95, 0.5] })
  for (let i = 0; i < 120; i++) { const g = floor(i / 24), a = ((g + 0.5) / 5) * TAU * 1 + ((i % 24) / 23 - 0.5) * 1.15, v = mezcla(0.05, 0.75, r()), q = estrella(a) * cos(v * PI * 0.5) - 0.012, k = mezcla(0.0095, 0.0125, r()); M.pega(sem, coloca([cos(a) * q, -0.17 * sin(v * PI * 0.5) + 0.012, sin(a) * q], [cos(a), 0.6, sin(a)], r() * 6, [k, k * 1.25, k])) }
  partes.push({ n: 'Piel delgada', p: [fuera(0.5) * 0.985 * cos(0.5), 0.004, fuera(0.5) * 0.985 * sin(0.5)] }, { n: 'Pulpa', p: [-0.15, 0.006, 0.1] }, { n: 'Hueco de cinco puntas', p: [0, -0.16, 0] }, { n: 'Semilla envuelta en gel', p: [estrella(0.63) * 0.86, -0.0, 0.1 * 0.7] })
}
function papaya(M, r, lod, pon) {
  const H = 3.05, f = r() * TAU, eje = (y) => { const t = y / H; return [0.11 * sin(t * 2.1) * cos(f) + 0.02 * sin(t * 7), y, 0.11 * sin(t * 2.1) * sin(f)] }, R = (y) => mezcla(0.09, 0.045, pow(limita(y / H), 1.15)) + 0.045 * exp(-y * 6), nv = [46, 16, 7][lod], nu = [24, 10, 6][lod]
  M.parche(nu, nv, (u, v) => { const a = u * TAU, y = v * H, c = eje(y), q = R(y) * (1 + 0.04 * sin(a * 3 + y * 2) + 0.05 * (nube(cos(a) * 2, y * 4, sin(a) * 2) - 0.5)); return [c[0] + cos(a) * q, y - (v ? 0 : 0.1), c[2] + sin(a) * q] }, {
    cierra: true, voltea: true, dat: [CLASE.tallo, 0, 0.2, 0.3], uv: (u, v) => [u * 3, v * H * 3],
    col: (u, v) => { const a = u * TAU, y = v * H, t = nube(cos(a) * 2.5, y * 3.5, sin(a) * 2.5); return funde(funde(rampa(['#58533f', '#7d7a62', '#9c967b'], limita(t * 1.5 - 0.25)), '#7f9458', 0.8 * suave(0.72, 0.95, v)), '#5d6139', 0.4 * suave(0.55, 0.7, nube(cos(a) * 1.5 + 5, y * 1.6, sin(a) * 1.5)) * (1 - v)) },
  })
  // Cicatrices: cada media luna es el lugar de una hoja que cayó.
  if (lod < 2) for (let i = 0; i < (lod ? 26 : 78); i++) {
    const t = i / (lod ? 26 : 78), y = mezcla(0.1, H - 0.5, pow(t, 0.85)), a = i * DORADO, c = eje(y), q = R(y) * 1.035, w = mezcla(0.034, 0.02, t) * (lod ? 1.2 : 1) * mezcla(0.85, 1.15, r()), h = w * 0.82
    M.parche(lod ? 6 : 10, lod ? 1 : 2, (u, v) => { const b = u * TAU, x = cos(b) * w * v, z = sin(b) * h * v * (sin(b) > 0 ? 1 - 0.45 * exp(-pow(cos(b) / 0.3, 2)) : 1), g = a + x / q; return [c[0] + cos(g) * (q + 0.0045 * (1 - v * 0.9)), y + z, c[2] + sin(g) * (q + 0.0045 * (1 - v * 0.9))] }, { cierra: true, dat: [CLASE.seco, 0, 0.12, r()], uv: (u, v) => [u, v], col: (u, v) => rampa(['#a89a78', '#c4b996', '#4f4936'], v * v) })
  }
  const n = 27
  for (let i = 0; i < n; i++) {
    // De abajo hacia arriba: las viejas cuelgan y amarillean, las nuevas apuntan al cielo.
    const t = i / (n - 1), y = mezcla(H - 0.42, H + 0.02, t), a = i * DORADO + 1, e = gira2(a), c = eje(min(y, H)), g = mezcla(1.75, 0.22, pow(t, 0.8)) + (r() - 0.5) * 0.22, l = mezcla(0.82, 0.42, pow(t, 2.2)) * mezcla(0.85, 1.12, r()), o = suma([c[0], y, c[2]], e, R(min(y, H)) * 0.85), pun = (x) => { const h = g + 0.35 * x * x; return suma(suma(o, e, sin(mezcla(g * 0.75, h, x)) * l * x), [0, 1, 0], cos(mezcla(g * 0.75, h, x)) * l * x) }, fin = pun(1)
    const vieja = i === 0 || i === 2, morado = 0.35 * suave(0.5, 0.1, t), gr = r()
    M.tubo((lod > 1 ? [0, 1] : lod ? [0, 0.5, 1] : [0, 0.25, 0.5, 0.75, 1]).map((x) => [...pun(x), mezcla(0.0135, 0.0075, x)]), [7, 4, 3][lod], { col: (u, v) => funde(rampa(['#a3b56a', '#8fae5a', '#9fba66'], v), '#7a4a6a', morado), dat: [CLASE.piel, 0.15, 0.45, gr] })
    const nn = unidad(suma([0, 1, 0], e, mezcla(0.25, 0.9, t) * mezcla(0.6, 1.2, r()) - (t < 0.25 ? 0.5 : 0))), d = unidad(suma(suma(e, [0, 1, 0], mezcla(-0.5, 0.25, t)), cruz(e, [0, 1, 0]), (r() - 0.5) * 0.5)), k = mezcla(0.5, 0.27, pow(t, 2.4)) * mezcla(0.9, 1.1, r()) * (lod > 1 ? 1.1 : 1)
    M.con(marco(fin, unidad(suma(d, nn, -punto(d, nn))), nn, k), () => hojaPapaya(M, r, lod, { amarilla: vieja ? 0.52 : t < 0.2 ? 0.1 : 0, tonos: t > 0.85 ? ['#4f7f35', '#6f9a45'] : ['#2b5423', '#44732f'], cae: mezcla(0.42, 0.16, t) }))
  }
  // Frutos pegados al tallo, más grandes abajo.
  const m = 17
  for (let i = 0; i < m; i++) { const t = i / (m - 1), y = mezcla(H - 0.98, H - 0.36, t), a = i * DORADO + 0.4, k = mezcla(0.34, 0.1, pow(t, 0.9)) * mezcla(0.9, 1.1, r()), c = eje(y), e = gira2(a), q = R(y) + k * 0.21, o = [c[0] + e[0] * q, y, c[2] + e[2] * q], inc = mezcla(0.16, 0.5, t), color = i < 2 ? 'madura' : i < 4 ? 'pinta' : 'verde'
    pon('fruto', r() * 0.9, suma([c[0], y, c[2]], e, R(y)), () => M.pega(papayaDe(color, lod), coloca(suma(o, [0, 1, 0], -k * 0.5), [-e[0] * inc, 1, -e[2] * inc], r() * 6, k), mezcla(0.9, 1.08, r()))) }
  if (lod < 2) for (let i = 0; i < 11; i++) { const y = mezcla(H - 0.42, H - 0.1, i / 10), a = i * DORADO + 2, c = eje(y), e = gira2(a), d = unidad([e[0], 0.55, e[2]]), o = suma([c[0], y, c[2]], e, R(y)); pon('flor', r() * 0.9, o, () => { M.tubo([[...o, 0.004], [...suma(o, d, 0.03), 0.004]], 4, { col: '#9ab06a', dat: tallo() }); M.pega(copia('papaya', 2, 0), coloca(suma(o, d, 0.03), d, r() * 6, 0.05)) }) }
}
const papayas = new Map(), papayaDe = (color, lod) => { const k = color + lod; if (!papayas.has(k)) { const M = new Malla(); frutoPapaya(M, { color }, semilla(3), false, [0.62, 0.4, 0.26][lod], []); papayas.set(k, M) } return papayas.get(k) }
// Las dos flores juntas: al centro la hembra y a un lado el macho, más chico y en forma de tubo.
const florPapaya = propia((M, abre, r, fino) => {
  const fina = fino > 0.9, nu = fina ? 12 : 3, nv = fina ? 18 : 5
  const petalos = (o, k, y0, largoP, anchoP, ang, tubo) => { for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + 0.3, g = mezcla(0.05, ang, abre), g0 = mezcla(0.02, 0.32, abre), az = r() * 6; M.con(coloca(o, [0, 1, 0], -a, k), () => M.parche(nu, nv, (u, v) => {
    // Arco parejo: la cuerda mide L·v·sen(h)/h y va a la mitad del giro.
    const s = u * 2 - 1, h = (g * v) / 2, c = largoP * v * (h > 0.01 ? sin(h) / h : 1), w = anchoP * (v < 0.55 ? mezcla(0.52, 1, sin((v / 0.55) * PI / 2)) : pow(max(0, 1 - pow((v - 0.55) / 0.452, 2.3)), 0.6)), gira = (0.25 + 0.55 * abre) * v
    return [0.055 + sin(g0 + h) * c - 0.22 * w * s * s + 0.006 * sin(v * 9 + az) * s, y0 + cos(g0 + h) * c + gira * s * w * 0.9 + 0.35 * w * s * s, s * w * (1 - 0.25 * gira) + 0.06 * v * v * largoP * abre]
  }, { dat: [CLASE.petalo, 0.55, 0.35, r()], col: (u, v) => funde(rampa(tubo ? ['#dfe3b0', '#f6f1d2', '#fbf7df'] : ['#d5dca0', '#f4edc6', '#f7f0cf', '#f3e7ae'], v), '#e9d98a', 0.2 * pow(abs(u * 2 - 1), 3)) })) } }
  const caliz = (o, k, q) => { M.verticilo = 1; for (let i = 0; i < 5; i++) { const a = ((i + 0.5) / 5) * TAU + 0.3; M.con(coloca(o, [0, 1, 0], -a, k), () => M.parche(fina ? 5 : 1, fina ? 5 : 2, (u, v) => { const s = u * 2 - 1; return [q + 0.045 * v, -0.005 + 0.1 * v, s * 0.045 * pow(1 - v, 0.6)] }, { dat: [CLASE.hoja, 0.3, 0.3, r()], uv: (u, v) => [u, v * 0.5], col: (u, v) => rampa(['#7f9f4c', '#a9bd68'], v) })) } }
  // Hembra
  M.verticilo = 0
  M.tubo([[0, -0.3, 0, 0.04], [0, -0.1, 0, 0.05], [0, 0, 0, 0.085]], fina ? 12 : 5, { col: '#8fae5a', dat: tallo() })
  caliz([0, 0, 0], 1, 0.08)
  M.verticilo = 2
  petalos([0, 0.0, 0], 1, 0, 0.56, 0.13, 1.5, 0)
  M.verticilo = 4
  M.torno(fina ? 40 : 8, fina ? 14 : 4, (v, a) => [0.118 * pow(sin(PI * mezcla(0.1, 0.9, v)), 0.7) * (1 + 0.045 * cos(a * 5)), 0.01 + 0.3 * v], { col: (u, v) => rampa(['#b9cb7e', '#cddb9a', '#dfe5b0'], v), dat: [CLASE.piel, 0.3, 0.55, 0.5] })
  // Cinco estigmas que se abren como cuernitos de venado.
  for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + 0.3, e = gira2(a), lat = [-e[2], 0, e[0]], b = suma([0, 0.3, 0], e, 0.02), c = suma(suma(b, e, 0.045 + 0.02 * abre), [0, 1, 0], 0.045); M.tubo([[...b, 0.017], [...c, 0.014]], fina ? 7 : 3, { col: '#e9e6b0', dat: [CLASE.piel, 0.3, 0.3, 0.5] }); if (fina) for (const s of [-1.1, -0.4, 0.4, 1.1]) { const d = suma(suma(c, e, 0.05), lat, s * 0.04), h = suma(suma(d, e, 0.035), lat, s * 0.03); M.tubo([[...c, 0.011], [...suma(d, [0, 1, 0], 0.012), 0.009], [...suma(h, [0, 1, 0], -0.004 + 0.02 * (s > 0)), 0.005]], 5, { col: '#f0e6a4', dat: [CLASE.polen, 0.2, 0.2, r()] }) } }
  if (!fina) return
  // Macho: tubo angosto, cinco lóbulos y diez estambres en dos pisos.
  const o = [-0.62, 0.02, 0.2], k = 0.82
  M.verticilo = 0
  M.tubo([[o[0] - 0.05, -0.28, o[2], 0.016], [o[0], -0.05, o[2], 0.018], [o[0], 0.01, o[2], 0.028]], 8, { col: '#a3b96a', dat: tallo() })
  caliz([o[0], 0, o[2]], 0.5, 0.05)
  M.verticilo = 2
  M.con(coloca([o[0], 0, o[2]], [0, 1, 0], 0, 1), () => M.torno(24, 12, (v) => [mezcla(0.03, 0.056, pow(v, 1.6)), 0.005 + 0.33 * v], { col: (u, v) => rampa(['#dfe4b2', '#f6f1d4', '#f9f4da'], v), dat: [CLASE.petalo, 0.7, 0.3, 0.5] }))
  petalos([o[0], 0.33, o[2]], 0.44, 0, 0.56, 0.13, 1.7, 1)
  M.verticilo = 3
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, alta = i % 2, e = gira2(a), q = alta ? 0.05 : 0.036, y = alta ? 0.4 : 0.345, p = [o[0] + e[0] * q, y, o[2] + e[2] * q]; M.tubo([[o[0] + e[0] * 0.05, 0.31, o[2] + e[2] * 0.05, 0.005], [...p, 0.005]], 4, { col: '#f7f3d9', dat: [CLASE.petalo, 0.5, 0.3, 0.5] }); M.tubo([[...suma(p, [0, 1, 0], -0.018), 0.004], [...p, 0.013], [...suma(p, [0, 1, 0], 0.03), 0.012], [...suma(p, [0, 1, 0], 0.04), 0.003]], 6, { col: '#f0c53e', dat: [CLASE.polen, 0.1, 0.2, r()] }) }
})

// ---------- Árbol del viajero ----------
const BARCO = (cara) => (u, v) => { const q = abs(u * 2 - 1); return funde(rampa(cara ? ['#dfe2c2', '#eceddb', '#d3d9b0'] : ['#a9b886', '#c3cbaa', '#dadfc4', '#b9c296'], limita(v * 0.7 + 0.3 * sin(q * 9) * 0.3 + 0.2)), '#8a8a55', 0.5 * suave(0.93, 1, q) + 0.4 * suave(0.9, 1, v)) }
function abanico(M, r, lod, { n, y0, y1, pec, L, W, desde = 0.03, hasta = 1.62, grueso = 0.05, k = 1 }) {
  // Dos filas opuestas en un mismo plano: las de afuera son las más viejas.
  const orden = Array.from({ length: n }, (_, i) => i)
  for (const i of orden) {
    const t = i / (n - 1), s = i % 2 ? 1 : -1, hacia = [s, 0, (r() - 0.5) * 0.14], ang = mezcla(hasta, desde, pow(t, 0.92)) * 0.82 + (r() - 0.5) * 0.05, y = mezcla(y0, y1, t), o = [s * mezcla(0.1, 0.03, t) * k, y, (r() - 0.5) * 0.03], vieja = suave(0.45, 0, t), l = L * mezcla(0.82, 1.06, sin(PI * mezcla(0.25, 0.85, t))) * mezcla(0.93, 1.07, r()), pe = pec * mezcla(0.85, 1.05, t) * mezcla(0.95, 1.06, r()), entera = t > 0.86
    const en = hojaLarga(M, r, lod, { p: o, hacia: unidad(hacia), ang, cae: mezcla(0.5, 0.1, t) * mezcla(0.7, 1.4, r()), curva: 2.4, largo: l, ancho: W * mezcla(0.9, 1.1, r()), pec: pe, grueso: grueso * 0.72, rasga: entera ? 1 : mezcla(5, 13, r()) * (lod ? 0.6 : 1), rota: s * mezcla(0.75, 1.25, r()), venas: 9, copa: mezcla(0.25, 0.5, r()), peso: i < 2 ? 1.3 : 0.55 * vieja + 0.12, brillo: 0.3, tonos: entera ? ['#5f8f45', '#7ba556'] : ['#33602e', '#4b7c3c', '#628f4a'], nervio: ['#b9c98a', '#d3dca6'], pie: ['#a9b878', '#8fae66', '#a3bd78'], seca: i < 2 ? 0.95 : i < 4 ? 0.4 : vieja * 0.12, fino: lod ? 1 : 1.25 })
    // Vaina: la base ancha del pecíolo monta sobre la de enfrente, como trenza.
    const hoja = [[14, 9], [7, 4], [3, 2]][lod], tb = (0.95 * k) / (pe + l)
    M.parche(hoja[0], hoja[1], (u, v) => { const e = en(tb * v), a = (u - 0.5) * PI * mezcla(1.25, 1.7, v), q = mezcla(0.17, grueso * 0.8, pow(v, 0.75)) * k, h = mezcla(0.13, grueso * 0.75, pow(v, 0.8)) * k; return [e.p[0] + [s, 0][0] * cos(a) * h * cos(ang) - (v < 0.01 ? s * 0.02 : 0), e.p[1] - cos(a) * h * sin(ang) * 0.9, e.p[2] + sin(a) * q] }, { voltea: s > 0, dat: [CLASE.piel, 0.05, 0.35, r()], uv: (u, v) => [u * 2, v * 3], col: (u, v) => { const q = abs(u * 2 - 1); return funde(funde(rampa(['#8d8a5a', '#a3ac6c', '#9db870'], v), '#5d5a3a', 0.75 * suave(0.72, 0.98, q) * (1 - v * 0.7)), '#7a6a48', 0.5 * vieja * (1 - v) + 0.35 * suave(0.55, 0.75, nube(u * 4, v * 7 + i, 2)) * (1 - v)) } })
  }
}
function viajero(M, r, lod, pon) {
  const H = 2.35, f = r() * 9, nv = [60, 20, 7][lod], nu = [26, 12, 7][lod], R = (y) => 0.17 + 0.1 * exp(-y * 3.2) + 0.02 * sin(y * 2 + f)
  M.parche(nu, nv, (u, v) => { const a = u * TAU, y = v * (H + 0.35), g = lod ? 0 : 0.016 * pow(abs(sin(y * 21 + 0.5 * nube(cos(a) * 2, y, sin(a) * 2))), 5), q = R(y) * (1 + 0.07 * (nube(cos(a) * 1.8, y * 1.2, sin(a) * 1.8 + f) - 0.5)) + g; return [cos(a) * q + 0.04 * sin(y * 0.9 + f) * v, y - (v ? 0 : 0.12), sin(a) * q] }, {
    cierra: true, voltea: true, dat: [CLASE.tallo, 0, 0.12, 0.4], uv: (u, v) => [u * 3, v * 7],
    col: (u, v) => { const a = u * TAU, y = v * (H + 0.35), t = nube(cos(a) * 3, y * 5, sin(a) * 3), x = pow(abs(sin(y * 21 + 0.5 * nube(cos(a) * 2, y, sin(a) * 2))), 5); return funde(funde(rampa(['#5f574b', '#8c8171', '#a89c88'], limita(t * 1.4 - 0.2)), '#c9bb9c', 0.6 * x * (lod ? 0.4 : 1)), '#6b7048', 0.4 * suave(0.5, 0.7, nube(cos(a), y * 0.8 + f, sin(a))) * (1 - v)) },
  })
  // Muñones de las hojas que ya se cayeron y un par que cuelga, seco.
  if (lod < 2) for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1, y = H - 0.78 + i * 0.075, l = mezcla(0.1, 0.3, r()), q = [s * 0.15, y, (r() - 0.5) * 0.05], e = unidad([s, 0.55 + 0.05 * i, (r() - 0.5) * 0.2]), lat = [0, 0, 1], n0 = cruz(lat, e); M.parche(lod ? 5 : 9, lod ? 2 : 4, (u, v) => { const a = (u - 0.5) * PI * 1.5, w = mezcla(0.15, 0.06, pow(v, 0.7)) * (v > 0.99 ? 0.7 + 0.5 * r() : 1), c = suma(q, e, l * v); return suma(suma(c, lat, sin(a) * w), n0, -s * cos(a) * w * 0.55 * s) }, { voltea: true, dat: [CLASE.seco, 0.05, 0.12, r()], uv: (u, v) => [u * 3, v], col: (u, v) => funde(rampa(['#6f6248', '#9a8a66', '#7c6a4c'], v), '#4f4534', 0.6 * nube(u * 9, v * 3, i)) }) }
  // Ramos entre las bases de las hojas: barquitos en dos filas.
  const ramo = (x, y, s, k, az) => {
    const o = [x, y, 0.07 * (az ? 1 : -1)], d = unidad([s * 0.5, 1, 0.42 * (az ? 1 : -1)])
    pon('flor', az * 0.5 + 0.1, o, () => {
      const m = lod > 1 ? 4 : 9, lat = unidad(cruz(d, [0, 0, az ? 1 : -1]))
      M.tubo([0, 0.5, 1].map((t) => [...suma(o, d, t * 0.62 * k), 0.022 * k]), lod ? 4 : 8, { col: '#a3ae78', dat: [CLASE.piel, 0.1, 0.3, 0.5] })
      for (let j = 0; j < m; j++) { const t = j / (m - 1), z = j % 2 ? 1 : -1, p = suma(o, d, (0.1 + 0.5 * t) * k), e = unidad(suma(lat.map((c) => c * z), d, mezcla(0.5, 1.6, t))); M.pega(barcoDe(lod), marco(p, e, unidad(suma(d.map((c) => -c), e, 0.2)), mezcla(0.3, 0.2, t) * k), mezcla(0.9, 1.08, r()))
        if (lod < 2 && j > 1) for (let h = 0; h < (lod ? 2 : 5); h++) { const b = suma(p, e, (0.06 + 0.02 * h) * k), g = unidad(suma(suma(d, e, 0.2 + 0.25 * h), [0, 0, 1], (r() - 0.5) * 0.5)); M.tubo([[...b, 0.004], [...suma(b, g, 0.09 * k), 0.006], [...suma(b, g, 0.17 * k), 0.0012]], 3, { col: rampa(['#f3efdc', '#e0d9b0'], r()), dat: [CLASE.petalo, 0.5, 0.3, 0.5] }) } }
    })
  }
  // La hoja que viene sale enrollada, como lanza.
  M.tubo([[0, H + 0.9, 0, 0.05], [0.02, H + 2.6, 0.01, 0.045], [0.05, H + 3.4, 0.02, 0.05], [0.07, H + 4.3, 0.02, 0.004]], [8, 5, 3][lod], { col: (u, v) => rampa(['#a3b56f', '#86ad52', '#9cc262'], v), dat: [CLASE.piel, 0.2, 0.35, 0.5] })
  ramo(0.24, H + 0.28, 1, 1.15, 0.9); ramo(-0.22, H + 0.5, -1, 1.1, 0.5); ramo(-0.26, H + 0.15, -1, 1.1, 0)
  abanico(M, r, lod, { n: 23, y0: H - 0.28, y1: H + 1.0, pec: 2.05, L: 2.15, W: 0.74 })
}
const barcos = new Map(), barcoDe = (lod) => { if (!barcos.has(lod)) { const M = new Malla(); bractea(M, { L: 1, hondo: 0.17, gordo: 0.085, abre: 0.5, nu: [10, 6, 2][lod], nv: [8, 4, 2][lod], d: -0.3, pinta: BARCO(0) }); barcos.set(lod, M) } return barcos.get(lod) }
const florViajero = propia((M, abre, r, fino) => {
  const fina = fino > 0.9
  M.verticilo = 1
  for (const cara of [0, 1]) M.con(marco([-0.5, 0.04, 0], [1, 0.08, 0], [0, -1, 0]), () => bractea(M, { L: 1, hondo: 0.2, gordo: 0.085, abre: mezcla(0.3, 0.75, abre), nu: fina ? 34 : 12, nv: fina ? 26 : 9, cara, d: -0.3, pinta: BARCO(cara) }))
  // Pedazo del eje del que salen los barquitos.
  M.verticilo = 0
  M.tubo([[-0.6, 0.36, 0, 0.05], [-0.52, 0.06, 0, 0.066], [-0.57, -0.3, 0, 0.058]], fina ? 16 : 6, { col: (u, v) => funde(rampa(['#a9b886', '#98aa72', '#8c9c66'], v), '#77854f', 0.35 * nube(u * 12, v * 2, 3)), dat: [CLASE.piel, 0.1, 0.35, 0.5] })
  // Una pieza larga y angosta que se dobla hacia fuera conforme se abre.
  const tira = (o, a, L, W, g, k, col, nn = 16) => { const e = gira2(a), lat = [-e[2], 0, e[0]], az = r() * 9; M.parche(fina ? 12 : 2, fina ? nn : 4, (u, v) => { const s = u * 2 - 1, h = (g * v) / 2, c = L * v * (h > 0.01 ? sin(h) / h : 1), w = W * (v < 0.3 ? mezcla(0.55, 1, sin((v / 0.3) * PI / 2)) : pow(max(0, 1 - pow((v - 0.3) / 0.702, 1.7)), 0.8)), t = 0.12 + h; return suma(suma(suma(o, e, sin(t) * c - k * w * s * s + 0.012 * v), lat, s * w * 0.92 + 0.01 * sin(v * 6 + az) * v), [0, 1, 0], cos(t) * c + 0.25 * k * w * s * s * v) }, { dat: [CLASE.petalo, 0.25, 0.4, r()], col: (u, v) => { const q = abs(u * 2 - 1); return funde(funde(rampa(col, v), '#b9bf86', 0.4 * exp(-q * 9) + 0.12 * pow(0.5 + 0.5 * sin(q * 26), 4)), '#c9a96a', 0.45 * suave(0.9, 1, v) + 0.2 * suave(0.85, 1, q)) } }) }
  const CR = ['#c5cc92', '#eee9cb', '#f3ecd2', '#ece0b4'], flor = (x, z, incl, k, ab, todo) => M.con(coloca([x, 0.07 + 0.3 * max(0, x), z], [incl, 1, z], 0.3, k), () => {
    M.verticilo = 4
    M.torno(fina ? 18 : 8, 7, (v, a) => [0.034 * pow(sin(PI * mezcla(0.12, 0.88, v)), 0.5) * (1 + 0.1 * cos(a * 3)), -0.03 + 0.17 * v], { col: (u, v) => rampa(['#c9cf98', '#e3e4bd'], v), dat: [CLASE.piel, 0.2, 0.4, 0.5] })
    M.verticilo = 2
    for (let i = 0; i < 3; i++) tira([0, 0.13, 0], (i / 3) * TAU + 0.5, 0.72, 0.062, mezcla(0.02, [0.95, 0.75, 1.25][i], ab), 0.55, CR)
    // Dos pétalos juntos forman la funda de los estambres; el tercero es más corto.
    for (const q of [-1, 1]) tira([0, 0.13, 0], PI * 0.5 + q * 1.35, 0.58, 0.036, mezcla(0.01, 0.4, ab), 0.7, ['#eceac9', '#fbf9ec', '#f7f4e2'])
    tira([0, 0.13, 0], -PI * 0.5, 0.38, 0.03, mezcla(0.01, 0.7, ab), 0.5, ['#eceac9', '#fbf9ec', '#f7f4e2'])
    if (!todo) return
    M.verticilo = 3
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU, e = gira2(a), g = mezcla(0.03, 0.2, ab), b = (v) => suma([0, 0.13 + 0.57 * v * cos(g * v), 0], e, 0.014 + sin(g * (0.5 + v)) * 0.57 * v * 0.8); M.tubo([0, 0.25, 0.45].map((v) => [...b(v), 0.0055]), 5, { col: '#f2eccb', dat: [CLASE.petalo, 0.5, 0.3, 0.5] }); M.tubo([0.42, 0.46, 0.7, 0.95, 1].map((v, j) => [...b(v), [0.004, 0.0105, 0.0115, 0.0095, 0.002][j]]), 6, { col: (u, v) => rampa(['#e3cf86', '#d9bd66', '#e6d596'], v), dat: [CLASE.polen, 0.1, 0.2, r()] }) }
    M.verticilo = 4
    M.tubo([0, 0.3, 0.7, 1].map((v) => [0, 0.13 + 0.66 * v, 0, mezcla(0.0085, 0.0075, v)]), 7, { col: '#efe9c6', dat: [CLASE.piel, 0.3, 0.4, 0.5] })
    M.con(coloca([0, 0.79, 0], [0, 1, 0]), () => M.torno(12, 7, (v, a) => [0.02 * pow(sin(PI * mezcla(0.16, 0.99, v)), 0.8) * (1 + 0.15 * cos(a * 6)), 0.085 * v - 0.01], { col: (u, v) => rampa(['#efe9c6', '#dfe0a0', '#c9cf80'], v), dat: [CLASE.piel, 0.2, 0.8, 0.5] }))
  })
  flor(-0.03, 0, 0.05, 1, abre, true)
  flor(-0.24, 0.025, -0.16, 0.82, 0.12 * abre, false); flor(0.13, -0.02, 0.22, 0.74, 0.05 * abre, false); flor(0.23, 0.015, 0.34, 0.55, 0, false)
})
// Cápsula de tres valvas: adentro, semillas envueltas en una pelusa azul.
function frutoViajero(M, f, r, corte, fino, partes) {
  const fina = fino > 0.9, MAD = ['#3f2a1a', '#6b4a30', '#8a6644', '#a07c56'], w = (v) => 0.235 * pow(sin(PI * mezcla(0.1, 0.994, v)), 0.5), gruesa = 0.035
  const abierta = corte ? 0 : 1
  const valva = (i) => { const a0 = (i / 3) * TAU + PI / 2 + PI / 3, e = gira2(a0), lat = [-e[2], 0, e[0]], sale = (v) => abierta * 0.2 * v * v
    for (const cara of [0, 1, 2]) M.parche(cara === 2 ? 2 : fina ? 18 : 6, fina ? 26 : 8, (u, v) => {
      const lim = PI / 3 * (1 - 0.0 * v), a = cara === 2 ? 0 : (u * 2 - 1) * lim, q = w(v) * (1 + 0.1 * (1 - abs(a) / lim) - 0.04) - (cara === 1 ? gruesa : 0) + 0.006 * nube(a * 6 + i * 3, v * 9, cara)
      if (cara === 2) { const b = lim, q0 = mezcla(w(v) * 0.96, w(v) * 0.96 - gruesa, u); return suma(suma([0, -0.5 + v * 0.98, 0], e, cos(b) * q0 + sale(v)), lat, sin(b) * q0) }
      return suma(suma([0, -0.5 + v * 0.98, 0], e, cos(a) * q + sale(v)), lat, sin(a) * q)
    }, { voltea: cara === 1, dat: [cara === 1 ? CLASE.piel : CLASE.seco, 0, cara === 1 ? 0.4 : 0.15, 0.3 + i * 0.2], uv: (u, v) => [u * 2, v * 2], col: (u, v) => (cara ? rampa(['#c9a878', '#dcc092', '#b08a5c'], limita(v + 0.2 * sin(u * 20))) : funde(rampa(MAD, limita(0.1 + nube(u * 5 + i, v * 8, 2))), '#2f2015', 0.5 * pow(abs(u * 2 - 1), 6))) })
    if (cara2) M.parche(2, fina ? 26 : 8, (u, v) => { const b = -PI / 3, q0 = mezcla(w(v) * 0.96, w(v) * 0.96 - gruesa, u); return suma(suma([0, -0.5 + v * 0.98, 0], e, cos(b) * q0 + sale(v)), lat, sin(b) * q0) }, { voltea: true, dat: [CLASE.seco, 0, 0.15, 0.5], col: '#a88458' })
  }, cara2 = 1
  // Semilla café casi escondida en un arilo azul deshilachado.
  const semillaAzul = (p, k, g) => { M.con(coloca(p, [cos(g), sin(g * 2.3), sin(g)], g, k), () => {
    M.con(coloca([0, 0.12, 0], [0, 1, 0], 0, [0.52, 0.72, 0.46]), () => M.esfera(1, fina ? 10 : 5, { col: '#2a221d', dat: [CLASE.piel, 0, 0.9, 0.5] }))
    const m = fina ? 15 : 6
    for (let i = 0; i < m; i++) { const a = (i / m) * TAU + r() * 0.3, l = mezcla(1.1, 1.7, r()), b = (v) => { const y = -0.85 + v * l, q = 0.64 * sqrt(max(0.05, 1 - pow(y / 1.05, 2) * 0.8)) * (1 + 0.25 * v * v); return [cos(a + v * 0.3) * q, y, sin(a + v * 0.3) * q * 0.9] }; M.parche(1, 4, (u, v) => { const c = b(v), h = (u - 0.5) * 0.36 * (1 - 0.75 * v); return [c[0] - sin(a) * h, c[1] + 0.05 * sin(i * 3 + v * 7), c[2] + cos(a) * h] }, { dat: [CLASE.petalo, 0.3, 0.55, r()], col: (u, v) => rampa(['#16389e', '#1f4fd0', '#2f6bff', '#5f8cf5'], limita(v * 0.8 + 0.25 * r())) }) }
  }) }
  if (corte) {
    // Mitad de atrás: se ven dos cámaras con sus semillas en fila.
    for (const cara of [0, 1]) M.parche(fina ? 40 : 12, fina ? 26 : 8, (u, v) => { const a = PI + u * PI, q = w(v) * (1 + 0.05 * cos(a * 3 + PI / 2)) - (cara ? gruesa : 0) + 0.005 * nube(a * 5, v * 9, cara); return [cos(a) * q, -0.5 + v * 0.98, sin(a) * q * (cara ? 0.95 : 1)] }, { voltea: !cara, dat: [cara ? CLASE.piel : CLASE.seco, 0, cara ? 0.35 : 0.15, 0.4], uv: (u, v) => [u * 4, v * 2], col: (u, v) => (cara ? rampa(['#c9a878', '#dcc092', '#b08a5c'], v) : rampa(MAD, limita(0.1 + nube(u * 9, v * 8, 2)))) })
    for (const s of [-1, 1]) M.parche(3, 30, (u, v) => [s * (w(v) - gruesa * u * 1.05), -0.5 + v * 0.98, 0.001], { voltea: s < 0, dat: [CLASE.seco, 0, 0.1, 0.5], col: (u, v) => rampa(['#6b4a30', '#a88458', '#c9a878'], u) })
    M.parche(4, 26, (u, v) => [(u * 2 - 1) * mezcla(0.022, 0.012, v), -0.5 + v * 0.95, -0.01], { dat: [CLASE.seco, 0, 0.1, 0.5], col: '#b8946a', voltea: true })
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const v = mezcla(0.13, 0.84, i / 5), q = (w(v) - gruesa) * 0.52; semillaAzul([s * q, -0.5 + v * 0.98, -0.02], 0.062, i * 2.1 + s) }
    partes.push({ n: 'Cáscara de madera', p: [-0.215, 0.12, 0.005] }, { n: 'Cubierta azul: el arilo', p: [0.13, 0.05, 0.04] }, { n: 'Pared entre dos cámaras', p: [0, 0.32, 0] })
  } else {
    for (let i = 0; i < 3; i++) valva(i)
    for (let i = 0; i < 3; i++) for (let j = 0; j < (fina ? 8 : 4); j++) { const a = (i / 3) * TAU + PI / 2 + PI / 3 + (j % 2 ? 0.42 : -0.42), v = mezcla(0.34, 0.9, j / 8), q = w(v) * 0.5 + 0.1 * v * v; semillaAzul([cos(a) * q, -0.5 + v * 0.98, sin(a) * q], 0.062, i * 2 + j * 1.3) }
    partes.push({ n: 'Se abre en tres', p: [0.02, 0.3, 0.2] }, { n: 'Semillas con cubierta azul', p: [0.02, 0.05, 0.16] })
  }
  M.tubo([[0, -0.47, 0, 0.075], [0, -0.56, 0, 0.055], [0.015, -0.72, 0, 0.05]], 9, { col: (u, v) => rampa(['#6b4a30', '#8a7a52'], v), dat: [CLASE.seco, 0, 0.1, 0.5] })
}

// ---------- Aro gigante ----------
const espiral = (M, n, f) => { for (let i = 0; i < n; i++) f(i, (i + 0.5) / n, i * DORADO) }
// Manchas redondas y pálidas, como líquenes, sobre el palo verde.
const manchas = (a, y, k = 1) => { const i0 = (a / TAU) * 7, j0 = y * 11 * k; let m = 0; for (let i = floor(i0) - 1; i <= floor(i0) + 1; i++) for (let j = floor(j0) - 1; j <= floor(j0) + 1; j++) { const c = ((i % 7) + 7) % 7, x = i + 0.5 + 0.7 * (azar(c, j, 3) - 0.5), z = j + 0.5 + 0.7 * (azar(c, j, 7) - 0.5), q = mezcla(0.16, 0.56, azar(c, j, 11)); m = max(m, suave(q, q * 0.72, sqrt((i0 - x) ** 2 + (j0 - z) ** 2)) * (azar(c, j, 17) > 0.25 ? 1 : 0)) } return m }
const MORADO = ['#3a0f1f', '#571a2c', '#6b1f33', '#5d1a2c']
// Espata: una sola hoja plisada en forma de campana. ab: qué tan abierta. corta: ventana para ver a las flores.
function espata(M, r, { nu, nv, ab = 1, corta = 0, fina = 0 }) {
  const N = 26, perfil = (v) => pasa([[0.058, 0.0], [0.15, 0.03], [0.205, 0.14], [mezcla(0.2, 0.235, ab), 0.3], [mezcla(0.17, 0.33, ab), 0.5], [mezcla(0.13, 0.47, ab), mezcla(0.78, 0.68, ab)], [mezcla(0.05, 0.59, ab), mezcla(1.05, 0.77, ab)], [mezcla(0.02, 0.655, ab), mezcla(1.15, 0.755, ab)]], v)
  const lugar = (a, v, g) => {
    const [q, y] = perfil(v), h = pow(v, 1.6), pl = 0.5 + 0.5 * cos(a * N + 2 * sin(a * 3)), R = q * (1 - (0.05 + 0.11 * h) * pl * mezcla(0.5, 1, ab)) * (1 + 0.05 * h * sin(a * 3 + 1)) + g, riza = ab * h * h * (0.045 * sin(a * 9 + 1) + 0.03 * sin(a * 17) + 0.035 * pl), borde = 0.07 * (a / TAU - 0.5) * suave(0.1, 0.5, v)
    return [cos(a) * (R + borde), y + riza + 0.045 * h * cos(a - 0.6), sin(a) * (R + borde), pl]
  }
  // Con ventana, la parte de abajo se dibuja aparte y le falta el frente.
  const tramos = corta ? [[0, 0.46, corta], [0.46, 1, 0]] : [[0, 1, 0]]
  for (const cara of [0, 1]) for (const [v0, v1, w] of tramos) M.parche(nu, corta ? nv >> 1 : nv, (u, v) => {
    // La orilla de la hoja se encima sobre sí misma por un lado.
    const a = w ? PI / 2 + w + u * (TAU - 2 * w) : -0.9 + u * (TAU + 0.22), p = lugar(a, mezcla(v0, v1, v), cara ? -0.007 : 0.004)
    return [p[0], p[1], p[2]]
  }, {
    voltea: !cara, dat: [CLASE.petalo, cara ? 0.25 : 0.35, cara ? 0.35 : 0.25, 0.4], uv: (u, v) => [0.5 + (u - 0.5) * 0.5, 0.3 + v * 0.5],
    col: (u, h0) => { const v = mezcla(v0, v1, h0), a = w ? PI / 2 + w + u * (TAU - 2 * w) : -0.9 + u * (TAU + 0.22), pl = 0.5 + 0.5 * cos(a * N + 2 * sin(a * 3)), h = nube(cos(a) * 2, v * 4, sin(a) * 2); return cara ? funde(rampa(['#d9d3a0', '#a07a5a', '#6b2436', '#6b1f33', '#571a2c', '#64203a'], limita(v * 1.15)), '#2f0a18', 0.45 * pl * v) : funde(funde(rampa(['#b9c98f', '#9db07a', '#8ba36c', '#7c8f5a'], v), '#dfe6bf', 0.3 * (1 - pl)), '#6b1f33', limita(0.95 * suave(0.9, 1, v) + 0.25 * suave(0.55, 0.9, v) * h)) },
  })
}
// Columna hueca y arrugada.
function columnaTitan(M, { nu, nv, y0 = 0.3, y1 = 1.95 }) {
  const R = (v) => pasa([[0.085], [0.125], [0.128], [0.112], [0.094], [0.078], [0.06], [0.038], [0.0]], v)[0]
  M.parche(nu, nv, (u, v) => { const w = 1 - pow(1 - v, 1.25), a = u * TAU, y = mezcla(y0, y1, w), q = R(w) * (1 + 0.05 * sin(a * 3 + y * 2.6) * (1 - w) + 0.09 * (nube(cos(a) * 2.2, y * 5, sin(a) * 2.2) - 0.5) + 0.035 * sin(a * 7 + 3 * nube(1, y * 3, a)) * suave(0.5, 0, w)); return [cos(a) * q + 0.05 * w * w, y, sin(a) * q + 0.02 * sin(w * 4)] }, { cierra: true, voltea: true, dat: [CLASE.piel, 0.05, 0.25, 0.4], uv: (u, v) => [u * 2, v * 4], col: (u, v) => { const a = u * TAU, h = nube(cos(a) * 3, v * 9, sin(a) * 3); return funde(rampa(['#e0d49a', '#d6c98a', '#c9b97c', '#b8a46c', '#a89058'], limita(v * 1.05)), '#7d6a42', 0.55 * suave(0.45, 0.75, h)) } })
}
function bajoTitan(M, r, lod, { alto = 0.2 }) {
  // Cabo corto y, a su lado, las escamas secas que envolvían al botón.
  M.parche([20, 10, 6][lod], [8, 3, 1][lod], (u, v) => { const a = u * TAU, q = mezcla(0.066, 0.06, v); return [cos(a) * q, mezcla(-0.06, alto + 0.03, v), sin(a) * q] }, { cierra: true, voltea: true, dat: tallo(), col: (u, v) => funde('#6f8a4e', '#d3dcb8', 0.8 * manchas(u * TAU, v * 0.3 + 2, 2)) })
  if (lod < 2) for (let i = 0; i < 5; i++) { const a = i * 2.3 + 0.6, l = mezcla(0.16, 0.34, r()), e = gira2(a), f = r() * 9; M.parche(lod ? 4 : 9, lod ? 3 : 8, (u, v) => { const b = a + (u - 0.5) * 2.1 * (1 - 0.72 * v * v), q = 0.078 + 0.03 * i * 0.3 + 0.13 * v * v; return [cos(b) * q + 0.012 * sin(u * 9 + f), -0.03 + v * l - 0.1 * v * v * v, sin(b) * q + 0.012 * sin(v * 8 + f)] }, { dat: [CLASE.seco, 0.3, 0.1, r()], col: (u, v) => funde(rampa(['#a3a06a', '#b59c74', '#8a6a4c'], v), '#5d4433', 0.5 * nube(u * 5, v * 5, f)) }) }
}
const hojitas = new Map()
function hojitaDe(lod, i) {
  const k = lod * 10 + i
  if (!hojitas.has(k)) {
    const M = new Malla(), r = semilla(40 + i), nv = [10, 7, 3, 2][lod + 1], nu = [6, 4, 2, 2][lod + 1], cae = mezcla(0.1, 0.34, i / 3), on = i * 2.1
    M.parche(nu, nv, (u, v) => { const x = u * 2 - 1, w = 0.2 * pow(sin(PI * pow(mezcla(0.02, 1, v), 0.78)), 0.75) * (1 - 0.6 * suave(0.74, 0.95, v)) + 0.006, y = v; return [x * w + 0.03 * sin(v * 5 + on) * v, y, 0.3 * abs(x) * w - 0.9 * x * x * w * 0.35 - cae * v * v - (v > 0.8 ? (v - 0.8) * 0.5 : 0) + 0.012 * sin(v * 14 + on) * abs(x)] }, { dat: [CLASE.hoja, 0.6, 0.6, r()], uv: (u, v) => [u, v], col: (u, v) => funde(rampa([['#2f5f2c', '#3f7a3a'], ['#376a30', '#4b8440'], ['#2a5628', '#3a7034'], ['#4a7a35', '#6a9a48']][i], v), '#24421f', 0.2 * abs(u * 2 - 1)) })
    hojitas.set(k, M)
  }
  return hojitas.get(k)
}
// Una sola hoja del tamaño de un árbol: el palo se abre en tres ramas casi acostadas que se vuelven a dividir.
function hojaTitan(M, r, lod, { H = 3.15, k = 1, fino = 0 } = {}) {
  const nv = [fino ? 190 : 120, 34, 8][lod], nu = [fino ? 44 : 26, 10, 5][lod], incl = [0.1 * (r() - 0.5), 0.1 * (r() - 0.5)], eje = (v) => [incl[0] * H * v * v, v * H, incl[1] * H * v * v], R = (v) => (mezcla(0.078, 0.046, v) + 0.02 * exp(-v * 30)) * mezcla(1, k, 0.5)
  M.parche(nu, nv, (u, v) => { const a = u * TAU, c = eje(v), q = R(v) * (1 + 0.02 * sin(a * 3 + v * 5)); return [c[0] + cos(a) * q, c[1] - (v ? 0 : 0.08), c[2] + sin(a) * q] }, { cierra: true, voltea: true, dat: [CLASE.piel, 0.05, 0.45, 0.4], uv: (u, v) => [u, v * H], col: (u, v) => { const a = u * TAU, y = v * H, h = nube(cos(a) * 2, y * 2, sin(a) * 2); return funde(rampa(['#3d5a30', '#4f6e3e', '#62824a'], h), rampa(['#aebd90', '#d3dcbc'], h), (lod > 1 ? 0.25 : lod ? 0.6 : 0.92) * manchas(a, y)) } })
  const top = eje(1), pone = (o, d, L) => { const n = unidad(suma([0, 1, 0], [r() - 0.5, 0, r() - 0.5], 0.5)), y = unidad(suma(d, [0, 1, 0], -0.25 - 0.2 * r())); M.pega(hojitaDe(fino ? -1 : lod, floor(r() * 3.4)), marco(o, y, n, L * (lod > 1 ? 1.28 : 1)), mezcla(0.82, 1.14, r())) }
  const palito = (P, lados, a, b) => M.tubo(lod > 1 ? [P[0], P[P.length - 1]].map((p, i) => [...p, i ? b : a]) : curva(P, lod ? 3 : 7).map((p, i, l) => [...p, mezcla(a, b, i / (l.length - 1))]), lados, { col: (u, v) => funde('#5d7c44', '#c3cfa0', lod ? 0.1 : 0.4 * suave(0.62, 0.7, nube(u * 5, v * 12, a * 90))), dat: [CLASE.piel, 0.1, 0.4, r()] })
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU + 0.5 + (r() - 0.5) * 0.25, e = gira2(a), q = suma(suma(top, e, 0.34 * k), [0, 1, 0], 0.27 * k)
    palito([top, suma(suma(top, e, 0.14 * k), [0, 1, 0], 0.17 * k), q], [9, 5, 3][lod], 0.042 * k, 0.03 * k)
    for (const s of [-1, 1]) {
      const b = a + s * mezcla(0.42, 0.62, r()), h = gira2(b), lat = [-h[2], 0, h[0]], L = mezcla(1.0, 1.25, r()) * k, P = [q, suma(suma(q, h, L * 0.35), [0, 1, 0], 0.09 * k), suma(suma(q, h, L * 0.7), [0, 1, 0], 0.03 * k), suma(suma(q, h, L), [0, 1, 0], -0.17 * k)], en = (t) => pasa(P, t)
      palito(P, [7, 4, 3][lod], 0.026 * k, 0.007 * k)
      const m = lod > 1 ? 5 : 7
      for (let j = 0; j < m; j++) {
        const t = mezcla(0.14, 0.9, j / (m - 1)), z = j % 2 ? 1 : -1, o = en(t), d = unidad(suma(suma(h, lat, z * mezcla(1.5, 0.8, t)), [0, 1, 0], mezcla(0.16, -0.1, r()))), l = mezcla(0.62, 0.26, t) * k * mezcla(0.85, 1.15, r()), fin = suma(suma(o, d, l), [0, 1, 0], -0.05 * l)
        if (lod < 2) palito([o, suma(suma(o, d, l * 0.5), [0, 1, 0], 0.03 * l), fin], lod ? 3 : 5, 0.011 * k, 0.004 * k)
        const w = [6, 5, 3][lod], ld = unidad(cruz(d, [0, 1, 0]))
        for (let c = 0; c < w; c++) { const x = (c + 0.6) / w, g = c === w - 1 ? 0 : c % 2 ? 1 : -1; pone(suma(suma(o, d, l * x), [0, 1, 0], 0.02 * sin(x * 3)), suma(d, ld, g * 1.15), mezcla(0.2, 0.33, r()) * k * (g ? 1 : 1.12)) }
        pone(o, unidad(suma(h, lat, -z * 1.1)), mezcla(0.17, 0.27, r()) * k)
      }
      pone(en(1), h, 0.3 * k)
    }
  }
}
function titan(M, r, lod, pon) {
  // El ramo y la hoja nunca salen juntos de la misma planta: la hoja de al lado es de otra.
  const k = 1.14, y = 0.2
  bajoTitan(M, r, lod, { alto: y })
  M.con(coloca([0, y, 0], [0.03, 1, 0.03], 2.4, k), () => { espata(M, r, { nu: [156, 52, 18][lod], nv: [24, 9, 4][lod] }); columnaTitan(M, { nu: [26, 12, 6][lod], nv: [46, 14, 6][lod], y0: 0.06 }) })
  M.con(coloca([-1.55, 0, -0.75], [0, 1, 0], 0.4), () => hojaTitan(M, r, lod, { H: 3.2 }))
}
const florTitan = propia((M, abre, r, fino) => {
  const fina = fino > 0.9, y = 0.0
  M.verticilo = 0
  M.parche(fina ? 60 : 12, fina ? 24 : 3, (u, v) => { const a = u * TAU, q = mezcla(0.064, 0.062, v); return [cos(a) * q, mezcla(-0.34, y + 0.015, v), sin(a) * q] }, { cierra: true, voltea: true, dat: tallo(), col: (u, v) => funde('#6f8a4e', '#d9e0c2', 0.85 * manchas(u * TAU, v * 0.3 + 2, 2)) })
  M.verticilo = 2
  M.con(coloca([0, y, 0], [0, 1, 0]), () => espata(M, r, { nu: fina ? 200 : 40, nv: fina ? 36 : 8, ab: mezcla(0, 1, suave(0, 1, abre)), corta: 0.78 }))
  M.verticilo = 1
  M.con(coloca([0, y, 0], [0, 1, 0]), () => columnaTitan(M, { nu: fina ? 48 : 12, nv: fina ? 90 : 12, y0: 0.27 }))
  // Abajo las hembras, como botellitas de cuello oscuro; arriba, el anillo de machos.
  M.verticilo = 4
  M.torno(20, 4, (v) => [mezcla(0.066, 0.084, v), 0.02 + 0.17 * v], { voltea: false, col: '#c9b98a', dat: [CLASE.piel, 0, 0.2, 0.5] })
  const she = new Malla(), he = new Malla()
  she.verticilo = 4; he.verticilo = 3
  she.torno(6, 5, (v) => [[0.55, 1, 0.82, 0.3, 0.26, 0.3][round(v * 5)] * 0.0085, [0, 0.007, 0.014, 0.018, 0.027, 0.034][round(v * 5)]], { col: (u, v) => rampa(['#e6b0a4', '#d98c8c', '#c8707a', '#5a2038', '#5a2038', '#5a2038'], v), dat: [CLASE.piel, 0.1, 0.7, 0.5] })
  const nh = she.n
  she.esfera(0.0052, 4, { col: '#e9d27a', dat: [CLASE.polen, 0, 0.5, 0.5] })
  for (let i = nh; i < she.n; i++) she.pos[i * 3 + 1] += 0.035
  he.torno(5, 3, (v) => [[0.8, 1, 0.85, 0][round(v * 3)] * 0.0062, [0, 0.008, 0.012, 0.0125][round(v * 3)]], { col: (u, v) => rampa(['#d9c58a', '#efe3b8', '#f6eecb'], v), dat: [CLASE.piel, 0.2, 0.5, 0.5] })
  const F = fina ? 11 : 4, P = fina ? 25 : 10
  for (let j = 0; j < F; j++) for (let i = 0; i < P; i++) { const v = (j + 0.5) / F, a = ((i + (j % 2) / 2) / P) * TAU, q = mezcla(0.066, 0.084, v), e = [cos(a), 0.18, sin(a)]; M.pega(she, coloca([cos(a) * q, 0.022 + 0.165 * v, sin(a) * q], e, r() * 6, mezcla(0.9, 1.1, r()))) }
  const G = fina ? 8 : 3, Q = fina ? 42 : 12
  for (let j = 0; j < G; j++) for (let i = 0; i < Q; i++) { const v = (j + 0.5) / G, a = ((i + (j % 2) / 2) / Q) * TAU, q = mezcla(0.085, 0.092, v); M.pega(he, coloca([cos(a) * q, 0.195 + 0.085 * v, sin(a) * q], [cos(a), 0.05, sin(a)], r() * 6, mezcla(0.9, 1.1, r()))) }
  M.verticilo = 3
  M.torno(20, 3, (v) => [mezcla(0.084, 0.09, v), 0.188 + 0.098 * v], { col: '#d6c48a', dat: [CLASE.piel, 0, 0.2, 0.5] })
})
// Mazorca de bayas: maduran de verde a rojo anaranjado.
function frutoTitan(M, f, r, corte, fino, partes) {
  const fina = fino > 0.9, n = fina ? 250 : 70, w = (v) => 0.155 * pow(sin(PI * mezcla(0.1, 0.94, v)), 0.45), B = new Malla()
  B.torno(fina ? 10 : 5, fina ? 7 : 3, (v) => [pow(sin(PI * mezcla(0.02, 0.985, v)), 0.75) * 0.5, v], { col: '#ffffff', dat: [CLASE.piel, 0.1, 0.9, 0.5] })
  M.parche(18, 10, (u, v) => { const a = corte ? PI + u * PI : u * TAU; return [cos(a) * w(v) * 0.86, -0.42 + 0.86 * v, sin(a) * w(v) * 0.86] }, { cierra: !corte, voltea: true, col: '#a8894e', dat: [CLASE.piel, 0, 0.2, 0.5] })
  const TONO = ['#7d9a3f', '#d9a02c', '#e2701f', '#d9431e', '#c43318']
  espiral(M, n, (i, t, a) => {
    if (corte && sin(a) > 0.06) return
    const q = w(t) * 0.84, l = mezcla(0.078, 0.098, r()), c = rampa(TONO, limita(0.95 - 0.55 * t + 0.35 * (r() - 0.5))), ini = M.n
    M.pega(B, coloca([cos(a) * q, -0.42 + 0.86 * t, sin(a) * q], [cos(a), 0.22, sin(a)], r() * 6, [l * 0.62, l, l * 0.62]), 1)
    for (let j = ini; j < M.n; j++) { const e = funde(c, '#2b1510', limita((j - ini) / (M.n - ini) - 0.86) * 5); M.col[j * 3] = e[0]; M.col[j * 3 + 1] = e[1]; M.col[j * 3 + 2] = e[2] }
  })
  M.tubo([[0, -0.38, 0, 0.1], [0, -0.52, 0, 0.082], [0, -0.78, 0, 0.078]], 18, { col: (u, v) => funde('#6f8a4e', '#d3dcb8', 0.75 * manchas(u * TAU, v * 0.5, 3)), dat: tallo() })
  for (let i = 0; i < 14; i++) { const a = i * DORADO; if (corte && sin(a) > -0.1) continue; M.tubo([[cos(a) * 0.03, 0.4, sin(a) * 0.03, 0.02], [cos(a) * 0.045, 0.47 + 0.04 * r(), sin(a) * 0.045, 0.006]], 5, { col: '#6b5238', dat: [CLASE.seco, 0, 0.1, r()] }) }
  if (corte) {
    M.parche(40, 50, (u, v) => { const x = u * 2 - 1; return [x * w(v) * 0.87, -0.42 + 0.86 * v, 0.004] }, { voltea: true, dat: [CLASE.piel, 0.2, 0.35, 0.5], col: (u, v) => funde(rampa(['#f0e6c0', '#e9dba8', '#c9a866'], pow(abs(u * 2 - 1), 3)), '#d6c28a', 0.6 * nube(u * 14, v * 20, 2)) })
    // Bayas de la orilla, partidas: pulpa delgada y dos semillas.
    for (const s of [-1, 1]) for (let j = 0; j < 9; j++) { const t = mezcla(0.1, 0.9, j / 8), q = w(t) * 0.86, l = 0.098, W = 0.038, c = rampa(TONO, limita(0.95 - 0.55 * t)), o = [s * q, -0.42 + 0.86 * t, 0.01], m = marco(o, [s, 0.22, 0], [0, 0, 1]); M.con(m, () => { M.parche(18, 4, (u, v) => { const g = u * TAU, x = cos(g) * W * v, y = l * 0.5 + sin(g) * l * 0.5 * v; return [x, y, 0.004] }, { cierra: true, voltea: true, dat: [CLASE.piel, 0.3, 0.8, 0.5], col: (u, v) => (v > 0.9 ? c : rampa(['#f6c27a', '#f0a050', c], v)) }); for (const g of [-1, 1]) M.con(coloca([g * 0.014, l * 0.5, 0.006], [g * 0.1, 1, 0], 0, [0.0115, 0.027, 0.008]), () => M.esfera(1, 9, { col: '#8a6a3c', dat: [CLASE.piel, 0, 0.6, 0.5] })) }) }
    partes.push({ n: 'Eje de la mazorca', p: [0, 0.05, 0.01] }, { n: 'Pulpa de la baya', p: [w(0.5) * 0.86 + 0.082, 0.03, 0.016] }, { n: 'Semilla: de una a tres', p: [-w(0.4) * 0.86 - 0.05, -0.06, 0.018] })
  } else partes.push({ n: 'Cada baya fue una flor hembra', p: [0.12, 0.05, 0.2] }, { n: 'Resto de la columna', p: [0.03, 0.44, 0.03] })
}

const selva = {
  formas: {
    monstera: entera(3.9, 331, monstera, { tronco: { radio: 0.16 }, aire: 2.2, rigidez: 0.002 }),
    heliconia: entera(2.5, 332, heliconia, { aire: 1.5, rigidez: 0.03, detalle: 3.4, corteza: { tipo: 'lisa', col: ['#4c6431', '#6f8f4a', '#90ad62'], celdas: 9, talla: 1 } }),
    pitahaya: entera(2.6, 333, pitahaya, { tronco: { radio: 0.14 }, aire: 1.7, rigidez: 0.004, detalle: 3.2, corteza: { tipo: 'lisa', col: ['#3f6f3a', '#5b8f4e', '#7aa85f'], celdas: 9, talla: 1 } }),
    papaya: entera(3.9, 334, papaya, { tronco: { radio: 0.1 }, aire: 2, rigidez: 0.01 }),
    'arbol-del-viajero': entera(7, 335, viajero, { tronco: { radio: 0.2 }, aire: 4.2, rigidez: 0.006, detalle: 3.6, corteza: { tipo: 'anillos', col: ['#5f574b', '#8c8171', '#a89c88'], celdas: 9, talla: 1 } }),
    titan: entera(4.2, 336, titan, { aire: 2.6, rigidez: 0.004, detalle: 3.2 }),
  },
  flores: {
    'arbol-del-viajero': { petalos: florViajero },
    titan: { petalos: florTitan },
    pitahaya: {
      sepalos: tuboPitahaya,
      petalos: [
        { n: 7, vueltas: 2, largo: 0.52, ancho: 0.085, beta: [0.5, 0.9], abre: [128, 104], cierra: 7, radio: 0.1, sube: 0.18, cae: 0.45, caeCerrada: -0.1, copa: 0.2, pasos: 12, cara: 4, suelto: 0.3, pinta: pinta({ base: '#a9bd5e', punta: '#dfe08e', orilla: '#c9a86a' }) },
        { n: 12, vueltas: 2, largo: 0.5, ancho: 0.27, beta: [0.62, 0.75], abre: [66, 42], cierra: 5, radio: [0.1, 0.085], sube: 0.19, cae: 0.16, caeCerrada: -0.25, copa: 0.28, onda: 0.012, pasos: 14, cara: 6, suelto: 0.16, trans: 0.85, brillo: 0.3, pinta: pinta({ base: '#f1f3d2', punta: '#fdfdf7', veta: 0.05 }) },
      ],
      estambres: { n: 330, espiral: true, radio: 0.085, largo: 0.27, abre: [6, 50], sube: 0.19, escalon: -0.04, curva: 0.05, col: '#f6ebb8', grueso: 0.0028, antera: { largo: 0.026, grueso: 0.006, col: '#ead07a' } },
      pistilo: { sube: 0.1, largo: 0.46, grueso: 0.017, col: '#e6df9e', estigma: { n: 24, talla: 0.0075, largo: 0.085, col: '#efe7b2' } },
    },
    papaya: { petalos: florPapaya },
    heliconia: { petalos: florHeliconia },
    monstera: { pie: { largo: 0.7, grueso: 0.05, col: '#6f9a4c' }, petalos: florMonstera },
  },
  frutos: {
    'arbol-del-viajero': { especial: 'pina', tipo: 'Cápsula', talla: 0.08, dibuja: frutoViajero },
    titan: { especial: 'pina', tipo: 'Baya', talla: 0.5, dibuja: frutoTitan },
    pitahaya: { especial: 'pina', tipo: 'Baya', talla: 0.15, dibuja: frutoPitahaya },
    papaya: { especial: 'pina', corte: 'ancho', tipo: 'Baya', talla: 0.3, dibuja: frutoPapaya },
    heliconia: { tipo: 'Drupa', talla: 0.013, w: 0.88, e: 0.8, punta: 0.02, n: 3, hondo: 0.05, piel: (u, v) => funde(funde(rampa(['#2a2c74', '#383a8a', '#474a9c', '#585694'], limita(v * 0.7 + 0.5 * (nube(cos(u * TAU) * 2, v * 4, sin(u * TAU) * 2) - 0.3))), '#8f93c4', 0.35 * suave(0.5, 0.75, nube(cos(u * TAU) * 5, v * 9, sin(u * TAU) * 5))), '#ece2b0', suave(0.86, 0.99, v)), dat: [CLASE.piel, 0.05, 0.6, 0.5], corte: 'largo', capas: [['Cáscara brillante', 1, '#34388f'], ['Pulpa', 0.93, ['#c9bfe0', '#e6dff0']], ['Huesito duro: guarda una semilla', { x: -0.17, y: -0.02, a: 0.15, b: 0.31, sale: 0.1 }, '#a98a5e']], semillas: { en: [[0.17, -0.02], [0.17, -0.02]], a: 0.15, b: 0.31, sale: 0.1, col: '#a98a5e', gira: 0 }, rabo: 0.05, colgante: 0.14 },
    monstera: { especial: 'pina', tipo: 'Infrutescencia', talla: 0.22, dibuja: frutoMonstera },
  },
  hojas: {
    'arbol-del-viajero': {
      t: 'paralela', real: 4.6,
      dibuja(M) { hojaLarga(M, semilla(23), 0, { p: [0, -0.95, 0], hacia: [0, 0, 1], ang: -0.08, cae: 0.28, largo: 1, ancho: 0.33, pec: 0.95, grueso: 0.0145, rasga: 7, fino: 2.4, venas: 9, copa: 0.22, tonos: ['#3f7a3c', '#4f8a4a', '#64994f'], nervio: ['#bccb8c', '#d3dca6'], pie: ['#a9b878', '#8fae66', '#a9c07c'], trans: 0.8 }) },
      puntos: [['Punta', 0, 0.97], ['Nervio central', 0, 0.45], ['Nervios paralelos', -0.1, 0.6], ['El viento la rasga por sus nervios', 0.16, 0.42], ['Pecíolo: mide varios metros', 0, -0.5]],
    },
    titan: {
      t: 'compuesta', real: 4.4,
      dibuja(M) { hojaTitan(M, semilla(17), 0, { H: 3.15, fino: 1 }) },
      puntos: [['Folíolo: una hojita', 1.0, 3.25], ['El palo se abre en tres ramas', 0, 3.2], ['Cada rama se vuelve a dividir', -0.5, 3.5], ['Manchas: parecen líquenes', 0.05, 1.9], ['Pecíolo: parece tronco, pero es el palito de la hoja', 0, 0.6]],
    },
    pitahaya: {
      t: 'espina', real: 0.3,
      dibuja(M) {
        const r = semilla(6), A = aletas(M, r, 0, [[0.0, -0.06, 0], [0.02, 0.25, 0.01], [-0.02, 0.6, 0.0], [0.03, 1.0, 0.02]], { ancho: 0.17, giro: -0.35, tuerce: 0.25, paso: 0.17, punta: false, fino: 4 }), n = A.pts.length - 1
        // En cada muesca, una areola con espinas cortitas.
        for (let c = 0; c < 3; c++) for (let j = 1; j < 6; j++) { const i = round((n * j) / 6), a = (c * TAU) / 3 - 0.35 + 0.25 * 1.06 * (j / 6), q = A.R(i, 1) * 0.985, e = [0, 1, 2].map((k) => A.m[i][0][k] * cos(a) + A.m[i][1][k] * sin(a)), p = suma(A.pts[i], e, q); M.con(coloca(p, e, 0, [0.017, 0.012, 0.022]), () => M.esfera(1, 9, { col: '#8d7a5c', dat: [CLASE.seco, 0, 0.1, r()] })); for (let k = 0; k < 3; k++) { const d = unidad(suma(suma(e, [0, 1, 0], [0.9, -0.8, 0.1][k]), cruz(e, [0, 1, 0]), [0.3, -0.2, 0.8][k])); M.tubo([[...p, 0.006], [...suma(p, d, 0.025), 0.004], [...suma(p, d, 0.05), 0.0006]], 5, { col: rampa(['#4a3a2c', '#8a7050'], r()), dat: [CLASE.tallo, 0, 0.5, 0.5] }) } }
        for (const [x, y, k] of [[-0.03, 0.34, 1], [0.0, 0.5, -1], [-0.02, 0.18, 1]]) M.tubo(curva([[x, y, -0.03, 0.009], [x + 0.1 * k, y - 0.02, -0.1, 0.008], [x + 0.24 * k, y - 0.09, -0.08, 0.006], [x + 0.33 * k, y - 0.2, -0.1, 0.002]], 9), 6, { col: (u, v) => rampa(['#b59a74', '#96795a'], v), dat: [CLASE.seco, 0, 0.1, r()] })
      },
      puntos: [['Aleta: el tallo tiene tres', 0.06, 0.72], ['Areola con espinas cortitas', 0.17, 0.48], ['Orilla dura, café', 0.14, 0.9], ['Raíz aérea: se agarra del árbol', 0.26, 0.24]],
    },
    papaya: {
      t: 'palmeada', real: 0.95,
      dibuja(M) { M.con(coloca([0, 0.5, 0], [0, 1, 0], 0, 0.62), () => hojaPapaya(M, semilla(12), 0, { caras: 8, cae: 0.1, trans: 0.8, tonos: ['#3f7f38', '#5a9440'] })); M.tubo(curva([[0.04, -0.4, -0.06, 0.017], [0.02, 0, -0.04, 0.0145], [0, 0.4, -0.02, 0.013], [0, 0.505, 0.003, 0.013]], 12), 10, { col: (u, v) => funde(rampa(['#8fae5a', '#a9c070'], v), '#7a4a6a', 0.35 * (1 - v)), dat: [CLASE.tallo, 0.2, 0.5, 0.5] }) },
      puntos: [['Dedo: tiene de 7 a 9', 0.0, 1.02], ['Aquí nacen todos los nervios', 0, 0.5, 0.01], ['Nervio amarillo', -0.13, 0.67], ['Pico: cada dedo se vuelve a recortar', 0.4, 0.75], ['Pecíolo hueco, como popote', 0.02, -0.05]],
    },
    heliconia: {
      t: 'paralela', real: 1.55,
      dibuja(M) { hojaLarga(M, semilla(8), 0, { p: [0, -0.28, 0], hacia: [0, 0, 1], ang: -0.1, cae: 0.3, largo: 1, ancho: 0.24, pec: 0.3, grueso: 0.0105, rasga: 1.6, fino: 2.4, venas: 6, copa: 0.18, tonos: ['#2f6a2f', '#438040', '#55904a'], pie: ['#6f8f4a', '#8fac5c'], trans: 0.8 }) },
      puntos: [['Punta', 0, 1.0], ['Nervio central', 0, 0.55], ['Nervios paralelos: van a la orilla', -0.07, 0.68], ['Rasgadura que hizo el viento', 0.115, 0.5], ['Pecíolo', 0, -0.1]],
    },
    monstera: {
      t: 'simple', real: 0.95,
      dibuja(M, r) { M.con(coloca([0, 0.46, 0]), () => hojaMonstera(M, semilla(29), 0, { fino: 5, trans: 0.75, tonos: ['#1f4f26', '#3a6f34'] })); M.tubo(curva([[0.05, -0.1, -0.1, 0.016], [0.02, 0.15, -0.07, 0.013], [0, 0.38, -0.02, 0.0125], [0, 0.425, -0.008, 0.017], [0, 0.465, 0.003, 0.012]], 12), 9, { col: (u, v) => rampa(['#5f8f42', '#86ad5c', '#9fbd76'], v), dat: [CLASE.tallo, 0.2, 0.5, 0.5] }) },
      puntos: [['Ápice: la punta', 0, 1.47], ['Nervio central', 0, 0.95], ['Hoyo: nace con la hoja', 0.1, 0.83], ['Corte que llega a la orilla', -0.4, 0.97], ['Base de corazón', 0.2, 0.3], ['Codo: gira la hoja hacia la luz', 0, 0.42], ['Pecíolo: la une al tallo', 0.03, 0.08]],
    },
  },
  tallos: { monstera: H(190, '#dbe6b8', '#5f8a44'), heliconia: { tipo: 'vainas', orilla: '#6f8f4a' }, pitahaya: { tipo: 'costillas', n: 3, leña: 0 }, papaya: C(26, '#eef0d2', '#8f9a68', 0.4, 0.74), 'arbol-del-viajero': { tipo: 'haces', fondo: '#dccfae', haz: '#8a6a44', orilla: '#8c8171', n: 760 }, titan: { ...H(260, '#e6ebcb', '#4f6e3e'), dice: ['Un tronco que es una hoja', 'Lo que parece tronco es el palito de una sola hoja: un manojo de tubitos con muchos huecos de aire. El tallo verdadero es el cormo, que está bajo la tierra.'] } },
  anchoFlor: { monstera: 0.16, heliconia: 0.1, pitahaya: 0.3, papaya: 0.05, 'arbol-del-viajero': 0.28, titan: 1.35 },
  diceHoja: { pitahaya: ['Espinas: hojas transformadas', 'Es un cactus de la selva. Sus hojas se volvieron espinas muy cortas: así pierde menos agua, y el tallo verde hace la fotosíntesis.'] },
  diceRaiz: { titan: ['Cormo', 'Parece raíz, pero es un tallo subterráneo, redondo y macizo, lleno de reservas. De él sale una hoja o un ramo. Aquí se ven juntos solo para compararlos.'], 'arbol-del-viajero': ['Rizoma', 'Es un tallo bajo la tierra. De él salen raíces y brotes que forman otro tronco. Las hojas nacen arriba, en la punta.'] },
  partesFlor: {
    'arbol-del-viajero': { 0: ['Eje', 'De aquí salen los barquitos, en dos filas.'], 1: ['Bráctea', 'Un barquito duro que guarda varias flores. Salen una tras otra.'], 2: ['Tépalos', 'Seis: tres largos por fuera y tres por dentro. Dos forman una funda que se abre de golpe cuando el lémur la muerde.'], 3: ['Estambres', 'Seis, largos como un lápiz. Le empolvan el hocico al lémur.'], 4: ['Pistilo y ovario', 'El estilo sale entre los estambres. El ovario está abajo y se volverá la cápsula.'] },
    titan: { 0: ['Cabo corto', 'Sale directo del cormo, que está bajo la tierra.'], 1: ['Columna', 'Está hueca. De noche se calienta y suelta el olor a carne podrida.'], 2: ['Espata', 'Una sola hoja plisada, morada por dentro. Aquí tiene una ventana para ver a las flores.'], 3: ['Flores macho', 'Cientos de granitos crema, en el anillo de arriba. Sueltan su polen un día después.'], 4: ['Flores hembra', 'Parecen botellitas con cuello oscuro. Van abajo y abren primero.'] },
    pitahaya: { 1: ['Brácteas', 'Lengüetas verdes que cubren el tubo. Las de abajo se quedan en el fruto.'], 2: ['Tépalos', 'Los de afuera son angostos y verde amarillos. Los de adentro, anchos y blancos: brillan con la luna.'], 3: ['Estambres', 'Son cientos, en escalera. Empolvan a murciélagos y mariposas nocturnas.'], 4: ['Pistilo y ovario', 'El estigma parece una estrella de más de 20 puntas. El ovario está abajo, al pie del tubo.'] },
    papaya: { 1: ['Cáliz', 'Cinco dientitos verdes al pie de cada flor.'], 2: ['Corola', 'Cinco pétalos. En la hembra, al centro, son gruesos y torcidos. En el macho, a un lado, forman un tubo.'], 3: ['Estambres', 'Diez, en dos pisos. Aquí solo los tiene la flor macho.'], 4: ['Pistilo', 'Solo en la flor hembra: un ovario grande con cinco estigmas en abanico. Será la papaya.'] },
    heliconia: { 0: ['Eje', 'Va en zigzag y cuelga. De cada codo sale una bráctea.'], 1: ['Bráctea', 'La pinza roja: una hoja especial que guarda a las flores. Aquí está volteada para verla por dentro.'], 2: ['Tépalos', 'Cinco unidos como tubo y uno suelto que se dobla.'], 3: ['Estambres', 'Cinco dan polen. El sexto es cortito y no.'], 4: ['Pistilo y ovario', 'El ovario está debajo de la flor y será el fruto azul.'] },
    monstera: { 0: ['Pedúnculo', 'El tallito que sostiene al ramo.'], 2: ['Espata', 'Una hoja crema y dura, con forma de barquito. No es un pétalo.'], 3: ['Estambres', 'Cuatro por cada flor. Asoman entre los pistilos y sueltan el polen.'], 4: ['Espiga de pistilos', 'Cada placa de seis lados es una flor sin pétalos. Su rayita del centro atrapa el polen.'] },
  },
  mira: { monstera: 8, heliconia: 30, pitahaya: 40, papaya: 34, 'arbol-del-viajero': 12, titan: 14 },
}
export default selva

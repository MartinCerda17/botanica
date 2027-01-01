// Plantas del lago: loto, lirio acuático, papiro, victoria, lirio amarillo y musgo. Medidas en metros.
import { CLASE, DORADO, Malla, PI, RAD, TAU, abs, coloca, cos, exp, floor, funde, limita, max, mezcla, min, pow, rampa, round, semilla, sin, sqrt, suave, suma, unidad } from '../vivo/base.js'
import { campo, dibujaFlor, dibujaFruto, lamina, tallo } from '../vivo/piezas.js'
import { petalo, pinta } from '../vivo/flor.js'
import { ESPECIAL } from '../vivo/fruto.js'
import { TIPO_HOJA } from '../laminas.js'
import { C, H } from '../tocon.js'

// El estudio solo sabe partir por la mitad algunos frutos especiales y «vaina» es uno de ellos.
// Si la ficha trae su propio dibujo, se usa ese: así la cápsula del musgo o el cono del loto también se abren.
const vaina = ESPECIAL.vaina
ESPECIAL.vaina = (M, f, ...x) => (f.dibuja ? f.dibuja(M, f, ...x) : vaina(M, f, ...x))
const propio = (f, dibuja) => ({ especial: 'vaina', ...f, dibuja })
// Cuerpo del fruto con las capas del motor; lo demás se le agrega encima.
const conCapas = (M, f, r, corte, fino, partes, op) => partes.push(...dibujaFruto(M, { ...f, especial: 0 }, r, { corte, fino, ...op }))

const PIEL = [CLASE.piel, 0.1, 0.35, 0.5], MATE = [CLASE.piel, 0.05, 0.12, 0.5], SECO = [CLASE.seco, 0.1, 0.1, 0.5]
// Una pieza de la flor con forma libre: se dibuja derecha, en el centro, y se desarma junto con su verticilo.
const pieza = (v, forma) => ({ n: 1, abre: 0, cierra: 0, baila: 0, suelto: 0, radio: 0, forma: (M, h, r, o) => { const a = M.verticilo; M.verticilo = v; forma(M, r, o?.fino ?? 1); M.verticilo = a } })

// Plantas que se dibujan con volumen a cualquier distancia. En el estudio, «mata» las enseña completas y señala bien sus partes;
// en el jardín sus cartas nunca se usan (desde: 9).
// Fuera de la floración el motor aclara las cartas: se dibujan más hondas para que de lejos el verde sea el mismo.
const honda = (forma, k, viva = 1.25) => {
  const { dibuja } = forma.mata
  return { ...forma, mata: { ...forma.mata, dibuja: (M, r, i, flor, fruto) => {
    const a = M.col.length, carta = abs(M.m.elements[5] - 1) < 1e-6
    dibuja(M, r, i, flor, fruto)
    if (carta && !flor) for (let j = a; j < M.col.length; j += 3) { const g = (M.col[j] + M.col[j + 1] + M.col[j + 2]) / 3; for (let q = 0; q < 3; q++) M.col[j + q] = limita((g + (M.col[j + q] - g) * viva) * k) }
  } } }
}
const entera = (alto, sem, dibuja, resto) => ({
  alto, semilla: sem, rigidez: 0, hoja: {}, florece: true,
  mata: { n: 1, radio: 0, alto, ancho: 1, abre: 0, dibujos: 0, desde: 9, dibuja: (M, r, i, flor, fruto) => M.con(coloca([0, 0, 0], [0, 1, 0], 0, 1 / alto), () => dibuja(M, r, 0, { flor, fruto })) },
  cuerpo: (M, r, lod) => dibuja(M, r, lod, { vivo: true }), ...resto,
})
const epoca = (M, op, cual, azar, p, f) => (op.vivo ? M.brota(cual, azar, p, f) : op[cual] && f())
// Punto casi invisible que dice «esto es hoja» o «esto es tallo»: ahí cae el número del estudio.
const ancla = (M, p, clase, col) => M.parche(1, 1, (u, v) => [p[0] + (u - 0.5) * 0.001, p[1] + 0.0015, p[2] + (v - 0.5) * 0.001], { col, dat: [clase, 0.3, 0.1, 0.5] })
// Fruto con caras planas y aristas. perfil(v): ancho de abajo hacia arriba; capas: [nombre, cuánto ocupa, color].
const conAristas = (f) => propio(f, (M, _, r, corte, fino, partes) => {
  const { lados: n, perfil, capas, filo = 0.7 } = f, arista = (a) => { const q = TAU / n, x = ((((a + PI / 2 + q / 2) % q) + q) % q) - q / 2; return mezcla(1, cos(PI / n) / cos(abs(x) - PI / n), filo) }, y = (v) => v - 0.5
  M.parche(round((corte ? 30 : 60) * max(0.4, fino)), round(26 * max(0.35, fino)), (u, v) => { const a = corte ? PI + u * PI : u * TAU, R = perfil(v) * arista(a); return [cos(a) * R, y(v), sin(a) * R] }, { cierra: !corte, voltea: true, dat: f.dat || PIEL, uv: (u, v) => [u, v], col: (u, v) => f.piel(corte ? 0.5 + u * 0.5 : u, v, pow(0.5 + 0.5 * cos(((corte ? PI + u * PI : u * TAU) + PI / 2) * n), 6)) })
  if (corte) capas.forEach(([nombre, q, c], k) => {
    const y0 = (1 - q) * 0.5
    M.parche(24, 24, (u, v) => { const w = mezcla(y0, 1 - y0, v), d = u * 2 - 1, a = d > 0 ? 0 : PI; return [d * perfil(limita((w - 0.5) / max(q, 0.01) * 0.999 + 0.5)) * arista(a) * q, y(w), 0.0015 * k] }, { col: (u, v) => rampa([].concat(c, c).slice(0, 2), limita(0.5 + 0.3 * sin(u * 37 + v * 9) * sin(v * 29))), dat: [CLASE.piel, 0.05, 0.25, 0.5] })
    partes.push({ n: nombre, p: k < capas.length - 1 ? [perfil(0.5 + 0.1 * k) * arista(0) * (q + capas[k + 1][1]) / 2, 0.1 * k, 0.01] : [0.02, 0.1 * k, 0.01] })
  })
  f.extra?.(M, r, corte, fino, partes, arista)
})

// ---------- Loto ----------
// Disco completo con el pecíolo al centro. Las que se alzan hacen embudo y ondulan; las que flotan son planas.
function escudo(M, r, { R, copa = 0, onda = 0.03, cuelga = 0, col, env, az = r(), caras = 72, aros = 7, trans = 0.55, brillo = 0.12, borde }) {
  const f = [r() * TAU, r() * TAU, r() * TAU, r() * TAU],
    en = (baja) => (u, v) => {
      const a = u * TAU, q = R * (1 + 0.035 * sin(a * 2 + f[0]) + 0.018 * sin(a * 5 + f[1])) * v,
        y = R * (copa * pow(v, 1.5) * (1 - 0.35 * v) + onda * v * v * (sin(a * 2 + f[2]) + 0.8 * sin(a * 3 + f[0]) + 0.45 * sin(a * 7 + f[3]) * v) - cuelga * pow(v, 3) * max(0, cos(a - f[1])) - 0.05 * exp(-pow(v / 0.1, 2)))
      return [sin(a) * q, y - baja, cos(a) * q]
    },
    uv = (u, v) => [0.5 + 0.45 * sin(u * TAU) * v, 0.5 + 0.45 * cos(u * TAU) * v],
    dat = [CLASE.abanico, trans, brillo, 0.35],
    tinta = (c) => (u, v) => {
      const a = u * TAU, m = 0.5 + 0.28 * sin(a * 2 + f[3]) * v + 0.2 * sin(a * 5 + f[0]) * v
      let q = funde(c[0], c[1], limita(m))
      if (aros > 4) q = funde(q, '#c3cf9a', 0.75 * exp(-pow(v / 0.07, 2)))
      return borde ? funde(q, borde, limita(suave(0.72, 1.02, v + 0.14 * sin(a * 3 + f[1]) + 0.08 * sin(a * 11 + f[2])))) : q
    }
  M.parche(caras, aros, en(0), { cierra: true, voltea: false, uv, dat, col: tinta(col) })
  if (env) M.parche(caras, aros, en(0.004), { cierra: true, voltea: true, uv, dat, col: tinta(env) })
}
const HAZ_LOTO = [['#3b653c', '#638c54'], ['#436f46', '#71985f'], ['#4b733d', '#7f9f55'], ['#365e3c', '#598557']], ENVES_LOTO = ['#86a070', '#a5b888']
const tepalo = pinta({ base: '#fbf1ee', punta: '#e391b3', veta: 0.14 })
const LOTO = {
  pie: { largo: 0.5, grueso: 0.022, col: '#7f9a5a' },
  sepalos: { n: 4, largo: 0.2, ancho: 0.72, beta: [0.8, 0.6], abre: 96, radio: 0.05, cae: 0.1, copa: 0.5, colores: 0, clase: CLASE.petalo, pinta: pinta({ base: '#a9b77a', punta: '#d9a3ac', veta: 0.1 }) },
  petalos: [
    { n: 21, espiral: true, largo: 0.46, ancho: 0.54, beta: [0.95, 0.62], abre: [44, 86], cierra: 5, talla: [0.72, 1.04], radio: [0.06, 0.075], escalon: 0.04, cae: -0.3, caeCerrada: -0.42, copa: 0.5, pliegue: 0.02, pasos: 12, cara: 7, varia: 0.14, baila: 0.3, pinta: tepalo },
    // Receptáculo: cono de cabeza, plano arriba, con un carpelo en cada hoyito.
    pieza(4, (M, r, fino) => {
      M.torno(fino < 0.6 ? 10 : 30, 9, (v, a) => (v < 0.78 ? [mezcla(0.03, 0.1, pow(v / 0.78, 0.7)) * (1 + 0.02 * sin(a * 12)), 0.17 * (v / 0.78)] : [0.1 * mezcla(1, 0.01, (v - 0.78) / 0.22), 0.17 + 0.006 * sin(((v - 0.78) / 0.22) * PI)]), { col: (u, v) => rampa(['#c9cf6a', '#e6d456', '#f1e06a'], v), dat: [CLASE.piel, 0.3, 0.35, 0.5] })
      if (fino > 0.35) for (let i = 0; i < 17; i++) { const q = 0.085 * sqrt((i + 0.35) / 17), a = i * DORADO; M.tubo([[cos(a) * q, 0.168, sin(a) * q, 0.011], [cos(a) * q, 0.178, sin(a) * q, 0.0095], [cos(a) * q, 0.186, sin(a) * q, 0.004]], 6, { col: (u, v) => rampa(['#a8903a', '#d9a83a', '#b9772a'], v), dat: [CLASE.polen, 0.1, 0.5, r()] }) }
    }),
  ],
  // La punta blanca de cada estambre es un apéndice que guarda calor.
  estambres: { n: 190, espiral: true, radio: 0.085, largo: 0.12, abre: [34, 74], curva: -0.3, sube: 0.01, grueso: 0.0055, col: '#f6e9b4', antera: { largo: 0.11, grueso: 0.0078, col: (u, v) => (v > 0.7 ? [0.97, 0.95, 0.86] : funde('#f0b52c', '#fad65a', v)) } },
}
// Cono maduro. Mide 1 de alto de la cara plana al rabo; las nueces quedan sueltas en su hoyo.
function regadera(M, f, r, corte, fino, partes) {
  // Entero se ve inclinado, como en la planta: así enseña sus hoyitos.
  if (!corte && f.ladea) { const q = coloca([0, 0, 0], [0.1, 0.72, 0.7]), P = []; M.con(q, () => regadera(M, { ...f, ladea: 0 }, r, corte, fino, P)); M.tubo([[-0.062, -0.45, -0.435, 0.046], [-0.07, -0.6, -0.5, 0.044], [-0.07, -0.85, -0.52, 0.045]], 9, { col: '#7a6a42', dat: [CLASE.seco, 0, 0.15, 0.5] }); return partes.push(...P.map((x) => { const e = q.elements, [a, b, c] = x.p; return { n: x.n, p: [0, 1, 2].map((k) => e[k] * a + e[k + 4] * b + e[k + 8] * c) } })) }
  const W = 0.62, y0 = 0.26, cafe = ['#3f2b1b', '#6b4a2f', '#8d6a45'],
    perfil = (v) => [mezcla(0.1, W, pow(v, 0.72)) * (1 - 0.07 * pow(v, 8)), mezcla(-0.42, y0, v)],
    rug = (a, v) => 1 + 0.03 * sin(a * 9 + v * 5) + 0.02 * sin(a * 17 - v * 7),
    nu = round((corte ? 34 : 64) * fino), lena = [CLASE.seco, 0, 0.15, 0.5],
    giro = (u) => (corte ? PI + u * PI : u * TAU)
  // Hoyos: uno al centro y dos ruedas. En el corte se ven los que caen en el plano.
  const hoyos = corte ? [[-0.42, 0], [-0.14, 0], [0.14, 0], [0.42, 0], [-0.3, -0.25], [0, -0.25], [0.3, -0.25], [-0.14, -0.46], [0.16, -0.46]] : [[0, 0], ...Array.from({ length: 6 }, (_, i) => [cos(i * TAU / 6 + 0.3) * 0.235, sin(i * TAU / 6 + 0.3) * 0.235]), ...Array.from({ length: 12 }, (_, i) => [cos(i * TAU / 12) * 0.465, sin(i * TAU / 12) * 0.465])]
  M.parche(nu, fino < 1 ? 5 : 12, (u, v) => { const a = giro(u), [R, y] = perfil(v); return [cos(a) * R * rug(a, v), y, sin(a) * R * rug(a, v)] }, { cierra: !corte, voltea: true, col: (u, v) => rampa(cafe, limita(0.45 + 0.28 * sin(giro(u) * 9) * (0.4 + v) + 0.25 * v)), dat: lena, uv: (u, v) => [u * (corte ? 0.5 : 1), v] })
  // Cara plana, con un aro en cada hoyo.
  M.parche(nu, fino < 1 ? 2 : 5, (u, v) => { const a = giro(u), R = W * 0.93 * rug(a, 1) * (1 - v); return [cos(a) * R, y0 + 0.02 * sin(v * 3), sin(a) * R] }, { cierra: !corte, voltea: true, col: (u, v) => rampa(['#4d3623', '#7a5a3c', '#94724c'], limita(0.5 + 0.3 * sin(u * 40) * v)), dat: lena })
  for (const [x, z] of hoyos) {
    const g = 0.088 + 0.012 * r(), m = corte && z === 0
    if (fino < 0.45) { M.parche(6, 1, (u, v) => [x + cos(u * TAU) * 0.085 * (1 - v), y0 + 0.03, z + sin(u * TAU) * 0.085 * (1 - v)], { cierra: true, voltea: true, col: '#1d130c', dat: MATE }); continue }
    const S = max(8, round(18 * min(1, fino)))
    M.con(coloca([x, y0 + 0.016, z], [0, 1, 0], m ? PI : r() * TAU, 1), () => {
      if (!m) {
        M.parche(S, fino < 1 ? 2 : 4, (u, v) => { const a = u * TAU, q = g * (1.16 - 0.3 * v); return [cos(a) * q, 0.022 * sin(v * PI * 0.8), sin(a) * q] }, { cierra: true, voltea: true, col: (u, v) => rampa(['#8a6845', '#5a4029', '#20150d'], v), dat: lena })
        M.parche(S, fino < 1 ? 1 : 2, (u, v) => { const a = u * TAU, q = g * 0.9 * (1 - v); return [cos(a) * q, 0.012 - 0.02 * v, sin(a) * q] }, { cierra: true, voltea: true, col: '#1d130c', dat: MATE })
        M.con(coloca([0, -0.02, 0], [(r() - 0.5) * 0.3, 1, (r() - 0.5) * 0.3], 0, [0.066, 0.075, 0.066]), () => M.esfera(1, fino < 1 ? 6 : 12, { col: (u, v) => rampa(['#4a3423', '#2b1f18', '#6a503a'], v), dat: [CLASE.piel, 0.05, 0.7, r()] }))
      }
    })
  }
  if (corte) {
    // Cara cortada: tejido esponjoso con una cámara para cada nuez.
    M.parche(40, 14, (u, v) => { const [R, y] = perfil(v); return [mezcla(-R, R, u), y + (v > 0.999 ? 0.016 : 0), 0] }, { col: (u, v) => rampa(['#a98a62', '#c9ad82', '#dcc59c'], limita(0.5 + 0.3 * sin(u * 47) * sin(v * 31) + 0.3 * (0.5 - abs(u - 0.5)))), dat: [CLASE.piel, 0, 0.05, 0.5] })
    for (const [x, z] of hoyos) if (z === 0) {
      M.parche(20, 5, (u, v) => { const a = u * TAU, q = 1 - v; return [x + cos(a) * 0.1 * q, y0 - 0.115 + sin(a) * 0.145 * q, 0.004 - 0.03 * v] }, { cierra: true, col: (u, v) => rampa(['#6a4a2e', '#3a281a'], v), dat: MATE })
      M.con(coloca([x, y0 - 0.13, 0.012], [0, 1, 0], 0, [0.07, 0.1, 0.045]), () => M.esfera(1, 16, { col: (u, v) => rampa(['#2b1f18', '#3f2e22', '#5a4330'], v), dat: [CLASE.piel, 0.05, 0.75, 0.4] }))
      // Una nuez partida enseña su almendra blanca y el brote verde que espera adentro.
      if (abs(x - 0.14) < 0.01) { for (const [k, c, h] of [[0.9, '#f1e6c8', 0.05], [0.24, '#5f8a3c', 0.054]]) M.parche(22, 3, (u, v) => { const a = u * TAU; return [x + cos(a) * 0.07 * k * (1 - v), y0 - 0.13 + sin(a) * 0.1 * min(1, k * 2.6) * (k > 0.5 ? 0.9 : 1) * (1 - v), 0.012 + h] }, { cierra: true, col: c, dat: PIEL }) }
    }
    partes.push({ n: 'Receptáculo: se vuelve leñoso', p: [-0.3, -0.06, 0.04] }, { n: 'Nuez: el fruto', p: [-0.42, y0 - 0.13, 0.06] }, { n: 'Cada una tiene su hoyo', p: [-0.14, y0 - 0.02, 0.01] }, { n: 'Semilla con su brote verde', p: [0.14, y0 - 0.13, 0.07] })
  } else partes.push({ n: 'Receptáculo: se vuelve leñoso', p: [0.24, -0.1, 0.36] }, { n: 'Nuez en su hoyito', p: [0.15, y0 + 0.05, 0.2] })
  M.tubo([[0, -0.38, 0, 0.1], [0.005, -0.5, 0, 0.055], [0.03, -0.72, 0, 0.045]], 9, { col: '#7a6a42', dat: lena })
}
// De muy lejos una flor es una mancha de color con su centro: bastan diez pétalos.
const florLejos = (M, r, abre, col, centro) => {
  for (let i = 0; i < 10; i++) M.con(petalo(i * DORADO, mezcla(0.1, i < 5 ? 0.9 : 1.35, abre), 0.06, 0, 1), () => lamina(M, { largo: 0.46, ancho: 0.62, beta: [0.9, 0.6], pasos: 3, cara: 2, cae: -0.2, varia: 0, clase: CLASE.petalo, trans: 0.7, col }, r))
  if (abre > 0.5) M.torno(5, 1, (v) => [0.1, 0.05 + 0.12 * v], { col: centro, dat: [CLASE.polen, 0.1, 0.2, 0.5] })
}
const CONO_LOTO = propio({ tipo: 'Nuez', talla: 0.1, corte: 'largo', ladea: 1 }, regadera)
// Mata de loto: cada hoja y cada flor suben solas desde el lodo.
function loto(M, r, lod, op) {
  const caras = [44, 22, 12][lod], aros = [6, 3, 2][lod], lados = [5, 3, 3][lod]
  const pata = (x, z, a, alto, g, col) => {
    const q = 0.25 + 0.3 * r(), b = [x * (0.5 + q * 0.6), -0.14, z * (0.5 + q * 0.6)], c = 0.05 * (r() - 0.5)
    const P = [0, 0.35, 0.7, 1].map((t) => [mezcla(b[0], x, pow(t, 0.8)) + c * sin(t * PI), mezcla(b[1], alto - 0.016, t), mezcla(b[2], z, pow(t, 0.8)) - c * sin(t * PI), g * mezcla(1.15, 0.8, t)])
    // En el corte del estanque el agua deja ver el pecíolo completo, hasta el lodo.
    if (!op.vivo) P.unshift([b[0] * 0.55, -0.68, b[2] * 0.55, g * 1.2], [b[0] * 0.8, -0.38, b[2] * 0.8, g * 1.18])
    M.tubo(lod > 1 ? [P[0], P[3]] : P, lados, { col: (u, v) => funde('#6a7f47', col, limita(v * 1.5)), dat: [CLASE.tallo, 0.1, 0.25, 0.7] })
  }
  // Flotantes: las primeras hojas del año, tendidas en el agua.
  for (let i = 0; i < 5; i++) {
    const a = i * 1.257 + 0.5 + (r() - 0.5) * 0.5, d = mezcla(0.52, 0.95, r()), R = mezcla(0.15, 0.25, r()), vieja = i === 1
    M.con(coloca([cos(a) * d, 0.012 + i * 0.004, sin(a) * d], [(r() - 0.5) * 0.04, 1, (r() - 0.5) * 0.04], r() * TAU, 1), () => escudo(M, r, { R, caras, aros: max(2, aros - 2), onda: 0.022, col: vieja ? ['#9a9a52', '#b9ab62'] : ['#4d7a3c', '#7da052'], borde: vieja ? '#8a6a34' : '#8c9a58', brillo: 0.3 }))
  }
  // Aéreas: las altas al centro y las bajas alrededor.
  for (let i = 0; i < 12; i++) {
    const a = i * DORADO + 0.9, t = (i + 0.4) / 12, d = mezcla(0.08, 0.78, pow(t, 0.75)) * mezcla(0.85, 1.15, r()), alto = mezcla(1.14, 0.3, pow(t, 1.1)) * mezcla(0.9, 1.08, r()), R = mezcla(0.2, 0.33, r()) * mezcla(1, 0.9, t), x = cos(a) * d, z = sin(a) * d, w = mezcla(0.1, 0.42, r()), g = a + (r() - 0.5) * 1.6
    pata(x, z, a, alto, 0.0062, '#86a062')
    const c = HAZ_LOTO[i % 4], n = unidad([cos(g) * w, 1, sin(g) * w])
    M.con(coloca([x, alto, z], n, r() * TAU, 1), () => {
      escudo(M, r, { R, caras, aros, copa: mezcla(0.3, 0.62, r()), onda: mezcla(0.05, 0.1, r()), cuelga: i % 3 === 1 ? 0.34 : 0.1, col: c, env: lod ? 0 : ENVES_LOTO, borde: i === 8 ? '#a8904a' : 0 })
      if (!lod) ancla(M, [0, 0.03, R * 0.4], CLASE.hoja, c[0])
      // El agua rueda en gotas: la hoja no se moja.
      if (!lod && i % 2 === 0) for (let k = 0; k < 7; k++) { const b = r() * TAU, q = R * pow(r(), 0.8) * 0.5, s = k ? mezcla(0.002, 0.006, r()) : 0.013; M.con(coloca([cos(b) * q, R * 0.42 * pow(q / R, 1.5) + s * 0.4, sin(b) * q], [0, 1, 0], 0, [s, s * 0.8, s]), () => M.esfera(1, 6, { col: '#dcebe4', dat: [CLASE.piel, 0.9, 1, 0.5] })) }
    })
  }
  // Una hoja nueva, todavía enrollada por los dos lados.
  { const x = 0.34, z = -0.3; pata(x, z, 0, 0.5, 0.005, '#8aa35c'); for (const s of [-1, 1]) M.con(coloca([x, 0.5, z], [0.35, 0.5, 0.1], 0.4, 1), () => M.tubo([[0, -0.11, 0, 0.002], [s * 0.012, -0.05, 0, 0.011], [s * 0.014, 0.04, 0, 0.012], [0, 0.12, 0, 0.002]], lados + 2, { col: ['#7f9f62', '#a3b57a'][s > 0 ? 1 : 0], dat: [CLASE.piel, 0.3, 0.2, 0.5] })) }
  const fino = [0.6, 0.3][lod]
  // Dos flores abiertas, un botón y los conos del año.
  for (const [x, z, alto, abre, k, az] of [[0.28, 0.2, 1.24, 1, 0.27, 0.1], [-0.36, 0.3, 1.02, 0.72, 0.25, 0.35], [-0.14, -0.42, 1.16, 0.12, 0.2, 0.02]]) {
    const g = r() * TAU, d = unidad([cos(g) * 0.22, 1, sin(g) * 0.22])
    epoca(M, op, 'flor', az, [x, alto * 0.5, z], () => { pata(x, z, 0, alto, 0.0068, '#7f9a5a'); M.con(coloca([x, alto, z], d, g, k), () => (lod > 1 ? florLejos(M, r, abre, ['#f3d3dc', '#e391b3'], '#e9cf4f') : dibujaFlor(M, 'loto', r, { sinPie: true, abre, fino }))) })
  }
  for (const [x, z, alto, k, az] of [[0.1, 0.46, 1.06, 0.1, 0.05], [-0.5, -0.1, 0.92, 0.088, 0.3], [0.46, -0.12, 0.84, 0.095, 0.55]]) {
    const g = r() * TAU, d = unidad([cos(g) * 0.85, 1, sin(g) * 0.85])
    epoca(M, op, 'fruto', az, [x, alto * 0.5, z], () => { pata(x, z, 0, alto, 0.006, '#8d8a4e'); M.con(coloca(suma([x, alto, z], d, k * 0.45), d, r() * TAU, k), () => CONO_LOTO.dibuja(M, {}, r, false, [0.5, 0.3, 0.2][lod], [])) })
  }
}

// ---------- Lirio acuático ----------
// Hoja: pecíolo inflado como pera y lámina casi redonda, con nervios que se arquean desde la base.
function flotador(M, r, { a, abre, largo, gordo, lam, lod, col, vieja }) {
  const d = [cos(a) * sin(abre), cos(abre), sin(a) * sin(abre)], curva = 0.25 * largo, en = (t) => [d[0] * largo * t - d[0] * curva * t * t * 0.5, d[1] * largo * t + curva * t * t * 0.5, d[2] * largo * t - d[2] * curva * t * t * 0.5],
    bulto = lod ? [[0, 0.5], [0.4, 1], [1, 0.3]] : [[0, 0.46], [0.2, 0.84], [0.4, 1], [0.7, 0.56], [1, 0.26]]
  M.tubo(bulto.map(([t, k]) => [...en(t), gordo * k]), [6, 4, 3][lod], { col: (u, v) => rampa(vieja ? ['#a98f5a', '#a8a052', '#8a8c42'] : ['#b6c795', '#93b766', '#5f8c45'], v), dat: [CLASE.piel, 0.35, 0.7, r()] })
  const p = en(1), g = abre * 0.9 + 0.12 * (r() - 0.5), n = [cos(a) * sin(g), cos(g) + 0.1, sin(a) * sin(g)]
  // La lámina sigue la línea del tallito y enseña el haz hacia el centro de la roseta.
  M.con(petalo(a + (r() - 0.5) * 0.5, g, 0, 0, 1).setPosition(...p), () => lamina(M, { largo: lam, ancho: mezcla(0.94, 1.12, r()), beta: [0.36, 0.4], cae: 0.5, copa: 0.24, pliegue: 0.02, onda: 0.02, pasos: [10, 5, 4][lod], cara: [4, 2, 2][lod], varia: 0.1, clase: CLASE.paralela, trans: 0.85, brillo: 0.9, col }, r))
  return n
}
const lila = (h) => pinta({ base: h ? '#a596d8' : '#b3a6e0', punta: h ? '#bdb0e6' : '#c8bdec', veta: 0.2 })
// La pieza de arriba lleva una zona violeta y una gota amarilla que guía a la abeja.
const estandarte = (u, v, az) => {
  const c = lila(1)(u, v, az), z = suave(1.05, 0.35, sqrt(pow(u / 0.62, 2) + pow((v - 0.44) / 0.34, 2)) + 0.12 * sin(u * 24)), g = suave(1.1, 0.8, sqrt(pow(u / 0.2, 2) + pow((v - (u * u > 0 ? 0.5 : 0.5)) / (v > 0.5 ? 0.2 : 0.12), 2)))
  return funde(funde(c, '#5f48ac', z * 0.9), '#f6d234', g)
}
const LIRIO = {
  pie: { largo: 0.1, grueso: 0.03, col: '#8ba65c' },
  tubo: { largo: 0.3, radio: 0.03, boca: 0.07, curva: 2.4, col: '#a9b98a', pinta: (u, v) => rampa(['#9db06c', '#b9b3c8', '#b49fda'], v) },
  petalos: [
    ...[210, 330, 90].map((giro) => ({ n: 1, giro, suelto: 0, baila: 0.1, largo: 0.45, ancho: 0.52, beta: [0.72, 0.58], abre: 74, cierra: 8, radio: 0.055, sube: 0.28, cae: 0.16, caeCerrada: -0.3, copa: 0.12, onda: 0.03, pasos: 11, cara: 5, pinta: lila(0) })),
    ...[150, 30].map((giro) => ({ n: 1, giro, suelto: 0, baila: 0.1, largo: 0.45, ancho: 0.72, beta: [0.7, 0.5], abre: 70, cierra: 6, radio: 0.05, sube: 0.29, cae: 0.14, caeCerrada: -0.3, copa: 0.12, onda: 0.045, pasos: 11, cara: 6, pinta: lila(1) })),
    { n: 1, giro: 270, suelto: 0, baila: 0, largo: 0.52, ancho: 0.9, beta: [0.72, 0.52], abre: 62, cierra: 5, radio: 0.05, sube: 0.29, cae: 0.12, caeCerrada: -0.3, copa: 0.1, onda: 0.04, pasos: 20, cara: 14, varia: 0, pinta: estandarte },
    // Tres estambres largos y tres cortos; todos se curvan hacia arriba.
    pieza(3, (M, r, fino) => { for (let i = 0; i < 6; i++) { const l = i < 3, a = (90 + (i % 3 - 1) * 42) * RAD, h = l ? 0.3 : 0.12, q = l ? 0.16 : 0.07, P = [0, 0.25, 0.5, 0.7, 0.87, 1].map((t) => [cos(a) * mezcla(0.03, q * 1.1, t), 0.14 + (0.16 + h) * t - 0.03 * t * t, sin(a) * mezcla(0.03, q, t) + 0.07 * sin(t * PI * 0.9) * (l ? 1 : 0.3), 0.0055 - 0.0012 * t]); M.tubo(P, fino < 0.6 ? 3 : 6, { col: (u, v) => rampa(['#d8cdf0', '#a48fd6'], v), dat: [CLASE.petalo, 0.5, 0.2, 0.5] }); M.con(coloca(P[5].slice(0, 3), [cos(a), 0.3, sin(a) * 0.4], 0, [0.012, 0.027, 0.011]), () => M.esfera(1, 8, { col: '#4e538f', dat: [CLASE.polen, 0.1, 0.3, r()] })) } }),
    pieza(4, (M, r, fino) => { M.torno(10, 6, (v) => [0.027 * sin(PI * mezcla(0.1, 0.92, v)), 0.01 + 0.11 * v], { col: '#9db765', dat: PIEL }); M.tubo([[0, 0.11, 0, 0.007], [0.004, 0.3, 0.05, 0.007], [0.008, 0.46, 0.1, 0.0065], [0.008, 0.56, 0.085, 0.006]], fino < 0.6 ? 3 : 6, { col: '#cfc0ea', dat: [CLASE.petalo, 0.5, 0.2, 0.5] }); M.con(coloca([0.008, 0.57, 0.083]), () => M.esfera(0.017, 8, { col: '#f4eef8', dat: [CLASE.polen, 0.1, 0.4, 0.5] })) }),
  ],
}
// La misma flor con pocas caras: en la alfombra hay más de ochenta a la vez.
function florecita(M, r, lod, abre) {
  if (!lod) M.tubo([[0, 0, 0, 0.035], [0, 0.18, 0, 0.032], [0, 0.3, 0, 0.07]], 4, { col: (u, v) => rampa(['#9db06c', '#b49fda'], v), dat: [CLASE.petalo, 0.6, 0.2, 0.5] })
  for (const g of lod > 1 ? [270, 30, 150] : [210, 330, 90, 150, 30, 270]) {
    const b = g === 270
    M.con(petalo(g * RAD, mezcla(0.25, b ? 1.1 : 1.3, abre), 0.05, 0.28, 1), () => lamina(M, { largo: b ? 0.54 : 0.47, ancho: b ? 0.92 : lod > 1 ? 0.95 : 0.62, beta: [0.66, 0.52], cae: 0.16, copa: 0.12, varia: 0.05, pasos: lod ? 3 : b ? 7 : 4, cara: lod ? 2 : b ? 5 : 2, clase: CLASE.petalo, trans: 0.75, brillo: 0.2, pinta: b ? (lod ? (u, v) => funde('#6d57b5', '#b3a6e0', limita(abs(v - 0.45) * 1.9 + abs(u) * 0.6)) : estandarte) : lila(g % 60) }, r))
  }
  if (!lod && abre > 0.9) for (const a of [-1, 0, 1]) M.tubo([[a * 0.03, 0.26, 0.03, 0.009], [a * 0.12, 0.52, 0.16, 0.008], [a * 0.12, 0.6, 0.13, 0.02]], 3, { col: (u, v) => rampa(['#c9bdf0', '#a48fd6', '#4e538f'], v), dat: [CLASE.petalo, 0.4, 0.2, 0.5] })
}
// Rosetas unidas por estolones: nunca crece una sola, forma una alfombra.
function alfombra(M, r, lod, op) {
  const n = [15, 14, 11][lod], V = [['#37702c', '#58913c'], ['#3f7a31', '#699d45'], ['#31662b', '#4f8338'], ['#4b8034', '#7ba650']]
  const C = Array.from({ length: n }, (_, i) => { const t = sqrt((i + 0.25) / n), a = i * DORADO + 0.6; return [cos(a) * t * 0.6 * mezcla(0.9, 1.1, r()), sin(a) * t * 0.6 * mezcla(0.9, 1.1, r()), mezcla(1.25, 0.85, t) * mezcla(0.9, 1.1, r())] })
  if (!lod) for (let i = 1; i < n; i++) { let b = C[0], m = 9; for (let j = 0; j < i; j++) { const q = (C[j][0] - C[i][0]) ** 2 + (C[j][1] - C[i][1]) ** 2; if (q < m) { m = q; b = C[j] } } M.tubo([[b[0], 0.004, b[1], 0.004], [(b[0] + C[i][0]) / 2, 0.012, (b[1] + C[i][1]) / 2, 0.0035], [C[i][0], 0.004, C[i][1], 0.004]], 4, { col: '#8a7a5c', dat: tallo() }) }
  C.forEach(([x, z, k], i) => M.con(coloca([x, -0.016, z], [(r() - 0.5) * 0.1, 1, (r() - 0.5) * 0.1], r() * TAU, k), () => {
    const m = [9, 8, 7][lod]
    for (let j = 0; j < m; j++) {
      const t = j / (m - 1), a = j * DORADO + (r() - 0.5) * 0.3, vieja = j === m - 1 && i % 3 === 0
      flotador(M, r, { a, abre: mezcla(0.14, 1.02, pow(t, 0.9)) + 0.12 * (r() - 0.5), largo: mezcla(0.165, 0.085, t) * mezcla(0.85, 1.15, r()), gordo: mezcla(0.0125, 0.019, t) * mezcla(0.85, 1.1, r()), lam: mezcla(0.125, 0.105, t) * mezcla(0.85, 1.1, r()) * (lod > 1 ? 1.12 : 1), lod, vieja, col: vieja ? ['#8f8a3a', '#b0913f'] : V[(i + j) % 4] })
    }
    // Raíces: una melena morada que cuelga libre en el agua.
    if (!lod) for (let j = 0; j < 7; j++) { const a = j * 0.9, l = mezcla(0.1, 0.24, r()); M.tubo([[cos(a) * 0.008, 0, sin(a) * 0.008, 0.004], [cos(a) * 0.03, -l * 0.5, sin(a) * 0.03, 0.007], [cos(a) * 0.035, -l, sin(a) * 0.035, 0.001]], 3, { col: (u, v) => rampa(['#3b2f55', '#54416f', '#6d5a8a'], v), dat: MATE }) }
  }))
  // Una espiga por roseta; no todas florecen a la vez.
  C.forEach(([x, z, k], i) => {
    if (i % 2 && i !== 3) return
    const g = r() * TAU, w = 0.12 * r(), alto = mezcla(0.27, 0.34, r()) * k, en = (t) => [x + cos(g) * w * t * t * alto, alto * t, z + sin(g) * w * t * t * alto], F = [11, 9, 6][lod]
    epoca(M, op, 'flor', 0.05 + 0.07 * (i % 8), [x, 0.1, z], () => {
      M.tubo([0, 0.5, 1].map((t) => [...en(t), 0.0045 * (1 - 0.4 * t)]), [6, 3, 3][lod], { col: '#7fa052', dat: tallo() })
      for (let j = 0; j < F; j++) {
        const t = mezcla(0.56, 1, j / (F - 1)), a = j * DORADO + 1, p = en(t), d = [cos(a), 0.42 + 0.9 * pow((t - 0.56) / 0.44, 3), sin(a)], f = mezcla(0.056, 0.046, t) * mezcla(0.9, 1.1, r())
        // La pieza con la mancha queda siempre arriba: se coloca con su propio giro.
        M.con(mira3(p, d, f), () => florecita(M, r, lod, j > F - 3 ? 0.5 : 1))
      }
    })
  })
}
// Lleva +Y hacia d y deja −Z mirando al cielo: así una flor de dos lados no queda de cabeza.
function mira3(p, d, k) {
  const y = unidad(d), x = unidad([y[2], 0, -y[0]]), z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], m = coloca([0, 0, 0]), s = z[1] > 0 ? -1 : 1
  m.set(x[0] * k * s, y[0] * k, z[0] * k * s, p[0], x[1] * k * s, y[1] * k, z[1] * k * s, p[1], x[2] * k * s, y[2] * k, z[2] * k * s, p[2], 0, 0, 0, 1)
  return m
}
const CAPSULITA = { tipo: 'Cápsula', talla: 0.015, w: 0.52, e: 0.6, n: 3, hondo: 0.2, piel: ['#8a9a4c', '#a3a862', '#b09a5e'], dat: [CLASE.piel, 0.05, 0.35, 0.5], corte: 'ancho', gajos: 3, capas: [['Pared delgada', 1, '#8f9a52'], ['Tres cámaras llenas de semillas', 0.88, ['#dfe0b4', '#eeebc8']]], pared: '#a9ad6c', centro: 0.14, ancha: 0.1, semillas: { n: 130, r: [0.24, 0.8], a: 0.014, b: 0.019, col: '#2e2620' } }

// ---------- Papiro ----------
// Cinta delgada: para cientos de rayos basta con dos triángulos por tramo.
function cinta(M, P, w, col, dat) {
  const n = P.length - 1, a = P[0], b = P[n], d = unidad([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), s = unidad(abs(d[1]) > 0.95 ? [1, 0, 0.3] : [d[2], 0, -d[0]])
  M.parche(1, n, (u, v) => { const i = round(v * n), p = P[i], k = (u - 0.5) * w[i]; return [p[0] + s[0] * k, p[1] + s[1] * k, p[2] + s[2] * k] }, { col, dat })
}
// Plumero: todos los rayos salen de un punto y llenan más de media esfera. Cada uno termina en espiguitas cafés e hilos verdes.
function plumero(M, r, { n, R, abre, cae, col, hilo, espiga, g, vivo }) {
  const dat = [CLASE.piel, 0.5, 0.2, 0.5]
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, a = i * DORADO + r() * 0.3, w = abre * RAD * pow(t, 0.58) * mezcla(0.9, 1.08, r()), l = R * mezcla(0.78, 1.08, r()), d = [cos(a) * sin(w), cos(w), sin(a) * sin(w)], g1 = cae * mezcla(0.7, 1.3, r()),
      en = (q) => [d[0] * l * q, d[1] * l * q - g1 * l * q * q * (0.25 + sin(w)), d[2] * l * q], az = r()
    cinta(M, vivo ? [0, 0.5, 1].map(en) : [0, 0.35, 0.7, 1].map(en), vivo ? [g, g, g * 0.8] : [g, g, g, g * 0.8], (u, v) => rampa(col, limita(v * 0.75 + az * 0.3)), dat)
    const p = en(1), q = en(0.86), e = unidad([p[0] - q[0], p[1] - q[1], p[2] - q[2]])
    for (let j = 0; j < (vivo ? 2 : 3); j++) {
      const b = az * 9 + j * 2.1, h = R * mezcla(0.2, 0.34, r()), f = [e[0] + cos(b) * 0.55, e[1] + sin(b) * 0.3 - 0.1, e[2] + sin(b) * 0.55], z = suma(p, f, h)
      cinta(M, [p, [z[0], z[1] - cae * h * 0.5, z[2]]], [g * 0.7, g * 0.35], rampa(hilo, az), dat)
      if (espiga && j < (vivo ? 2 : 1)) { const k = R * mezcla(0.1, 0.16, r()), m = suma(p, f, k * 0.5), o = suma(p, f, k); cinta(M, [p, m, o], [g * 0.8, g * 2.6, g * 0.4], rampa(espiga, r()), [CLASE.petalo, 0.3, 0.1, r()]) }
    }
  }
}
function papiro(M, r, op) {
  const vivo = op.vivo, giro = r() * TAU, N = 7
  for (let i = 0; i < N; i++) {
    const a = giro + i * DORADO, d0 = 0.02 + 0.055 * sqrt(i / N), joven = i === 5, viejo = i === 6, alto = (joven ? mezcla(0.5, 0.62, r()) : mezcla(0.74, 0.9, r())), ab = mezcla(0.06, 0.2, r()) * (viejo ? 1.5 : 1), x = cos(a) * d0, z = sin(a) * d0
    const en = (t) => [x + cos(a) * ab * alto * (0.5 * t + 0.5 * t * t), alto * t * (1 - ab * ab * 0.3 * t), z + sin(a) * ab * alto * (0.5 * t + 0.5 * t * t)], g = mezcla(0.0046, 0.0058, r()) * (joven ? 0.85 : 1)
    M.tubo([0, 0.3, 0.65, 1].map((t) => [...en(t), g * mezcla(1, 0.44, t)]), vivo ? 3 : 4, { col: (u, v) => rampa(viejo ? ['#8f8f4a', '#a89a58'] : ['#3f7431', '#578f3f', '#6aa04a'], limita(v * 0.7 + 0.5 * abs(((u * 3) % 1) - 0.5))), dat: [CLASE.tallo, 0.15, 0.5, r()] })
    // Fundas cafés: son sus hojas, sin lámina.
    for (let j = 0; j < 2; j++) { const h = mezcla(0.055, 0.15, r()), b = a + j * 2.4; M.tubo([[...en(0), g * 1.75], [...en(h * 0.5 / alto), g * 1.5], [...en(h * 0.85 / alto), g * 1.12]], vivo ? 5 : 6, { col: (u, v) => rampa(['#44351f', '#6b502f', '#9c7c4e'], v), dat: [CLASE.paralela, 0.1, 0.15, r()] }); M.con(coloca(suma(en(h * 0.7 / alto), [cos(b), 0, sin(b)], g), [cos(b) * 0.16, 1, sin(b) * 0.16], -b + PI / 2, 1), () => lamina(M, { largo: 0.045, ancho: 0.24, beta: [0.35, 1.3], cae: -0.06, copa: 0.5, pasos: 4, cara: 2, clase: CLASE.paralela, trans: 0.3, col: ['#7a5632', '#a88556'] }, r)) }
    const p = en(1), q = en(0.9), d = unidad([p[0] - q[0], p[1] - q[1], p[2] - q[2]])
    M.con(coloca(p, d, r() * TAU, 1), () => {
      const m = joven ? 3 : 6
      for (let j = 0; j < m; j++) { const b = (j / m) * TAU, w = joven ? 0.2 : viejo ? 1.9 : 1.15; M.con(petalo(b, w, 0.002, 0, 1), () => lamina(M, { largo: joven ? 0.06 : 0.042, ancho: 0.2, beta: [0.5, 1.2], cae: 0.25, copa: 0.3, pasos: 4, cara: 2, clase: CLASE.seco, trans: 0.4, col: ['#8a6438', '#b48a55'] }, r)) }
      const lleva = vivo || op.flor || op.fruto
      plumero(M, r, { vivo, n: vivo ? (joven ? 40 : 72) : joven ? 60 : 150, R: joven ? 0.085 : mezcla(0.105, 0.135, r()), abre: joven ? 24 : viejo ? 132 : 112, cae: joven ? 0.02 : viejo ? 0.75 : 0.26, g: vivo ? 0.0015 : 0.0017, col: viejo ? ['#a8924e', '#c9ad6a'] : joven ? ['#5f9a3c', '#8fc257'] : ['#5c9138', '#79b04a', '#a4c95f'], hilo: viejo ? ['#b99a5c', '#d0b878'] : ['#8dbb52', '#b4d272'], espiga: joven ? 0 : viejo ? ['#8a5f30', '#a8783c'] : lleva ? ['#7f6a34', '#a88c45'] : ['#8fa850', '#a8b060'] })
    })
  }
}
// Espiguita vista de cerca: escamas en dos filas y, debajo de cada una, una flor sin pétalos.
const ESCAMA = (u, v) => funde(rampa(['#7a5228', '#a8783c', '#c79a5c'], limita(v * 0.7 + 0.25 * abs(u))), '#7d9a4a', 0.85 * suave(0.22, 0.05, abs(u)))
const estilos = (M, p, k, r) => { M.tubo([[...p, 0.006 * k], [p[0], p[1] + 0.07 * k, p[2], 0.005 * k]], 5, { col: '#e9dfc0', dat: PIEL }); for (let j = 0; j < 3; j++) { const b = j * TAU / 3 + 0.5; M.tubo([0, 0.35, 0.7, 1].map((t) => [p[0] + cos(b) * 0.09 * k * t, p[1] + (0.07 + 0.1 * t - 0.05 * t * t) * k, p[2] + sin(b) * 0.09 * k * t, 0.0055 * k * (1 - 0.5 * t)]), 5, { col: '#b5603a', dat: [CLASE.polen, 0.2, 0.3, r()] }) } }
const espiguilla = (v) => pieza(v, (M, r) => {
  const n = 15, eje = (t) => [-0.16 + 0.02 * sin(t * 3), -0.44 + 0.9 * t, 0]
  if (v === 1) M.tubo([0, 0.5, 1].map((t) => [...eje(t), 0.014 * (1 - 0.6 * t)]), 6, { col: '#8a7a42', dat: tallo() })
  for (let i = 0; i < n; i++) {
    const t = (i + 0.3) / n, s = i % 2 ? 1 : -1, p = eje(t), k = mezcla(1, 0.62, t), ab = i < 9
    if (v === 1) M.con(coloca([p[0], p[1], p[2]], [s * 0.42, 1, 0], s > 0 ? PI / 2 : -PI / 2, 1), () => lamina(M, { largo: 0.19 * k, ancho: 0.62, beta: [0.55, 0.8], cae: -0.12, copa: 1.1, pasos: 12, cara: 8, varia: 0.05, clase: CLASE.seco, trans: 0.4, pinta: ESCAMA }, r))
    const b = [p[0] + s * 0.075 * k, p[1] + 0.13 * k, 0.02]
    if (v === 3 && ab) for (let j = 0; j < 3; j++) { const q = [b[0] + s * (0.035 + 0.03 * j) * k, b[1] + (0.045 - 0.045 * j) * k, 0.03 + 0.02 * (j - 1)]; M.tubo([[...b, 0.003], [(b[0] + q[0]) / 2, (b[1] + q[1]) / 2 + 0.01, q[2], 0.0028], [...q, 0.0025]], 4, { col: '#f0ead2', dat: PIEL }); M.con(coloca(q, [s, 0.5 - 0.5 * j, 0.1], 0, [0.0065, 0.021, 0.0065]), () => M.esfera(1, 7, { col: '#e6c04a', dat: [CLASE.polen, 0.1, 0.2, r()] })) }
    if (v === 4 && i > 8 && i < 13) estilos(M, b, 0.5, r)
  }
  // Una flor suelta, mucho más grande.
  const o = [0.34, -0.1, 0]
  if (v === 1) M.con(coloca([0.34, -0.3, -0.05], [0, 1, -0.14], 0, 1), () => lamina(M, { largo: 0.48, ancho: 0.58, beta: [0.55, 0.75], cae: -0.06, copa: 0.55, pasos: 20, cara: 12, varia: 0, clase: CLASE.seco, trans: 0.4, pinta: ESCAMA }, r))
  if (v === 3) for (let j = 0; j < 3; j++) { const x = (j - 1) * 0.1, q = [o[0] + x, o[1] + 0.1 - abs(x) * 0.3, 0.11]; M.tubo([[o[0], -0.27, 0.01, 0.006], [o[0] + x * 0.6, -0.14, 0.09, 0.0055], [...q, 0.005]], 6, { col: '#f0ead2', dat: PIEL }); M.con(coloca(suma(q, [x * 0.2, 0.045, 0]), [x, 1, 0.1], 0, [0.014, 0.055, 0.014]), () => M.esfera(1, 12, { col: '#e6c04a', dat: [CLASE.polen, 0.1, 0.2, r()] })) }
  if (v === 4) { M.con(coloca([o[0], -0.2, 0.03], [0, 1, 0], 0, [0.036, 0.075, 0.036]), () => M.esfera(1, 14, { col: '#b9bd84', dat: PIEL })); estilos(M, [o[0], -0.13, 0.03], 1.5, r) }
})

// ---------- Victoria ----------
const espina = (M, p, d, l, g, col = '#d9c08a') => M.tubo([[...p, g], [p[0] + d[0] * l, p[1] + d[1] * l, p[2] + d[2] * l, g * 0.08]], 3, { col, dat: [CLASE.piel, 0.2, 0.5, 0.5] })
// Bandeja: disco acolchonado con el borde parado y dos muescas por donde se va la lluvia.
function bandeja(M, r, { R, alto = 0.085 * R, lod = 0, caras = [96, 56, 28][lod], aros = [19, 7, 3][lod], joven = 0, espinas = lod ? 0 : 54 }) {
  const f = [r() * TAU, r() * TAU, r() * TAU], az = r(), corte = 0.8, nido = r() * TAU,
    orilla = (a) => 1 + 0.018 * sin(a * 2 + f[0]) + 0.01 * sin(a * 5 + f[1]),
    muesca = (a) => { const q = abs(((((a - nido) % PI) + PI * 1.5) % PI) - PI / 2); return mezcla(0.12, 1, suave(0.03, 0.11, q)) },
    col = joven ? ['#6d6a34', '#93844a'] : [['#36602a', '#56823a'], ['#3f6a2c', '#658f41'], ['#315827', '#4f7a34']][floor(az * 2.99)]
  const arriba = (u, v) => {
    const a = u * TAU, q = R * orilla(a)
    if (v <= corte) { const d = v / corte, c = 0.5 + 0.5 * sin(d * TAU * 6.5); return [sin(a) * q * d, 0.006 * R * c * suave(0.06, 0.2, d) - 0.012 * R * exp(-pow(d / 0.07, 2)) + 0.006 * R * sin(a * 3 + f[2]) * d, cos(a) * q * d] }
    const t = (v - corte) / (1 - corte), h = alto * muesca(a) * (1 + 0.16 * sin(a * 9 + f[1]) + 0.08 * sin(a * 23 + f[0]))
    return [sin(a) * q * (1 + 0.012 * sin(t * PI) + 0.01 * t * t), 0.006 * R * sin(a * 3 + f[2]) + h * sin(t * PI * 0.5), cos(a) * q * (1 + 0.012 * sin(t * PI) + 0.01 * t * t)]
  }
  M.parche(caras, aros, arriba, { cierra: true, voltea: false, uv: (u, v) => { const d = min(1, v / corte) * 0.98; return [0.5 + 0.45 * sin(u * TAU) * d, 0.5 + 0.45 * cos(u * TAU) * d] }, dat: [CLASE.abanico, 0.35, joven ? 0.4 : 0.35, 0.33], col: (u, v) => {
    const a = u * TAU, d = min(1, v / corte), surco = lod ? 0 : pow(0.5 - 0.5 * sin(d * TAU * 6.5 + 1.1 * sin(a * 10 + f[0]) + 0.5 * sin(a * 23 + f[1])), 2) * suave(0.05, 0.25, d)
    let c = funde(col[0], col[1], limita(0.5 + 0.3 * sin(a * 2 + f[0]) * d + 0.22 * sin(a * 5 + d * 6 + f[1])))
    c = funde(c, '#223f1c', 0.5 * surco)
    c = funde(c, '#a88a5c', 0.7 * exp(-pow(d / 0.045, 2)))
    if (!joven && az > 0.55) c = funde(c, '#7d7434', 0.45 * suave(0.86, 1, 0.5 + 0.5 * sin(a * 7 + f[2]) * sin(d * 9 + f[1])))
    return v > corte ? funde(c, '#a8764e', 0.55 * suave(corte, 1, v)) : c
  } })
  // Por fuera el borde es rojizo y lleva espinas.
  M.parche(caras, lod ? 1 : 3, (u, v) => { const [x, y, z] = arriba(u, mezcla(corte, 1, v)), k = 1 + 0.006 * (1 - v); return [x * k, y - (v ? 0 : 0.05 * min(1, R)), z * k] }, { cierra: true, voltea: true, dat: [CLASE.piel, 0.35, 0.35, az], col: (u, v) => rampa(['#6b2432', '#8e2f3c', '#a8524a'], limita(v * 0.8 + 0.2 * sin(u * 40))) })
  for (let i = 0; i < espinas; i++) { const u = i / espinas, p = arriba(u, mezcla(corte, 1, 0.1 + 0.35 * r())), a = u * TAU; espina(M, p, [sin(a), 0.15 - 0.3 * r(), cos(a)], 0.016 * R, 0.0028 * R) }
}
// Hoja nueva: una bola de pliegues rojizos, toda con espinas.
const capullo = (M, r, R, lod) => {
  M.torno([26, 12, 8][lod], [12, 7, 5][lod], (v, a) => [R * pow(sin(PI * mezcla(0.03, 0.98, v)), 0.7) * (1 + 0.1 * sin(a * 3 + v * 7)), R * 1.25 * (v - 0.35)], { col: (u, v) => rampa(['#5c2a30', '#8a4a3c', '#8a7a3f'], limita(v * 0.8 + 0.3 * sin(u * TAU * 3 + v * 7))), dat: [CLASE.abanico, 0.2, 0.35, 0.3] })
  if (!lod) for (let i = 0; i < 44; i++) { const v = 0.3 + 0.62 * r(), a = r() * TAU, q = R * pow(sin(PI * v), 0.7); espina(M, [cos(a) * q, R * 1.25 * (v - 0.35), sin(a) * q], [cos(a), v - 0.4, sin(a)], R * 0.2, R * 0.022) }
}
function victoria(M, r, lod, op) {
  // Hojas en espiral desde un centro hundido. Se empujan un poco para no encimarse, como en el río.
  const D = [1.02, 0.94, 1.1, 0.84, 0.72, 0.52, 0.34].map((R, i) => { const a = i * DORADO + 0.4, d = 0.9 + 0.5 * (1 - i / 7); return { R, x: cos(a) * d, z: sin(a) * d } })
  const libres = [{ R: 0.24, x: 0.1, z: 0.14, f: 1 }, { R: 0.12, x: -0.22, z: -0.2, f: 1 }, { R: 0.16, x: 0.3, z: -0.34, f: 1 }], T = [...D, ...libres]
  for (let k = 0; k < 90; k++) for (const p of T) for (const q of T) if (p !== q) { const x = q.x - p.x, z = q.z - p.z, d = sqrt(x * x + z * z) || 0.01, e = (p.R + q.R) * 1.05 - d; if (e > 0) { const g = (e / d) * 0.25; if (!q.f) { q.x += x * g; q.z += z * g } if (!p.f) { p.x -= x * g; p.z -= z * g } } else if (!p.f) { p.x *= 0.9995; p.z *= 0.9995 } }
  D.forEach((p, i) => M.con(coloca([p.x, 0.026 + 0.004 * i, p.z], [(r() - 0.5) * 0.016, 1, (r() - 0.5) * 0.016], r() * TAU, 1), () => bandeja(M, r, { R: p.R, lod, joven: i === 6, alto: i > 4 ? 0.13 * p.R : 0.085 * p.R })))
  if (!lod) for (const p of D) ancla(M, [p.x, 0.06, p.z], CLASE.hoja, '#4f7a38')
  // En el corte del estanque se ven los pecíolos que suben desde el lodo.
  if (!op.vivo) { const p = D.reduce((a, b) => (b.z > a.z ? b : a)); ancla(M, [p.x * 0.8, -0.42, p.z * 0.8], CLASE.tallo, '#7d4a3e') }
  if (!op.vivo) for (const p of [...D, ...libres]) M.tubo([0, 0.3, 0.65, 1].map((t) => [p.x * pow(t, 0.8), mezcla(-1.5, -0.01, t) - 0.12 * sin(t * PI), p.z * pow(t, 0.8), 0.016]), 7, { col: (u, v) => rampa(['#5a3a30', '#7d4a3e', '#8a6a44'], v), dat: [CLASE.piel, 0.1, 0.25, 0.5] })
  M.con(coloca([libres[2].x, -0.02, libres[2].z], [0.2, 1, 0.1]), () => capullo(M, r, 0.13, lod))
  // Una sola flor abierta a la vez, al ras del agua, y el botón de mañana.
  const fino = [0.6, 0.3][lod], [a, b] = libres, una = (p, y, d, k, abre) => {
    M.tubo([[p.x, -0.1, p.z, 0.016], [p.x, y, p.z, 0.014]], [7, 4, 3][lod], { col: '#8a4a44', dat: tallo() })
    if (!lod) for (let i = 0; i < 14; i++) { const q = i * DORADO; espina(M, [p.x + cos(q) * 0.013, y * (0.15 + 0.06 * i), p.z + sin(q) * 0.013], [cos(q), 0.1, sin(q)], 0.018, 0.0022) }
    M.con(coloca([p.x, y, p.z], d, 0.6, k), () => (lod > 1 ? florLejos(M, r, abre, abre > 0.5 ? ['#f2d5dc', '#fdf9f2'] : ['#6a3030', '#b98a88'], '#b8446a') : dibujaFlor(M, 'victoria', r, { sinPie: true, fino, abre })))
  }
  epoca(M, op, 'flor', 0.1, [a.x, 0, a.z], () => una(a, 0.07, [0.08, 1, 0.14], 0.34, 1))
  epoca(M, op, 'flor', 0.02, [b.x, 0, b.z], () => una(b, 0.12, [-0.25, 1, -0.1], 0.25, 0.04))
}
const VICTORIA = {
  pie: { largo: 0.5, grueso: 0.03, col: '#7a4a3c' },
  sepalos: { n: 4, giro: 20, largo: 0.44, ancho: 0.66, beta: [0.72, 0.62], abre: 102, cierra: 6, radio: 0.09, sube: -0.03, cae: 0.18, caeCerrada: -0.5, copa: 0.35, pasos: 12, cara: 7, clase: CLASE.petalo, trans: 0.25, brillo: 0.3, pinta: (u, v) => funde(rampa(['#4a2226', '#6a3030', '#8a4a40'], v), '#8a6a4a', 0.5 * suave(0.7, 1, abs(u))),
    // Las espinas van solo por fuera.
    forma: (M, h, r, o) => { lamina(M, h, r, o); if ((o?.fino ?? 1) > 0.35) for (let i = 0; i < 26; i++) { const v = 0.08 + 0.78 * r(), x = (r() - 0.5) * 0.24 * sin(PI * v); espina(M, [x, v * h.largo * 0.97, -h.cae * 0.35 * v * v * 0.5 - 0.005], [x * 2, 0.1, -1], 0.032, 0.0045) } } },
  petalos: [
    { n: 46, espiral: true, largo: 0.47, ancho: 0.27, beta: [0.95, 0.82], abre: [46, 94], cierra: 4, talla: [0.72, 1.02], radio: [0.09, 0.1], escalon: 0.07, cae: 0.12, caeCerrada: -0.42, copa: 0.4, onda: 0.02, pasos: 11, cara: 5, varia: 0.14, pinta: pinta({ base: '#f6dfe2', punta: '#fdf9f2', veta: 0.07 }) },
    { n: 20, espiral: true, largo: 0.3, ancho: 0.32, beta: [0.9, 0.85], abre: [22, 46], cierra: 3, talla: [0.8, 1], radio: [0.085, 0.09], sube: 0.06, escalon: 0.02, cae: -0.1, caeCerrada: -0.4, copa: 0.4, pasos: 9, cara: 4, varia: 0.14, pinta: pinta({ base: '#b8446a', punta: '#f0c3d0', veta: 0.1 }) },
    // Estaminodios: estambres sin polen que hacen el túnel de entrada.
    { n: 24, espiral: true, largo: 0.17, ancho: 0.24, beta: [0.6, 0.8], abre: [10, 26], cierra: 2, talla: [0.9, 1], radio: [0.08, 0.085], sube: 0.06, cae: -0.7, caeCerrada: -0.6, copa: 0.5, pasos: 7, cara: 3, pinta: pinta({ base: '#6a1a32', punta: '#b0486a' }), forma: (M, h, r, o) => { const a = M.verticilo; M.verticilo = 3; lamina(M, h, r, o); M.verticilo = a } },
    pieza(4, (M, r, fino) => {
      const n = fino < 0.6 ? 12 : 48
      M.torno(n, 8, (v) => [mezcla(0.05, 0.115, pow(v, 0.55)), -0.09 + 0.15 * v], { col: (u, v) => rampa(['#6a3a34', '#8a4a44'], v), dat: PIEL })
      // Copa del ovario: unas treinta cámaras, cada una con su raya que recibe el polen.
      M.parche(n, 6, (u, v) => { const a = u * TAU, R = 0.115 * (1 - v); return [cos(a) * R, 0.06 - 0.05 * sin(v * PI * 0.5) + 0.035 * exp(-pow(R / 0.02, 2)), sin(a) * R] }, { cierra: true, voltea: true, dat: [CLASE.polen, 0.2, 0.4, 0.5], col: (u, v) => funde('#d9a24e', '#8a2f44', limita(0.5 + 0.5 * cos(u * TAU * 30)) * (1 - v)) })
    }),
  ],
  estambres: { n: 110, espiral: true, radio: 0.1, largo: 0.09, abre: [12, 40], curva: -0.5, sube: 0.055, grueso: 0.009, col: '#c05a78', antera: { largo: 0.085, grueso: 0.0085, col: (u, v) => (v > 0.75 ? funde('#d98aa0', '#d98aa0', 0) : funde('#efd9a8', '#f4e6c4', v)) } },
}
const BAYA_VICTORIA = { tipo: 'Baya', talla: 0.13, w: 1.1, e: 0.74, punta: 0.02, n: 16, hondo: 0.05, piel: ['#4f5a2c', '#6f7238', '#8a6a3c'], dat: [CLASE.piel, 0.05, 0.3, 0.5], corte: 'largo', capas: [['Cáscara con espinas', 1, '#7a7440'], ['Pulpa esponjosa con semillas', 0.92, ['#e6d6b4', '#f0e6cc']]], rabo: 0 }
function baya(M, f, r, corte, fino, partes) {
  conCapas(M, BAYA_VICTORIA, r, corte, fino, partes, { rabo: false })
  const en = (v, a, k = 1) => { const R = 0.55 * pow(sin(PI * v), 0.74) * k; return [cos(a) * R, -0.5 * cos(PI * v), sin(a) * R] }
  for (let i = 0; i < 170 * min(1, fino); i++) { const v = mezcla(0.08, 0.9, (i + 0.5) / (170 * min(1, fino))), a = corte ? PI + 0.1 + r() * (PI - 0.2) : i * DORADO, p = en(v, a, 0.97), d = unidad([p[0], p[1] * 0.9, p[2]]); espina(M, p, unidad([d[0] + (r() - 0.5) * 0.4, d[1] + (r() - 0.5) * 0.4, d[2] + (corte ? 0 : (r() - 0.5) * 0.4)]), mezcla(0.07, 0.15, r()), 0.011, rampa(['#a8874e', '#d9c08a'], r())) }
  // Semillas: cientos, cada una en su funda de gelatina.
  if (corte) { for (let i = 0; i < 150; i++) { const a = i * DORADO, k = sqrt((i + 0.5) / 150) * 0.84, R = 0.5 * k * pow(max(0.05, sin(PI * (0.5 - 0.42 * k * sin(a)))), 0.3), c = r(); M.con(coloca([cos(a) * R, sin(a) * k * 0.44, 0.006], [cos(a), sin(a), 0.3], 0, [0.021, 0.025, 0.02]), () => M.esfera(1, 8, { col: rampa(['#4f5f2c', '#6b5a34', '#3f3424'], c), dat: [CLASE.piel, 0.2, 0.9, c] })) } partes.push({ n: 'Semillas: de 600 a 1 000', p: [0.16, -0.14, 0.04] }) }
  // Restos de la flor, arriba.
  for (let i = 0; i < 9; i++) { const a = corte ? PI + (i + 0.5) / 9 * PI : i * TAU / 9; M.con(petalo(a, 0.35 + 0.35 * r(), 0.13, 0.43, 1), () => lamina(M, { largo: 0.2 + 0.08 * r(), ancho: 0.42, beta: [0.6, 0.9], cae: -0.3, onda: 0.05, pasos: 6, cara: 4, clase: CLASE.seco, trans: 0.2, col: ['#4a3324', '#7a5a42'] }, r)) }
  if (!corte) partes.push({ n: 'Espinas: la defienden de los peces', p: [0.4, 0.1, 0.42] }, { n: 'Restos de la flor', p: [0.08, 0.58, 0.14] })
  M.tubo([[0, -0.46, 0, 0.07], [0.02, -0.6, 0, 0.055], [0.09, -0.76, 0, 0.05]], 9, { col: '#6a4a34', dat: PIEL })
}
// Hoja por los dos lados: arriba la bandeja; abajo, las vigas que la sostienen.
function hojaVictoria(M, r) {
  const R = 0.27
  M.con(coloca([-0.06, 0.73, 0], [0.05, 0.62, 0.8], 0, 1), () => bandeja(M, r, { R, caras: 220, aros: 34, alto: 0.036, espinas: 90 }))
  M.con(coloca([0.06, 0.27, 0], [0.04, 0.1, 1], 0, 1), () => {
    M.parche(160, 20, (u, v) => { const a = u * TAU, q = R * v; return [cos(a) * q, 0.004 * sin(v * 40), sin(a) * q] }, { cierra: true, voltea: true, dat: [CLASE.piel, 0.2, 0.3, 0.5], col: (u, v) => rampa(['#8a3a4c', '#6e1f3a', '#5c1a34'], limita(v + 0.14 * sin(u * 80) * sin(v * 50))) })
    M.parche(160, 3, (u, v) => { const a = u * TAU; return [cos(a) * R * (1 + 0.02 * v), -0.03 * v, sin(a) * R * (1 + 0.02 * v)] }, { cierra: true, voltea: true, dat: PIEL, col: (u, v) => rampa(['#8e2f3c', '#a8524a'], v) })
    const viga = (P, g) => M.tubo(P.map(([d, a], i) => [cos(a) * R * d, 0.006 + g[i] * 0.5, sin(a) * R * d, g[i]]), 6, { col: (u, v) => rampa(['#d9b878', '#c9a25a', '#a86a4a'], v), dat: [CLASE.piel, 0.2, 0.4, 0.5] })
    const n = 20
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU + 0.04 * (r() - 0.5), q = 0.075 + 0.01 * r(), c = 0.4 + 0.06 * r(); viga([[0.03, a], [0.2, a], [c, a]], [0.0095, 0.0075, 0.0055]); for (const s of [-1, 1]) viga([[c, a], [0.7, a + s * q * 0.8], [0.985, a + s * q]], [0.0052, 0.0036, 0.0016]); for (let k = 0; k < 5; k++) { const d = 0.14 + 0.19 * k + 0.05 * r(); espina(M, [cos(a) * R * d, 0.01, sin(a) * R * d], [0.2 * cos(a), 1, 0.2 * sin(a)], 0.016, 0.0022) } }
    for (const d of [0.16, 0.28, 0.4, 0.51, 0.61, 0.7, 0.78, 0.86, 0.93]) M.parche(120, 4, (u, v) => { const a = u * TAU, b = v * PI, g = 0.0042 * (1.15 - d); return [cos(a) * (R * d * (1 + 0.012 * sin(a * n)) + cos(b) * g), 0.004 + sin(b) * g * 2.2, sin(a) * (R * d * (1 + 0.012 * sin(a * n)) + cos(b) * g)] }, { cierra: true, col: '#b88a54', dat: PIEL })
    M.tubo([[0, 0, 0, 0.021], [0, 0.06, 0.004, 0.0155], [0.004, 0.13, 0.02, 0.0145]], 12, { col: '#9a4a44', dat: PIEL })
    for (let i = 0; i < 22; i++) { const a = i * DORADO, y = 0.035 + 0.09 * (i / 22); espina(M, [cos(a) * 0.014, y, sin(a) * 0.014 + 0.005], [cos(a), 0.2, sin(a)], 0.02, 0.0024) }
  })
}

// ---------- Lirio amarillo ----------
// Marco con +Y hacia «y» y el haz hacia «z».
function marco(p, y, z, k) {
  const a = unidad(y), x = unidad([a[1] * z[2] - a[2] * z[1], a[2] * z[0] - a[0] * z[2], a[0] * z[1] - a[1] * z[0]]), b = [x[1] * a[2] - x[2] * a[1], x[2] * a[0] - x[0] * a[2], x[0] * a[1] - x[1] * a[0]], m = coloca([0, 0, 0])
  m.set(x[0] * k, a[0] * k, b[0] * k, p[0], x[1] * k, a[1] * k, b[1] * k, p[1], x[2] * k, a[2] * k, b[2] * k, p[2], 0, 0, 0, 1)
  return m
}
const espada = (c, seca) => (u, v, az) => {
  let q = rampa(c, limita(0.15 + v * 0.55 + (az - 0.5) * 0.4))
  q = funde(q, '#b07a88', 0.8 * suave(0.16, 0.02, v))
  return seca ? funde(q, '#b99a5c', suave(0.72, 0.95, v + 0.08 * u)) : q
}
const VERDE_IRIS = [['#557d42', '#7ba05c', '#a0b97f'], ['#4b7547', '#6f9862', '#92b085'], ['#62863f', '#8aaa5a', '#afc27a']]
// Abanico plano: dos filas de espadas encajadas una en otra, todas en el mismo plano.
function abanico(M, r, o, giro, k, n, vivo) {
  const L = [cos(giro), 0, sin(giro)], N = [-sin(giro), 0, cos(giro)]
  for (let i = 0; i < n; i++) {
    const s = i % 2 ? 1 : -1, t = i / (n - 1), w = s * mezcla(0.4, 0.03, pow(t, 0.8)) + (r() - 0.5) * 0.05, l = k * mezcla(0.52, 1, pow(t, 0.55)) * mezcla(0.9, 1.06, r()), p = suma(o, L, s * mezcla(0.022, 0.003, t)), z = r() < 0.5 ? 1 : -1
    M.con(marco(suma(p, N, (r() - 0.5) * 0.006), [L[0] * sin(w) + N[0] * 0.03 * z, cos(w), L[2] * sin(w) + N[2] * 0.03 * z], [N[0] * z, 0.02, N[2] * z], 1), () => lamina(M, { largo: l, ancho: mezcla(0.05, 0.036, t) * mezcla(0.9, 1.15, r()), beta: [0.14, 0.62], cae: r() < 0.25 ? 0.62 : 0.2, pliegue: 0.03, onda: 0.002, pasos: vivo ? 7 : 12, cara: 2, varia: 0, clase: CLASE.paralela, trans: 0.7, brillo: 0.35, pinta: espada(VERDE_IRIS[i % 3], i < 2 || r() < 0.12) }, r))
  }
}
function lirioAmarillo(M, r, op) {
  const vivo = op.vivo, g0 = r() * TAU
  for (let i = 0; i < 4; i++) { const a = g0 + i * 1.7, d = i ? 0.1 : 0.0; abanico(M, r, [cos(a) * d, 0, sin(a) * d], g0 + i * 0.95 + (r() - 0.5) * 0.7, mezcla(0.72, 0.9, r()), 9, vivo) }
  for (let j = 0; j < 2; j++) {
    // Tallo de flor: un poco en zigzag, con una bráctea en cada nudo.
    const a = g0 + 1 + j * 2.4, x = cos(a) * 0.05, z = sin(a) * 0.05, h = mezcla(0.86, 1.0, r()) - j * 0.06, ab = 0.06 + 0.1 * r(), zig = [0, 0.006, -0.008, 0.009, -0.006, 0], en = (t) => { const i = min(4, floor(t * 5)), q = mezcla(zig[i], zig[i + 1], t * 5 - i); return [x + cos(a) * ab * t * t * h - sin(a) * q, h * t, z + sin(a) * ab * t * t * h + cos(a) * q] }
    const dibujaTallo = () => {
      M.tubo([0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => [...en(t), mezcla(0.0052, 0.0034, t)]), vivo ? 5 : 6, { col: (u, v) => rampa(['#7f8f58', '#5f8a4c', '#7aa05c'], v), dat: tallo() })
      for (const [t, l] of [[0.4, 0.26], [0.62, 0.17]]) { const b = a + (t > 0.5 ? 1 : -1) * 1.5; M.con(marco(en(t), [cos(b) * 0.32, 1, sin(b) * 0.32], [-cos(b), 0.3, -sin(b)], 1), () => lamina(M, { largo: l, ancho: 0.1, beta: [0.16, 0.7], cae: 0.25, pasos: 6, cara: 2, clase: CLASE.paralela, trans: 0.7, pinta: espada(VERDE_IRIS[1]) }, r)) }
    }
    // Abren de una en una: junto a cada flor espera un botón.
    const S = [[0.62, 1.3, 0.13, 0], [0.8, -1.4, 0.11, 1], [1, 0.2, 0.05, 2]]
    const ramas = (f) => S.forEach(([t, g, l, i]) => { const p = en(t), b = a + g, d = unidad([cos(b) * (t < 1 ? 0.5 : 0.12), 1, sin(b) * (t < 1 ? 0.5 : 0.12)]), q = suma(p, d, l); M.tubo([[...p, 0.0034], [...q, 0.003]], 4, { col: '#6f9654', dat: tallo() }); M.con(marco(p, d, [-cos(b), 0.2, -sin(b)], 1), () => lamina(M, { largo: l + 0.035, ancho: 0.24, beta: [0.4, 0.9], cae: -0.05, copa: 0.8, pasos: 4, cara: 2, clase: CLASE.paralela, trans: 0.6, col: ['#5c8549', '#8fae68'] }, r)); f(q, d, b, i) })
    const flores = () => { dibujaTallo(); ramas((q, d, b, i) => { const ab = i === 1 && j ? 0.06 : 1; M.con(coloca(suma(q, d, 0.02), [d[0] * 0.5, 1, d[2] * 0.5], r() * TAU, 0.094), () => dibujaFlor(M, vivo ? IRIS_JARDIN : IRIS, r, { sinPie: true, fino: vivo ? 0.48 : 0.6, abre: ab })); if (i !== 1) M.con(coloca(suma(q, [cos(b + 2) * 0.014, 0.012, sin(b + 2) * 0.014]), [cos(b + 2) * 0.3, 1, sin(b + 2) * 0.3], 0, 0.06), () => M.torno(5, 3, (v) => [0.12 * pow(sin(PI * mezcla(0.05, 0.96, v)), 0.8), v * 0.72], { col: (u, v) => rampa(['#7f9a4c', '#c9bb3c', '#f2cf2a'], v), dat: [CLASE.petalo, 0.5, 0.3, 0.5] })) }) }
    const frutos = () => { dibujaTallo(); ramas((q, d, b, i) => { const e = unidad([d[0] + cos(b) * 0.7, 0.75, d[2] + sin(b) * 0.7]); M.con(coloca(suma(q, e, 0.03), e, r() * TAU, 0.058 * mezcla(0.85, 1.1, r())), () => dibujaFruto(M, 'lirio-amarillo', r, { fino: 0.42 })) }) }
    if (vivo) { M.brota('flor', 0.1 + 0.4 * j, [x, 0.3, z], flores); M.brota('fruto', 0.1 + 0.3 * j, [x, 0.3, z], frutos) } else if (op.flor) flores(); else if (op.fruto) frutos()
  }
}
// Pieza colgante: amarilla, con mancha naranja en herradura y rayitas moradas que señalan la puerta.
const pista = (u, v, az) => {
  let q = funde(rampa(['#d8b61e', '#efcf1c', '#f7df38'], limita(v * 1.1)), '#d9b018', 0.3 * suave(0.5, 1, abs(u)))
  const m = suave(0.13, 0.03, abs(sqrt(pow(u * 0.62, 2) + pow((v - 0.3) * 0.95, 2)) - 0.2)) * suave(0.28, 0.4, v)
  q = funde(q, '#e08a1a', 0.75 * m + 0.35 * suave(0.5, 0.3, v) * suave(0.5, 0.1, abs(u)))
  const raya = pow(0.5 + 0.5 * cos(u * 27 * mezcla(1.5, 0.8, v)), 5) * suave(0.1, 0.22, v) * suave(0.62, 0.42, v + 0.12 * abs(u)) * suave(0.8, 0.5, abs(u))
  return funde(q, '#6b3a4a', 0.8 * raya).map((x) => x * (0.96 + 0.08 * az))
}
const enVerticilo = (v, h2) => (M, h, r, o) => { const a = M.verticilo; M.verticilo = v; h2 ? h2(M, h, r, o) : lamina(M, h, r, o); M.verticilo = a }
// Techo de la puerta: se arquea sobre la pista y su punta se parte en dos crestas que se levantan.
function techo(M, h, r, o) {
  const f = o?.fino ?? 1, tinta = pinta({ base: '#dcb81e', punta: '#f8e14a', orilla: '#fcec8c' }), L = h.largo
  const en = (s, v) => {
    const largo = L * (1 + 0.42 * (1 - exp(-pow(s / 0.3, 2))) - 0.2 * pow(abs(s), 5)), y = largo * v, w = mezcla(0.028, 0.088, suave(0, 0.75, v)) * (1 + 0.25 * suave(0.75, 1, v)), t = y / L, sube = max(0, t - 0.86)
    return [s * w * (1 + sube * 0.4), y * (1 - 0.1 * t), -0.08 * t * t - 0.4 * s * s * w + 0.46 * pow(sube, 1.5) + 0.005 * sin(s * 9) * v]
  }
  M.parche(max(4, round(16 * f)), max(4, round(16 * f)), (u, v) => en(u * 2 - 1, v), { col: (u, v) => tinta(u * 2 - 1, v * 0.92, 0.5), dat: [CLASE.petalo, 0.75, 0.25, 0.5] })
  // Ceja del estigma: la orilla que recibe el polen.
  if (f > 0.7) M.tubo([-0.8, -0.4, 0, 0.4, 0.8].map((q) => { const [x, y, z] = en(q, 0.74); return [x, y, z - 0.006, 0.005] }), 6, { col: '#fdf3b0', dat: [CLASE.polen, 0.2, 0.4, 0.5] })
}
const IRIS = {
  pie: { largo: 0.62, grueso: 0.03, col: '#6f9654' },
  // El ovario va debajo de la flor.
  receptaculo: { r: 0.052, alto: 0.24, y: -0.3, v: 4, col: '#6f9a4c' },
  sepalos: { n: 2, giro: 40, suelto: 0, largo: 0.42, ancho: 0.4, beta: [0.5, 0.95], col: ['#5c8549', '#a8b46a'], abre: 9, cierra: 4, radio: 0.05, sube: -0.44, cae: 0.12, caeCerrada: -0.05, copa: 0.7, pasos: 9, cara: 5, clase: CLASE.paralela, trans: 0.6 },
  tubo: { largo: 0.1, radio: 0.032, boca: 0.055, col: '#d9b52c', pinta: () => rampa(['#a8b04a', '#dcae1e'], 0.6) },
  petalos: [
    { n: 3, giro: 90, suelto: 0.05, baila: 0.05, largo: 0.56, ancho: 0.78, beta: [1.15, 0.52], abre: 66, cierra: 5, radio: 0.05, sube: 0.07, cae: 0.95, caeCerrada: -0.3, copa: -0.1, pliegue: 0.06, onda: 0.022, pasos: 24, cara: 20, varia: 0.03, brillo: 0.2, pinta: pista },
    { n: 3, giro: 150, suelto: 0.1, largo: 0.24, ancho: 0.34, beta: [0.95, 0.6], abre: 16, cierra: 4, radio: 0.045, sube: 0.08, cae: 0.1, caeCerrada: -0.2, copa: 0.5, pasos: 10, cara: 5, pinta: pinta({ base: '#dcba24', punta: '#f7df42' }) },
    // Techo de cada puerta: una rama del estilo con forma de pétalo y la punta partida en dos.
    { n: 3, giro: 90, suelto: 0, baila: 0, largo: 0.33, ancho: 0.46, beta: [0.42, 0.5], abre: 56, cierra: 6, radio: 0.02, sube: 0.12, cae: 0.42, caeCerrada: -0.1, copa: -0.55, pasos: 12, cara: 8, varia: 0, pinta: pinta({ base: '#e6bb22', punta: '#fbe04a', orilla: '#fdeb80' }), forma: enVerticilo(4, techo) },
    // Un estambre escondido bajo cada techo.
    { n: 3, giro: 90, suelto: 0, baila: 0, largo: 0.3, abre: 60, cierra: 7, radio: 0.04, sube: 0.085, forma: enVerticilo(3, (M, h, r) => { M.tubo([[0, 0, 0, 0.008], [0, 0.1, -0.005, 0.007], [0, 0.15, -0.012, 0.005]], 6, { col: '#f0dc8a', dat: PIEL }); M.tubo([[0, 0.13, -0.012, 0.006], [0, 0.16, -0.016, 0.014], [0, 0.26, -0.045, 0.012], [0, 0.285, -0.055, 0.003]], 7, { col: (u, v) => rampa(['#8a5a4a', '#c99a4a', '#a8704a'], limita(0.5 + 0.5 * cos(u * TAU * 2))), dat: [CLASE.polen, 0.1, 0.2, r()] }) }) },
  ],
}

// La misma flor con menos caras, para la orilla del lago.
const IRIS_JARDIN = { ...IRIS, petalos: IRIS.petalos.map((q) => ({ ...q, pasos: min(13, q.pasos ?? 13), cara: min(6, q.cara ?? 6) })) }

// ---------- Musgo ----------
TIPO_HOJA.escudo ??= ['Hoja en escudo', 'El pecíolo llega al centro, como el palo de una sombrilla. Las primeras flotan; las demás se levantan sobre el agua.']
TIPO_HOJA.musgo ??= ['Hojita de musgo', 'Mide menos de un centímetro y no tiene venas como las de un árbol. Con el rocío se abre como estrella; al secarse se pliega y espera la siguiente lluvia.']
const AGUJA = [['#3c6a2e', '#5b9440', '#8a7a3c'], ['#4a7a34', '#74a54c', '#9a6a34'], ['#436f45', '#6d9a74', '#8f8a4c'], ['#57823a', '#8ab558', '#a8703c']]
// Un tallito con sus hojas en espiral. Se arma una vez y se copia cientos de veces.
function tallito(r, alto, n, { copa = 0, ancho = 0.0013, lados = 3 } = {}) {
  const M = new Malla(), c = AGUJA[floor(r() * 4)], f = r() * TAU, comba = 0.12 * r(), en = (t) => [cos(f) * comba * alto * t * t, alto * t, sin(f) * comba * alto * t * t]
  M.tubo([[...en(0), 0.0009], [...en(0.55), 0.0008], [...en(1), 0.0006]], lados, { col: (u, v) => rampa(['#5a3a28', '#8a4a30', '#8a6a38'], v), dat: tallo() })
  for (let i = 0; i < n; i++) {
    const t = pow((i + 0.5) / n, 0.66), a = i * DORADO, p = en(mezcla(0.34, 1, t)), w = (copa ? mezcla(74, 40, t) : mezcla(84, 16, pow(t, 2.6))) * RAD, l = mezcla(0.0092, 0.0125, sin(PI * mezcla(0.2, 0.95, t))) * mezcla(0.85, 1.15, r()), d = [cos(a) * sin(w), cos(w), sin(a) * sin(w)], s = [-sin(a), 0, cos(a)], g = ancho * mezcla(0.8, 1.1, r()), k = limita(0.2 + 0.7 * t + (r() - 0.5) * 0.3)
    M.parche(1, 1, (u, v) => { const h = (u - 0.5) * g * (v ? 0.14 : 1); return [p[0] + d[0] * l * v + s[0] * h, p[1] + d[1] * l * v - 0.0012 * v, p[2] + d[2] * l * v + s[2] * h] }, { col: (u, v) => (v ? funde(rampa([c[0], c[1]], limita(k + 0.35)), c[2], 0.55) : rampa([c[0], c[1]], limita(k - 0.1))), dat: [CLASE.aguja, 0.75, 0.45, r()] })
  }
  // Planta macho: su copita parece flor, pero es una salpicadera para la lluvia.
  if (copa) M.con(coloca(en(1)), () => { const m = copa > 1 ? 4 : 8; for (let i = 0; i < m; i++) { const a = i * DORADO, w = mezcla(0.5, 1.15, i / (m - 1)); M.con(petalo(a, w, 0.0004, 0, 1), () => lamina(M, { largo: 0.0037, ancho: copa > 1 ? 1.3 : 0.95, beta: [0.6, 0.7], pasos: 3, cara: 2, cae: -0.5, copa: 0.5, clase: CLASE.piel, trans: 0.5, col: i < 3 ? ['#e0a04a', '#d9812f'] : ['#d2702a', '#b3441f'] }, r)) } })
  return M
}
// Hilo rojizo con su cápsula. Con gorro al principio; al madurar se cae y queda la cajita inclinada.
function esporas(r, gorro, lod) {
  const M = new Malla(), h = mezcla(0.036, 0.062, r()), f = r() * TAU, c = 0.16 * r(), en = (t) => [cos(f) * c * h * t * t, h * t, sin(f) * c * h * t * t], e = en(1)
  M.tubo([0, 0.5, 1].map((t) => [...en(t), 0.00062]), 3, { col: (u, v) => rampa(['#8a3422', '#b0452c', '#c4683a'], v), dat: tallo() })
  const d = unidad(gorro ? [cos(f) * 0.25, 1, sin(f) * 0.25] : [cos(f), 0.5, sin(f)])
  M.con(coloca(e, d, r() * TAU, 1), () => {
    if (gorro) M.torno(lod ? 3 : 6, lod ? 2 : 4, (v, a) => [mezcla(0.0017, 0.0002, pow(v, 1.5)) * (1 + 0.14 * sin(a * 5)), -0.001 + 0.0078 * v], { col: (u, v) => rampa(['#c9ab6c', '#e2cf9c', '#b98a4c'], v), dat: [CLASE.seco, 0.3, 0.1, r()] })
    else { M.torno(4, 3, (v) => [0.0013 * [0.5, 1, 1.05, 0.8][round(v * 3)], 0.0044 * v], { col: (u, v) => rampa(['#8f6a3c', '#7a3a24', '#a8623a'], v), dat: PIEL }); M.torno(4, 1, (v) => [0.0009 * (1 - v), 0.0044 + 0.0012 * v], { col: '#c98a4a', dat: PIEL }) }
  })
  return M
}
const onda = (x, z) => 0.5 + 0.25 * sin(x * 31 + 1.3) * cos(z * 27) + 0.25 * sin(x * 13 - z * 19 + 2)
function musgo(M, r, lod, op) {
  // En el corte de tierra se ve de lado: lleva más tallitos y la loma más baja.
  const lado = !op.vivo, R = lado ? 0.215 : 0.235, orilla = (a) => R * (1 + 0.1 * sin(a * 2 + 0.7) + 0.07 * sin(a * 3 + 2) + 0.03 * sin(a * 7)), loma = (x, z) => { const q = limita(sqrt(x * x + z * z) / orilla(Math.atan2(z, x))); return (lado ? 0.075 : 0.1) * pow(max(0, 1 - q * q), 0.6) + 0.018 * (onda(x, z) - 0.5) * (1 - q) }
  // Loma de tierra rojiza; entre los tallos se ve el verde viejo del cojín.
  M.parche([44, 26, 18][lod], [10, 7, 5][lod], (u, v) => { const a = u * TAU, q = orilla(a) * 1.07 * v, x = cos(a) * q, z = sin(a) * q; return [x, loma(x, z) - (v > 0.95 ? (lado ? 0.02 : 0.05) : 0.002) + (lod ? 0.016 + 0.01 * sin(u * 97 + v * 31) : 0), z] }, { cierra: true, voltea: false, col: (u, v) => { const k = sin(u * 83 + v * 17) * sin(u * 47 - v * 29); return lod ? funde(rampa(['#35602a', '#568a3c', '#7aa653'], limita(0.5 + 0.5 * k)), '#6a4632', suave(0.86, 1, v)) : funde(rampa(['#2f2016', '#4a3022', '#6a4530'], limita(0.45 + 0.5 * k)), rampa(lado ? ['#2c4a1e', '#3f6628', '#55602a'] : ['#1a2810', '#263a16', '#3a3218'], limita(0.5 + 0.6 * k)), suave(1, 0.84, v + 0.08 * k)) }, dat: MATE })
  // Piedritas que asoman en la orilla.
  if (!lod) for (let i = 0; i < 9; i++) { const a = i * 2.4 + r(), q = orilla(a) * mezcla(0.93, 1.05, r()), s = mezcla(0.009, 0.022, r()); M.con(coloca([cos(a) * q, 0.004, sin(a) * q], [r() - 0.5, 1, r() - 0.5], r() * TAU, [s * 1.3, s * 0.7, s]), () => M.esfera(1, 7, { col: (u, v) => rampa(['#6f6258', '#96887a', '#a89a86'], limita(0.5 + 0.4 * sin(u * 19 + v * 7))), dat: MATE })) }
  const S = semilla(77), T = Array.from({ length: lod ? 3 : 8 }, () => tallito(S, mezcla(0.034, 0.046, S()), [24, 9, 6][lod], { ancho: [0.0026, 0.0042, 0.006][lod] })), C = Array.from({ length: 2 }, () => tallito(S, 0.04, [16, 6, 4][lod], { copa: 1 + lod, ancho: [0.0026, 0.0042, 0.006][lod] }))
  const n = lado ? 900 : [430, 150, 70][lod], P = [], talla = lado ? 1.12 : [1, 1.25, 1.6][lod]
  // Reparto parejo con azar: cada tallito guarda su distancia con los demás.
  for (let i = 0; i < n; i++) { const a = i * DORADO + (r() - 0.5) * 0.25, q = orilla(a) * pow((i + 0.5) / n, 0.46) * 0.995 * mezcla(0.95, 1.03, r()), x = cos(a) * q, z = sin(a) * q, fuera = q / R; P.push([x, z, a, fuera]) }
  P.forEach(([x, z, a, q], i) => {
    const macho = x * 0.8 + z * 0.6 > 0.1 && x * 0.8 + z * 0.6 < 0.2 && i % 3 !== 0, w = 0.85 * q * q * q
    M.pega(macho ? C[i % 2] : T[i % T.length], coloca([x, loma(x, z) - 0.006, z], [cos(a) * w + (r() - 0.5) * 0.3, 1, sin(a) * w + (r() - 0.5) * 0.3], r() * TAU, talla * mezcla(0.72, 1.16, r()) * mezcla(1, 0.72, q * q * q)), mezcla(0.82, 1.14, r()))
  })
  const G = [0, 1, 2, 3].map((i) => esporas(S, i < 3, lod))
  for (let i = 0; i < [78, 40, 16][lod]; i++) { const [x, z, a] = P[floor((i + 0.5) * (n / 78) * [1, 1.9, 4.8][lod]) % n]; if (x * 0.8 + z * 0.6 > 0.07) continue; const p = [x, loma(x, z) + 0.024, z]; epoca(M, op, 'fruto', r() * 0.8, p, () => M.pega(G[i % 4], coloca(p, [(r() - 0.5) * 0.4, 1, (r() - 0.5) * 0.4], a, lod ? 1.3 : 1), mezcla(0.9, 1.1, r()))) }
}
// Cápsula ampliada. Entera lleva su gorro de pelos; partida enseña tapa, dientes, membrana y esporas.
function capsulaMusgo(M, f, r, corte, fino, partes) {
  const y0 = -0.34, y1 = 0.1, lado = (a) => mezcla(1, cos(PI / 4) / cos(abs((((a % (PI / 2)) + PI / 2) % (PI / 2)) - PI / 4)), 0.75) * 1.08, perfil = (v) => 0.19 * mezcla(0.72, 1, pow(sin(PI * mezcla(0.06, 0.8, v)), 0.6)), ang = (u) => (corte ? PI + u * PI : u * TAU), nu = corte ? 24 : 48
  const giro = (a) => a + (corte ? PI / 4 : 0.5)
  // Hilo y cuello.
  M.tubo([[0.03, -0.9, 0, 0.022], [0.012, -0.62, 0, 0.022], [0, y0 - 0.05, 0, 0.026]], 10, { col: (u, v) => rampa(['#a03c26', '#b0452c', '#c4683a'], v), dat: [CLASE.piel, 0.2, 0.6, 0.5] })
  M.torno(24, 8, (v) => [0.03 + 0.1 * pow(sin(PI * v), 0.7), y0 - 0.07 + 0.08 * v], { col: '#a8783c', dat: PIEL })
  // Caja de cuatro lados.
  M.parche(nu, 16, (u, v) => { const a = ang(u), R = perfil(v) * lado(giro(a)); return [cos(a) * R, mezcla(y0, y1, v), sin(a) * R] }, { cierra: !corte, voltea: true, col: (u, v) => funde(rampa(['#8f7a3c', '#9a8a3e', '#8a5a30'], limita(v + 0.1 * sin(u * 50))), '#7a3a24', 0.55 * pow(0.5 + 0.5 * cos((giro(ang(u)) + 0) * 4), 5)), dat: PIEL })
  const tapa = (v) => [0.158 * pow(1 - v, 0.55) * (v < 0.55 ? 1 : mezcla(1, 0.35, (v - 0.55) / 0.45)) + 0.006, y1 + 0.045 + 0.2 * pow(v, 1.15)]
  const gorro = (v, a) => [mezcla(0.265, 0.02, pow(v, 2.1)) * (1 + 0.04 * sin(a * 9)), mezcla(corte ? -0.2 : -0.06, 0.52, v)]
  if (corte) {
    const capa = (w, c, z, y = [y0 + 0.01, y1]) => M.parche(16, 18, (u, v) => { const q = mezcla(y[0], y[1], v), t = limita((q - y0) / (y1 - y0)); return [mezcla(-1, 1, u) * w(t), q, z] }, { col: (u, v) => rampa(c, limita(0.5 + 0.4 * sin(u * 43 + v * 11) * sin(v * 37))), dat: MATE })
    const ancho = (t) => perfil(t) * lado(giro(0))
    capa(ancho, ['#8a5a30', '#a8783c'], 0)
    capa((t) => ancho(t) * 0.86, ['#d9dfa0', '#c5cd84'], 0.002, [y0 + 0.03, y1 - 0.005])
    capa((t) => ancho(t) * 0.72, ['#8f8a3a', '#b9b35a'], 0.004, [y0 + 0.06, y1 - 0.02])
    for (let i = 0; i < 190; i++) { const s = i % 2 ? 1 : -1, t = r(), x = s * mezcla(0.05, 0.128, r()) * (ancho(t) / 0.19), y = mezcla(y0 + 0.07, y1 - 0.03, t); M.con(coloca([x, y, 0.006]), () => M.esfera(0.0085, 5, { col: rampa(['#a8a24a', '#cfca72'], r()), dat: PIEL })) }
    // Columna del centro: sostiene la membrana.
    M.parche(8, 12, (u, v) => [mezcla(-1, 1, u) * mezcla(0.03, 0.045, pow(v, 5)), mezcla(y0 + 0.03, y1 + 0.012, v), 0.008], { col: '#e6e0b4', dat: PIEL })
    M.parche(24, 3, (u, v) => { const a = PI + u * PI, q = 0.15 * (1 - v); return [cos(a) * q, y1 + 0.016, sin(a) * q] }, { voltea: true, col: '#f6f1de', dat: [CLASE.piel, 0.7, 0.3, 0.5] })
    M.parche(20, 1, (u, v) => [mezcla(-0.15, 0.15, u), y1 + 0.008 + 0.014 * v, 0.006], { col: '#f6f1de', dat: PIEL })
  }
  // Anillo de 64 dientes: entre ellos salen las esporas.
  if (corte) for (let i = 0; i < 33; i++) { const a = PI + (i / 32) * PI; M.tubo([[cos(a) * 0.165, y1 - 0.004, sin(a) * 0.165, 0.0075], [cos(a) * 0.163, y1 + 0.022, sin(a) * 0.163, 0.0065], [cos(a) * 0.152, y1 + 0.036, sin(a) * 0.152, 0.002]], 5, { col: (u, v) => rampa(['#b9743c', '#f0dfae'], v), dat: PIEL }) }
  if (corte) {
    const Y = 0.07
    M.parche(24, 12, (u, v) => { const a = PI + u * PI, [R, y] = tapa(v); return [cos(a) * R, y + Y, sin(a) * R] }, { voltea: true, col: (u, v) => rampa(['#a8522c', '#c47a3c', '#d9a05a'], v), dat: PIEL })
    M.parche(10, 14, (u, v) => { const [R, y] = tapa(v); return [mezcla(-1, 1, u) * R, y + Y, 0] }, { col: (u, v) => rampa(['#d9a870', '#e9c592'], v), dat: MATE })
    for (let i = 0; i < 240; i++) { const a = PI + r() * PI, t = pow(r(), 1.3), [R, y] = gorro(t, a), q = 0.18; M.tubo([[cos(a) * R * 0.98, y + q, sin(a) * R * 0.98, 0.0055], [cos(a) * R * 1.03, y + q - 0.09, sin(a) * R * 1.03, 0.0045], [cos(a + 0.1) * R * 1.08, y + q - 0.18, sin(a + 0.1) * R * 1.08, 0.0015]], 3, { col: rampa(['#b98f52', '#e2cf9c', '#f1e4bd'], r()), dat: [CLASE.seco, 0.4, 0.15, r()] }) }
    M.parche(24, 14, (u, v) => { const a = PI + u * PI, [R, y] = gorro(v, a); return [cos(a) * R * 0.97, y + 0.18, sin(a) * R * 0.97] }, { voltea: true, col: (u, v) => rampa(['#cdb27a', '#b98f52'], v), dat: [CLASE.seco, 0.3, 0.1, 0.5], uv: (u, v) => [u * 4, v] })
    partes.push({ n: 'Gorro de pelos: se cae al madurar', p: [0.172, 0.41, 0.01] }, { n: 'Tapa con pico', p: [0.06, 0.28, 0.01] }, { n: 'Dientes: 64 en toda la boca', p: [-0.158, y1 + 0.02, 0.01] }, { n: 'Membrana blanca', p: [0.07, y1 + 0.016, 0.01] }, { n: 'Esporas: muchísimas', p: [0.1, -0.12, 0.016] })
  } else {
    // Pelos peinados hacia abajo, desde la punta hasta media cápsula.
    M.torno(24, 12, (v, a) => { const [R, y] = gorro(v, a); return [R * 0.95, y] }, { col: (u, v) => rampa(['#b98f52', '#cdb27a', '#a8743c'], v), dat: [CLASE.seco, 0.2, 0.1, 0.5], uv: (u, v) => [u * 5, v] })
    for (let i = 0; i < 620 * min(1, fino); i++) { const a = i * DORADO, t = pow((i + 0.5) / (620 * min(1, fino)), 1.25), [R, y] = gorro(t, a), g = (r() - 0.5) * 0.3, l = mezcla(0.1, 0.2, r()); M.tubo([[cos(a) * R * 0.97, y + 0.02, sin(a) * R * 0.97, 0.0055], [cos(a + g * 0.5) * (R + 0.012), y - l * 0.5, sin(a + g * 0.5) * (R + 0.012), 0.0048], [cos(a + g) * (R + 0.022 + 0.02 * r()), y - l, sin(a + g) * (R + 0.022), 0.0012]], 3, { col: rampa(['#b98f52', '#e2cf9c', '#f4e9c8'], r()), dat: [CLASE.seco, 0.4, 0.15, r()] }) }
    partes.push({ n: 'Gorro de pelos', p: [0.17, 0.12, 0.2] }, { n: 'Cápsula de cuatro lados', p: [0.05, -0.24, 0.18] }, { n: 'Hilo que la levanta', p: [0.015, -0.66, 0.02] })
  }
}
// Una hojita entera y su corte: las laminitas verdes se paran como libros en un estante.
function hojaMusgo(M, r) {
  const W = (v) => (v < 0.2 ? mezcla(0.115, 0.1, v / 0.2) : v < 0.3 ? mezcla(0.1, 0.066, suave(0, 1, (v - 0.2) / 0.1)) : 0.066 * pow(1 - (v - 0.3) / 0.7, 0.75) + 0.002)
  M.con(coloca([-0.13, 0, 0]), () => {
    M.parche(28, 60, (u, v) => { const s = u * 2 - 1, q = abs(s), w = W(v), d = v > 0.27 ? q * 1.5 : q * 1.1; return [sin(d) * Math.sign(s) * w / 1.02, v * 0.97, (1 - cos(d)) * w * 1.1 - 0.05 * v * v + (v < 0.25 ? 0 : 0.01)] }, { col: (u, v) => {
      const q = abs(u * 2 - 1), lam = 0.5 + 0.5 * cos(u * TAU * 13)
      let c = v < 0.24 ? rampa(['#ece5c8', '#dcdcae'], v * 4) : funde('#35602a', '#6f9f4c', lam * 0.8)
      c = v < 0.24 ? c : funde(c, '#dbe6c0', 0.85 * suave(0.72, 0.88, q))
      c = funde(c, '#dfe0a8', suave(0.3, 0.22, v))
      return funde(c, '#9a4a2c', suave(0.88, 0.97, v))
    }, dat: [CLASE.piel, 0.6, 0.4, 0.5] })
  })
  // Corte a lo ancho, mucho más grande.
  M.con(coloca([0.25, 0.44, 0.02]), () => {
    const arco = (s) => [s * 0.23, 0.075 * s * s - 0.02, 0], n = 31
    M.parche(50, 5, (u, v) => { const s = u * 2 - 1, [x, y] = arco(s), g = 0.05 * (1 - 0.55 * s * s); return [x, y - g * (1 - v), 0] }, { col: (u, v) => rampa(['#c9b26a', '#e6d99a', '#c3cf7a'], limita(v + 0.25 * sin(u * 120))), dat: MATE })
    for (let i = 0; i < n; i++) { const s = mezcla(-0.8, 0.8, i / (n - 1)), [x, y] = arco(s), h = 0.085 * (1 - 0.3 * s * s); for (let k = 0; k < 6; k++) { const q = (k + 0.5) / 6; M.con(coloca([x - s * 0.03 * q, y + h * q, 0.004], [0, 1, 0], 0, [k === 5 ? 0.0068 : 0.0052, h / 11, 0.005]), () => M.esfera(1, 7, { col: rampa(k === 5 ? ['#7fae52', '#a9cc78'] : ['#3a7a2c', '#6aa845'], r()), dat: [CLASE.piel, 0.5, 0.5, r()] })) } }
    // La orilla transparente se dobla encima y las tapa cuando hay sequía.
    for (const s of [-1, 1]) M.tubo([0, 0.3, 0.6, 1].map((t) => [s * (0.232 - 0.05 * t * t), 0.05 + 0.085 * t - 0.02 * t * t, 0.002, mezcla(0.011, 0.004, t)]), 7, { col: '#e9edd2', dat: [CLASE.piel, 0.8, 0.5, 0.5] })
  })
}

const POPOTES = ['Popotes para respirar', 'Este corte es del rabito de la hoja; el tallo verdadero está enterrado en el lodo. Ahí casi no hay oxígeno: estos canales llevan aire desde arriba.']
export default {
  formas: {
    'lirio-amarillo': honda(campo(1.2, 305, { n: 4, radio: 0.3, ancho: 0.82, abre: 5, dibujos: 2, cruce: 2, sombra: 0.5, dobla: 0.05 }, lirioAmarillo, { rigidez: 0.05, detalle: 3.2, aire: 0.6, fructifica: true }), 0.72),
    musgo: entera(0.22, 306, musgo, { rigidez: 0, aire: 0.3, detalle: 2.4, florece: false, fructifica: true, hoja: { col: ['#3c6a2e', '#74a54c'] } }),
    victoria: entera(1.6, 304, victoria, { aire: 3.1, flota: true, detalle: 3.6, hoja: { col: ['#36602a', '#658f41'] } }),
    papiro: honda(campo(3.1, 303, { n: 3, radio: 0.32, ancho: 0.72, abre: 5, dibujos: 2, cruce: 2, sombra: 0.5, dobla: 0.1, desde: 0.2 }, papiro, { rigidez: 0.03, detalle: 3.4, aire: 1.2, fructifica: true }), 0.68, 1.12),
    'lirio-acuatico': entera(0.34, 302, alfombra, { rigidez: 0.01, aire: 0.75, flota: true, detalle: 3.4, hoja: { col: ['#37702c', '#699d45'] } }),
    loto: entera(1.4, 301, loto, { rigidez: 0.02, aire: 1.25, flota: true, detalle: 2.8, fructifica: true, hoja: { col: ['#3b653c', '#71985f'] } }),
  },
  flores: { loto: LOTO, 'lirio-acuatico': LIRIO, victoria: VICTORIA, 'lirio-amarillo': IRIS, papiro: { pie: { largo: 0.62, grueso: 0.0, col: '#8a7a42' }, petalos: [1, 3, 4].map(espiguilla) } },
  frutos: {
    'lirio-amarillo': conAristas({ tipo: 'Cápsula', talla: 0.06, lados: 3, filo: 0.5, perfil: (v) => 0.205 * pow(sin(PI * mezcla(0.06, 0.93, v)), 0.55) * (1 - 0.35 * suave(0.8, 1, v)), piel: (u, v, k) => funde(rampa(['#857640', '#6d8f42', '#84a04e', '#a08a48'], limita(v)), '#5f7a38', 0.45 * (1 - k) * pow(0.5 + 0.5 * cos(u * TAU * 6), 4)), dat: [CLASE.paralela, 0.1, 0.35, 0.5], capas: [['Pared: se abre en tres valvas', 1, ['#8fae55', '#a9c070']], ['Cámaras con semillas', 0.86, ['#e6e6c0', '#f0efd2']]], extra: (M, r, corte, fino, partes) => {
      M.tubo([[0, -0.47, 0, 0.055], [0.01, -0.56, 0, 0.034], [0.03, -0.74, 0, 0.03]], 8, { col: '#8a9a52', dat: tallo() })
      if (!corte) { M.tubo([[0, 0.47, 0, 0.07], [0, 0.54, 0, 0.034], [0.01, 0.62, 0, 0.018]], 8, { col: '#8a7a44', dat: SECO }); partes.push({ n: 'Pico: aquí estaba la flor', p: [0.01, 0.58, 0.02] }, { n: 'Tres lados', p: [0.1, 0, 0.17] }); return }
      // Semillas planas, apiladas como monedas en cada cuarto.
      for (const s of [-1, 1]) for (let i = 0; i < 15; i++) { const y = mezcla(-0.35, 0.35, i / 14), w = 0.05 * (1 - 0.55 * pow(abs(y) / 0.42, 2)); M.con(coloca([s * 0.076 * (1 - 0.3 * pow(abs(y) / 0.42, 2)), y, 0.012], [s * 0.1 + (r() - 0.5) * 0.2, 1, 0.1], 0, [w, 0.0165, 0.032]), () => M.esfera(1, 12, { col: (u, v) => rampa(['#5a3a22', '#7d5232', '#9a6c42'], limita(0.5 + 0.4 * sin(u * 30) + 0.3 * (v - 0.5))), dat: [CLASE.piel, 0.1, 0.5, r()] })) }
      M.parche(3, 16, (u, v) => [mezcla(-0.014, 0.014, u), mezcla(-0.42, 0.42, v), 0.014], { col: '#b9c67e', dat: MATE })
      partes.push({ n: 'Semillas: discos que flotan', p: [0.084, 0.1, 0.05] })
    } }),
    musgo: propio({ tipo: 'Esporas', talla: 0.0065, corte: 'largo' }, capsulaMusgo),
    victoria: propio(BAYA_VICTORIA, baya),
    papiro: conAristas({ tipo: 'Aquenio', talla: 0.001, lados: 3, filo: 0.8, perfil: (v) => 0.3 * pow(sin(PI * mezcla(0.03, 0.985, pow(v, 0.85))), 0.62), piel: (u, v, k) => funde(funde(rampa(['#6d675c', '#8d877a', '#9a9384'], limita(v * 0.7 + 0.2)), '#4a453d', 0.4 * pow(0.5 + 0.5 * sin(u * 120) * sin(v * 70), 3)), '#c4bda9', k * 0.55), dat: [CLASE.piel, 0.05, 0.55, 0.5], capas: [['Cáscara dura de tres lados', 1, '#8a8374'], ['Semilla: guarda almidón', 0.84, ['#efe7cf', '#faf5e6']]], extra: (M, r, corte, fino, partes) => {
      if (corte) { M.parche(20, 3, (u, v) => [cos(u * TAU) * 0.05 * (1 - v), -0.3 + sin(u * TAU) * 0.075 * (1 - v), 0.006], { cierra: true, col: '#c2ab5c', dat: PIEL }); partes.push({ n: 'Embrión', p: [0, -0.3, 0.02] }) }
      else { M.tubo([[0, 0.48, 0, 0.02], [0.01, 0.58, 0, 0.014]], 7, { col: '#7a5a3a', dat: SECO }); for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + 0.4; M.tubo([0, 0.4, 0.75, 1].map((t) => [0.01 + cos(a) * 0.16 * t, 0.58 + 0.1 * t - 0.1 * t * t, sin(a) * 0.16 * t, 0.011 * (1 - 0.6 * t)]), 6, { col: '#8a5234', dat: SECO }) } partes.push({ n: 'Tres lados', p: [0.14, 0.05, 0.16] }, { n: 'Restos del estilo', p: [0.1, 0.62, 0.05] }) }
    } }),
    'lirio-acuatico': propio(CAPSULITA, (M, f, r, corte, fino, partes) => {
      conCapas(M, CAPSULITA, r, corte, fino, partes)
      // La flor marchita la envuelve hasta el final.
      if (!corte) for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.3; M.con(petalo(a, 0.16 + 0.2 * r(), 0.13, 0.3, 1), () => lamina(M, { largo: 0.5, ancho: 0.3, beta: [0.5, 1], cae: -0.5 - 0.4 * r(), onda: 0.07, pasos: 9, cara: 4, clase: CLASE.seco, trans: 0.4, pinta: (u, v) => rampa(['#a59a7a', '#8d7aa0', '#6d5a78'], v) }, r)) }
    }),
    loto: CONO_LOTO,
  },
  hojas: {
    'lirio-amarillo': { t: 'paralela', real: 0.95, dibuja: (M, r) => {
      // Cinco espadas encajadas: se ve cómo una abraza a la siguiente.
      for (const [x, w, l, z, k] of [[-0.05, 0.3, 0.62, -0.012, 2], [0.05, -0.27, 0.7, -0.008, 1], [-0.026, 0.14, 0.84, -0.004, 0], [0.026, -0.12, 0.9, 0, 1], [0, 0.0, 0.99, 0.006, 0]]) M.con(marco([x, 0, z], [-sin(w), cos(w), 0], [0, 0.0001, 1], 1), () => lamina(M, { largo: l, ancho: 0.062 / l, beta: [0.13, 0.55], cae: 0.07, pliegue: 0.06, pasos: 40, cara: 8, varia: 0, clase: CLASE.paralela, trans: 0.7, brillo: 0.35, pinta: espada(VERDE_IRIS[k]) }, r))
    }, puntos: [['Punta aguda', 0, 0.985], ['Línea marcada en el centro', 0, 0.62], ['Nervios paralelos', 0.024, 0.45], ['Base rosada: abraza a la siguiente', 0, 0.06]] },
    musgo: { t: 'musgo', real: 0.007, dibuja: hojaMusgo, puntos: [['Puntita rojiza', -0.13, 0.945], ['Laminitas verdes vistas de arriba', -0.13, 0.55], ['Base clara: abraza al tallo', -0.13, 0.1], ['Corte: laminitas paradas como libros', 0.25, 0.49], ['Orilla transparente: se dobla y las tapa', 0.44, 0.53]] },
    victoria: { t: 'flotante', real: 4.2, dibuja: hojaVictoria, puntos: [['Borde parado, como molde para pay', -0.19, 0.55, 0.16], ['Cara de arriba, acolchonada', -0.16, 0.74], ['Por abajo: nervios como vigas', -0.06, 0.33, 0.02], ['Pecíolo con espinas', 0.07, 0.275, 0.12]] },
    papiro: { t: 'paralela', real: 0.45, dibuja: (M, r) => {
      const g = (t) => 0.085 - 0.018 * t
      // Tallo de tres lados, con sus aristas suaves.
      M.parche(36, 16, (u, v) => { const a = u * TAU, R = g(v) * (0.9 + 0.16 * pow(0.5 + 0.5 * cos(a * 3 - PI / 2), 1.6)); return [cos(a) * R, v, sin(a) * R] }, { cierra: true, voltea: true, col: (u, v) => rampa(['#3f7431', '#5a9443', '#86b15c'], limita(0.3 + 0.6 * pow(0.5 + 0.5 * cos(u * TAU * 3 - PI / 2), 3))), dat: [CLASE.paralela, 0.1, 0.5, 0.5], uv: (u, v) => [u * 2, v] })
      // Tres fundas, una dentro de otra. Cada una termina en punta de un lado.
      for (const [h, giro, k, c] of [[0.78, 1.45, 1.1, ['#7d5834', '#9a7146', '#c09a66']], [0.5, 2.5, 1.22, ['#5f4128', '#80592f', '#ad8650']], [0.27, 0.9, 1.36, ['#3b291c', '#5f4128', '#94703f']]]) M.parche(44, 26, (u, v) => { const a = u * TAU, pico = pow(0.5 + 0.5 * cos(a - giro), 5), H = h * (0.66 + 0.34 * pico), y = v * H, R = g(y) * (0.96 + 0.12 * pow(0.5 + 0.5 * cos(a * 3 - PI / 2), 1.6)) * k * (1 + 0.05 * v * v * (1 + pico)); return [cos(a) * R, y, sin(a) * R] }, { cierra: true, voltea: true, col: (u, v) => rampa(c, limita(v * 0.9 + 0.12 * sin(u * 150))), dat: [CLASE.seco, 0.2, 0.15, 0.5], uv: (u, v) => [u * 3, v] })
    }, puntos: [['Funda café: es su hoja, sin lámina', -0.03, 0.42, 0.1], ['Punta de la funda', 0.01, 0.765, 0.09], ['Tallo verde: hace el trabajo de las hojas', 0.03, 0.92, 0.06], ['Base: abraza al tallo', 0, 0.1, 0.12]] },
    'lirio-acuatico': { t: 'simple', real: 0.18, dibuja: (M, r) => {
      // La hoja completa y, a un lado, el flotador partido para ver su esponja de aire.
      const perfil = (t) => 0.1 * pow(sin(PI * mezcla(0.05, 0.9, pow(t, 0.85))), 1.1) + 0.022, H0 = 0.44
      M.torno(30, 22, (v) => [perfil(v), v * H0], { col: (u, v) => rampa(['#bccb9e', '#9bbb70', '#6c9450'], v), dat: [CLASE.piel, 0.35, 0.7, 0.5] })
      M.con(coloca([0, H0 - 0.01, 0]), () => lamina(M, { largo: 0.52, ancho: 1.06, beta: [0.42, 0.46], cae: 0.06, copa: 0.08, pliegue: 0.05, onda: 0.012, pasos: 30, cara: 18, varia: 0, clase: CLASE.paralela, trans: 0.6, brillo: 0.9, col: ['#3c7233', '#64964a'] }, r))
      M.con(coloca([0.3, 0, 0.04]), () => {
        M.parche(20, 22, (u, v) => { const a = PI + u * PI, R = perfil(v); return [cos(a) * R, v * H0, sin(a) * R] }, { voltea: true, col: (u, v) => rampa(['#bccb9e', '#9bbb70', '#6c9450'], v), dat: [CLASE.piel, 0.35, 0.7, 0.5] })
        M.parche(12, 30, (u, v) => [mezcla(-1, 1, u) * perfil(v), v * H0, 0], { col: '#dfe8c2', dat: MATE })
        for (let j = 0; j < 13; j++) { const v = 0.06 + j * 0.068, R = perfil(v), q = max(1, round(R / 0.02)); for (let i = 0; i < q * 2 - 1 + (j % 2); i++) { const c = 2 * q - 2 + (j % 2), x = c ? mezcla(-0.82, 0.82, i / c) * R : 0, g = mezcla(0.008, 0.012, r()); M.parche(10, 2, (u, w) => [x + cos(u * TAU) * g * (1 - w), v * H0 + sin(u * TAU) * g * 1.15 * (1 - w), 0.002 - 0.004 * w], { cierra: true, col: (u, w) => rampa(['#b8c795', '#8d9f6c'], w), dat: MATE }) } }
      })
    }, puntos: [['Limbo casi redondo y brillante', 0.14, 0.78], ['Nervios que se arquean desde la base', -0.1, 0.66], ['Flotador: pecíolo inflado', -0.06, 0.2, 0.1], ['Por dentro: cámaras de aire', 0.3, 0.2, 0.01]] },
    loto: { t: 'escudo', real: 0.6, dibuja: (M, r) => {
      M.con(coloca([0, 0.5, 0], [0, 0.16, 1], 0, 1), () => escudo(M, r, { R: 0.5, caras: 180, aros: 20, copa: 0.14, onda: 0.022, col: ['#4f7d5a', '#7fa67c'], env: ENVES_LOTO }))
    }, puntos: [['Cera: el agua rueda en gotas', 0.26, 0.72], ['Aquí se une el pecíolo, al centro', 0, 0.5], ['Nervios como rayos', -0.22, 0.34], ['Borde entero, sin corte', 0.47, 0.34]] },
  },
  anchoFlor: { loto: 0.25, 'lirio-amarillo': 0.09, victoria: 0.28, papiro: 0.02, 'lirio-acuatico': 0.05 },
  diceRaiz: { victoria: ['Rizoma', 'Parece raíz, pero es un tallo que crece parado dentro del lodo. De él salen raíces hacia abajo y hojas nuevas hacia arriba.', { 'Cormo: un tallo lleno de reservas': 'Rizoma: un tallo parado', 'Raíces: salen de arriba': 'Raíces' }] },
  partesFlor: {
    'lirio-amarillo': { 1: ['Brácteas', 'Hojitas que cuidaron el botón.'], 2: ['Seis tépalos', 'Tres grandes cuelgan: son las pistas de aterrizaje. Tres chicos quedan de pie.'], 3: ['Tres estambres', 'Cada uno se esconde bajo su techo.'], 4: ['Pistilo', 'Sus tres ramas parecen pétalos: son los techos. El ovario queda debajo de la flor.'] },
    victoria: { 1: ['Cuatro sépalos con espinas', 'Son los de afuera. Protegen el botón dentro del agua.'], 2: ['Pétalos', 'De 40 a 100. La primera noche son blancos; la segunda, rosas.'], 3: ['Estambres y su túnel', 'Los de afuera no dan polen: forman la entrada que se cierra con los escarabajos adentro.'], 4: ['Copa del ovario', 'Tiene de 25 a 36 huecos con semillas.'] },
    papiro: { 0: ['Eje de la espiguita', 'Las flores van pegadas, sin tallito.'], 1: ['Escamas', 'Cada una tapa una flor. No hay pétalos: el viento no necesita anuncios.'], 3: ['Tres estambres', 'Sueltan el polen al viento.'], 4: ['Pistilo', 'Tres ramitas atrapan el polen que pasa volando.'] },
    'lirio-acuatico': { 0: ['Base de la flor', 'No tiene tallito: va pegada a la espiga.'], 2: ['Seis tépalos', 'No son iguales. El más ancho lleva una mancha amarilla.'], 3: ['Seis estambres', 'Tres son largos y tres son cortos.'], 4: ['Pistilo', 'El ovario tiene tres partes y queda dentro del tubo.'] },
    loto: { 1: ['Tépalos de afuera', 'Son chicos y verdosos. Protegen el botón.'], 2: ['Tépalos', 'Muchos, acomodados en espiral. Se cierran en la noche.'], 3: ['Estambres', 'Cada uno termina en una puntita blanca.'], 4: ['Receptáculo con carpelos', 'Cada carpelo vive en su propio hoyito y no toca a los demás.'] } },
  mira: { loto: 48, 'lirio-amarillo': 34, victoria: 50, papiro: 10, 'lirio-acuatico': 62 },
  tallos: {
    'lirio-amarillo': H(120, '#e9eed6', '#6f9450'), musgo: { ...C(3, '#dcb78c', '#8a4630', 0, 0.17), dice: ['Un tallito sin madera', 'Mide pocos centímetros y no fabrica madera. En el centro lleva un cordón de células por donde sube el agua. Muchos otros musgos ni siquiera lo tienen y beben por todo el cuerpo.'], marcas: [['Piel del tallito', 0.98, -0.35], ['Células que lo sostienen', 0.7, 2.75], ['Cordón central: mueve el agua', 0.1, 0.5]] },
    victoria: { tipo: 'canales', claro: '#ead9c6', oscuro: '#8a4a44', canales: [[4, 0.34, 0.2], [12, 0.73, 0.07]], dice: POPOTES },
    papiro: { ...H(260, '#f4eed8', '#4f8a3c'), lados: 3 },
    'lirio-acuatico': { tipo: 'canales', claro: '#eef1dc', oscuro: '#8fae6c', canales: [[13, 0.4, 0.1], [22, 0.74, 0.085]] },
    loto: { tipo: 'canales', claro: '#e6e6c2', oscuro: '#8aa565', canales: [[4, 0.33, 0.2], [9, 0.72, 0.075]], dice: POPOTES } },
  tonoHoja: { papiro: '#5f8a42', 'lirio-amarillo': '#5d8254', musgo: '#4f7a38' }, tonoFlor: { 'lirio-amarillo': '#a8a83c' },
}

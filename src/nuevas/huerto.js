// Cultivos del huerto: trigo, arroz, caña de azúcar, vid, sandía, cebolla, brócoli y cacahuate. Medidas en metros.
import { CLASE, DORADO, PI, RAD, TAU, Malla, abs, coloca, cos, cruz, exp, floor, funde, hypot, largo, limita, max, mezcla, min, pow, punto, rampa, resta, round, semilla, sin, sqrt, suave, suma, unidad } from '../vivo/base.js'
import { calidad, campo, dibujaFruto, hoja, lamina, mira } from '../vivo/piezas.js'
import { ESPECIAL } from '../vivo/fruto.js'
import { ESPECIAL as FLOR_RARA } from '../vivo/flores.js'
import { flor, pinta } from '../vivo/flor.js'
import { A, C, H } from '../tocon.js'

const PAJA = [CLASE.paralela, 0.35, 0.3, 0.5], GRANO = [CLASE.piel, 0.15, 0.4, 0.5], FIBRA = [CLASE.tallo, 0.3, 0.25, 0.5]
// La lámina de estudio se dibuja con todo el detalle; el jardín, con lo que se alcanza a ver.
const enEstudio = (op) => !op.vivo && calidad.fino === 1
const guarda = new Map()
const una = (k, f) => { k += calidad.fino; if (!guarda.has(k)) { const G = new Malla(); guarda.set(k, f(G) || G) } return guarda.get(k) }

// La lámina solo sabe partir a la mitad unas cuantas formas especiales; una es la vaina. Aquí se le enseña a dibujar otras:
// un fruto con «propia» usa su dibujo, y «comun» le presta el cuerpo que gira, con sus capas.
const vainaDelMotor = ESPECIAL.vaina
ESPECIAL.vaina = (M, f, r, corte, fino, partes) => (f.propia ? f.propia(M, f, r, corte, fino, partes) : vainaDelMotor(M, f, r, corte, fino, partes))
const comun = (M, f, r, corte, fino, partes, op) => { partes.push(...dibujaFruto(M, { ...f, especial: 0, ...op }, r, { corte, fino: fino / calidad.fino, rabo: false })) }

// ---------- Del verde al dorado ----------
// El motor hace aparecer lo maduro en los meses de fruto. Lo verde tiene que irse al mismo tiempo: se guarda al revés,
// encogido en su base y con su lugar verdadero como punto de partida, para que con el fruto se recoja en vez de crecer.
function seVa(M, azar, p, f) {
  const a = M.n, e = M.m.elements, q = [0, 1, 2].map((i) => e[i] * p[0] + e[i + 4] * p[1] + e[i + 8] * p[2] + e[i + 12])
  f()
  M.ejes ??= []
  while (M.ejes.length < a * 3) M.ejes.push(0)
  for (let i = a; i < M.n; i++) { M.ver[i] = 180 + floor(azar * 70); for (let j = 0; j < 3; j++) { M.ejes.push(M.pos[i * 3 + j]); M.pos[i * 3 + j] = q[j] } }
}
// Dibuja una pieza en sus dos edades. f(madura) la pinta.
const edades = (M, r, op, p, f) => {
  // En una carta lo delgado se ensancha y se aclara: se pinta más oscuro para que no cambie al acercarse.
  if (!op.vivo) { const a = M.n; f(!!op.fruto); if (calidad.fino < 1) for (let i = a * 3; i < M.n * 3; i++) M.col[i] *= op.fruto ? 0.62 : 0.8; return }
  const z = r() * 0.85
  seVa(M, z, p, () => f(false))
  M.brota('fruto', z, p, () => f(true))
}

// ---------- Pastos ----------
// Hoja de pasto: sale pegada al tallo, sube, la vence su peso y se tuerce un poco.
function cinta(M, r, o, az, { largo: L, ancho: W, sale = 20, vence = 95, tuerce = 0.7, n = 6, caras = 2, quilla = 0.35, base = 0.7, col, claro = 1, curva = 1.5, brillo = 0.45, luz = 0.65 }) {
  const P = [o], T = [], S = [], giro = (r() - 0.5) * 2 * tuerce, rumbo = (r() - 0.5) * 0.7, z = r()
  let p = o
  for (let i = 0; i <= n; i++) {
    const t = i / n, w = (sale + vence * pow(t, curva)) * RAD, a = az + rumbo * t * t, d = [cos(a) * sin(w), cos(w), sin(a) * sin(w)], s0 = [-sin(a), 0, cos(a)], nn = cruz(s0, d), g = giro * t * t
    if (i) { p = suma(p, suma(T[i - 1], d), (L / n) * 0.5); P.push(p) }
    T.push(d)
    S.push([[0, 1, 2].map((k) => s0[k] * cos(g) + nn[k] * sin(g)), [0, 1, 2].map((k) => nn[k] * cos(g) - s0[k] * sin(g))])
  }
  M.parche(caras, n, (u, v) => {
    const i = round(v * n), x = u * 2 - 1, w = W * 0.5 * min(1, base + v * 2.4) * pow(1 - pow(v, 2.6), 0.85), [a, b] = S[i], h = -abs(x) * quilla * w
    return [0, 1, 2].map((k) => P[i][k] + a[k] * x * w - b[k] * h)
  }, { dat: [CLASE.paralela, luz, brillo, z], col: (u, v) => { const c = rampa(col, limita(0.15 + v * 0.55 + z * 0.35)), k = claro * (abs(u - 0.5) < 0.12 ? 1.12 : 0.95); return [c[0] * k, c[1] * k, c[2] * k] } })
  return P
}
// Tallo de pasto: recto, apenas vencido, con nudos. Devuelve cómo llegar a cualquier altura.
const caminoDe = (r, o, d, h, comba) => { const f = r() * TAU, D = unidad(d); return (t) => suma(suma(o, D, h * t), [cos(f), 0, sin(f)], comba * h * t * t) }
function canuto(M, en, g, col, nudos, fino, lados, hasta = 1) {
  const t = fino ? [0, ...nudos.flatMap((n) => [n - 0.014, n, n + 0.014]), 0.9, hasta] : [0, nudos[1], nudos[nudos.length - 1], hasta]
  t.sort((a, b) => a - b)
  const P = t.map((x) => { const nudo = fino && nudos.some((n) => abs(n - x) < 0.001); return [...en(x), g * mezcla(1, 0.6, x) * (nudo ? 1.35 : 1)] })
  M.tubo(P, lados, { dat: [CLASE.tallo, 0.2, 0.4, 0.5], col: (u, v) => { const x = t[round(v * (t.length - 1))], nudo = fino && nudos.some((n) => abs(n - x) < 0.001); return nudo ? funde(rampa(col, 0), '#4d4a20', 0.4) : rampa(col, limita(0.15 + x * 0.8)) } })
}
// Rombo doblado: la pieza más barata que todavía tiene volumen.
function rombo(M, p, d, lado, l, w, c, dat, alza = 0.35) {
  const s = unidad(lado), n = cruz(s, unidad(d)), m = suma(p, d, l * 0.42), e = M.n
  const Q = [p, suma(suma(m, s, w), n, -w * alza), suma(suma(m, s, -w), n, -w * alza), suma(p, d, l), suma(m, n, w * alza)]
  const I = M.m.elements
  Q.forEach((q, i) => {
    M.pos.push(...[0, 1, 2].map((k) => I[k] * q[0] + I[k + 4] * q[1] + I[k + 8] * q[2] + I[k + 12]))
    const h = unidad(suma(n, s, i === 1 ? 0.8 : i === 2 ? -0.8 : 0))
    M.nor.push(...unidad([0, 1, 2].map((k) => I[k] * h[0] + I[k + 4] * h[1] + I[k + 8] * h[2])))
    M.uv.push(i === 1 ? 1 : i === 2 ? 0 : 0.5, [0, 0.42, 0.42, 1, 0.42][i])
    const k = i === 3 ? 1.12 : i === 0 ? 0.82 : i === 4 ? 1.06 : 0.92
    M.col.push(c[0] * k, c[1] * k, c[2] * k)
    M.dat.push(...dat)
    M.ver.push(M.verticilo)
  })
  M.idx.push(e, e + 1, e + 4, e, e + 4, e + 2, e + 1, e + 3, e + 4, e + 4, e + 3, e + 2)
}

// Barba o pelo visto a unos pasos: un solo triángulo.
function pelo(M, p, d, lado, l, w, c, dat) {
  const e = M.n, I = M.m.elements, s = unidad(lado), n = unidad(cruz(s, unidad(d)))
  for (const [q, u, v] of [[suma(p, s, w), 1, 0], [suma(p, s, -w), 0, 0], [suma(p, d, l), 0.5, 1]]) {
    M.pos.push(...[0, 1, 2].map((k) => I[k] * q[0] + I[k + 4] * q[1] + I[k + 8] * q[2] + I[k + 12]))
    M.nor.push(...unidad([0, 1, 2].map((k) => I[k] * n[0] + I[k + 4] * n[1] + I[k + 8] * n[2])))
    M.uv.push(u, v); M.col.push(...c); M.dat.push(...dat); M.ver.push(M.verticilo)
  }
  M.idx.push(e, e + 1, e + 2)
}

// ---------- Trigo ----------
const VERDE_TRIGO = ['#4b7430', '#6f9642', '#93ad5c'], ORO_HOJA = ['#877036', '#ad9346', '#c6ae62']
const TONO_ESPIGA = [['#587a3a', '#7f9c4e', '#a3ba6c'], ['#8a6a26', '#b38f38', '#d2b45c']]
// Espiga de una unidad de alto, sin contar las barbas. Las espiguillas se acomodan en dos filas, en zigzag.
function espigaTrigo(M, madura, estudio, sem, barbas = 1) {
  const r = semilla(sem), col = TONO_ESPIGA[+madura], N = 19, vence = (madura ? 0.2 : 0.07) * (1 + 0.5 * r())
  const en = (t) => [vence * t * t, t * (1 - vence * 0.15 * t), 0]
  M.tubo([0, 0.33, 0.66, 0.97].map((t) => [...en(t), mezcla(0.03, 0.014, t) * (estudio ? 0.8 : 1.5)]), estudio ? 6 : 3, { col: rampa(col, 0.15), dat: FIBRA })
  const barba = madura ? '#a98a3e' : '#7d9a4a'
  for (let i = 0; i <= N; i++) {
    const t = (i + 0.2) / (N + 1.6), s = i % 2 ? 1 : -1, p = en(t), punta = i === N, k = 0.145 * pow(sin(PI * mezcla(0.24, 0.84, t)), 0.6) * (1 + 0.14 * (r() - 0.5))
    for (const j of punta ? [0] : estudio ? [-1, 1, 0] : [-1, 1]) {
      const lado = punta ? 0 : s, d = unidad([lado * (j ? 0.5 : 0.72), 1, j * 0.42]), q = suma(p, [lado * 0.03, 0, j * 0.028]), c = rampa(col, limita(0.25 + 0.5 * r() + 0.25 * t))
      if (estudio) M.con(coloca(suma(q, d, k * 0.46), d, r() * 0.3, [0.036, k * 0.56, 0.03]), () => M.torno(7, 6, (v) => [pow(sin(PI * mezcla(0.02, 0.97, v)), 0.75) * (1.05 - 0.35 * v), -1 + 2 * v], { dat: [CLASE.paralela, 0.25, 0.35, r()], col: (u, v) => funde(funde(c, '#5c6a2c', madura ? 0.1 : 0.25 * (1 - v)), '#f3e6b4', 0.3 * pow(v, 3)) }))
      else rombo(M, q, d, [0, j ? 0.35 * j : 0, 1], k * 1.3, 0.056, c, [CLASE.paralela, 0.3, 0.35, r()], 0.55)
      // Una barba por flor fértil: larga, áspera y casi paralela a la espiga.
      if ((j || punta || estudio) && (barbas === 1 || t > 0.5)) { const l = mezcla(0.42, 0.78, r()) * (0.75 + 0.4 * sin(PI * mezcla(0.2, 0.9, t))), b = suma(q, d, k * 1.02), g = unidad([d[0] * 0.42 + (r() - 0.5) * 0.1, 1, d[2] * 0.55 + (r() - 0.5) * 0.1]); estudio ? M.tubo([[...b, 0.0052], [...suma(b, g, l * 0.5), 0.0035], [...suma(suma(b, g, l), [d[0], 0, d[2]], 0.04), 0.0009]], 4, { col: barba, dat: PAJA }) : pelo(M, b, g, [0.6, 0, 0.8], l, 0.0075 * (barbas < 1 ? 0.8 : 1), rampa([barba], 0), [CLASE.paralela, 0.25, 0.3, 0.5]) }
    }
  }
  return M
}
// Tres anteras colgantes por espiguilla: solo asoman unos días.
function polenTrigo(M, sem, estudio) {
  const r = semilla(sem)
  for (let i = 2; i < 18; i += estudio ? 1 : 2) { const t = i / 20, s = i % 2 ? 1 : -1, a = (r() - 0.5) * 2.4, p = [s * (0.1 + 0.02 * r()), t + 0.05, sin(a) * 0.07], c = ['#e6cf6a', '#d8c98c'][i % 2]
    if (!estudio) rombo(M, p, [s * 0.3, -1, 0], [0, 0, 1], 0.11, 0.014, rampa([c], 0), [CLASE.polen, 0.2, 0.2, r()], 0.2)
    else M.tubo([[...p, 0.004], [p[0] + s * 0.025, p[1] - 0.05, p[2] * 1.3, 0.011], [p[0] + s * 0.028, p[1] - 0.1, p[2] * 1.3, 0.006]], 3, { col: c, dat: [CLASE.petalo, 0.2, 0.2, r()] })
  }
  return M
}
function trigo(M, r, op) {
  const est = enEstudio(op), n = op.vivo ? 3 : est ? 6 : 13, abre = op.vivo ? 0.1 : est ? 0.03 : 0.22, g0 = r() * TAU, NUDOS = [0.1, 0.24, 0.42, 0.63]
  for (let i = 0; i < n; i++) {
    const a = g0 + i * DORADO + (r() - 0.5) * 0.5, w = abre * sqrt((i + 0.5) / n), o = [cos(a) * w, 0, sin(a) * w], sale = est ? 0.1 : 0.05
    const h = 0.775 * mezcla(0.92, 1.04, r()), en = caminoDe(r, o, [cos(a) * sale, 1, sin(a) * sale], h, 0.05 + 0.03 * r()), az = r() * TAU, z = r()
    edades(M, r, op, o, (oro) => canuto(M, en, 0.0036 * (est ? 1 : op.vivo ? 1.2 : 0.8), oro ? ['#8f7834', '#b0953f', '#c2a852'] : ['#5f8a3f', '#86a857', '#a5bd78'], NUDOS, est, est ? 9 : 3))
    for (let j = 0; j < (est ? 5 : 4); j++) {
      const t = [0.13, 0.27, 0.45, 0.66, 0.05][j], L = [0.2, 0.27, 0.27, 0.2, 0.15][j] * mezcla(0.85, 1.15, r()), b = az + j * PI + (r() - 0.5) * 0.5, p = en(t), W = [0.011, 0.014, 0.016, 0.017, 0.01][j], va = r(), s1 = floor(r() * 1e6)
      edades(M, r, op, p, (oro) => {
        const q = semilla(s1)
        // Madura, la paja se enrolla y cuelga; las hojas de abajo son las primeras en secarse.
        if (oro) cinta(M, q, p, b, { largo: L * 0.86, ancho: W * 0.62, sale: 30, vence: 135 + 25 * va, curva: 0.8, tuerce: 2.4, quilla: 0.9, n: est ? 14 : 5, caras: est ? 4 : 2, col: ORO_HOJA, brillo: 0.3, luz: 0.45, claro: 0.85 + 0.25 * va })
        else cinta(M, q, p, b, { largo: L, ancho: W, sale: j === 3 ? 24 : 16, vence: [120, 105, 90, 70, 120][j] * mezcla(0.75, 1.2, va), n: est ? 14 : 5, caras: est ? 4 : 2, col: j === 0 || j === 4 ? ['#6f8a3c', '#a3aa58', '#c9b96e'] : VERDE_TRIGO, claro: 0.9 + 0.2 * va })
      })
    }
    const p = en(1), d = unidad(resta(en(1), en(0.94))), k = 0.118 * mezcla(0.88, 1.1, r()), gi = r() * TAU
    edades(M, r, op, p, (oro) => M.pega(una(`trigo${+oro}${+est}${+!!op.vivo}${i % 3}`, (E) => espigaTrigo(E, oro, est, 31 + (i % 3) * 7, op.vivo ? 1 : 0.55)), coloca(p, oro ? suma(d, [cos(gi), 0, sin(gi)], 0.25 * z) : d, gi, k), 0.92 + 0.16 * z))
    const polen = () => M.pega(una('polen' + (i % 2) + est, (E) => polenTrigo(E, 5 + (i % 2), est)), coloca(p, d, gi, k))
    if (op.vivo) M.brota('flor', r() * 0.8, p, polen)
    else if (op.flor && !op.fruto) polen()
  }
}

// ---------- Espiguillas de los pastos vistas de cerca ----------
// Barquita: bráctea cóncava que abraza la flor.
function barca(M, { largo: L, ancho: W, abraza = 105, col, nervios = 5, curva = 0.1, punta = 0.9, gorda = 0.72, luz = 0.5, fino = 1 }) {
  const z = abraza * RAD
  M.parche(round(18 * min(1.6, fino)), round(16 * min(1.6, fino)), (u, v) => {
    const a = (u * 2 - 1) * z, w = W * 0.5 * pow(sin(PI * pow(mezcla(0.045, 0.985, v), gorda)), punta), e = 1 + 0.035 * cos((u * 2 - 1) * PI * nervios)
    return [sin(a) * w * e, v * L, (cos(a) - cos(z)) * w * e - curva * L * v * v]
  }, { voltea: true, dat: [CLASE.paralela, luz, 0.45, 0.5], col: (u, v) => { const k = 0.5 + 0.5 * cos((u * 2 - 1) * PI * nervios); return funde(rampa(col, limita(0.1 + v * 0.9)), '#f6f3d6', 0.22 * (1 - k)) } })
}
// Estigma en pluma: atrapa el polen que trae el viento.
function pluma(M, r, p, d, l, col, n = 130, ancho = 0.07) {
  const en = (t) => suma(suma(p, d, l * t), [d[0], 0, d[2]], 0.28 * l * t * t)
  M.tubo([0, 0.33, 0.66, 1].map((t) => [...en(t), mezcla(0.009, 0.003, t)]), 6, { col: rampa(col, 0), dat: [CLASE.petalo, 0.6, 0.3, 0.5] })
  for (let i = 0; i < n; i++) { const t = mezcla(0.22, 1, i / n), a = i * DORADO, q = en(t), k = ancho * sin(PI * mezcla(0.25, 0.92, t)) * (0.8 + 0.4 * r()); M.tubo([[...q, 0.0032], [q[0] + cos(a) * k, q[1] + k * 0.35, q[2] + sin(a) * k, 0.0018]], 3, { col: rampa(col, 0.3 + 0.7 * r()), dat: [CLASE.petalo, 0.8, 0.3, r()] }) }
}
function antera(M, r, p, q, f) {
  M.tubo([[...p, 0.006], [mezcla(p[0], q[0], 0.55), max(p[1], q[1]) + 0.05, mezcla(p[2], q[2], 0.55), 0.005], [...q, 0.004]], 5, { col: '#f4f1da', dat: [CLASE.petalo, 0.6, 0.3, 0.5] })
  // Cada antera son dos sacos unidos, abiertos en las puntas.
  for (const s of [-1, 1]) M.tubo([[q[0] + s * 0.004, q[1] + 0.01, q[2], 0.006], [q[0] + s * 0.016, q[1] - f.antera * 0.15, q[2], 0.019], [q[0] + s * 0.015, q[1] - f.antera * 0.85, q[2] + 0.01, 0.018], [q[0] + s * 0.028, q[1] - f.antera, q[2] + 0.012, 0.005]], 7, { col: funde(f.polen, '#ffffff', 0.08 * r()), dat: [CLASE.polen, 0.15, 0.25, r()] })
}
function espiguillaDePasto(M, r, abre, f) {
  M.verticilo = 0
  M.tubo([[0.03, -0.75, 0, 0.02], [0, -0.55, 0, 0.022], [0, -0.42, 0, 0.032]], 8, { col: f.tallo, dat: FIBRA })
  M.verticilo = 1
  for (const s of [-1, 1]) M.con(coloca([s * 0.02, -0.42, 0], [s * sin(mezcla(3, f.gluma[2], abre) * RAD), cos(f.gluma[2] * RAD), 0], s * PI * 0.5), () => barca(M, { largo: f.gluma[0], ancho: f.gluma[1], col: f.colGluma, nervios: 4, curva: -0.02, abraza: 88 }))
  // Pelos de seda que nacen en la base, como en la caña.
  if (f.seda) for (let i = 0; i < 90; i++) { const a = i * DORADO, w = mezcla(0.06, 0.34, sqrt(r())) * mezcla(0.5, 1, abre), l = f.seda * mezcla(0.7, 1.05, r()), d = [cos(a) * w, 1, sin(a) * w]; M.tubo([[cos(a) * 0.03, -0.43, sin(a) * 0.03, 0.0032], [...suma([0, -0.43, 0], d, l * 0.5), 0.0026], [...suma(suma([0, -0.43, 0], d, l), [cos(a), -0.3, sin(a)], 0.05), 0.0007]], 3, { col: ['#f2ece8', '#e4d3d2', '#fbf8f4'][i % 3], dat: [CLASE.petalo, 0.8, 0.6, r()] }) }
  M.verticilo = 2
  const L = f.lema
  M.con(coloca([0.03, -0.38, 0], [sin(mezcla(2, L[2], abre) * RAD), 1, 0], PI * 0.5), () => barca(M, { largo: L[0], ancho: L[1], col: f.colLema, nervios: f.costillas || 5, curva: -0.06 }))
  M.con(coloca([-0.03, -0.38, 0], [-sin(mezcla(2, L[2] * 0.72, abre) * RAD), 1, 0], -PI * 0.5), () => barca(M, { largo: L[0] * 0.95, ancho: L[1] * 0.78, col: f.colPalea || f.colLema, nervios: 3, curva: -0.05, luz: 0.75 }))
  const g = L[2] * abre * RAD, t = [0.03 + sin(g) * L[0] + 0.06 * L[0] * cos(g), -0.38 + cos(g) * L[0] - 0.06 * L[0] * sin(g), 0]
  if (f.arista) {
    M.tubo([0, 0.3, 0.65, 1].map((k) => [t[0] - 0.004 + sin(g * 0.6) * f.arista * k, t[1] - 0.03 + f.arista * k, 0.02 * k, mezcla(0.011, 0.002, k)]), 6, { col: rampa(f.colLema, 0.9), dat: PAJA })
    for (let i = 0; i < 26; i++) { const k = (i + 0.5) / 26, x = t[0] - 0.004 + sin(g * 0.6) * f.arista * k, y = t[1] - 0.03 + f.arista * k, s = i % 2 ? 1 : -1; M.tubo([[x, y, 0.02 * k, 0.0026], [x + s * 0.014, y + 0.02, 0.02 * k, 0.0006]], 3, { col: '#e9edc4', dat: PAJA }) }
  }
  if (f.vello) for (let i = 0; i < 120; i++) { const k = mezcla(0.1, 0.96, r()), a = (r() - 0.5) * 2.4, s = i % 3 ? 1 : -1, w = L[1] * (s > 0 ? 0.5 : 0.4) * pow(sin(PI * pow(mezcla(0.04, 0.98, k), 0.72)), 0.9), q = s > 0 ? g : -g * 0.72, x = s * (0.03 + cos(a) * w), d = [sin(q), cos(q)], p = [x + d[0] * L[0] * k, -0.38 + d[1] * L[0] * k, sin(a) * w]; M.tubo([[...p, 0.002], [p[0] + s * cos(a) * 0.026, p[1] + 0.03, p[2] + sin(a) * 0.03, 0.0006]], 3, { col: '#f4f2dc', dat: PAJA }) }
  M.verticilo = 4
  for (const s of [-1, 1]) M.con(coloca([0, -0.37, s * 0.05], [0.1, 1, s * 0.7]), () => M.con(coloca([0, 0, 0], [0, 1, 0], 0, [0.035, 0.05, 0.018]), () => M.esfera(1, 8, { col: '#eef0cf', dat: [CLASE.piel, 0.5, 0.7, 0.5] })))
  M.con(coloca([0, -0.27, 0], [0, 1, 0], 0, [0.062, 0.095, 0.058]), () => M.esfera(1, 14, { col: (u, v) => rampa(['#b9c97a', '#dfe6ab', '#f5f3dc'], v), dat: [CLASE.piel, 0.3, 0.5, 0.5] }))
  for (const s of [-1, 1]) pluma(M, r, [0, -0.19, s * 0.02], [s * mezcla(0.1, 0.5, abre), mezcla(1, 0.8, abre), 0.42], f.estigma, f.colEstigma, 130, 0.075)
  M.verticilo = 3
  for (let i = 0; i < f.estambres; i++) {
    const a = ((i + 0.5) / f.estambres) * PI * (f.estambres > 3 ? 2 : 1.25) + (f.estambres > 3 ? 0.2 : -0.35), R = 0.34 * abre * mezcla(0.8, 1.15, (i * 0.37) % 1), q = [cos(a) * R + 0.02, mezcla(0.0, f.alza ?? 0.2, abre) + 0.1 * ((i * 0.61) % 1), sin(a) * R * 0.9 + 0.06]
    antera(M, r, [cos(a) * 0.03, -0.3, sin(a) * 0.03], q, f)
  }
}

// ---------- Granos ----------
// Cada grano de los pastos es un fruto completo. Trigo: surco por un lado y un mechón de pelos en la punta.
function granoTrigo(M, f, r, corte, fino, partes) {
  if (corte) { comun(M, f, r, corte, fino, partes); for (const q of partes) if (q.n.startsWith('Endospermo')) q.p = [-0.06, 0.12, q.p[2]] }
  else M.parche(round(44 * fino), round(26 * fino), (u, v) => {
    const a = u * TAU, d = (a - 1.15) / 0.2, s = sin(PI * limita(v)), R = 0.265 * pow(max(0, s), 0.66) * (1.02 - 0.22 * (v - 0.4)) * (1 - 0.34 * exp(-d * d) * pow(s, 0.5) - 0.05 * exp(-pow((a - 1.15) / 0.5, 2)))
    return [cos(a) * R, -0.5 * cos(PI * v), sin(a) * R * 0.92]
  }, { cierra: true, voltea: true, dat: GRANO, col: (u, v) => { const d = (u * TAU - 1.15) / 0.2; return funde(rampa(f.piel, limita(0.2 + 0.6 * v + 0.13 * sin(u * 70) * sin(v * 9 + u * 30))), '#6a451d', 0.6 * exp(-d * d)) } })
  for (let i = 0; i < 90; i++) { const a = i * DORADO, k = sqrt((i + 0.5) / 90) * 0.13, l = mezcla(0.05, 0.11, r()); if (corte && sin(a) > 0) continue; M.tubo([[cos(a) * k, 0.47 - k * 0.5, sin(a) * k, 0.0035], [cos(a) * k * 1.5, 0.47 + l, sin(a) * k * 1.5, 0.0008]], 3, { col: '#efe2c0', dat: PAJA }) }
  if (!corte) partes.push({ n: 'Surco', p: [0.1, 0, 0.17] }, { n: 'Mechón de pelos', p: [0.06, 0.53, 0.05] })
}

// ---------- Arroz ----------
const VERDE_ARROZ = ['#527f2e', '#74a342', '#9abd62'], ORO_ARROZ = ['#9a8a3c', '#bda850', '#cfbc6c']
// Panícula de una unidad de largo: muchos ramitos finos. Verde apenas se inclina; llena de grano cuelga hacia un lado.
function paniculaArroz(M, madura, estudio, sem, carta) {
  const r = semilla(sem), N = 8, P = [[0, 0, 0]], T = [], col = madura ? ['#a37c2c', '#c79f45', '#dcc06e'] : ['#7f9c4a', '#a3ba68', '#c0cf8c']
  for (let i = 1; i <= N; i++) { const t = (i - 0.5) / N, w = (madura ? mezcla(18, 168, pow(t, 0.75)) : mezcla(6, 74, pow(t, 1.3))) * RAD, d = [sin(w), cos(w), 0.06 * sin(t * 5)]; T.push(d); P.push(suma(P[i - 1], d, 1 / N)) }
  T.push(T[N - 1])
  const en = (t) => { const x = limita(t) * N, i = min(N - 1, floor(x)); return [0, 1, 2].map((k) => mezcla(P[i][k], P[i + 1][k], x - i)) }, hacia = (t) => T[min(N, round(t * N))]
  M.tubo((estudio ? [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1] : [0, 0.35, 0.7, 1]).map((t) => [...en(t), mezcla(0.009, 0.003, t) * (estudio ? 1 : 1.4)]), estudio ? 6 : 3, { col: rampa(col, 0.2), dat: FIBRA })
  const ramos = estudio ? 11 : 8, granos = estudio ? 11 : 5
  for (let i = 0; i <= ramos; i++) {
    const t = mezcla(0.12, 0.98, i / ramos), o = en(t), e = hacia(t), a = i * DORADO, l = mezcla(0.42, 0.14, t) * mezcla(0.85, 1.15, r()), cae = madura ? 1 : 0.35
    // Los ramos siguen al eje y se dejan caer con el peso del grano.
    const d = unidad([e[0] + cos(a) * 0.34, e[1] - cae * 0.35, e[2] + sin(a) * 0.5]), q = (k) => suma(suma(o, d, l * k), [0, -1, 0], cae * 0.3 * l * k * k)
    estudio ? M.tubo([0, 0.5, 1].map((k) => [...q(k), 0.003]), 4, { col: rampa(col, 0.2), dat: FIBRA }) : pelo(M, o, resta(q(1), o), [0, 0, 1], 1, 0.005, rampa(col, 0.1), PAJA)
    for (let j = 0; j < granos; j++) {
      const k = mezcla(0.16, 1, (j + 0.5) / granos), p = q(k), b = j * 2.4 + i, g = unidad(suma(suma(d, [cos(b), 0, sin(b)], 0.38), [0, -1, 0], cae * 0.55 * k)), c = rampa(col, limita(0.2 + 0.7 * r())), L = estudio ? 0.05 : 0.078
      if (estudio) M.con(coloca(suma(p, g, L * 0.5), g, b, [L * 0.2, L * 0.52, L * 0.15]), () => M.torno(7, 6, (v) => [pow(sin(PI * mezcla(0.03, 0.97, v)), 0.7), -1 + 2 * v], { dat: [CLASE.seco, 0.2, 0.3, r()], col: (u, v) => funde(c, '#fff3c4', 0.25 * pow(abs(cos(u * PI * 5)), 4)) }))
      else rombo(M, p, g, [-sin(b), 0, cos(b)], L, L * (carta ? 0.17 : 0.2), c, [CLASE.paralela, 0.2, 0.3, r()], 0.5)
    }
  }
  return M
}
// Arroz en flor: seis anteras diminutas asoman de cada espiguilla.
const polenArroz = (M, sem) => { const r = semilla(sem); for (let i = 0; i < 12; i++) { const t = mezcla(0.2, 0.95, i / 12), a = r() * TAU; rombo(M, [0.5 * t * t + cos(a) * 0.05, t * 0.9, sin(a) * 0.08], [0.2, -1, 0], [0, 0, 1], 0.045, 0.01, rampa(['#ead98a', '#f2e8b0'], r()), [CLASE.petalo, 0.3, 0.2, r()], 0.2) } return M }
function arroz(M, r, op) {
  // Una semilla de arroz da muchos tallos; todos salen juntos y se abren como fuente.
  const est = enEstudio(op), n = op.vivo ? 7 : est ? 12 : 13, g0 = r() * TAU, abre = op.vivo || est ? 0.05 : 0.1
  for (let i = 0; i < n; i++) {
    const k = sqrt((i + 0.5) / n), a = g0 + i * DORADO + (r() - 0.5) * 0.4, o = [cos(a) * abre * k, 0, sin(a) * abre * k], w = 0.34 * k * mezcla(0.7, 1.1, r()), h = 0.66 * mezcla(0.88, 1.08, r()), en = caminoDe(r, o, [cos(a) * w, 1, sin(a) * w], h, 0.04), z = r()
    edades(M, r, op, o, (oro) => canuto(M, en, 0.0042 * (est ? 1 : op.vivo ? 1.15 : 0.8), oro ? ['#8f8a3c', '#b0a04c', '#c4b05c'] : ['#6f9440', '#94b45c', '#a9c272'], [0.06, 0.2, 0.42, 0.68], est, est ? 8 : 3))
    for (let j = 0; j < (est ? 4 : 3); j++) {
      const t = [0.3, 0.55, 0.86, 0.14][j], L = [0.38, 0.42, 0.3, 0.3][j] * mezcla(0.85, 1.12, r()), b = a + j * PI + (r() - 0.5) * 0.9, p = en(t), W = [0.011, 0.013, 0.013, 0.01][j], va = r(), s1 = floor(r() * 1e6)
      edades(M, r, op, p, (oro) => cinta(M, semilla(s1), p, b, { largo: L, ancho: W, sale: 9 + 8 * va, vence: (oro ? 78 : 50) * mezcla(0.6, 1.5, va), curva: oro ? 1.3 : 1.9, tuerce: oro ? 1.3 : 0.5, quilla: 0.5, n: est ? 16 : 5, caras: est ? 4 : 2, col: oro ? (va > 0.72 ? ['#7f9440', '#a3ab50', '#b7ab58'] : ORO_ARROZ) : VERDE_ARROZ, claro: 0.9 + 0.2 * va, luz: oro ? 0.45 : 0.65 }))
    }
    const p = en(1), d = unidad(resta(en(1), en(0.92))), l = 0.235 * mezcla(0.88, 1.12, r()), gi = -a + (r() - 0.5) * 0.8
    edades(M, r, op, p, (oro) => M.pega(una(`arroz${+oro}${+est}${+!!op.vivo}${i % 3}`, (E) => paniculaArroz(E, oro, est, 71 + (i % 3) * 5, !op.vivo)), coloca(p, d, gi, l), 0.92 + 0.16 * z))
    const polen = () => M.pega(una('polenA' + (i % 2), (E) => polenArroz(E, 9 + (i % 2))), coloca(p, d, gi, l))
    if (op.vivo) M.brota('flor', r() * 0.8, p, polen)
    else if (op.flor && !op.fruto) polen()
  }
}
// Grano de arroz con su cáscara de dos tapas y costillas; partido se ve el blanco que comes.
function granoArroz(M, f, r, corte, fino, partes) {
  const W = (v) => 0.17 * pow(sin(PI * mezcla(0.012, 0.998, v)), 0.64) * (1 - 0.72 * pow(suave(0.72, 1, v), 1.4))
  // Cascarilla.
  M.parche(round((corte ? 30 : 56) * fino), round(26 * fino), (u, v) => {
    const a = corte ? PI + u * PI : u * TAU, k = 1 + 0.045 * pow(abs(cos(a * 2.5 + 0.4)), 3) - 0.07 * exp(-pow((a - 0.72) / 0.07, 2)) - 0.07 * exp(-pow((a - 2.5) / 0.07, 2)), R = W(v) * k
    return [cos(a) * R * 1.12, v - 0.5, sin(a) * R * 0.86]
  }, { cierra: !corte, voltea: true, dat: [CLASE.seco, 0.15, 0.3, 0.5], col: (u, v) => { const a = corte ? PI + u * PI : u * TAU; return funde(rampa(f.piel, limita(0.25 + 0.5 * v + 0.3 * pow(abs(cos(a * 2.5 + 0.4)), 3))), '#7a5a24', 0.5 * (exp(-pow((a - 0.72) / 0.06, 2)) + exp(-pow((a - 2.5) / 0.06, 2)))) } })
  for (let i = 0; i < 150 * fino; i++) { const v = mezcla(0.12, 0.97, r()), a = corte ? PI + r() * PI : r() * TAU, R = W(v), p = [cos(a) * R * 1.13, v - 0.5, sin(a) * R * 0.87]; M.tubo([[...p, 0.0022], [p[0] + cos(a) * 0.016, p[1] + 0.02, p[2] + sin(a) * 0.016, 0.0006]], 3, { col: '#f0dfae', dat: PAJA }) }
  // Las dos glumas chiquitas de la base.
  for (const s of [-1, 1]) M.con(coloca([s * 0.04, -0.5, 0], [s * 0.45, 1, 0], s * PI * 0.5), () => lamina(M, { largo: 0.2, ancho: 0.3, beta: [0.5, 1], cae: -0.1, copa: 0.5, pasos: 6, cara: 3, varia: 0, clase: CLASE.paralela, col: ['#b98f45', '#e0c684'] }, r))
  M.tubo([[0, -0.49, 0, 0.022], [0, -0.55, 0, 0.018], [0.004, -0.62, 0, 0.014]], 7, { col: '#b0a060', dat: FIBRA })
  if (!corte) return partes.push({ n: 'Cascarilla con costillas', p: [0.08, 0.1, 0.14] }, { n: 'Pelitos', p: [-0.12, 0.34, 0.06] }, { n: 'Glumas', p: [0.09, -0.38, 0.02] })
  const cara = (k, x, z, c) => M.parche(44, 4, (u, v) => { const a = u * TAU, q = 0.5 - 0.5 * cos(a), s = limita(sin(a) * 9, -1, 1); return [x + s * W(1 - q) * 1.12 * k * (1 - v), (0.5 - q) * (k > 0.9 ? 1 : k + 0.06) * (1 - v), z] }, { cierra: true, voltea: false, col: (u, v) => rampa(c, limita(0.3 + 0.5 * v + 0.15 * sin(u * 40))), dat: [CLASE.piel, 0.1, 0.35, 0.5] })
  cara(0.99, 0, 0.001, ['#b98f45', '#cfa75c']); cara(0.9, 0, 0.002, ['#fbf6e6', '#efe6cc']); cara(0.84, 0, 0.003, ['#b98a56', '#c9a06b']); cara(0.77, 0, 0.004, ['#f4eedd', '#fdfbf3'])
  M.con(coloca([0.055, -0.33, 0.005], [-0.25, 1, 0], 0, [0.05, 0.085, 0.012]), () => M.esfera(1, 14, { col: '#e3c476', dat: GRANO }))
  partes.push({ n: 'Cascarilla: no se come', p: [0.168, 0.08, 0.004] }, { n: 'Salvado: lo que lleva el arroz integral', p: [-0.148, 0.05, 0.006] }, { n: 'Endospermo: el arroz blanco', p: [0.0, 0.18, 0.006] }, { n: 'Germen: la futura planta', p: [0.055, -0.33, 0.018] })
}

// ---------- Caña de azúcar ----------
const VERDE_CANA = ['#4a7532', '#6f9a45', '#9bb869'], SECA_CANA = ['#8f6f3c', '#bd9a5f', '#d2b67e']
// Penacho de seda, de una unidad de alto.
function penacho(M, fino) {
  const r = semilla(5), n = fino ? 230 : 46
  M.tubo([[0, -0.25, 0, 0.012], [0, 0.4, 0, 0.008], [0.03, 0.96, 0, 0.002]], 3, { col: '#b9ad84', dat: FIBRA })
  for (let i = 0; i < n; i++) {
    const t = pow((i + r()) / n, 0.9) * 0.9, a = i * DORADO, w = 0.24 * pow(1 - t, 0.75) + 0.05, l = mezcla(0.2, 0.34, r()) * (1 - 0.4 * t), o = [0.03 * t * t, t, 0], d = unidad([cos(a) * w * 3, 0.75, sin(a) * w * 3])
    pelo(M, o, suma(d, [0, -1, 0], 0.08), [-sin(a), 0, cos(a)], l, fino ? 0.011 : 0.03, rampa(['#bfa9a4', '#d9c9c6', '#efe7da'], r()), [CLASE.petalo, 0.7, 0.35, r()])
  }
  return M
}
function cana(M, r, lod, E) {
  const bien = calidad.fino === 1, n = [11, 10, 8][lod]
  for (let i = 0; i < n; i++) {
    const k = sqrt((i + 0.3) / n), a = i * DORADO + r() * 0.5, o = [cos(a) * 0.42 * k, 0, sin(a) * 0.42 * k], h = mezcla(2.0, 2.75, r()), w = 0.05 + 0.16 * k * r(), en = caminoDe(r, o, [cos(a) * w, 1, sin(a) * w], h, 0.045), g = mezcla(0.023, 0.03, r()), morada = r() < 0.36, z = r()
    const piel = morada ? ['#74404c', '#935a5c', '#a98563'] : ['#8a9440', '#aeac52', '#c4bf74']
    // Entrenudos: abajo largos, arriba cada vez más cortos. En cada nudo hay un anillo claro con cera.
    const Y = [0]
    for (let y = 0, j = 0; y < 1; j++) Y.push(y = min(1, y + mezcla(0.066, 0.035, y) * (j < 2 ? 0.6 : 1)))
    if (lod) M.tubo([0, 0.5, 1].slice(0, lod > 1 ? 3 : 3).map((t) => [...en(t), g * mezcla(1.05, 0.55, t) * [1, 1.15, 1.5][lod]]), lod > 1 ? 3 : 5, { col: (u, v) => rampa([piel[1], piel[1], '#8fa85a'], v), dat: [CLASE.tallo, 0.05, 0.5, z] })
    else {
      const P = [], q = []
      Y.forEach((y, j) => { if (j) { const e = Y[j - 1], m = mezcla(e, y, 0.5); P.push([...en(m), g * mezcla(1, 0.55, m) * 0.96]); q.push(1) } if (j < Y.length - 1 || !j) { P.push([...en(max(0, y - 0.0035)), g * mezcla(1, 0.55, y) * 1.06]); q.push(2); P.push([...en(y + 0.0035), g * mezcla(1, 0.55, y) * 1.12]); q.push(3); P.push([...en(min(1, y + 0.009)), g * mezcla(1, 0.55, y)]); q.push(0) } })
      M.tubo(P, bien ? 14 : 7, { dat: [CLASE.tallo, 0.05, 0.55, z], col: (u, v) => { const j = round(v * (P.length - 1)), c = funde(rampa(piel, limita(0.35 + 0.5 * sin(u * TAU + i) * 0.5 + 0.2 * v)), '#86a257', limita((v - 0.6) * 1.6)); return q[j] === 3 ? funde(c, '#e6dcae', 0.75) : q[j] === 2 ? funde(c, '#e3e6df', 0.55) : q[j] === 0 ? funde(c, '#4f4a2a', 0.3) : c } })
      // Una yema en cada nudo, a un lado y al otro.
      for (let j = 1; j < Y.length - 4; j++) { const p = en(Y[j] + 0.004), b = z * 6 + j * PI, R = g * mezcla(1, 0.55, Y[j]) * 1.05; rombo(M, [p[0] + cos(b) * R, p[1], p[2] + sin(b) * R], [cos(b) * 0.25, 1, sin(b) * 0.25], [-sin(b), 0, cos(b)], 0.022, 0.008, rampa(['#c9b878', '#a98a5a'], r()), FIBRA, 0.6) }
    }
    const z0 = z * 6, nh = [11, 9, 7][lod], tope = [0, 0, 0]
    for (let j = 0; j < nh; j++) {
      // Dos filas opuestas, un poco torcidas; las de arriba van paradas y las de abajo se vencen en arco.
      const t = mezcla(0.56, 1.0, pow(j / (nh - 1), 0.85)), x = j / (nh - 1), p = en(t), b = z0 + j * PI + (r() - 0.5) * 0.7, L = mezcla(1.15, 1.62, sin(PI * mezcla(0.2, 0.85, x))) * mezcla(0.85, 1.1, r()), c = () => cinta(M, r, p, b, { largo: L, ancho: 0.06 * mezcla(0.9, 1.15, r()) * [1, 1.15, 1.6][lod], sale: mezcla(34, 7, x), vence: mezcla(118, 84, x) * mezcla(0.85, 1.15, r()), curva: mezcla(1.25, 2, x), tuerce: 1.5, quilla: 0.45, base: 0.62, n: bien ? 20 : [11, 6, 4][lod], caras: bien ? 4 : [2, 2, 1][lod], col: VERDE_CANA, claro: mezcla(0.85, 1.1, x), luz: 0.6, brillo: 0.5 })
      c()
    }
    // Paja: hojas secas que se quedan colgadas a media caña.
    for (let j = 0; j < [5, 3, 2][lod]; j++) cinta(M, r, en(mezcla(0.3, 0.56, j / 5)), z0 + j * PI + r(), { largo: mezcla(0.55, 0.95, r()), ancho: 0.034 * [1, 1.2, 1.6][lod], sale: 50, vence: 120, curva: 0.6, tuerce: 2.6, quilla: 0.8, n: bien ? 12 : [7, 4, 3][lod], caras: lod > 1 ? 1 : 2, col: SECA_CANA, luz: 0.35, brillo: 0.2, claro: mezcla(0.7, 1, r()) })
    // No todas florean.
    if (i % 3 !== 1) { const p = en(1), e = unidad([w * cos(a) * 0.6 + (bien && i === 8 ? 0.3 : 0.05), 1, w * sin(a) * 0.6]); M.brota('flor', r() * 0.8, p, () => { M.tubo([[...p, 0.008], [...suma(p, e, 1.02), 0.005]], lod ? 3 : 5, { col: '#a5b06a', dat: FIBRA }); M.pega(una('penacho' + +!lod, (Q) => penacho(Q, !lod)), coloca(suma(p, e, 1.05), suma(e, [cos(z0), 0, sin(z0)], 0.08), z0, [0.62, 0.52, 0.62].map((x) => x * mezcla(0.85, 1.1, z)))) }) }
  }
}
// La semilla de la caña mide poco más de un milímetro y vuela con sus pelos de seda.
function granoCana(M, f, r, corte, fino, partes) {
  const pelos = { n: 'Pelos de seda: la hacen volar', p: [0, 0, 0] }
  let mejor = -1
  M.con(coloca([0, -0.12, 0], [0, 1, 0], 0, 0.72), () => comun(M, f, r, corte, fino, partes))
  for (const p of partes) if (p.n.startsWith('Reserva')) p.p = [-0.05, 0.15, p.p[2]]
  for (const p of partes) p.p = [p.p[0] * 0.72, p.p[1] * 0.72 - 0.12, p.p[2] * 0.72]
  for (let i = 0; i < 130; i++) { const a = corte ? PI + r() * PI : r() * TAU, w = mezcla(0.4, 0.85, r()), l = mezcla(0.55, 0.8, r()), d = [cos(a) * w, 1, sin(a) * w], o = [cos(a) * 0.05, -0.47, sin(a) * 0.05]; M.tubo([[...o, 0.004], [...suma(suma(o, d, l * 0.5), [cos(a), 0, sin(a)], 0.05), 0.0032], [...suma(o, d, l), 0.0008]], 3, { col: ['#e9dcd4', '#d6c0b8', '#f4ece4'][i % 3], dat: [CLASE.petalo, 0.5, 0.6, r()] }); if (cos(a) > mejor) mejor = cos(a), pelos.p = suma(suma(o, d, l * 0.72), [cos(a), 0, sin(a)], 0.05) }
  partes.push(pelos)
  M.tubo([[0, -0.44, 0, 0.03], [0, -0.52, 0, 0.018]], 7, { col: '#a58a58', dat: FIBRA })
}

// ---------- Vid ----------
const HOJA_VID = { nervios: ['mano', 56], dientes: [40, 0.085], contorno: [[0, 1], [6, 0.93], [13, 0.89], [20, 0.83], [26, 0.74], [31, 0.63], [36, 0.68], [43, 0.82], [50, 0.91], [56, 0.94], [62, 0.9], [70, 0.83], [78, 0.75], [85, 0.68], [93, 0.73], [103, 0.8], [112, 0.81], [122, 0.77], [134, 0.71], [147, 0.64], [158, 0.53], [166, 0.3], [173, 0.05]] }
const VERDE_VID = ['#274a17', '#4f7c2c', '#86a548'], CORTEZA_VID = ['#1f1812', '#4a3a2c', '#775f49', '#a08a70']
// Madera vieja: cordones torcidos y corteza que se levanta en tiras.
function cepa(M, P, lados, fase, hondo = 1) {
  const n = P.length - 1, f = (a, v) => { const t = a + v * 2.6 + fase; return 1 + hondo * (0.16 * sin(t * 3 + 1.2 * sin(v * 7)) + 0.09 * sin(t * 7 - v * 9 + 2 * sin(t)) - 0.13 * pow(abs(sin(t * 6.5 + 1.5 * sin(v * 11 + t))), 6)) }
  const d = (v) => unidad(resta(P[min(n, round(v * n) + 1)], P[max(0, round(v * n) - 1)]))
  M.parche(lados, n, (u, v) => { const p = P[round(v * n)], e = d(v), x = unidad(cruz(e, [0.13, 0.2, 1])), z = cruz(x, e), a = u * TAU, R = p[3] * f(a, v); return [0, 1, 2].map((k) => p[k] + (x[k] * cos(a) + z[k] * sin(a)) * R) }, { cierra: true, voltea: true, dat: [CLASE.seco, 0, 0.12, 0.4], uv: (u, v) => [u * 3, v * 4], col: (u, v) => rampa(CORTEZA_VID, limita(0.5 + 1.7 * (f(u * TAU, v) - 1) + 0.16 * sin(u * 61 + v * 5))) })
}
// Racimo de una unidad de largo que cuelga de su origen.
function racimo(M, lod, bien, sem) {
  const r = semilla(sem)
  if (lod > 1) return M.torno(6, 4, (v) => [0.3 * pow(sin(PI * mezcla(0.04, 0.9, 1 - pow(1 - v, 1.1))), 0.7) * (0.5 + 0.55 * v), -1 + v * 0.98], { col: (u, v) => rampa(['#33172c', '#5f3a55'], v), dat: [CLASE.piel, 0.05, 0.5, 0.5] })
  const n = lod ? 16 : bien ? 64 : 34, k = lod ? 0.15 : bien ? 0.082 : 0.106, G = new Malla()
  M.tubo([[0, 0.16, 0, 0.022], [0, -0.1, 0, 0.018], [0.01, -0.8, 0, 0.006]], lod ? 3 : 5, { col: '#8f8a4a', dat: FIBRA })
  // Cada uva lleva su flor de cera: una nube gris azulada que no cubre parejo.
  const uva = (c) => { const G = new Malla(); G.esfera(1, lod ? 5 : bien ? 14 : 6, { dat: [CLASE.piel, 0.08, 0.6, c], col: (u, v) => funde(rampa(['#2b1426', '#45213a', '#743650'], c), '#8d7f96', limita(0.06 + 0.4 * v + 0.16 * sin(u * 19 + c * 30) * sin(v * 9 + c * 11))) }); return G }, U = [0.15, 0.45, 0.85].map(uva)
  for (let i = 0; i < n; i++) {
    const t = pow((i + 0.5) / n, 0.8), a = i * DORADO + r() * 0.4, R = (0.27 * pow(1 - t, 0.62) * (t < 0.1 ? 0.75 : 1) + 0.02) * mezcla(0.8, 1.08, r())
    M.pega(U[floor(r() * 3)], coloca([cos(a) * R, -0.06 - t * 0.88, sin(a) * R], [r() - 0.5, 1, r() - 0.5], r() * 6, k * mezcla(0.88, 1.1, r())), mezcla(0.85, 1.15, r()))
  }
  return M
}
// Hoja palmeada de pocos triángulos, con su contorno verdadero, para poner muchas sobre el follaje.
function hojaPlana(M, K, grados, col, cae = 0.5, cada = 2, dat = [0.75, 0.4]) {
  const L = K.filter((_, i) => !(i % cada) || i === K.length - 1), P = [...L.slice(1).reverse().map(([a, k]) => [-a * RAD, k]), ...L.map(([a, k]) => [a * RAD, k])], e = M.n, I = M.m.elements
  const pon = (x, y, z, n, c) => { M.pos.push(...[0, 1, 2].map((k) => I[k] * x + I[k + 4] * y + I[k + 8] * z + I[k + 12])); M.nor.push(...unidad([0, 1, 2].map((k) => I[k] * n[0] + I[k + 4] * n[1] + I[k + 8] * n[2]))); M.uv.push(0.5 + 0.45 * x, 0.5 + 0.45 * y); M.col.push(...c); M.dat.push(CLASE.mano, ...dat, grados / 90); M.ver.push(M.verticilo) }
  pon(0, 0, 0, [0, 0, 1], rampa(col, 0.55))
  P.forEach(([a, k], i) => { const x = sin(a) * k, y = cos(a) * k; pon(x, y, -cae * 0.35 * (x * x + y * y) + 0.05 * sin(a * 5) * k, [x * 0.45, y * cae * 0.7, 1], rampa(col, limita(0.25 + 0.6 * k))); if (i) M.idx.push(e, e + i + 1, e + i) })
  return M
}
const ramoEnFlor = (M, sem) => { const r = semilla(sem); M.tubo([[0, 0.1, 0, 0.012], [0, -0.9, 0, 0.004]], 3, { col: '#a9b86a', dat: FIBRA }); for (let i = 0; i < 46; i++) { const t = (i + 0.5) / 46, a = i * DORADO, R = 0.2 * pow(1 - t, 0.7); rombo(M, [cos(a) * R, -t * 0.95, sin(a) * R], [cos(a), 0.4, sin(a)], [-sin(a), 0, cos(a)], 0.07, 0.028, rampa(['#b7c77a', '#e5e2a0'], r()), [CLASE.petalo, 0.5, 0.2, r()], 0.4) } return M }
function vid(M, r, lod, E) {
  const bien = calidad.fino === 1, lados = bien ? 40 : [18, 8, 5][lod], m = bien ? 26 : [14, 7, 4][lod], W = 1.02, Y0 = 0.84
  // Espaldera: dos postes y tres alambres.
  for (const x of [-1.2, 1.2]) M.tubo([[x, -0.05, 0, 0.036], [x + 0.008, 0.9, 0.004, 0.034], [x, 1.86, 0, 0.031]], [9, 5, 4][lod], { col: (u, v) => rampa(['#6b5a45', '#94806a', '#b0a08a'], limita(0.45 + 0.4 * sin(u * 31 + sin(v * 8) * 2))), dat: [CLASE.seco, 0, 0.12, 0.5] })
  for (const y of [0.88, 1.3, 1.7]) if (lod < 2 || y < 1) M.tubo([-1.2, 0, 1.2].map((x) => [x, y - (x ? 0 : 0.012), 0.018, [0.0028, 0.004, 0.006][lod]]), 3, { col: '#8d8f90', dat: [CLASE.tallo, 0, 0.8, 0.5] })
  // Tronco torcido y dos brazos tendidos sobre el primer alambre.
  const f = r() * 6, T = (t) => [0.055 * sin(t * 4.2 + f) * (1 - 0.3 * t), t * Y0, 0.05 * cos(t * 3.4 + f) * (1 - t) + 0.01, mezcla(0.062, 0.043, pow(t, 0.6)) * (1 + 0.45 * exp(-t * 9) + 0.22 * exp(-pow((t - 0.97) / 0.09, 2)))]
  const P = []
  for (let i = 0; i <= m; i++) P.push(T(i / m))
  cepa(M, P, lados, f)
  const c = T(0.95)
  for (const s of [-1, 1]) {
    const B = []
    for (let i = 0; i <= m; i++) { const t = i / m; B.push([mezcla(c[0], s * W, t), c[1] + 0.055 * sin(min(1, t * 3.2) * PI * 0.5) + 0.012 * sin(t * 13 + f), 0.012 * sin(t * 9 + s) + 0.01, mezcla(0.036, 0.014, pow(t, 0.8)) * (1 + (lod ? 0 : 0.18 * pow(abs(sin(t * 16)), 8)))]) }
    cepa(M, B, max(4, round(lados * 0.7)), f + s, 0.8)
  }
  if (!lod) for (let i = 0; i < 9; i++) { const t = mezcla(0.1, 0.85, r()), a = r() * TAU, q = T(t), e = [cos(a), 0, sin(a)]; cinta(M, r, suma(q.slice(0, 3), e, q[3] * 0.95), a, { largo: mezcla(0.06, 0.15, r()), ancho: 0.011, sale: 8, vence: 30, tuerce: 1.5, n: 4, col: ['#5a4636', '#8a7460', '#a8947c'], luz: 0, brillo: 0.1 }) }
  // Brotes del año: salen del brazo y siguen el camino por donde el motor reparte las hojas.
  const V = E.tallos.map((t) => t.p)
  for (const [i, p] of V.entries()) {
    if (lod > 1 && i % 2) continue
    const j0 = p.findIndex((q) => q[1] > Y0 + 0.16), g = [0.0052, 0.006, 0.008][lod], Q = [[limita(p[j0][0], -W, W), Y0 + 0.05, 0.01, g * 1.25], ...p.slice(j0, p.length).filter((_, k, l) => !lod || !(k % 2) || k === l.length - 1).map((q, k, l) => [q[0], q[1], q[2], g * mezcla(1, 0.35, k / l.length)])]
    M.tubo(Q, [6, 4, 3][lod], { col: (u, v) => rampa(['#7d5636', '#9a6a3f', '#9a7f48', '#8fb05a'], v), dat: [CLASE.tallo, 0.15, 0.4, 0.5] })
    // Zarcillos: buscan de dónde agarrarse y se enroscan.
    if (!lod && i % 2) { const o = p[min(p.length - 2, j0 + 2)], a = r() * TAU, L = mezcla(0.1, 0.17, r()); const Z = []; for (let k = 0; k <= (bien ? 34 : 16); k++) { const t = k / (bien ? 34 : 16), w = pow(t, 2.2) * 15, R = 0.014 * limita(t * 2.2 - 0.9) * (1 - 0.35 * t); Z.push([o[0] + cos(a) * L * t + cos(w) * R, o[1] + L * 0.5 * t + sin(w) * R, o[2] + sin(a) * L * t + cos(w * 0.5) * R * 0.5, mezcla(0.0018, 0.0009, t)]) } M.tubo(Z, bien ? 6 : 3, { col: '#a3ba62', dat: FIBRA }) }
  }
  // Encima del follaje que reparte el motor van hojas con volumen. Solo saben salir con la flor o con el fruto:
  // van dos juegos iguales, y entre los dos cubren de fines de abril a principios de noviembre.
  if (lod < 2) {
    const B = [0, 1, 2].map((k) => una(`hojaVid${lod}${k}`, (G) => hojaPlana(G, HOJA_VID.contorno, 56, [['#2f5a1f', '#5d8c38'], ['#3f6b2c', '#7da04a'], ['#4f7c34', '#93b45c']][k], 0.5 + 0.3 * k, lod ? 3 : bien ? 1 : 2)))
    for (const [i, p] of V.entries()) for (let j = 0; j < [13, 8][lod]; j++) {
      const t = min(0.999, mezcla(0.47, 1.02, (j + r() * 0.9) / [13, 8][lod])) * (p.length - 1), q = p[floor(t)], u = p[min(p.length - 1, floor(t) + 1)], s = (i + j) % 2 ? 1 : -1, o = [0, 1, 2].map((k) => mezcla(q[k], u[k], t % 1)), e = unidad([(r() - 0.5) * 1.3, mezcla(0.6, -0.1, r()), s]), h = suma(o, e, mezcla(0.12, 0.33, r())), k = mezcla(0.07, 0.108, r()) * [1, 1.22][lod], d = [e[0] * 0.8 + (r() - 0.5) * 0.9, mezcla(0.1, -1, r()), e[2] * mezcla(0.35, 0.9, r())], c = floor(r() * 2.6), ti = mezcla(0.85, 1.12, r())
      const z = r() * 0.06
      for (const x of ['flor', 'fruto']) M.brota(x, z, h, () => M.pega(B[c], mira(h, d, k), ti))
    }
  }
  // Racimos: cuelgan debajo del follaje, pegados a la base de los brotes.
  const nr = [13, 9, 8][lod]
  for (let i = 0; i < nr; i++) {
    const x = mezcla(-0.94, 0.94, (i + 0.5) / nr) + (r() - 0.5) * 0.07, z = (i % 2 ? 1 : -1) * mezcla(0.12, 0.24, r()), y = mezcla(0.72, 0.92, r()), l = mezcla(0.19, 0.26, r()), o = [x, y, z], gi = r() * TAU
    M.brota('fruto', r() * 0.8, o, () => M.pega(una(`uvas${lod}${i % 2}`, (G) => racimo(G, lod, bien, 41 + (i % 2) * 9)), coloca(o, [0.06 * (r() - 0.5), 1, 0.05], gi, l), mezcla(0.9, 1.1, r())))
    if (lod < 2) M.brota('flor', r() * 0.8, o, () => M.pega(una('ramoV', (G) => ramoEnFlor(G, 3)), coloca(suma(o, [0, 1, 0], 0.16), [0.3 * (r() - 0.5), 1, 0.3], gi, 0.12)))
  }
}
// La flor de la vid no abre como las demás: sus cinco pétalos, unidos por la punta, se sueltan juntos como gorrito.
function florDeVid(M, r, abre) {
  M.verticilo = 0
  M.tubo([[0.02, -0.75, 0, 0.032], [0, -0.5, 0, 0.034], [0, -0.36, 0, 0.055]], 9, { col: '#9db35c', dat: FIBRA })
  M.verticilo = 1
  M.torno(30, 8, (v, a) => [mezcla(0.055, 0.155, pow(v, 0.7)), -0.37 + 0.085 * v + 0.022 * v * cos(a * 5)], { col: (u, v) => rampa(['#8fa84e', '#b9ca7c'], v), dat: [CLASE.piel, 0.3, 0.4, 0.5] })
  for (let i = 0; i < 5; i++) { const a = ((i + 0.5) / 5) * TAU; M.con(coloca([cos(a) * 0.1, -0.27, sin(a) * 0.1], [cos(a) * 0.5, 1, sin(a) * 0.5], 0, [0.036, 0.03, 0.036]), () => M.esfera(1, 9, { col: '#e9cf5a', dat: [CLASE.piel, 0.3, 0.8, 0.5] })) }
  M.verticilo = 4
  M.torno(22, 16, (v) => [v > 0.985 ? 0 : 0.108 * pow(sin(PI * mezcla(0.16, 0.9, pow(v, 0.72))), 1.5) + 0.03 + 0.028 * suave(0.88, 0.97, v), -0.3 + 0.46 * v], { col: (u, v) => rampa(['#7f9c45', '#a3bb62', '#bccb7a', '#e8e6b0'], v), dat: [CLASE.piel, 0.2, 0.6, 0.5] })
  M.verticilo = 3
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU + 0.32, w = mezcla(0.1, 0.42, abre), q = (t) => [cos(a) * (0.11 + w * pow(t, 1.25)), -0.29 + 0.62 * t - 0.08 * t * t, sin(a) * (0.11 + w * pow(t, 1.25))], p = q(1)
    M.tubo([0, 0.3, 0.65, 1].map((t) => [...q(t), mezcla(0.014, 0.008, t)]), 7, { col: '#eef0cb', dat: [CLASE.petalo, 0.6, 0.35, 0.5] })
    for (const s of [-1, 1]) M.con(coloca([p[0] - sin(a) * s * 0.028, p[1] + 0.02, p[2] + cos(a) * s * 0.028], [cos(a) * 0.3, 1, sin(a) * 0.3], 0, [0.03, 0.062, 0.03]), () => M.esfera(1, 10, { col: (u, v) => rampa(['#d8c25e', '#e5d788', '#efe5a8'], v), dat: [CLASE.polen, 0.15, 0.2, r()] }))
  }
  // Gorrito recién soltado, con sus cinco pétalos abiertos por abajo.
  M.verticilo = 2
  M.con(coloca([0.12 * abre, mezcla(-0.28, 0.5, abre), 0.02], [0.42 * abre, 1, 0.1 * abre]), () => {
    for (let i = 0; i < 5; i++) M.parche(8, 18, (u, v) => {
      const a = ((i + 0.5 + (u - 0.5) * 0.93 * (v > 0.55 ? 1 : mezcla(0.55, 1, v / 0.55))) / 5) * TAU, R = 0.2 * pow(cos(PI * 0.5 * pow(v, 1.5)), 0.55) * (1 + 0.45 * abre * pow(1 - v, 2.2)) * (1 + 0.05 * cos((u - 0.5) * PI))
      return [cos(a) * R, 0.46 * v + 0.09 * abre * pow(1 - v, 3), sin(a) * R]
    }, { voltea: true, col: (u, v) => rampa(['#a39a4e', '#b7c77a', '#9fb75c', '#87a24a'], limita(v + 0.1 * cos(u * 20))), dat: [CLASE.petalo, 0.55, 0.45, r()] })
  })
}

// La luz del jardín aclara mucho las hojas anchas y los frutos grandes: aquí van más oscuros que en su lámina.
function oscuro(G, k) { for (let i = 0; i < G.col.length; i++) G.col[i] *= k * (i % 3 === 2 ? 0.86 : 1); return G }
// Los letreros de la lámina buscan el vértice que más sobresale hacia su lado: el tallo al frente y la flor arriba a la derecha.
// «cuida» repite una hoja, o la quita, si se pondría delante de lo que el letrero debe señalar.
const letrero = { tallo: (x, y, z, alto) => z + 0.4 * x - 3 * abs(y - 0.35 * alto), flor: (x, y, z) => 0.75 * x + 0.75 * y + 0.35 * z }
function cuida(M, topes, dibuja) {
  for (let j = 0; j < (topes ? 14 : 1); j++) {
    const n = M.n, m = M.idx.length
    dibuja(j)
    let mal = false
    for (let i = n * 3; topes && !mal && i < M.pos.length; i += 3) { const q = [M.pos[i], M.pos[i + 1], M.pos[i + 2]]; mal = letrero.tallo(...q, topes.alto) > topes.tallo || letrero.flor(...q) > topes.flor || q[1] < topes.piso || q[0] < topes.izquierda }
    if (!mal) return
    for (const k of ['pos', 'nor', 'col']) M[k].length = n * 3
    M.uv.length = n * 2; M.dat.length = n * 4; M.ver.length = n; M.idx.length = m
    if (M.ejes) M.ejes.length = min(M.ejes.length, n * 3)
  }
}
// ---------- Sandía ----------
const HOJA_SANDIA = { nervios: ['mano', 54], contorno: [[0, 1], [4, 0.98], [7, 0.93], [9.5, 0.84], [11, 0.73], [12.5, 0.67], [15, 0.68], [18, 0.68], [21, 0.64], [23, 0.57], [24.5, 0.48], [26, 0.38], [29, 0.3], [33, 0.28], [37, 0.33], [41, 0.47], [45, 0.63], [49, 0.73], [53, 0.77], [57, 0.74], [60.5, 0.66], [63, 0.57], [66, 0.53], [71, 0.54], [76, 0.52], [80, 0.45], [83, 0.36], [87, 0.27], [94, 0.25], [101, 0.33], [107, 0.46], [113, 0.54], [119, 0.55], [125, 0.49], [130, 0.41], [136, 0.38], [143, 0.35], [151, 0.28], [160, 0.16], [170, 0.05]] }
const VERDE_SANDIA = [['#3f6a38', '#648f56'], ['#4f7d45', '#7da36b'], ['#5f8a50', '#94b384']]
// Rayas de polo a polo, con la orilla quebrada, sobre un verde claro salpicado.
const cascaraSandia = (u, v, suelo = 0) => {
  const a = u * 10, q = sin(v * 23 + floor(a) * 2.4) * 0.5 + sin(v * 51 + floor(a) * 5.1) * 0.35 + sin(v * 97 + floor(a) * 1.3 + u * 40) * 0.3, x = abs(a - floor(a) - 0.5 + 0.035 * sin(v * 17 + floor(a) * 3)), d = suave(0.02, -0.05, x - 0.17 - 0.085 * q * sin(PI * v)), m = 0.5 + 0.5 * sin(u * 173 + sin(v * 61) * 3) * sin(v * 127 + sin(u * 83) * 3)
  let c = funde(rampa(['#6f9f4c', '#9dc06c'], m * 0.7), rampa(['#1e4424', '#32643a'], m * 0.8), d)
  c = funde(c, '#a9c07a', 0.5 * pow(abs(2 * v - 1), 12))
  return suelo ? funde(c, '#e6d58a', suelo) : c
}
function bolaSandia(M, lados, pasos, hasta = 1) {
  M.parche(lados, pasos, (u, v) => { const a = u * TAU, t = v * hasta, R = 0.41 * pow(sin(PI * limita(t)), 0.84) * (1 + 0.012 * cos(a * 10)); return [cos(a) * R, -0.5 * cos(PI * t) * (1 - 0.06 * exp(-pow(R / 0.07, 2))), sin(a) * R] }, { cierra: true, voltea: true, dat: [CLASE.tallo, 0.02, 0.6, 0.5], col: (u, v) => cascaraSandia(u, v * hasta, 0.8 * exp(-pow((u - 0.25) / 0.085, 2) - pow((v * hasta - 0.5) / 0.28, 2)) * (hasta < 1 ? 0 : 1)) })
  return M
}
function frutoSandia(M, f, r, corte, fino, partes) {
  bolaSandia(M, round(190 * min(1.3, fino)), round((corte ? 40 : 76) * fino), corte ? 0.5 : 1)
  if (!corte) { M.tubo([[0, 0.45, 0, 0.022], [0.012, 0.53, 0, 0.017], [0.05, 0.6, 0.01, 0.014], [0.1, 0.63, 0.02, 0.015]], 9, { col: '#8a9a52', dat: FIBRA }); return partes.push({ n: 'Rayas de polo a polo', p: [0.28, 0.12, 0.28] }, { n: 'Cáscara dura', p: [-0.3, -0.1, 0.25] }, { n: 'Pedúnculo', p: [0.05, 0.6, 0.02] }) }
  const disco = (a, b, c, y = 0) => M.parche(120, 10, (u, v) => { const g = u * TAU, R = 0.41 * mezcla(a, b, v); return [cos(g) * R, y, sin(g) * R] }, { cierra: true, voltea: true, dat: [CLASE.piel, 0.2, 0.65, 0.5], col: (u, v) => c(u, v) })
  const pulpa = (u, t) => { const n = 0.5 + 0.5 * sin(u * 260 + 4 * sin(t * 30)) * sin(t * 75 + u * 90), z = pow(abs(sin(u * PI * 3)), 14) * suave(0.1, 0.4, t) * suave(0.85, 0.6, t); return funde(rampa(['#f0605c', '#e04848', '#dc3f43', '#e35a55', '#f3a49a'], t), '#f9b4ab', 0.12 * n + 0.2 * z) }
  disco(1, 0.985, () => rampa(['#2c5a2e'], 0)); disco(0.985, 0.95, (u, v) => rampa(['#7fae5a', '#d7e5b4'], v)); disco(0.95, 0.885, (u, v) => rampa(['#eaf0d2', '#f4f1dc'], v)); disco(0.885, 0.84, (u, v) => funde('#f4ead4', pulpa(u, 1), v)); disco(0.84, 0, (u, v) => pulpa(u, 1 - v))
  // Semillas en arcos: dos filas por cada una de las tres cámaras.
  for (let c = 0; c < 3; c++) for (const s of [-1, 1]) for (let j = 0; j < 7; j++) {
    const g = ((c + 0.5) / 3) * TAU + s * mezcla(0.16, 0.86, j / 6) + (r() - 0.5) * 0.06, R = 0.41 * mezcla(0.56, 0.7, sin((PI * (j + 0.5)) / 7)) * mezcla(0.95, 1.06, r()), p = [cos(g) * R, 0.002, sin(g) * R]
    if (r() < 0.1) continue
    M.con(coloca(p, [cos(g), 0.18, sin(g)], r(), [0.016, 0.029, 0.009]), () => M.torno(12, 8, (v) => [pow(sin(PI * mezcla(0.02, 0.98, v)), 0.7) * (1.15 - 0.45 * v), -1 + 2 * v], { col: (u, v) => rampa(['#15100e', '#2b211d', '#4a382f'], v), dat: [CLASE.piel, 0, 0.85, r()] }))
  }
  partes.push({ n: 'Cáscara dura', p: [0.405, 0, 0.03] }, { n: 'Corteza blanca', p: [0.33, 0.002, 0.18] }, { n: 'Pulpa: casi pura agua', p: [-0.02, 0.002, 0.06] }, { n: 'Semillas', p: [cos(PI / 3 + 0.5) * 0.28, 0.01, sin(PI / 3 + 0.5) * 0.28] })
}
const PETALO_SANDIA = { n: 5, largo: 0.45, ancho: 0.82, beta: [0.62, 0.62], abre: 74, radio: 0.05, cae: 0.24, muesca: 0.05, onda: 0.05, copa: 0.1, pasos: 16, cara: 10, pinta: pinta({ base: '#d8b227', punta: '#f6d745', veta: 0.22 }) }
const SEPALO_SANDIA = { n: 5, largo: 0.16, ancho: 0.2, beta: [0.5, 1.3], col: ['#6f9450', '#a4bd7a'], abre: 78, radio: 0.07, sube: -0.03 }
// En la misma guía hay flores macho y flores hembra. La hembra ya trae una sandía diminuta y peluda.
function floresDeSandia(M, r, abre, f, fino = 1) {
  const pelitos = (o, R, n, al) => { for (let i = 0; i < n; i++) { const v = 1 - (2 * (i + 0.5)) / n, a = i * DORADO, w = sqrt(1 - v * v), d = [cos(a) * w, v, sin(a) * w], p = [o[0] + d[0] * R, o[1] + d[1] * R * al, o[2] + d[2] * R]; M.tubo([[...p, 0.0035], [p[0] + d[0] * 0.04, p[1] + d[1] * 0.04 + 0.006, p[2] + d[2] * 0.04, 0.0008]], 3, { col: '#f2f3dc', dat: [CLASE.petalo, 0.7, 0.4, r()] }) } }
  const pon = (x, y, k, g, cual) => M.con(coloca([x, y, 0], g, 0, k), cual)
  pon(-0.27, 0.14, 0.56, [-0.1, 1, 0.36], () => {
    flor(M, { pie: { largo: 0.95, grueso: 0.026, col: '#9db67a' }, sepalos: SEPALO_SANDIA, petalos: PETALO_SANDIA }, r, { abre, fino })
    // Tres estambres gordos, con las anteras plegadas.
    M.verticilo = 3
    for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.5; M.tubo([0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => [cos(a) * (0.045 + 0.05 * sin(t * PI)) + 0.03 * sin(t * 15) * sin(a), 0.03 + 0.15 * t, sin(a) * (0.045 + 0.05 * sin(t * PI)) - 0.03 * sin(t * 15) * cos(a), 0.034 * pow(sin(PI * mezcla(0.16, 0.9, t)), 0.5)]), 9, { col: ['#f0c93a', '#e5b42c', '#f4d65a'][i], dat: [CLASE.polen, 0.1, 0.2, r()] }) }
  })
  pon(0.27, 0.06, 0.56, [0.12, 1, 0.34], () => {
    M.verticilo = 0
    M.tubo([[0.04, -0.95, 0, 0.032], [0.01, -0.62, 0, 0.034], [0, -0.44, 0, 0.05]], 9, { col: '#9db67a', dat: FIBRA })
    flor(M, { sepalos: SEPALO_SANDIA, petalos: PETALO_SANDIA }, r, { abre, fino })
    M.verticilo = 4
    M.con(coloca([0, -0.26, 0], [0, 1, 0], 0, [0.15, 0.2, 0.15]), () => M.esfera(1, 30, { col: (u, v) => funde('#a8c57c', '#5d8a4c', pow(abs(sin(u * PI * 8)), 3) * 0.8 * sin(PI * v)), dat: [CLASE.piel, 0.15, 0.3, 0.5] }))
    pelitos([0, -0.26, 0], 0.15, 150, 1.33)
    M.tubo([[0, -0.08, 0, 0.05], [0, 0.05, 0, 0.036]], 9, { col: '#c9cf72', dat: FIBRA })
    for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.9; M.con(coloca([cos(a) * 0.045, 0.09, sin(a) * 0.045], [cos(a) * 0.5, 1, sin(a) * 0.5], 0, [0.052, 0.042, 0.045]), () => M.esfera(1, 12, { col: '#d3d878', dat: [CLASE.polen, 0.2, 0.5, r()] })) }
  })
}
function sandia(M, r, lod) {
  const bien = calidad.fino === 1, guias = bien ? 5 : 6, paso = 0.1, topes = bien && !lod && { alto: 0.27, tallo: 0.33, flor: 0.47 }, B = [0, 1, 2].map((k) => una(`hojaS${lod}${k}`, (G) => oscuro(hojaPlana(G, HOJA_SANDIA.contorno, 54, VERDE_SANDIA[k], 0.3 + 0.5 * k, [1, 2, 4][lod], [0.4, 0.1]), bien ? 0.92 : 0.6)))
  const F = [0, 1].map((m) => una(`florS${lod}${m}`, (G) => { for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU, d = [cos(a) * 0.94, 0.34, sin(a) * 0.94]; lod ? rombo(G, [0, 0, 0], d, [-sin(a), 0, cos(a)], 0.55, 0.24, rampa(['#eec22f', '#f6d84c'], i / 4), [CLASE.petalo, 0.7, 0.25, 0.4], -0.2) : G.con(mira([0, 0, 0], d, 0.55), () => lamina(G, { largo: 1, ancho: 0.8, beta: [0.62, 0.62], cae: 0.2, copa: 0.1, pasos: 4, cara: 2, varia: 0.05, clase: CLASE.petalo, trans: 0.75, col: ['#dcb32a', '#f6d84c'] }, r, { fino: 1 })) } if (!lod) { G.con(coloca([0, 0.1, 0], [0, 1, 0], 0, 0.1), () => G.esfera(1, 5, { col: '#e0a92e', dat: [CLASE.polen, 0, 0.2, 0.5] })); if (m) G.con(coloca([0, -0.28, 0], [0, 1, 0], 0, [0.17, 0.24, 0.17]), () => G.esfera(1, 6, { col: ['#8fb266'][0], dat: FIBRA })) } }))
  // Las guías salen del centro como estrella y serpentean pegadas al suelo.
  const guia = (o, a, L, g, nivel) => {
    const n = round(L / paso), P = [o], f = r() * TAU, A = []
    for (let i = 1; i <= n; i++) { const t = i / n, b = a + 0.55 * sin(t * 4 + f) + 0.25 * sin(t * 11 + f * 2) + (bien ? 2.6 * t : 0); A.push(b); P.push([bien ? limita(P[i - 1][0] + cos(b) * paso, -0.52, 0.45) : P[i - 1][0] + cos(b) * paso, 0.022 + 0.02 * r() + (i === n ? 0.05 : 0), P[i - 1][2] + sin(b) * paso * (bien ? 0.5 : 1)]) }
    const nace = (t) => mezcla(nivel ? 0.35 : 0.04, 0.8, t)
    M.brota(nace(0.2), 0, o, () => M.tubo(P.filter((_, i) => !lod || !(i % (lod + 1)) || i === n).map((p, i, l) => [...p, g * mezcla(1, 0.5, i / l.length) * [1, 1.2, 1.7][lod]]), bien ? 7 : [4, 3, 3][lod], { col: (u, v) => rampa(['#7f9a5c', '#9db67a', '#b3c98e'], v), dat: FIBRA }))
    for (let i = nivel ? 1 : 0; i < n; i++) {
      if (lod > 1 && i % 2) continue
      const p = P[i + 1], b = A[i] + (i % 2 ? 1 : -1) * mezcla(0.7, 1.5, r()), t = i / n, alta = mezcla(0.08, 0.17, r()) * (1 - 0.45 * pow(t, 4)), q = [p[0] + cos(b) * alta * 0.55, p[1] + alta, p[2] + sin(b) * alta * 0.55], k = mezcla(0.1, 0.15, r()) * (1 - 0.5 * pow(t, 5)) * [1, 1.08, 1.5][lod], c = floor(r() * 3), d = unidad([cos(b + (r() - 0.5)), mezcla(-0.25, 0.35, r()), sin(b + (r() - 0.5))]), ti = mezcla(0.82, 1.12, r())
      cuida(M, topes, (j) => j < 1 && M.brota(nace(t), 0, p, () => {
        if (lod < 2) lod ? pelo(M, p, resta(q, p), [1, 0, 0], 1, 0.004, rampa(['#9db67a'], 0), FIBRA) : M.tubo([[...p, 0.0034], [(p[0] + q[0]) / 2 + cos(b) * 0.015, p[1] + alta * 0.45, (p[2] + q[2]) / 2 + sin(b) * 0.015, 0.003], [...q, 0.0026]], bien ? 6 : 3, { col: '#a3bd80', dat: FIBRA })
        M.pega(B[c], mira(q, d, k), ti)
      }))
      // Zarcillos partidos en dos, enroscados.
      if (!lod && i % 3 === 1) for (const s of [0, 1]) { const Z = [], e = b + PI + s * 0.7, m = bien ? 26 : 9; for (let j = 0; j <= m; j++) { const t = j / m, w = t * t * 14, R = 0.011 * limita(t * 2 - 0.5); Z.push([p[0] + cos(e) * 0.11 * t + cos(w) * R, p[1] + 0.07 * sin(t * 2.3) + sin(w) * R, p[2] + sin(e) * 0.11 * t + sin(w) * R * 0.5, 0.0013]) } cuida(M, topes, (j) => j < 1 && M.brota(nace(t), 0, p, () => M.tubo(Z, 3, { col: '#a9c27c', dat: FIBRA }))) }
      if (i % 4 === 2 && lod < 2 || i % 6 === 2) { const o = [p[0] - sin(b) * 0.05, p[1] + 0.07, p[2] + cos(b) * 0.05], z = r() * 0.8; cuida(M, topes, (j) => j < 1 && M.brota('flor', z, p, () => { if (!lod) M.tubo([[...p, 0.003], [...o, 0.0026]], 3, { col: '#a3bd80', dat: FIBRA }); M.pega(F[i % 8 === 2 ? 1 : 0], coloca(o, [cos(b) * 0.4, 1, sin(b) * 0.4], r() * 6, mezcla(0.036, 0.046, r()) * [1, 1.15, 1.6][lod])) })) }
    }
    return [P, A]
  }
  const S = una('bolaS' + lod, (G) => oscuro(bolaSandia(G, [60, 40, 20][lod] * (bien ? 2 : 1), [22, 12, 6][lod] * (bien ? 2 : 1)), bien ? 0.95 : 0.55))
  if (bien && !lod) {
    const P = [[0, 0.03, 0], [0.1, 0.07, 0.12], [0.2, 0.1, 0.24], [0.3, 0.085, 0.27], [0.4, 0.035, 0.22], [0.48, 0.03, 0.12]]
    M.tubo(P.map((p, i) => [...p, 0.0058 - 0.0005 * i]), 8, { col: '#9db67a', dat: FIBRA })
    M.brota('flor', 0.1, P[5], () => { M.tubo([[...P[5], 0.003], [0.5, 0.1, 0.12, 0.0026]], 6, { col: '#a3bd80', dat: FIBRA }); M.pega(F[1], coloca([0.5, 0.11, 0.12], [0.2, 1, 0.5], 1, 0.048)) })
  }
  for (let i = 0; i < guias; i++) {
    const a = (i / guias) * TAU + (r() - 0.5) * 0.5, L = mezcla(1.2, 1.65, r()) * (bien ? 0.5 : 1), [P, A] = guia([cos(a) * 0.03, 0.03, sin(a) * 0.03], a, L, 0.0058, 0)
    for (const t of bien ? [0.4] : [0.18, 0.36, 0.56]) { const j = round(t * P.length); guia(P[j], A[j] + (r() < 0.5 ? 1 : -1) * mezcla(0.6, 1, r()), mezcla(0.45, 0.85, r()) * (bien ? 0.5 : 1), 0.0042, 1) }
    // Dos o tres frutos por planta, echados en el suelo junto a su guía.
    if (i % 2 === 0) cuida(M, topes && { ...topes, izquierda: -0.24 }, () => { const j = min(P.length - 1, round(mezcla(...(bien ? [0.25, 0.95] : [0.42, 0.66]), r()) * P.length)), p = P[j], b = A[min(j, A.length - 1)] + (bien && r() < 0.5 ? -1.5 : 1.5), k = mezcla(0.25, 0.34, r()), R = k * 0.41, o = [p[0] + cos(b) * (R + 0.02), R * 0.9, p[2] + sin(b) * (R + 0.02)], e = b - 1.5 + (r() - 0.5) * 0.9, eje = [cos(e), 0.06, sin(e)]; M.brota('fruto', r() * 0.5, [o[0], 0, o[2]], () => { M.pega(S, coloca(o, eje, PI + 0.3 * r(), k)); if (lod < 2) { const q = suma(o, eje, k * 0.48); M.tubo([[...q, 0.006], [q[0] * 0.5 + p[0] * 0.5 + eje[0] * 0.05, q[1] * 0.8, q[2] * 0.5 + p[2] * 0.5 + eje[2] * 0.05, 0.005], [...p, 0.005]], 4, { col: '#8fa85e', dat: FIBRA }) } }) })
  }
}

// ---------- Cebolla ----------
const TUNICA = ['#7a4218', '#b8742a', '#c98a3c', '#d9ab62']
// Hoja hueca: tubo que engorda un poco, se afila y a veces se dobla.
function tubito(M, r, o, az, { largo: L, ancho: W, sale, vence, quiebre = 0, seca = 0, lados, pasos }) {
  const P = [[...o, W * 0.34]], z = r()
  let p = o
  for (let i = 1; i <= pasos; i++) { const t = i / pasos, w = (sale + vence * t * t + quiebre * suave(0.42, 0.56, t)) * RAD; p = suma(p, [cos(az) * sin(w), cos(w), sin(az) * sin(w)], L / pasos); P.push([...p, W * 0.5 * pow(sin(PI * mezcla(0.24, 0.985, pow(t, 0.9))), 0.7) + 0.0006]) }
  M.tubo(P, lados, { dat: [CLASE.paralela, 0.35, 0.5, z], col: (u, v) => { const c = funde(rampa(lados > 9 ? ['#c3d3a4', '#5d8c66', '#6f9c7c', '#8fb3a0'] : ['#a9bd84', '#44743c', '#4f8048', '#73986a'], limita(v * 1.5)), '#315c34', 0.35 * z); return seca ? funde(c, '#c9b27a', suave(1 - seca, 1 - seca * 0.45, v)) : c } })
}
function bulbo(M, o, k, lados, pasos) {
  M.parche(lados, pasos, (u, v) => { const a = u * TAU, R = (v < 0.62 ? 0.5 * pow(sin(PI * 0.5 * pow(v / 0.62, 0.72)), 0.85) : mezcla(0.13, 0.5, pow(0.5 + 0.5 * cos(PI * limita((v - 0.62) / 0.36)), 0.9))) * (1 + 0.012 * cos(a * 9)); return [o[0] + cos(a) * R * k, o[1] + (v * 1.12 - 0.5) * k, o[2] + sin(a) * R * k] }, { cierra: true, voltea: true, dat: [CLASE.paralela, 0.1, 0.6, 0.5], col: (u, v) => funde(rampa(TUNICA, limita(0.1 + 0.55 * v + 0.16 * sin(u * 44) + 0.12 * sin(u * 13 + 2))), '#cfdcae', suave(0.84, 1, v)) })
}
function cebolla(M, r, op) {
  const est = enEstudio(op), n = 8, az = r() * TAU, lados = est ? 16 : 5, pasos = est ? 22 : 7
  // En la lámina el bulbo ya está dibujado bajo la tierra, partido; en el surco asoma la mitad.
  if (!est) { bulbo(M, [0, 0.055, 0], 0.2 * mezcla(0.9, 1.1, r()), op.vivo ? 14 : 12, 12); if (op.vivo) for (let i = 0; i < 3; i++) { const a = r() * TAU; cinta(M, r, [cos(a) * 0.05, 0.13, sin(a) * 0.05], a, { largo: 0.09, ancho: 0.03, sale: 30, vence: 110, n: 4, col: ['#a8692e', '#d3a05a', '#e3c48a'], luz: 0.4 }) } }
  const y = est ? 0 : 0.13
  M.tubo([[0, y, 0, est ? 0.03 : 0.028], [0, y + 0.07, 0, 0.026], [0, y + 0.13, 0, 0.019]], est ? 14 : 6, { col: (u, v) => rampa(['#e6edcf', '#c9d9a8', '#9dbb8c'], v), dat: [CLASE.paralela, 0.3, 0.45, 0.5] })
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), a = az + (i % 2) * PI + (r() - 0.5) * 0.55, vieja = t > 0.7 ? 1 : 0
    tubito(M, r, [cos(a) * 0.012, y + 0.11 - 0.05 * t, sin(a) * 0.012], a, { largo: mezcla(0.72, 0.86, sin(PI * mezcla(0.1, 0.9, t))) * mezcla(0.9, 1.06, r()), ancho: mezcla(0.026, 0.04, sin(PI * mezcla(0.15, 0.75, t))), sale: mezcla(4, 40, t) + 6 * (r() - 0.5), vence: mezcla(6, 46, t) * mezcla(0.5, 1.3, r()), quiebre: vieja || (i > 2 && r() < 0.28) ? mezcla(45, 105, r()) * (est ? 0.45 : 1) : 0, seca: vieja ? 0.55 : r() < 0.5 ? 0.14 : 0.04, lados, pasos })
  }
}
function hojaDeCebolla(M, r) {
  // Arriba, la hoja cortada al sesgo para que se vea el hueco; abajo, su base blanca y gorda.
  const W = (t) => 0.055 * pow(sin(PI * mezcla(0.3, 0.985, t)), 0.75), en = (t) => [0.1 * t * t - 0.02, 0.18 + 0.84 * t, 0.03 * sin(t * 4)], tramo = (a, b, x, g) => M.con(coloca([x, 0, 0], [0, 1, 0]), () => {
    const capa = (k, dentro) => M.parche(40, 30, (u, v) => { const c = u * TAU, t = limita(mezcla(a, b - g * 0.075 * cos(c - 1.35), v)), q = en(t), R = W(t) * k; return [q[0] + cos(c) * R, q[1], q[2] + sin(c) * R * 0.86] }, { cierra: true, voltea: !dentro, dat: [CLASE.paralela, 0.5, 0.5, 0.5], col: (u, v) => dentro ? rampa(['#dfe8c4', '#b7cfa4'], v) : funde(rampa(['#eef1d8', '#a9c48f', '#5d8c66', '#6f9c7c', '#8fb3a0'], limita(mezcla(a, b, v) * 1.5)), '#dfeae0', 0.16 * (0.5 + 0.5 * sin(u * 40))) })
    capa(1); if (b < 1) capa(0.8, 1)
  })
  tramo(0, 1, -0.16, 0); tramo(0, 0.62, 0.16, 1)
  for (const x of [-0.16, 0.16]) M.torno(30, 12, (v) => [mezcla(0.105, 0.046, suave(0, 0.95, v)) * (1 - 0.25 * pow(1 - v, 5)), -0.12 + 0.31 * v], { col: (u, v) => rampa(['#efe6cc', '#fbf7e8', '#f1f2dc'], limita(v + 0.1 * sin(u * 50))), dat: [CLASE.paralela, 0.3, 0.6, 0.5] }), M.pos.splice(-31 * 13 * 3, 31 * 13 * 3, ...M.pos.slice(-31 * 13 * 3).map((c, i) => (i % 3 ? c : c + x - 0.02)))
}

// ---------- Brócoli ----------
const VERDE_COL = ['#3d6658', '#5e8a78', '#8cae9c']
// Hoja de la familia de la col: peciolo grueso, orilla ondulada y dos lobulitos sueltos en la base.
function hojaDeCol(M, r, o, az, { largo: L, ancho: W, sale, vence, nu, nv, lobulos = 1, tinte = 1, ondas = 1 }) {
  const P = [o], T = [], pe = 0.24, z = r(), f = r() * 6, giro = (r() - 0.5) * 0.6
  for (let i = 0; i <= nv; i++) { const t = i / nv, w = (sale + vence * pow(t, 1.35)) * RAD, a = az + giro * t, d = [cos(a) * sin(w), cos(w), sin(a) * sin(w)]; T.push([d, [-sin(a), 0, cos(a)], [-cos(a) * cos(w), sin(w), -sin(a) * cos(w)]]); if (i) P.push(suma(P[i - 1], d, L / nv)) }
  const ancho = (t) => (t < pe ? 0.035 + 0.03 * (1 - t / pe) : 0.035 + 0.965 * pow(sin(PI * mezcla(0.02, 0.93, pow((t - pe) / (1 - pe), 0.86))), 0.72))
  M.parche(nu, nv, (u, v) => {
    const i = round(v * nv), x = u * 2 - 1, w = W * 0.5 * ancho(v) * (1 + 0.07 * sin(v * 31 + f + x)), [d, s, n] = T[i], m = suave(pe, pe + 0.15, v), h = m * (abs(x) * w * 0.34 - x * x * w * 0.3 + ondas * 0.13 * W * x * x * sin(v * 17 + f + (x > 0 ? 2 : 0)) + 0.03 * W * sin(v * 34 + x * 5)) + (1 - m) * (x * x - 1) * w * -0.8
    return [0, 1, 2].map((k) => P[i][k] + s[k] * x * w + n[k] * h)
  }, { dat: [CLASE.hoja, 0.35, 0.25, z], col: (u, v) => { const x = abs(u * 2 - 1), nervio = (v < pe ? 1 : exp(-pow((x * ancho(v)) / 0.05, 2))) * (1 - 0.6 * v), c = funde(rampa(VERDE_COL, limita(0.15 + 0.35 * z + 0.35 * v + 0.2 * x)), '#b5cabf', 0.12 + 0.12 * sin(v * 9 + u * 7 + f)), q = funde(c, '#d6e0c4', limita(nervio)); return q.map((x, k) => x * tinte * (tinte > 0.7 ? 1 : [1.06, 1.02, 0.6][k])) } })
  if (lobulos) for (const s of [-1, 1]) for (const t of [0.12, 0.2]) {
    const i = round(t * nv), [d, l, n] = T[i], p = P[i], g = W * mezcla(0.15, 0.22, r()) * (t > 0.15 ? 1.15 : 0.75), e = unidad([0, 1, 2].map((k) => l[k] * s + d[k] * 0.45)), b = cruz(n, e), m = nv > 14 ? [6, 9] : [2, 3], c = funde(rampa(VERDE_COL, 0.4 + 0.3 * r()), '#b5cabf', 0.15)
    M.parche(...m, (u, v) => { const x = (u * 2 - 1) * 0.34 * g * pow(sin(PI * mezcla(0.06, 1, v)), 0.7); return [0, 1, 2].map((k) => p[k] + e[k] * g * v + b[k] * x + n[k] * (0.1 * g * sin(v * 5) + abs(x) * 0.3)) }, { dat: [CLASE.hoja, 0.35, 0.25, z], col: (u, v) => funde(c, '#d6e0c4', 0.8 * exp(-pow((u - 0.5) / 0.1, 2)) * (1 - v)).map((x) => x * tinte) })
  }
}
// Un botón cerrado: cinco caras bastan para que la cabeza se vea granulosa.
function boton(M, p, n, R, c, lados = 5) {
  const e = M.n, I = M.m.elements, x = normalDe(n), y = cruz(n, x), pon = (q, m) => { M.pos.push(...[0, 1, 2].map((k) => I[k] * q[0] + I[k + 4] * q[1] + I[k + 8] * q[2] + I[k + 12])); M.nor.push(...unidad([0, 1, 2].map((k) => I[k] * m[0] + I[k + 4] * m[1] + I[k + 8] * m[2]))); M.uv.push(0.5, 0.5); M.dat.push(CLASE.polen, 0.05, 0.3, 0.5); M.ver.push(M.verticilo) }
  pon(suma(p, n, R * 1.5), n); M.col.push(c[0] * 1.35, c[1] * 1.35, c[2] * 1.35)
  for (let i = 0; i < lados; i++) { const a = (i / lados) * TAU, d = [0, 1, 2].map((k) => x[k] * cos(a) + y[k] * sin(a)); pon(suma(p, d, R), suma(d, n, 0.35)); M.col.push(c[0] * 0.55, c[1] * 0.55, c[2] * 0.55); M.idx.push(e, e + 1 + i, e + 1 + ((i + 1) % lados)) }
}
const normalDe = (v) => unidad(cruz(v, abs(v[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]))
// La cabeza son decenas de ramitos, y cada ramito una cúpula llena de botones.
function cabeza(M, r, o, R, lod, bien) {
  const TONO = ['#35573a', '#4b7350', '#668a5c', '#5f6570'], n = [40, 30, 0][lod]
  if (lod > 1) return M.con(coloca(o, [0, 1, 0]), () => M.torno(9, 5, (v, a) => [R * 1.1 * sin(PI * mezcla(0.1, 1, v)) * (1 + 0.08 * sin(a * 5)), -R * 0.8 * cos(PI * mezcla(0.1, 1, v))], { col: (u, v) => rampa(['#7f9f6c', '#4b7350', '#5b7f56'], v), dat: [CLASE.polen, 0.05, 0.2, 0.5] }))
  M.con(coloca(o, [0, 1, 0]), () => M.torno(12, 6, (v) => [R * 0.84 * sin(PI * mezcla(0.16, 1, v)), -R * 0.66 * cos(PI * mezcla(0.16, 1, v))], { col: '#24402a', dat: [CLASE.polen, 0, 0.1, 0.5] }))
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, w = acosDe(1 - 1.25 * t), a = i * DORADO + 0.3 * r(), d = [cos(a) * sin(w), cos(w), sin(a) * sin(w)], g = R * mezcla(0.24, 0.3, r()) * (1 - 0.12 * t), c = [o[0] + d[0] * R * 0.92, o[1] + d[1] * R * 0.74, o[2] + d[2] * R * 0.92], e = unidad([d[0], d[1] * 1.25 + 0.16, d[2]]), tono = funde(rampa(TONO, limita(r() * 0.72)), '#8aa268', 0.25 * r()), x = normalDe(e), y = cruz(e, x)
    M.con(coloca(c, e, r() * 6), () => M.torno(bien ? 14 : lod ? 6 : 7, bien ? 7 : 3, (v) => [g * 1.02 * sin(PI * mezcla(0.12, 1, v) * 0.72 + PI * 0.28 * v), -g * 0.75 * cos(PI * mezcla(0.1, 1, v))], { col: (u, v) => funde(tono, '#9dba7c', 0.55 * (1 - v) * (1 - v)), dat: [CLASE.polen, 0.05, 0.15, 0.5] }))
    if (w > 0.95) M.tubo([[...suma(c, e, -g * 0.5), g * 0.42], [o[0] + d[0] * R * 0.3, o[1] - R * 0.72, o[2] + d[2] * R * 0.3, g * 0.34]], lod ? 3 : 5, { col: '#a3bd80', dat: FIBRA })
    if (lod) continue
    const m = bien ? 95 : 30
    for (let j = 0; j < m; j++) { const s = (j + 0.5) / m, q = acosDe(1 - 1.02 * s), b = j * DORADO + i, N = unidad([0, 1, 2].map((k) => e[k] * cos(q) + (x[k] * cos(b) + y[k] * sin(b)) * sin(q))), p = suma(c, N, g * (0.92 + 0.14 * r())); boton(M, p, N, g * (bien ? 0.115 : 0.19) * mezcla(0.8, 1.2, r()), funde(tono, r() < 0.12 ? '#6a5a7a' : '#7f9f5c', 0.35 * r()), 5) }
  }
}
const acosDe = (x) => Math.acos(limita(x, -1, 1))
function brocoli(M, r, lod) {
  const bien = calidad.fino === 1, h = 0.37, f = r() * 6, en = (t) => [0.02 * sin(t * 3 + f), h * t, 0.02 * cos(t * 3 + f) - 0.01], n = [21, 17, 12][lod], topes = bien && !lod && { alto: h + 0.17, tallo: 0.02, flor: 0.75 * (h + 0.085) + 0.085, piso: 0.012 }
  const S = []
  for (let i = 0; i <= (lod ? 3 : 14); i++) { const t = i / (lod ? 3 : 14); S.push([...en(t), mezcla(0.019, 0.029, t) * (1 + (lod ? 0 : 0.1 * pow(abs(sin(t * 22)), 5)))]) }
  M.tubo(S, bien ? 20 : [9, 5, 4][lod], { col: (u, v) => funde(rampa(['#9a9468', '#a9b886', '#a9c48a', '#b9cf9a'], v), '#7f7a52', 0.4 * pow(abs(sin(v * 22 + 3 * sin(u * TAU))), 8)).map((x) => x * (bien ? 1 : 0.62)), dat: [CLASE.tallo, 0.05, 0.4, 0.5] })
  for (let i = 0; i < n; i++) {
    // Abajo, hojas grandes y abiertas; junto a la cabeza, chicas y paradas.
    const t = i / (n - 1)
    cuida(M, topes, (j) => {
      const a = i * DORADO + (r() - 0.5) * 0.4 + j * 0.22, p = en(mezcla(bien ? 0.24 : 0.14, 0.86, pow(t, 0.8))), L = mezcla(0.48, 0.23, pow(t, 1.3)) * mezcla(0.88, 1.08, r()) * (1 - 0.045 * j), g = L * mezcla(0.56, 0.46, t) * [1, 1.06, 1.25][lod]
      M.brota(t * 0.4, 0, p, () => hojaDeCol(M, r, suma(p, [cos(a), 0, sin(a)], 0.022), a, { largo: L, ancho: g, sale: min(95, mezcla(50, 26, t) + (j % 3) * 11), vence: mezcla(58, 30, t) * mezcla(0.7, 1.3, r()), nu: bien ? 18 : [8, 4, 2][lod], nv: bien ? 30 : [20, 9, 4][lod], lobulos: !lod, tinte: mezcla(0.78, 1.12, r()) * (bien ? 1 : 0.46), ondas: mezcla(0.7, 1.3, r()) * (lod ? 0.7 : 1) }))
    })
  }
  M.brota(0.55, 0, en(1), () => cabeza(M, r, suma(en(1), [0, 1, 0], 0.085), 0.1, lod, bien))
}
// Dos estambres más cortos que los otros cuatro: así se reconoce a toda la familia de la col.
const estambreCorto = (M, q, r) => { const antes = M.verticilo; M.verticilo = 3; M.tubo([[0, 0, 0, 0.009], [0, 0.1, 0.01, 0.008], [0, 0.2, 0, 0.006]], 6, { col: '#e9e39a', dat: [CLASE.petalo, 0.5, 0.2, 0.5] }); M.tubo([[0, 0.17, 0, 0.007], [0, 0.19, 0, 0.018], [0, 0.26, -0.008, 0.018], [0, 0.29, -0.014, 0.006]], 7, { col: '#e6b93a', dat: [CLASE.polen, 0.1, 0.2, r()] }); M.verticilo = antes }
function silicua(M, f, r, corte, fino, partes) {
  const Y0 = -0.42, Y1 = 0.33, W = (y) => 0.042 * pow(limita((y - Y0) / 0.05), 0.5) * pow(limita((Y1 - y) / 0.05), 0.4) * (1 + 0.1 * cos(((y - Y0) / (Y1 - Y0)) * TAU * 11)), y = (v) => mezcla(Y0, Y1, v)
  M.parche(corte ? 16 : 30, 110, (u, v) => { const a = corte ? PI + u * PI : u * TAU, R = W(y(v)); return [cos(a) * R + 0.03 * sin(v * 2.6), y(v), sin(a) * R * 0.82] }, { cierra: !corte, voltea: true, dat: [CLASE.paralela, 0.25, 0.35, 0.5], col: (u, v) => { const a = corte ? PI + u * PI : u * TAU; return funde(rampa(f.piel, limita(0.3 + 0.5 * v + 0.2 * sin(u * 20))), '#6d7f46', 0.55 * pow(abs(cos(a)), 24)) } })
  const e = (v) => [0.03 * sin(v * 2.6), y(v)]
  // Pico de la punta: por ahí no hay semillas.
  M.tubo([[...e(0.97), 0, 0.026], [0.018, 0.4, 0, 0.019], [0.022, 0.48, 0, 0.011], [0.024, 0.5, 0, 0.013]], 12, { col: (u, v) => rampa(f.piel, 0.3 + 0.5 * v), dat: FIBRA })
  M.tubo([[0, Y0 + 0.02, 0, 0.03], [0, Y0 - 0.02, 0, 0.022], [-0.02, -0.6, 0, 0.016], [-0.06, -0.74, 0, 0.017]], 12, { col: '#9db27a', dat: FIBRA })
  if (!corte) return partes.push({ n: 'Valva: se desprende al secarse', p: [0.045, 0.05, 0.03] }, { n: 'Pico', p: [0.03, 0.44, 0.01] }, { n: 'Pedúnculo', p: [-0.03, -0.64, 0.012] })
  M.parche(4, 60, (u, v) => { const R = W(y(v)) * 0.96; return [(u * 2 - 1) * R + 0.03 * sin(v * 2.6), y(v), -0.004] }, { voltea: true, col: '#f0edd2', dat: [CLASE.petalo, 0.9, 0.5, 0.5] })
  for (const s of [-1, 1]) M.tubo([0, 0.25, 0.5, 0.75, 1].map((v) => [e(v)[0] + s * W(y(v)) * 0.97, y(v), 0, 0.0055]), 6, { col: '#a9b878', dat: FIBRA })
  for (let i = 0; i < 22; i++) { const v = (i + 0.8) / 22.8, s = i % 2 ? 1 : -1, q = e(v), x = q[0] + s * 0.017; M.tubo([[q[0] + s * 0.038, q[1] + 0.006, 0, 0.0025], [x, q[1], 0.006, 0.0025]], 4, { col: '#c9cf98', dat: FIBRA }); M.con(coloca([x, q[1], 0.006], [0, 1, 0], 0, 0.0145), () => M.esfera(1, 12, { col: rampa(['#3a271c', '#5f4330'], r()), dat: [CLASE.polen, 0, 0.5, r()] })) }
  partes.push({ n: 'Semillas redondas, en dos filas', p: [e(0.62)[0] + 0.017, y(0.62), 0.02] }, { n: 'Tabique delgado', p: [e(0.4)[0], y(0.385), 0] }, { n: 'Valva', p: [e(0.2)[0] - 0.042, y(0.2), -0.006] }, { n: 'Pico', p: [0.03, 0.44, 0.01] })
}

// ---------- Cacahuate ----------
const VERDE_MANI = [['#356a30', '#5b8f48'], ['#3f7a38', '#6fa05a'], ['#4f8a45', '#86ad76']]
// Hoja de cuatro hojitas: dos pares, sin hojita en la punta. Mide una unidad con su peciolo.
function hojaDeMani(M, r, col, lod, bien) {
  const pe = 0.46
  lod > 1 ? 0 : lod ? pelo(M, [0, 0, 0], [0, 1, 0], [1, 0, 0], 0.72, 0.014, rampa(['#9db36c'], 0), FIBRA) : M.tubo([[0, 0, 0, 0.016], [0, pe * 0.6, 0.02, 0.013], [0, 0.72, 0, 0.009]], bien ? 7 : 3, { col: '#9db36c', dat: FIBRA })
  for (const [y, g, k] of [[pe, 66, 0.34], [0.7, 44, 0.38]]) for (const s of [-1, 1]) {
    const a = s * g * RAD, L = k * mezcla(0.92, 1.1, r()), d = [sin(a), cos(a), mezcla(-0.12, 0.2, r())]
    if (lod) rombo(M, [0, y, 0], d, [cos(a), -sin(a), 0.1 * s], L, L * 0.33, rampa(col, r()), [CLASE.hoja, 0.6, 0.35, r()], 0.25)
    else M.con(coloca([0, y, 0], d), () => lamina(M, { largo: L, ancho: 0.64, beta: [0.72, 0.52], cae: 0.22, pliegue: 0.24, pasos: bien ? 12 : 4, cara: bien ? 6 : 2, varia: 0.05, col, trans: 0.7, brillo: 0.4 }, r, { fino: 1 }))
  }
  return M
}
// Cacahuate con su cintura y su red de costillas. Mide una unidad de alto.
const talleMani = (v) => 0.235 * pow(sin(PI * mezcla(0.002, 0.998, v)), 0.52) * (1 - 0.2 * exp(-pow((v - 0.5) / 0.13, 2))) * (1 + 0.06 * (0.5 - v))
function vainaMani(M, lados, pasos, medio) {
  const red = (a, v) => { const c = pow(abs(cos(a * 5)), 7), k = pow(abs(cos((v * 9 + 0.5 * floor((a / TAU) * 10 + 0.5)) * PI)), 7); return max(c, k * 0.8) }
  M.parche(medio ? lados >> 1 : lados, pasos, (u, v) => { const a = medio ? PI + u * PI : u * TAU, R = talleMani(v) * (0.95 + 0.055 * red(a, v)); return [cos(a) * R + 0.035 * sin(v * PI), v - 0.5, sin(a) * R * 0.95] }, { cierra: !medio, voltea: true, dat: [CLASE.seco, 0, 0.15, 0.5], col: (u, v) => { const a = medio ? PI + u * PI : u * TAU; return funde(rampa(['#8f6a3e', '#b99060', '#d2b07a', '#e0c594'], limita(0.15 + 0.7 * red(a, v) + 0.14 * sin(u * 37 + v * 19))), '#7a5a38', 0.25 * pow(abs(sin(v * 7 + u * 5)), 6)) } })
  return M
}
function frutoMani(M, f, r, corte, fino, partes) {
  vainaMani(M, round(150 * fino), round(110 * fino), corte)
  M.tubo([[0.0, 0.47, 0, 0.03], [0.01, 0.53, 0, 0.018], [0.04, 0.64, 0.01, 0.014], [0.05, 0.76, 0.02, 0.013]], 9, { col: '#8a5a6e', dat: FIBRA })
  if (!corte) return partes.push({ n: 'Cáscara con red de costillas', p: [0.25, -0.22, 0.05] }, { n: 'Cintura entre las dos semillas', p: [-0.14, 0.0, 0.1] }, { n: 'Clavito: lo unía a la planta', p: [0.045, 0.68, 0.03] })
  const X = (v) => 0.035 * sin(v * PI), cara = (k, k2, c, z) => M.parche(90, 3, (u, v) => { const g = u * 2, s = g < 1 ? 1 : -1, t = g < 1 ? g : 2 - g, w = mezcla(k, k2, v); return [X(t) + s * talleMani(t) * 0.97 * w, (t - 0.5) * mezcla(1, 0.93, (1 - w) * 8 > 1 ? 1 : (1 - w) * 8), z] }, { cierra: true, voltea: true, col: c, dat: [CLASE.seco, 0, 0.15, 0.5] })
  cara(1, 0.86, '#c49a63', 0.001)
  // Por dentro, una cama blanca y esponjosa.
  M.parche(40, 50, (u, v) => { const a = PI + u * PI, R = talleMani(mezcla(0.03, 0.97, v)) * 0.86; return [cos(a) * R + X(v), (v - 0.5) * 0.95, sin(a) * R * 0.9] }, { voltea: true, col: (u, v) => rampa(['#f0d596', '#fbe6b4', '#fff0c8'], limita(0.62 + 0.3 * sin(u * 15 + 2 * sin(v * 9)) * sin(v * 21))), dat: [CLASE.piel, 0.15, 0.1, 0.5] })
  for (const s of [1, -1]) {
    const o = [0.035, s * 0.222, 0.0]
    if (s > 0) M.con(coloca(o, [0.08, 1, 0], 0, [0.148, 0.19, 0.14]), () => M.torno(30, 20, (v) => [pow(sin(PI * limita(v)), 0.82) * (1.06 - 0.16 * v), -cos(PI * v)], { col: (u, v) => funde(rampa(['#8a3f2c', '#a5533c', '#bd6f54'], limita(0.3 + 0.5 * v)), '#7a3324', 0.4 * pow(abs(sin(u * 30 + 2 * sin(v * 6))), 10)), dat: [CLASE.piel, 0.05, 0.4, 0.5] }))
    else {
      // La otra semilla va abierta: se ven la cubierta roja, la reserva y la plantita.
      M.con(coloca(o, [-0.06, 1, 0], 0, [0.148, 0.19, 0.12]), () => {
        M.parche(30, 18, (u, v) => { const a = PI + u * PI, R = pow(sin(PI * limita(v)), 0.82); return [cos(a) * R, -cos(PI * v), sin(a) * R] }, { voltea: true, col: '#a5533c', dat: [CLASE.piel, 0.05, 0.4, 0.5] })
        for (const [k, c, z] of [[1, '#a5533c', 0.0], [0.93, '#f0e0bc', 0.02]]) M.parche(60, 6, (u, v) => { const a = u * TAU, q = 0.5 - 0.5 * cos(a), R = pow(max(0, sin(PI * q)), 0.82) * (a < PI ? 1 : -1); return [R * k * (1 - v), cos(PI * (1 - q)) * k * (1 - v) * -1, z + 0.1 * (k < 1 ? v * (1 - v) : 0)] }, { cierra: true, voltea: true, col: (u, v) => funde(c, '#fff6dc', k < 1 ? 0.5 * v : 0), dat: [CLASE.piel, 0.1, 0.35, 0.5] })
        M.tubo([[0, 0.88, 0.1, 0.05], [0, 0.7, 0.13, 0.075], [0, 0.52, 0.12, 0.05]], 10, { col: '#e3c887', dat: GRANO })
        for (const g of [-0.5, 0, 0.5]) M.con(coloca([0, 0.54, 0.13], [g, -1, 0.1]), () => lamina(M, { largo: 0.3, ancho: 0.42, beta: [0.7, 0.8], cae: 0, pasos: 8, cara: 4, varia: 0, col: ['#d9bf78', '#efdca4'], trans: 0.4 }, r))
      })
    }
  }
  partes.push({ n: 'Cáscara (vaina)', p: [X(0.3) + talleMani(0.3) * 0.93, -0.2, 0.004] }, { n: 'Semilla con su piel roja', p: [0.0, 0.24, 0.13] }, { n: 'Reserva de alimento', p: [0.1, -0.29, 0.02] }, { n: 'Plantita que va a crecer', p: [0.03, -0.12, 0.03] })
}
// La papilionada del motor con otro estandarte: amarillo y con rayas finas naranjas.
function florDeMani(M, r, abre, f) {
  const b = f.bandera, t = (g) => mezcla(14, g, abre) * RAD
  FLOR_RARA.papilionada(M, r, abre, { ...f, bandera: { ...b, largo: 0.002 } })
  const antes = M.verticilo
  M.verticilo = 2
  M.con(coloca([0, 0, 0.05], [0, cos(t(30)) * 0.6 + sin(t(b.abre)) * 0.7, cos(t(b.abre))]), () => lamina(M, { largo: b.largo, ancho: b.ancho, beta: [0.72, 0.5], muesca: 0.08, copa: 0.22, cae: -0.28, onda: 0.02, clase: CLASE.petalo, trans: 0.75, varia: 0, pasos: 30, cara: 44, pinta: (u, v) => funde(rampa([b.base, b.punta, '#fbdc55'], limita(v * 1.3)), '#c8501a', 0.85 * pow(abs(cos(u * 12.5)), 5) * suave(0.03, 0.14, v) * suave(0.88, 0.5, v + 0.25 * abs(u))) }, r, { fino: 1 }))
  M.verticilo = antes
}
function cacahuate(M, r, lod) {
  const bien = calidad.fino === 1, B = [0, 1, 2].map((k) => una(`hojaM${lod}${k}`, (G) => oscuro(hojaDeMani(G, semilla(k * 9 + 4), VERDE_MANI[k], lod, bien), bien ? 1 : 0.64)))
  const F = una('florM' + lod, (G) => { const c = rampa(['#f8cf35'], 0), o = rampa(['#f0b02c'], 0), d = [CLASE.petalo, 0.7, 0.25, 0.5]; if (lod) return rombo(G, [0, 0, 0], [0, 0.85, 0.5], [1, 0, 0], 1, 0.55, c, d, -0.2), G; G.con(mira([0, 0, 0], [0, 0.95, 0.32], 1), () => lamina(G, { largo: 0.85, ancho: 1.3, beta: [0.62, 0.45], cae: -0.2, copa: -0.1, muesca: 0.1, pasos: bien ? 10 : 4, cara: bien ? 22 : 2, varia: 0, clase: CLASE.petalo, trans: 0.75, pinta: (u, v) => funde(c, '#cf5f1e', bien ? 0.8 * pow(abs(cos(u * 11)), 6) * suave(0.85, 0.3, v) : 0.3 * (1 - v) * (1 - v)) }, r, { fino: 1 })); for (const s of [-1, 1]) rombo(G, [0, 0, 0.04], [s * 0.35, 0.25, 1], [0, 1, 0], 0.55, 0.2, o, d, 0.4) })
  const nb = [12, 9, 6][lod], alto = 0.37
  // Un tallo al centro, parado; los demás se acuestan alrededor y levantan la punta.
  const T = Array.from({ length: nb }, (_, i) => {
    const centro = i === 0, a = i * DORADO + r() * 0.5, L = centro ? 0.25 : mezcla(0.2, 0.32, r()) * (bien ? 1 - 0.22 * max(0, cos(a)) : 1), m = 8, P = []
    for (let j = 0; j <= m; j++) { const t = j / m; P.push(centro ? [0.02 * sin(t * 4), L * t, 0.02 * cos(t * 3)] : [cos(a + 0.3 * t) * L * sin(t * 1.35), 0.015 + 0.03 * sin(t * 3) + 0.16 * pow(t, 2.2), sin(a + 0.3 * t) * L * sin(t * 1.35)]) }
    return { centro, a, m, P }
  })
  // En la lámina, una flor sale junto a la punta del tallo de la derecha, y las hojas le dejan su lugar.
  let topes
  if (bien && !lod) {
    const t = T.reduce((x, y) => (letrero.flor(...y.P[7]) > letrero.flor(...x.P[7]) ? y : x)), p = t.P[7], o = suma(p, [0.035, 0.04, 0.035])
    topes = { alto, tallo: max(...T.flatMap((x) => x.P.map((q) => letrero.tallo(...q, alto)))), flor: letrero.flor(...o) - 0.002, piso: 0.004 }
    M.brota('flor', 0.1, p, () => { M.tubo([[...p, 0.0014], [...o, 0.0011]], 6, { col: '#c9c48a', dat: FIBRA }); M.pega(F, coloca(o, [0.2, 1, 0.4], 0.3, 0.021)) })
  }
  for (const [i, { centro, a, m, P }] of T.entries()) {
    M.tubo(P.filter((_, j) => !lod || !(j % 4)).map((p, j, l) => [...p, mezcla(0.0044, 0.002, j / l.length) * [1, 1.2, 1.5][lod]]), bien ? 9 : [5, 3, 3][lod], { col: (u, v) => rampa(['#8f6f5a', '#8fa05a', '#9db36c'], v), dat: FIBRA })
    for (let j = 1; j <= m; j++) for (let q = 0; q < (lod > 1 ? 1 : j < m ? 1 : 2); q++) {
      if (lod > 1 && j % 2) continue
      const p = P[j], c = floor(r() * 3), ti = mezcla(0.82, 1.14, r())
      cuida(M, topes, (x) => { const b = a + (centro ? j * DORADO : (j % 2 ? 1 : -1) * mezcla(0.5, 1.5, r())) + x * 0.3, k = mezcla(0.115, 0.15, r()) * (j === m && q ? 0.6 : 1) * [1, 1.08, 1.7][lod] * (1 - 0.03 * x), e = [cos(b), mezcla(0.5, 1.6, r()) * (1 - 0.05 * x), sin(b)]; M.brota(mezcla(0.05, 0.8, j / m), 0, p, () => M.pega(B[c], mira(p, e, k), ti)) })
    }
    if (lod < 2) for (let j = 0; j < (lod ? 1 : 2); j++) { const p = P[2 + j], b = a + (r() - 0.5) * 2, o = [p[0] + cos(b) * 0.035, p[1] + mezcla(0.035, 0.06, r()), p[2] + sin(b) * 0.035]; M.brota('flor', r() * 0.8, p, () => { if (!lod) M.tubo([[...p, 0.0012], [...o, 0.001]], 3, { col: '#c9c48a', dat: FIBRA }); M.pega(F, coloca(o, [cos(b) * 0.3, 1, sin(b) * 0.3], r() * 6, [0.019, 0.024][lod])) }) }
    // El clavito baja desde donde estuvo la flor y se entierra.
    if (!lod && i) for (const t of [2, 3]) { const p = P[t], b = a + (t - 2.5) * 1.4, q = [p[0] + cos(b) * 0.03, 0, p[2] + sin(b) * 0.03], z = mezcla(0.5, 0.85, r()); for (const x of ['flor', 'fruto']) M.brota(x, x === 'flor' ? z : z * 0.1, p, () => M.tubo([[...p, 0.0016], [(p[0] + q[0]) / 2 + cos(b) * 0.012, p[1] * 0.75, (p[2] + q[2]) / 2 + sin(b) * 0.012, 0.0016], [q[0], -0.02, q[2], 0.0015]], bien ? 6 : 3, { col: '#8a5a6e', dat: FIBRA })) }
  }
  // En la lámina el suelo está cortado: ahí se ven los cacahuates bajo la tierra.
  if (bien && !lod) for (let i = 0; i < 9; i++) {
    const x = mezcla(-0.19, 0.19, (i + 0.5) / 9), y = -mezcla(0.045, 0.1, (i * 0.618) % 1), z = 0.014 + 0.01 * r(), k = mezcla(0.034, 0.042, r()), d = unidad([(r() - 0.5) * 1.6 + (i % 2 ? 0.7 : -0.7), 0.7, 0.1]), q = suma([x, y, z], d, k * 0.52)
    M.brota('fruto', r() * 0.6, q, () => { M.pega(una('vainaM', (G) => vainaMani(G, 50, 36)), coloca([x, y, z], d, r() * 6, k)); M.tubo([[x * 0.7, 0.03, 0.0, 0.0016], [x * 0.85 + 0.01, -0.01, z, 0.0016], [...q, 0.0016]], 6, { col: '#8a5a6e', dat: FIBRA }) })
  }
}

// ---------- Láminas de hoja de los pastos: limbo, lígula y vaina sobre su tallo ----------
function hojaDePasto(M, r, { ancho, col, vaina, nervio, aurículas, ligula, colLigula = '#f3f0dc', borde }) {
  const g = ancho * 0.62, top = 0.1
  // Nudo y tallo adentro de la vaina.
  M.tubo([[0, -0.3, 0, g * 0.72], [0, -0.245, 0, g * 0.72], [0, -0.225, 0, g * 0.98], [0, -0.2, 0, g * 0.98], [0, -0.185, 0, g * 0.8]], 16, { col: (u, v) => rampa([vaina[0], vaina[1], funde(vaina[0], '#4a3a1c', 0.5), vaina[1]], v), dat: FIBRA })
  M.tubo([[0, -0.19, 0, g * 0.66], [0, 0.1, 0, g * 0.6], [0.004, 0.34, 0, g * 0.52]], 14, { col: (u, v) => rampa(vaina, 0.4 + 0.5 * v), dat: FIBRA })
  M.parche(26, 10, (u, v) => { const a = mezcla(0.12, TAU - 0.12, u) + PI * 0.5, R = g * mezcla(0.9, 0.78, v) * (1 + 0.02 * cos(u * 90)); return [cos(a + PI) * R, mezcla(-0.2, top, v), sin(a + PI) * R] }, { col: (u, v) => rampa(vaina, limita(0.25 + 0.6 * v + 0.12 * cos(u * 90))), dat: [CLASE.paralela, 0.4, 0.4, 0.5], voltea: true })
  // El limbo se abre hacia la derecha y se vence.
  const P = [], n = 40
  let p = [0, top, 0.0]
  for (let i = 0; i <= n; i++) { const t = i / n, w = mezcla(16, 92, pow(t, 1.5)) * RAD; P.push([p, w]); p = [p[0] + (sin(w) / n) * 0.96, p[1] + (cos(w) / n) * 0.96, p[2] + 0.1 / n] }
  M.parche(10, n, (u, v) => {
    const i = round(v * n), [q, w] = P[i], x = u * 2 - 1, W = ancho * 0.5 * min(1, 0.82 + v * 1.4) * pow(1 - pow(v, 3.2), 0.9), gi = 1.22 - 0.45 * v + 0.2 * sin(v * 6), ond = (borde ?? 0.05) * ancho * sin(v * 21 + x) * abs(x), s = [cos(w) * sin(gi), -sin(w) * sin(gi), cos(gi)]
    const nn = [-cos(w) * cos(gi), sin(w) * cos(gi), sin(gi)]
    return [0, 1, 2].map((k) => q[k] + s[k] * x * W + nn[k] * (-abs(x) * W * 0.28 + ond))
  }, { voltea: true, dat: [CLASE.paralela, 0.6, 0.45, 0.4], col: (u, v) => { const m = abs(u - 0.5); return funde(rampa(col, limita(0.15 + 0.75 * v)), nervio, m < 0.06 ? 0.75 : 0) } })
  for (const s of ligula) M.con(coloca([g * 0.25, top - 0.008, s * g * 0.45], [0.12, 1, s * 0.16], PI * 0.5), () => lamina(M, { largo: ligula.alto, ancho: ligula.ancho, beta: [0.35, ligula.length > 1 ? 1 : 0.35], cae: 0.06, copa: 0.5, pasos: 10, cara: 6, varia: 0.02, clase: CLASE.paralela, trans: 0.95, col: [colLigula, '#fffdf2'] }, r))
  for (const s of aurículas ? [-1, 1] : []) M.tubo([[g * 0.55, top, s * g * 0.55, 0.005], [g * 0.2, top + 0.004, s * g * 1.0, 0.0065], [-g * 0.5, top - 0.004, s * g * 0.95, 0.005], [-g * 0.85, top - 0.014, s * g * 0.5, 0.0018]], 7, { col: aurículas, dat: FIBRA })
}

export default {
  formas: {
    trigo: campo(0.9, 13227, { n: 8, radio: 0.27, ancho: 0.72, abre: 4, sombra: 0.8 }, trigo, { fructifica: true, rigidez: 0.05 }),
    arroz: campo(0.95, 5371, { n: 3, radio: 0.16, ancho: 1, abre: 5, sombra: 0.75 }, arroz, { fructifica: true, rigidez: 0.05, aire: 0.5 }),
    cana: { alto: 4, semilla: 311, rigidez: 0.035, detalle: 1, aire: 1.1, hoja: {}, cuerpo: cana },
    vid: {
      alto: 2.05, semilla: 313, rigidez: 0.012, detalle: 2, aire: 1.5, tronco: { radio: 0.04, punta: 0.1 },
      // El motor reparte varas en un círculo; la espaldera es una pared. Pide el radio una vez por lado y recibe uno largo y uno corto.
      varas: { n: 30, get radio() { return (this.lado2 = !this.lado2) ? 1.02 : 0.1 }, abre: 7, arco: 0.25, corta: 0.76, punta: 0.1, tramos: 9, tuerce: 0.5 },
      // En el jardín cada hoja mide pocos puntos: sin nervios pintados se distingue mejor una de otra.
      hoja: { tipo: 'palmeada', largo: 0.1, polar: { contorno: HOJA_VID.contorno }, clase: CLASE.petalo, col: VERDE_VID, trans: 0.7, brillo: 0.3, peciolo: 0.45, cae: 0.5, onda: 0.05, nervio: '#a8a860' },
      ramita: { hojas: 7, talla: 0.39, laterales: 0, sub: 0, madera: '#8f6a42', grueso: 0.009, fondo: 0.5, tuerce: 0.7, fino: 0.7 },
      follaje: { justo: true, carta: 0.33, cada: 0.17, madera: 0.0235, max: 700, cuelga: 0.24, afuera: 0, sube: 0, revuelto: 0.95, sombra: 0.5 },
      relieve: 0.25, caduca: true, otono: ['#e0b43c', '#b0462e'], cuerpo: vid,
    },
    sandia: { alto: 0.32, semilla: 317, rigidez: 0.01, detalle: 2.2, aire: 1.3, hoja: {}, cuerpo: sandia },
    cebolla: campo(0.45, 4742, { n: 4, radio: 0.19, ancho: 1, abre: 4, sombra: 0.5 }, cebolla, { florece: false, detalle: 2.2, rigidez: 0.03, aire: 0.4 }),
    brocoli: { alto: 0.62, semilla: 331, rigidez: 0.008, detalle: 2, aire: 0.52, hoja: {}, cuerpo: brocoli },
    cacahuate: { alto: 0.38, semilla: 337, rigidez: 0.015, detalle: 2, aire: 0.36, hoja: {}, cuerpo: cacahuate },
  },
  flores: {
    trigo: { especial: 'espiguillaDePasto', estambres: 3, antera: 0.25, polen: '#dcc558', gluma: [0.62, 0.34, 26], lema: [0.86, 0.34, 15], arista: 0.62, estigma: 0.42, colEstigma: ['#f2efdc', '#ffffff'], tallo: '#8fae5c', colGluma: ['#6f8f48', '#a3b873', '#d5d9a0'], colLema: ['#7d9c50', '#a9bf78', '#cfd99c'], colPalea: ['#c3d196', '#e4eac0'] },
    arroz: { especial: 'espiguillaDePasto', estambres: 6, antera: 0.2, alza: 0.34, polen: '#ead98a', gluma: [0.2, 0.1, 40], lema: [0.84, 0.36, 21], costillas: 5, vello: 1, estigma: 0.36, colEstigma: ['#f3f0e4', '#ffffff'], tallo: '#a9c07a', colGluma: ['#a9c07a', '#dfe6b4'], colLema: ['#7fa04c', '#a9c07a', '#d5dc9c'], colPalea: ['#8aa955', '#b6c884', '#dbe2a8'] },
    cana: { especial: 'espiguillaDePasto', estambres: 3, antera: 0.22, alza: 0.16, polen: '#a8567a', seda: 1.25, gluma: [0.68, 0.24, 24], lema: [0.55, 0.2, 14], estigma: 0.38, colEstigma: ['#8c2f52', '#b85a7c'], tallo: '#a5a86a', colGluma: ['#8f8a5a', '#b99a88', '#d9c4b8'], colLema: ['#e9e4cc', '#f6f2e4'], colPalea: ['#f1eddc', '#fbf9f0'] },
    vid: { especial: 'florDeVid' },
    sandia: { especial: 'floresDeSandia' },
    cebolla: { pie: { largo: 0.7, grueso: 0.016, col: '#9db88a' }, petalos: { n: 3, vueltas: 2, largo: 0.46, ancho: 0.42, beta: [0.72, 0.85], abre: [66, 72], radio: 0.045, cae: 0.12, copa: 0.25, pasos: 16, cara: 9, pinta: (u, v, z) => funde(rampa(['#e9eddc', '#fbfbf6', '#ffffff'], v), '#7fa05e', 0.85 * exp(-pow(u / 0.13, 2)) * suave(1.02, 0.7, v)) }, estambres: { n: 6, largo: 0.5, abre: 38, radio: 0.06, curva: 0.05, grueso: 0.011, col: '#f4f5e6', antera: { largo: 0.07, grueso: 0.02, col: '#c9b95a', cruza: true } }, pistilo: { sube: 0.02, ovario: { r: 0.1, alto: 0.15, col: '#8fae62' }, largo: 0.24, grueso: 0.01, col: '#eef0da', estigma: { talla: 0.014, col: '#f4f2dc' } } },
    brocoli: { pie: { largo: 0.7, grueso: 0.017, col: '#8fae78' }, sepalos: { n: 4, giro: 45, largo: 0.24, ancho: 0.3, beta: [0.5, 0.8], col: ['#a3b85c', '#cfd678'], abre: 34, radio: 0.05, cae: -0.1, copa: 0.3, pasos: 8, cara: 4 }, petalos: [{ n: 4, largo: 0.5, ancho: 0.62, beta: [1.15, 0.5], abre: 64, radio: 0.04, cae: 0.28, pasos: 18, cara: 10, onda: 0.02, pinta: pinta({ base: '#dcdc86', punta: '#f6da46', veta: 0.16 }) }, { n: 2, giro: 45, forma: estambreCorto, abre: 34, cierra: 8, radio: 0.05 }], estambres: { n: 4, largo: 0.34, abre: 13, giro: 0, radio: 0.045, curva: 0.06, grueso: 0.009, col: '#e9e39a', antera: { largo: 0.1, grueso: 0.018, col: '#e6b93a' } }, pistilo: { sube: 0.0, ovario: { r: 0.03, alto: 0.24, col: '#8fb05a' }, largo: 0.06, grueso: 0.018, col: '#a3bd68', estigma: { talla: 0.028, col: '#dfe09a' } } },
    cacahuate: { especial: 'florDeMani', caliz: '#9db36c', bandera: { largo: 0.52, ancho: 1.16, base: '#f0b52c', punta: '#f7d03c', veta: 0, abre: 60 }, alas: { largo: 0.36, ancho: 0.72, base: '#f0b42c', punta: '#f8d84e' }, quilla: '#f3e6a8' },
  },
  florRara: { espiguillaDePasto, florDeVid, floresDeSandia, florDeMani },
  frutos: {
    trigo: { especial: 'vaina', propia: granoTrigo, tipo: 'Cariópside', talla: 0.0065, w: 0.52, e: 0.72, hombro: -0.1, n: 2, hondo: 0.001, piel: ['#a0753c', '#bf9152', '#d6b27a'], dat: GRANO, corte: 'largo', rabo: 0, capas: [['Salvado: su cáscara', 1, '#a5723a'], ['Aleurona: guarda proteína', 0.94, '#e0bd7e'], ['Endospermo: la harina', 0.88, ['#ead9b0', '#f6efdc']], ['Germen: la futura planta', { x: 0.1, y: -0.33, a: 0.065, b: 0.11 }, '#d9a93c']] },
    arroz: { especial: 'vaina', propia: granoArroz, tipo: 'Cariópside', talla: 0.0085, piel: ['#a87f36', '#c9a04c', '#dfc07a'], corte: 'largo' },
    cana: { especial: 'vaina', propia: granoCana, tipo: 'Cariópside', talla: 0.005, w: 0.56, e: 0.7, piel: ['#7d5a30', '#a57c48', '#bf9a62'], dat: GRANO, corte: 'largo', capas: [['Cáscara', 1, '#8a6436'], ['Reserva de alimento', 0.9, ['#ead9b4', '#f6efdc']], ['Germen', { x: 0.1, y: -0.28, a: 0.09, b: 0.15 }, '#d3ac58']] },
    vid: { tipo: 'Baya', talla: 0.018, w: 0.92, e: 0.92, hombro: 0.06, piel: (u, v) => funde(rampa(['#2b1d39', '#45305a', '#5d3a5c'], limita(0.3 + 0.5 * v)), '#8a8fa8', limita(0.3 + 0.28 * sin(u * 17 + 2 * sin(v * 9)) * sin(v * 8 + u * 5) + 0.18 * v)), dat: [CLASE.piel, 0.12, 0.55, 0.5], corte: 'largo', capas: [['Piel cubierta de cera', 1, '#46305a'], ['Pulpa jugosa', 0.955, ['#b3c07a', '#dbe0ac']], ['Cámaras de las semillas', { x: 0, y: -0.02, a: 0.2, b: 0.27 }, ['#c9cf95', '#e6e8c4']]], semillas: { en: [[-0.085, -0.03], [0.085, 0.0]], a: 0.058, b: 0.14, sale: 0.05, gira: -1.2, col: '#7d5a35' }, rabo: 0.045 },
    sandia: { especial: 'vaina', propia: frutoSandia, tipo: 'Pepónide', talla: 0.34, corte: 'ancho' },
    cebolla: { tipo: 'Cápsula', talla: 0.005, n: 3, hondo: 0.3, w: 1.05, e: 0.66, hunde: 0.16, piel: (u, v) => funde(rampa(['#a8a07c', '#c9c6b4', '#dcd8c2'], limita(v + 0.12 * sin(u * 60))), '#7f7550', 0.5 * pow(1 - abs(sin(u * PI * 3)), 7)), dat: [CLASE.seco, 0.2, 0.2, 0.5], corte: 'ancho', gajos: 3, capas: [['Cáscara seca', 1, '#b9b28e'], ['3 cámaras', 0.9, ['#efe9d2', '#ded6b8']]], pared: '#b5ab84', centro: 0.12, ancha: 0.09, semillas: { gajo: 1, r: [0.56, 0.56], a: 0.1, b: 0.13, sale: 0.09, col: '#17151a' }, rabo: 0.03, colgante: 0.3 },
    brocoli: { especial: 'vaina', propia: silicua, tipo: 'Silicua', talla: 0.07, corte: 'largo', piel: ['#7f985c', '#8da66a', '#a9bb7e'] },
    cacahuate: { especial: 'vaina', propia: frutoMani, tipo: 'Legumbre', talla: 0.042, corte: 'largo' },
  },
  hojas: {
    trigo: { t: 'paralela', real: 0.24, dibuja: (M, r) => hojaDePasto(M, r, { ancho: 0.075, col: VERDE_TRIGO, vaina: ['#5f8a3f', '#9ab86c'], nervio: '#a9c284', aurículas: '#dfe6b8', ligula: Object.assign([0], { alto: 0.035, ancho: 1.5 }) }), puntos: [['Limbo: atrapa la luz', 0.3, 0.72], ['Aurículas: dos ganchitos que abrazan al tallo', 0.03, 0.1], ['Vaina: envuelve al tallo', -0.03, -0.05], ['Nudo', -0.03, -0.215]] },
    arroz: { t: 'paralela', real: 0.42, dibuja: (M, r) => hojaDePasto(M, r, { ancho: 0.05, col: VERDE_ARROZ, vaina: ['#6f9a40', '#a5c272'], nervio: '#b5cd8a', aurículas: '#eef0d4', ligula: Object.assign([-1, 1], { alto: 0.12, ancho: 0.15 }) }), puntos: [['Limbo áspero: atrapa la luz', 0.3, 0.72], ['Lígula larga, blanca y partida en dos', 0.01, 0.19], ['Vaina: envuelve al tallo', -0.02, -0.05], ['Nudo', -0.02, -0.215]] },
    cana: { t: 'paralela', real: 1.5, dibuja: (M, r) => hojaDePasto(M, r, { ancho: 0.062, col: VERDE_CANA, vaina: ['#7f9a4c', '#b5c47c'], nervio: '#e6ebc8', ligula: Object.assign([0], { alto: 0.012, ancho: 4 }) }), puntos: [['Orilla con filo: corta', 0.47, 0.83], ['Nervio central claro y grueso', 0.24, 0.62], ['Vaina: abraza a la caña', -0.025, -0.05], ['Nudo', -0.025, -0.215]] },
    vid: { t: 'palmeada', real: 0.16, h: { tipo: 'palmeada', largo: 1, polar: HOJA_VID, cae: 0.18, varia: 0, onda: 0.045, col: ['#3f6b2c', '#7ba04c'], trans: 0.8, brillo: 0.35, peciolo: 0.62, nervio: '#a9a862' } },
    sandia: { t: 'palmeada', real: 0.17, h: { tipo: 'palmeada', largo: 1, polar: HOJA_SANDIA, cae: 0.14, varia: 0, onda: 0.03, col: ['#446f3c', '#82a86e'], trans: 0.6, brillo: 0.15, peciolo: 0.5, nervio: '#b3c98e' } },
    cebolla: { t: 'paralela', real: 0.4, dibuja: hojaDeCebolla, puntos: [['Punta', -0.085, 1.0], ['Capa de cera', -0.16, 0.7], ['Hueca, como un popote', 0.18, 0.7], ['Su base engorda y forma el bulbo', -0.16, 0.0]] },
    brocoli: { t: 'simple', real: 0.4, dibuja: (M, r) => M.con(coloca([0, 0, 0], [0, 1, 0], PI * 0.5), () => hojaDeCol(M, r, [0, 0, 0], PI, { largo: 1, ancho: 0.56, sale: -6, vence: 26, nu: 40, nv: 70, ondas: 0.6 })), puntos: [['Nervio central grueso', 0, 0.55], ['Orilla ondulada', 0.24, 0.62], ['Capa de cera: el agua resbala', -0.13, 0.7], ['Lobulitos sueltos', 0.1, 0.2], ['Pecíolo: la une al tallo', 0, 0.06]] },
    cacahuate: { t: 'compuesta', real: 0.1, h: { tipo: 'pinnada', largo: 0.5, foliolos: 2, par: true, folio: { largo: 0.86, ancho: 0.62, beta: [0.7, 0.52], cara: 8, pasos: 20, cae: 0.1 }, abre: 56, col: ['#3f7a38', '#7da866'], trans: 0.75, brillo: 0.35, peciolo: 1.1, grueso: 0.024, nervio: '#a3b870', cae: 0.1 }, puntos: [['Hojita ovalada', 0.3, 0.98], ['Dos pares: sin hojita en la punta', 0, 1.02], ['Nervio central', -0.16, 0.9], ['Pecíolo largo', 0, 0.28]] },
  },
  anchoFlor: { trigo: 0.011, arroz: 0.009, cana: 0.005, vid: 0.005, sandia: 0.07, cebolla: 0.008, brocoli: 0.02, cacahuate: 0.014 },
  diceRaiz: { vid: ['Raíces extendidas', 'Más de la mitad está en los primeros 60 centímetros de suelo. Otras bajan mucho más: algunas llegan a 6 metros.'] },
  diceHoja: { sandia: ['Hoja lobulada', 'Tiene lóbulos a los dos lados del nervio central, y cada lóbulo se vuelve a recortar.'] },
  partesFlor: {
    trigo: { 0: ['Raquis', 'La espiguilla va pegada a este eje.'], 1: ['Glumas', 'Dos hojitas que cubren la espiguilla antes de abrir.'], 2: ['Lema con su barba, y pálea', 'Dos cáscaras encierran cada flor. La barba larga termina la de afuera. No hay pétalos.'], 3: ['Androceo: 3 estambres', 'Sus anteras cuelgan y sueltan polen en unos minutos.'], 4: ['Gineceo', 'Un ovario con dos plumas que atrapan el polen. Será un solo grano.'] },
    arroz: { 1: ['Glumas vacías', 'Dos escamas muy chicas, en la base.'], 2: ['Lema y pálea', 'Dos tapas con pelitos que se abren cerca de una hora. Después se cierran y quedan como cascarilla.'], 3: ['Androceo: 6 estambres', 'El trigo tiene tres; el arroz, seis.'], 4: ['Gineceo', 'Un ovario con dos plumas blancas que atrapan el polen.'] },
    cana: { 1: ['Glumas y pelos de seda', 'Los pelos hacen brillar el penacho y después llevan la semilla por el aire.'], 2: ['Lemas', 'Escamas delgadas, casi transparentes.'], 3: ['Androceo: 3 estambres', 'Cuelgan y el viento se lleva su polen.'], 4: ['Gineceo', 'Un ovario con dos plumas moradas que atrapan el polen.'] },
    vid: { 1: ['Cáliz', 'Muy chico: apenas un borde con cinco ondas.'], 2: ['Gorrito: 5 pétalos unidos', 'Se suelta desde abajo y cae entero. Después quedan al aire los estambres.'], 3: ['Androceo: 5 estambres', 'Uno frente a cada pétalo. En la base hay glándulas amarillas.'], 4: ['Gineceo', 'Parece una botella. Su ovario será la uva.'] },
    sandia: { 1: ['Cáliz: 5 sépalos', 'Hojitas angostas y peludas que protegieron al botón.'], 2: ['Corola: 5 pétalos unidos', 'Abre temprano y se cierra por la tarde.'], 3: ['Flor macho: 3 estambres', 'Gordos y con las anteras dobladas. Da polen, pero nunca un fruto.'], 4: ['Flor hembra: el ovario', 'La bolita con pelos es una sandía diminuta. Crece si llegan suficientes abejas.'] },
    brocoli: { 3: ['Androceo: 6 estambres', 'Cuatro largos y dos cortos. Así son en casi toda la familia de la col.'], 4: ['Gineceo', 'Un ovario largo y delgado: será la vaina con semillas.'] },
    cacahuate: { 0: ['Tubo muy largo y delgado', 'Parece tallito, pero es parte del cáliz. El ovario queda hasta abajo, junto al tallo.'], 2: ['Corola: estandarte, alas y quilla', 'Las rayas naranjas le enseñan a la abeja por dónde entrar.'] },
  },
  mira: { trigo: 6, arroz: 6, cana: 6, vid: 12, sandia: 22, cebolla: 42, brocoli: 36 },
  deFrente: ['cacahuate'],
  tallos: { trigo: { ...H(46, '#e3e9b6', '#86a857'), hueco: 0.6, dice: ['No tiene anillos', 'Casi ninguna monocotiledónea engorda año con año. Aquí los tubitos van en la pared, junto a la orilla, y el centro queda hueco. No hay anillos de madera que contar.'] }, arroz: { ...H(52, '#e6edbe', '#8fae5c'), hueco: 0.5, dice: ['No tiene anillos', 'Casi ninguna monocotiledónea engorda año con año. Sus tubitos van en la pared: chicos por fuera y grandes por dentro. El centro es hueco y no hay anillos que contar.'] }, cana: H(330, '#f6f2df', '#a3a04c'), vid: { ...A('#e6d3aa', '#b28d5c', '#a67a50', 0.4, 16, 0.8), quien: 'planta', rot: { 3: 'Duramen: sostiene el tronco' }, dice: ['Lee los anillos', 'Cada año la vid añade una capa de madera debajo de la corteza. En un año muy seco, la capa sale más angosta.'] }, sandia: { ...C(10, '#dfeabc', '#8aa562', 0, 0.66, 5), doble: true }, cebolla: { ...H(64, '#ecf0d4', '#8fb3a0'), hueco: 0.64, dice: ['El tallo de la flor', 'Este tallo sostiene la flor del segundo año y es hueco, sin anillos de madera. El del bulbo es otro: un disco de unos milímetros, junto a las raíces.'] }, brocoli: C(28, '#e6eecb', '#a3bf88', 0, 0.74), cacahuate: C(14, '#dfe9ba', '#8fa65a', 0.28, 0.66) },
  tonoHoja: { trigo: '#7d9a4e', arroz: '#86a851', sandia: '#6b9054', cebolla: '#6f9579', brocoli: '#64897a', cacahuate: '#578a47' },
}

import { CLASE, DORADO, PI, RAD, TAU, abs, coloca, cos, cruz, exp, floor, funde, limita, max, mezcla, min, normalA, pow, rampa, resta, round, semilla, sin, sqrt, suave, suma, unidad, Malla } from '../vivo/base.js'
import { lamina, tallo } from '../vivo/piezas.js'
import { pinta } from '../vivo/flor.js'
import { A, C, H } from '../tocon.js'

// Plantas del desierto: cuerpos completos, con sus espinas, pelos y pencas. Medidas en metros.
// ---------- Piezas baratas que se repiten por miles ----------
const PUA = [CLASE.piel, 0.45, 0.6, 0.5]
// Espina: pirámide de tres caras de a hasta b. Con m se dobla a la mitad.
function pua(M, a, b, g, c0, c1, m, dat = PUA) {
  const e = M.m.elements, k = M.n, d = unidad(resta(m || b, a)), N = normalA(d), B = cruz(d, N), anillos = m ? [[a, g, 0], [m, g * 0.72, 0.5]] : [[a, g, 0]]
  const mete = (p, n, u, v) => {
    const c = funde(c0, c1, v)
    M.pos.push(e[0] * p[0] + e[4] * p[1] + e[8] * p[2] + e[12], e[1] * p[0] + e[5] * p[1] + e[9] * p[2] + e[13], e[2] * p[0] + e[6] * p[1] + e[10] * p[2] + e[14])
    M.nor.push(...unidad([e[0] * n[0] + e[4] * n[1] + e[8] * n[2], e[1] * n[0] + e[5] * n[1] + e[9] * n[2], e[2] * n[0] + e[6] * n[1] + e[10] * n[2]]))
    M.uv.push(u, v); M.col.push(...c); M.dat.push(...dat); M.ver.push(M.verticilo)
  }
  for (const [p, q, v] of anillos) for (let i = 0; i < 3; i++) { const t = (i / 3) * TAU, o = suma(N.map((x) => x * cos(t)), B, sin(t)); mete(suma(p, o, q), o, i / 3, v) }
  mete(b, unidad(suma(d, [0, 1, 0], 0.6)), 0.5, 1)
  const u = k + anillos.length * 3
  if (m) for (let i = 0; i < 3; i++) { const j = (i + 1) % 3; M.idx.push(k + i, k + j, k + 3 + i, k + j, k + 3 + j, k + 3 + i) }
  for (let i = 0; i < 3; i++) M.idx.push(u - 3 + i, u - 3 + ((i + 1) % 3), u)
}
// Hebra plana: una tira angosta que siempre recibe la luz por fuera. P: puntos; n: hacia dónde mira.
// El color va parejo de orilla a orilla: un degradado en algo más fino que un pixel se extrapola hasta el negro.
function hebra(M, P, n, w, c0, c1, dat = [CLASE.seco, 0.5, 0.15, 0.5]) {
  const e = M.m.elements, k = M.n, l = P.length - 1, L = unidad(cruz(unidad(resta(P[l], P[0])), n)), N = unidad([e[0] * n[0] + e[4] * n[1] + e[8] * n[2], e[1] * n[0] + e[5] * n[1] + e[9] * n[2], e[2] * n[0] + e[6] * n[1] + e[10] * n[2]])
  for (let i = 0; i <= l; i++) {
    const v = i / l, g = (w / 2) * (v < 1 ? 1 - 0.5 * v : 0.12), c = funde(c0, c1, v)
    for (const s of [-1, 1]) { const p = suma(P[i], L, s * g); M.pos.push(e[0] * p[0] + e[4] * p[1] + e[8] * p[2] + e[12], e[1] * p[0] + e[5] * p[1] + e[9] * p[2] + e[13], e[2] * p[0] + e[6] * p[1] + e[10] * p[2] + e[14]); M.nor.push(...N); M.uv.push(s * 0.5 + 0.5, v); M.col.push(...c); M.dat.push(...dat); M.ver.push(M.verticilo) }
    if (i) { const a = k + i * 2; M.idx.push(a - 2, a, a - 1, a - 1, a, a + 1) }
  }
}
const azar = (r, a) => (r() - 0.5) * 2 * a
const bola = (M, p, k, col, dat = [CLASE.piel, 0.05, 0.4, 0.5], dir = [0, 1, 0], n = 8) => M.con(coloca(p, dir, 0, k), () => M.esfera(1, n, { col, dat }))

// Flor de media distancia: pocos pétalos planos y un botón de estambres.
function florita(M, p, d, k, n, col, centro, abre = 0.9) {
  const N = normalA(d), B = cruz(d, N)
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU, e = suma(N.map((x) => x * cos(a)), B, sin(a)), o = unidad(suma(d, e, abre * (i % 2 ? 1 : 0.7))); hebra(M, [suma(p, e, k * 0.06), suma(p, o, k * 0.34), suma(p, o, k * 0.6)], unidad(suma(d, e, -0.5)), (k * 2.6) / n, col[0], col[1], [CLASE.petalo, 0.6, 0.3, 0.5]) }
  bola(M, suma(p, d, k * 0.2), k * 0.13, centro, [CLASE.polen, 0.2, 0.1, 0.5], d, 5)
}

// ---------- Biznaga dorada ----------
// Perfil de barril con la punta hundida. t va del suelo a la corona.
const barril = (t) => { const f = mezcla(-58, 85, t) * RAD, R = 0.375 * pow(cos(f), 0.72); return [R, 0.35 + 0.42 * sin(f) - 0.05 * exp(-pow(R / 0.12, 2))] }
const ORO = ['#8f8672', '#c2963a', '#dca92c', '#f0c93f']
const biznagaDorada = {
  alto: 0.8, semilla: 361, rigidez: 0, detalle: 2.6, hoja: {}, aire: 0.58,
  cuerpo(M, r, lod) {
    const n = 29, cara = [6, 4, 2][lod], m = [22, 12, 7][lod], giro = azar(r, 0.5)
    // Costillas de filo agudo y valle redondo, un poco desiguales.
    const suerte = Array.from({ length: n }, () => r()), en = (i) => ((i + 0.16 * (suerte[i % n] - 0.5)) / n) * TAU + giro
    M.torno(n * cara, m, (v, a) => {
      const q = (a / TAU) * n, i = round(q) % n, s = abs((q % 1) * 2 - 1), [R, y] = barril(v)
      return [R * (1 - [0.15, 0.13, 0.08][lod] * cos(s * PI * 0.5) + 0.012 * sin(v * 17 + suerte[i] * 9)), y]
    }, {
      dat: [CLASE.piel, 0.05, 0.3, 0.5], uv: (u, v) => [u * 5, v * 2],
      col: (u, v) => { const s = abs(((u * n) % 1) * 2 - 1), c = rampa(['#3a5228', '#627f3f', '#8fa65e'], s); return funde(lod ? funde(c, '#c79a34', (lod === 2 ? 0.55 : 0.28) * s) : c, '#8a7a58', suave(0.2, 0.02, v) * 0.8) },
    })
    // Areolas repartidas por largo de costilla: cada una da una estrella de espinas y unas centrales más fuertes.
    const K = [25, 14, 7][lod], S = [0], pasos = 60
    for (let i = 1; i <= pasos; i++) { const a = barril((i - 1) / pasos), b = barril(i / pasos); S.push(S[i - 1] + Math.hypot(a[0] - b[0], a[1] - b[1])) }
    const tDe = (s) => { let i = 1; while (i < pasos && S[i] < s) i++; return (i - 1 + limita((s - S[i - 1]) / (S[i] - S[i - 1]))) / pasos }
    for (let i = 0; i < n; i++) for (let j = 0; j < K; j++) {
      const t = tDe(S[pasos] * mezcla(0.07, 0.985, (j + 0.5 + azar(r, 0.16)) / K)), a = en(i), [R, y] = barril(t), [R2, y2] = barril(min(1, t + 0.01)), [R1, y1] = barril(max(0, t - 0.01)), T2 = unidad([R2 - R1, y2 - y1, 0])
      const fuera = [cos(a), 0, -sin(a)], lado = [sin(a), 0, cos(a)], T = [fuera[0] * T2[0], T2[1], fuera[2] * T2[0]], N = [fuera[0] * T2[1], -T2[0], fuera[2] * T2[1]], p = [fuera[0] * R, y, fuera[2] * R]
      const edad = limita(t * 1.15 - 0.08 + azar(r, 0.12)), col = rampa(ORO, limita(0.12 + edad * 0.95)), claro = funde(col, '#ffe48a', 0.28), corona = suave(0.86, 1, t), k = [1, 1.3, 1.9][lod]
      if (!lod) M.con(coloca(p, N, 0, [0.006, 0.004, 0.0085]), () => M.esfera(1, 3, { col: rampa(['#9a917c', '#d9c070', '#efe0a0'], t), dat: [CLASE.polen, 0, 0.1, 0.5] }))
      const nr = [8, 5, 3][lod], f0 = r() * 2
      for (let q = 0; q < nr; q++) {
        const g = f0 + (q / nr) * TAU + azar(r, 0.2), L = 0.041 * mezcla(0.8, 1.2, r()) * (1 - corona * 0.25) * mezcla(1, k, 0.35), al = mezcla(0.3, 0.75, r()) + corona * 0.5, d = unidad(suma(suma(lado.map((x) => x * cos(g)), T, sin(g)), N, al))
        pua(M, p, suma(p, d, L), 0.0017 * k, col, claro)
      }
      // Centrales: más largas y curvas hacia abajo.
      const nc = [4, 2, 1][lod]
      for (let q = 0; q < nc; q++) {
        const g = [-1.57, 0.5, 2.6, 1.57][q] + azar(r, 0.35), d = unidad(suma(suma(lado.map((x) => x * cos(g)), T, sin(g)), N, mezcla(0.9, 1.6, r()) + corona)), L = 0.06 * mezcla(0.78, 1.15, r()) * mezcla(1, k, 0.35), mm = suma(p, d, L * 0.55), b = suma(suma(p, d, L), [0, -1, 0], L * 0.2 * (1 - corona))
        pua(M, p, b, 0.0024 * k, col, claro, lod ? null : mm)
      }
    }
    // Cojín de lana de la punta, con las espinas nuevas que empiezan a salir.
    const [, yc] = barril(0.985)
    M.torno([20, 12, 7][lod], 4, (v, a) => [0.1 * cos(v * PI * 0.5) * (1 + 0.06 * sin(a * 7)), yc - 0.02 + 0.042 * sin(v * PI * 0.5) - 0.012 * exp(-pow((1 - v) * 3, 2))], { col: (u, v) => rampa(['#85713f', '#b09a62', '#c6b27c'], limita(v + 0.2 * sin(u * 60))), dat: [CLASE.polen, 0.1, 0.05, 0.5] })
    if (lod < 2) for (let i = 0; i < (lod ? 30 : 150); i++) { const a = i * DORADO, q = 0.1 * sqrt((i + 0.5) / (lod ? 30 : 150)), p = [cos(a) * q, yc + 0.02 - q * 0.12, sin(a) * q], d = unidad([cos(a) * (0.15 + q * 6) + azar(r, 0.3), 1.1, sin(a) * (0.15 + q * 6) + azar(r, 0.3)]); if (i % 3) pua(M, p, suma(p, d, mezcla(0.012, 0.022, r())), 0.0022, '#a8935a', '#cdbb85', null, [CLASE.seco, 0.4, 0, r()]); else pua(M, p, suma(p, d, mezcla(0.024, 0.042, r())), 0.0018, '#d9a52c', '#f2cc55') }
    // Aro de flores hundidas en la lana.
    for (let i = 0; i < 13; i++) { const a = (i / 13) * TAU + azar(r, 0.2), q = 0.082 + azar(r, 0.012), p = [cos(a) * q, yc + 0.038, sin(a) * q], d = unidad([cos(a) * 0.6, 1, sin(a) * 0.6]), k = 0.074 * mezcla(0.8, 1.12, r()); M.brota('flor', r() * 0.7, p, () => (lod > 1 ? bola(M, p, k * 0.42, '#f2cc2c', [CLASE.petalo, 0.6, 0.2, 0.5], d, 5) : florita(M, p, d, k, [26, 12][lod], ['#dd9c18', '#f6d52c'], '#e9b824', 0.95))) }
  },
}

// ---------- Viejito ----------
// Un tallo con costillas que sube desde [x, z] y se dobla un poco. Da el punto del eje y el radio a cada altura.
const poste = (x, z, dx, dz, alto, R) => ({ alto, R, eje: (y) => { const s = suave(0, 0.5, y / alto) * 0.7 + 0.3 * (y / alto); return [x + dx * s, y, z + dz * s] }, radio: (y) => (y > alto - R ? R * sqrt(max(0, 1 - pow((y - alto + R) / R, 2))) : R * mezcla(0.82, 1, suave(0, alto * 0.16, y))) })
const viejito = {
  alto: 6.6, lejos: [0.62, 0.62, 0.62, 0.45], semilla: 362, rigidez: 0, detalle: 1.5, hoja: {}, aire: 1.9,
  cuerpo(M, r, lod) {
    const g0 = r() * TAU, otra = r() < 0.5
    // Un pie viejo y sus hermanos: los jóvenes traen pelo de arriba abajo.
    const T = (otra ? [[0, 0, 6.5, 0.17, 2.6], [0.42, 1.9, 4.9, 0.16, 2.3], [0.46, 4.1, 2.9, 0.15, 2.9], [0.44, 5.4, 1.25, 0.125, 1.25]] : [[0, 0, 6.2, 0.18, 2.5], [0.46, 2.6, 3.9, 0.16, 2.6], [0.44, 4.9, 1.7, 0.135, 1.7]])
      .map(([d, a, alto, R, pelo]) => ({ giro: r() * 6, ...poste(cos(a + g0) * d * 0.55, sin(a + g0) * d * 0.55, cos(a + g0) * d * 0.9 + azar(r, 0.1), sin(a + g0) * d * 0.9 + azar(r, 0.1), alto, R), pelo }))
    for (const [k, q] of T.entries()) {
      const { alto, R, eje, radio, pelo, giro } = q, n = k ? 20 : 26, nu = n * [4, 3, 1][lod], nv = [k ? 18 : 26, 14, 8][lod], cef = g0 + 1.2 + k
      const sube = (v) => (v < 0.72 ? (v / 0.72) * (alto - R) : alto - R + R * sin(((v - 0.72) / 0.28) * PI * 0.5))
      M.parche(nu, nv, (u, v) => { const y = sube(v), a = u * TAU, s = abs(cos(a * n * 0.5 + giro)), g = radio(y) * (lod > 1 ? 0.95 : 1 - 0.13 * s * s), c = eje(y); return [c[0] + cos(a) * g, y, c[2] + sin(a) * g] }, {
        cierra: true, voltea: true, dat: [CLASE.piel, 0, 0.2, 0.5], uv: (u, v) => [u * 4, v * alto * 2],
        col: (u, v) => { const y = sube(v), s = 1 - abs(cos(u * TAU * n * 0.5 + giro)), d = suave(pelo + 0.5, pelo - 0.9, alto - y), base = rampa(['#666b54', '#8a8f76', '#adae98'], limita(s * 1.1)), vieja = rampa(['#6b6556', '#958e79', '#b3ab96'], limita(s + 0.15 * sin(y * 31 + u * 40))); return funde(funde(vieja, base, suave(0.1, 0.55, y / alto)), rampa(['#8f8570', '#c4b9a2'], s), d * 0.85) },
      })
      // Pelo: mechones que nacen en las areolas, salen un poco y se vencen. Arriba tupido; abajo casi nada.
      const N = round([2050, 760, 150][lod] * (pelo / 2.6)), m = [4, 3, 2][lod], ancho = [0.011, 0.03, 0.1][lod]
      for (let i = 0; i < N; i++) {
        const baja = k === 0 && r() < 0.06, cima = !baja && i < N * 0.13, f = r() * 6, a = r() * TAU, e = azar(r, 0.4), P = [], suelta = r() < 0.2 ? 1.7 : 1
        const s = baja ? mezcla(pelo * 0.8, alto * 0.95, r()) : cima ? 0 : R + (pelo - R) * (1 - sqrt(1 - r() * 0.985)), y = max(0.03, alto - s), cae = suave(pelo, 0, s)
        const L = mezcla(0.14, 0.36, r()) * mezcla(0.75, 1.1, cae) * (baja ? 0.6 : 1) * (lod > 1 ? 1.4 : 1), sale = mezcla(0.04, 0.085, r()) * mezcla(0.6, 1.2, cae) * suelta, th = cima ? sqrt(r()) * 1.45 : 0, o = azar(r, 0.08)
        for (let j = 0; j <= m; j++) {
          const t = j / m, arco = sin(min(1, t * 1.7) * PI * 0.62), R0 = cima ? R * sin(th) * 0.95 + (0.05 + sale) * pow(t, 0.8) : radio(min(y, alto - R)) * 0.97 + sale * arco, a2 = a + e * t * 0.5 + 0.12 * sin(t * 4.4 + f) * t
          const y2 = cima ? alto - R + R * cos(th) + (0.045 + 0.05 * cos(th)) * sin(min(1, t * 2) * PI * 0.5) - L * pow(t, 1.5) * mezcla(0.75, 1, th) : y + 0.012 * arco - L * pow(t, 1.25) + o * t * 0.3, q2 = eje(limita(y2, 0, alto))
          P.push([q2[0] + cos(a2) * R0, max(0.01, y2), q2[2] + sin(a2) * R0])
        }
        const t = r(), tono1 = rampa(['#aa9f88', '#d8cdb6', '#f6efdf', '#fffaf0'], limita(cae * 0.75 + 0.35 * t)), n1 = unidad([cos(a) + azar(r, 0.5), 0.45 + (cima ? cos(th) : 0), sin(a) + azar(r, 0.5)])
        const k0 = lod ? 1 : [1, 0.86, 0.7][i % 3], osc = (q) => q.map((x) => x * k0)
        hebra(M, P, n1, ancho * mezcla(0.6, 1.4, r()), osc(funde(tono1, '#9a8e76', baja ? 0.35 : 0.3 * r())), osc(funde(tono1, tono1, 0)), [lod ? CLASE.seco : CLASE.piel, 0.6, 0.2, r()])
      }
      // Espinas amarillas entre el pelo.
      if (lod < 2) for (let i = 0; i < [420, 110][lod]; i++) { const y = alto * (1 - 0.97 * r()), a = ((floor(r() * n) + 0.5) / n) * TAU - giro * 2 / n, c = eje(y), g = radio(min(y, alto - R * 0.2)), p = [c[0] + cos(a) * g, y, c[2] + sin(a) * g], d = unidad([cos(a) + azar(r, 0.7), azar(r, 0.8), sin(a) + azar(r, 0.7)]), v = suave(pelo * 1.6, 0, alto - y); pua(M, p, suma(p, d, mezcla(0.03, 0.06, r()) * (1 + 0.5 * v)), lod ? 0.003 : 0.0016, rampa(['#7d7768', '#b59a50', '#d6b75a'], v), '#e6d49a') }
      // Cefalio: lana crema en un solo lado, cerca de la punta. De ahí salen la flor y el fruto.
      if (k > 1 || alto < 3) continue
      for (let i = 0; i < [420, 130, 26][lod]; i++) { const y = alto - mezcla(0.12, 1.5, r()), a = cef + azar(r, 0.42), c = eje(y), g = radio(y), L = mezcla(0.05, 0.09, r()), p = [c[0] + cos(a) * g, y, c[2] + sin(a) * g], b = [c[0] + cos(a + azar(r, 0.1)) * (g + L), y + azar(r, 0.03) - 0.012, c[2] + sin(a + azar(r, 0.1)) * (g + L)], n1 = unidad([cos(a) * 0.5 + azar(r, 0.5), 0.8, sin(a) * 0.5 + azar(r, 0.5)]); hebra(M, [p, b], n1, [0.02, 0.04, 0.12][lod], '#c9b488', rampa(['#dcc89c', '#f0e4c6'], r()), [CLASE.seco, 0.5, 0.05, r()]) }
      const nf = k ? 5 : 8
      for (let i = 0; i < nf; i++) { const y = alto - mezcla(0.18, 1.4, (i + r() * 0.6) / nf), a = cef + azar(r, 0.3), c = eje(y), g = radio(y) + 0.085, p = [c[0] + cos(a) * g, y, c[2] + sin(a) * g], d = unidad([cos(a), 0.3, sin(a)]); M.brota('flor', r() * 0.7, p, () => (lod > 1 ? bola(M, p, 0.05, '#f0d0c6', [CLASE.petalo, 0.6, 0.2, 0.5], d, 5) : florita(M, p, d, 0.1, [20, 9][lod], ['#f6e4d4', '#eec2b8'], '#f0e3b8', 1.3))) ; if (i % 2 && lod < 2) M.brota('fruto', r() * 0.7, p, () => bola(M, suma(p, d, 0.012), [0.016, 0.03, 0.016], '#d98f92', [CLASE.piel, 0.15, 0.5, 0.5], d, 7)) }
    }
  },
}

// ---------- Cirio ----------
// El motor pone el tronco, las varitas y las hojas de temporada; aquí van los brazos de la punta, las varitas gruesas, espinas y flores.
const cirio = {
  alto: 9.6, lejos: [1.4, 1.34, 1.3, 0.55], semilla: 363, rigidez: 0.002, detalle: 1.3, aire: 2.4,
  tronco: { radio: 0.27, curva: 0.16, conicidad: 0.62, raiz: { sube: 0.7, fuera: 0.22, lobulos: 5 } },
  corteza: { tipo: 'lenticelas', col: ['#8a8452', '#c5b987', '#ded3a8'], celdas: 7, talla: 0.9, liquen: 0.25 },
  eje: { ramas: 400, base: 0.05, junta: 0.72, angulo: [98, 66], largo: (h) => 0.078 * (0.55 + 0.45 * sin(PI * min(1, h * 1.1 + 0.15))), cae: 0.16, alza: 0.3, ramillas: 3, ancho: 0.16, abre: 60, desnuda: 0.12, sinRamillas: true, robusta: 0, falta: 0.3 },
  hoja: { tipo: 'simple', largo: 0.035, ancho: 0.52, beta: [1.2, 0.7], col: ['#5f8a38', '#a3c060'], brillo: 0.3, trans: 0.85, peciolo: 0.05 },
  ramita: { hojas: 62, talla: 0.11, laterales: 2, sub: 0, madera: '#8a7a62', punta: 0.1, grueso: 0.006 },
  follaje: { justo: true, carta: 0.3, proporcion: 0.7, cada: 0.2, madera: 0.03, max: 1900, afuera: 0.1, sube: 0.1, revuelto: 0.3, cuelga: 0, mete: 0.1, sombra: 0.85 },
  caduca: true, otono: ['#c9b04a', '#b08a3a'],
  cuerpo(M, r, lod, E) {
    // Azar fijo por brazo: la planta es la misma de cerca y de lejos.
    const s0 = floor(r() * 1e6), tronco = E.tallos[0].p, col = (t) => rampa(lod ? ['#aa9c82', '#978770', '#85755f'] : ['#9a8c74', '#857560', '#6f6150'], t), puntas = []
    const vara = (P, c = 1) => {
      // Varita café con espinas cortas. De lejos engorda un poco para no desaparecer.
      const k = [1, 1.35, 2.1][lod], a = P[0], m = P[P.length >> 1], b = P.at(-1)
      if (lod > 1) return pua(M, a, b, 0.012 * k * c, col(0.2), col(0.9))
      M.tubo([a, m, b].map((q, i) => [...q.slice(0, 3), [0.0125, 0.0095, 0.004][i] * k * c]), 3, { col: (u, v) => col(v), dat: tallo(0.5) })
      if (!lod) for (let i = 0; i < 5; i++) { const t = 0.15 + 0.17 * i, q = t < 0.5 ? [a, m, t * 2] : [m, b, t * 2 - 1], o = [0, 1, 2].map((j) => mezcla(q[0][j], q[1][j], q[2])); pua(M, o, suma(o, unidad([azar(r, 1), 0.5 + r(), azar(r, 1)]), 0.03), 0.003, '#6b5b4b', '#4a4038') }
    }
    for (const [i, t] of E.tallos.entries()) if (i && (lod < 2 || i % 5 < 3)) vara(t.p)
    // Brazos cerca de la punta: los cirios viejos se abren como velas chorreadas.
    const n = [3, 2, 0, 4][s0 % 4], g0 = s0 % 6
    for (let b = 0; b < n; b++) {
      const r = semilla(s0 + b * 31), q = tronco[round(mezcla(17, 21, r()))], g = g0 + b * 2.3 + azar(r, 0.4), L = mezcla(1.1, 2.5, r()), dobla = mezcla(0.5, 1.1, r()), P = []
      for (let j = 0; j <= 8; j++) { const t = j / 8, s = L * t, o = 0.55 * dobla * sin(t * PI * 0.6) * L * 0.5; P.push([q[0] + cos(g) * o + 0.05 * sin(t * 6 + b), q[1] + s * 0.86, q[2] + sin(g) * o + 0.05 * cos(t * 5 + b), max(0.028, q[3] * 0.8 * (1 - 0.72 * t))]) }
      M.tubo(P, [10, 7, 4][lod], { col: (u, v) => funde(rampa(['#a39a6c', '#c3b988', '#d6cca2'], 0.5 + 0.5 * sin(u * 19 + v * 9)), '#a5ab74', 0.25 + 0.2 * sin(v * 4)), dat: [CLASE.tallo, 0, 0.25, 0.5] })
      puntas.push([P.at(-1).slice(0, 3), unidad(resta(P.at(-1), P.at(-2)))])
      for (let i = 0; i < [44, 34, 16][lod]; i++) { const t = (i + r()) / [44, 34, 16][lod], c = P[min(8, round(t * 8))], a = i * DORADO, l = mezcla(0.32, 0.55, r()), e = [cos(a), 0.3 + 0.5 * t, sin(a)], o = [c[0], c[1] + azar(r, 0.1), c[2]]; vara([o, suma(suma(o, e, l * 0.5), [0, 1, 0], -0.02), suma(o, e, l)]) }
    }
    puntas.push([tronco.at(-1).slice(0, 3), unidad(resta(tronco.at(-1), tronco.at(-3)))])
    // Racimos crema solo en las puntas; después, cápsulas doradas.
    for (const [o, d] of puntas) for (let k = 0; k < 4; k++) {
      const a = k * 1.9 + r(), e = unidad([cos(a) * 0.75 + d[0], 0.55 + d[1] * 0.5, sin(a) * 0.75 + d[2]]), L = mezcla(0.25, 0.42, r()), c = suma(o, [0, -1, 0], 0.16 * r()), nn = [26, 12, 4][lod]
      M.brota('flor', r() * 0.6, c, () => {
        if (lod < 2) M.tubo([[...c, 0.005], [...suma(c, e, L), 0.002]], 3, { col: '#a59a5c', dat: tallo(0.5) })
        for (let i = 0; i < nn; i++) { const t = mezcla(0.12, 1, (i + 0.5) / nn), g = i * DORADO, f = unidad([cos(g) + e[0] * 0.5, 0.5, sin(g) + e[2] * 0.5]), p = suma(suma(c, e, L * t), f, 0.05 * (1.15 - t)), h = 0.021 * [1, 1.6, 3.4][lod]; if (lod) bola(M, p, h, '#efe0a6', [CLASE.petalo, 0.6, 0.2, r()], f, 4); else M.tubo([[...suma(p, f, -h), 0.003], [...p, h * 0.34], [...suma(p, f, h * 0.8), h * 0.5]], 5, { col: (u, v) => rampa(['#d9c67e', '#f2e6b6', '#f8efcc'], v), dat: [CLASE.petalo, 0.6, 0.2, r()] }) }
      })
    }
  },
}

// ---------- Palma china ----------
const palmaChina = {
  alto: 7, lejos: [0.34, 0.39, 0.3, 0.5], semilla: 364, rigidez: 0.002, detalle: 1.3, aire: 3,
  tronco: { alto: 2.3, radio: 0.3, punta: 0.84, curva: 0.05, raiz: { sube: 0.9, fuera: 0.55, lobulos: 6 } },
  corteza: { tipo: 'placas', col: ['#4f453b', '#85786a', '#a3968a'], celdas: 8, razon: 0.8, talla: 0.9, liquen: 0.25 },
  roseta: { hojas: 70, angulo: [4, 146], largo: 0.54, ancho: 0.17, arco: 0.1, pliegue: 0.22, corona: 0.16, vence: 0.3, angosta: 0.3, secas: 0.3, pasos: [5, 3, 2], reparto: 0.95, brazos: { n: 3, veces: 3, largo: 1.35, abre: 33, acorta: 0.8, talla: 1 } },
  hoja: {
    tipo: 'propia', largo: 1, ancho: 0.17, col: ['#647c50', '#95aa7c'], trans: 0.35, brillo: 0.35,
    dibuja(M, h) {
      // Hoja angosta con espina café y los hilos blancos que se sueltan de la orilla.
      const seca = h.clase === 7, c = seca ? ['#8f7449', '#b89f74', '#cdb78c'] : ['#4f6a3c', '#6d8653', '#889d6c'], W = (v) => 0.034 * pow(sin(PI * limita(0.16 + v * 0.8)), 0.6)
      M.parche(4, 12, (u, v) => { const k = (u - 0.5) * 2; return [k * W(v), v * 0.95, abs(k) * 0.016] }, { col: (u, v) => funde(rampa(c, 0.35 + 0.5 * abs(u - 0.5) + 0.2 * v), v > 0.94 ? '#5b3d2a' : v < 0.08 ? '#d9d3b0' : c[1], v > 0.94 || v < 0.08 ? 0.8 : 0), dat: [seca ? CLASE.seco : CLASE.paralela, seca ? 0.15 : 0.3, 0.3, 0.5] })
      M.tubo([[0, 0.94, 0.004, 0.007], [0, 1, 0, 0.001]], 4, { col: '#4a3022', dat: tallo(0.5) })
      const q = semilla(9)
      for (let i = 0; i < 18; i++) { const v = mezcla(0.1, 0.9, q()), s = i % 2 ? 1 : -1, l = mezcla(0.03, 0.075, q()), f = q() * 6; M.tubo([0, 0.35, 0.7, 1].map((t) => [s * (W(v) + sin(t * 2.2) * l * 0.62), v + l * t * 0.9 + 0.01 * sin(t * 6 + f), 0.012, 0.0022]), 3, { col: seca ? '#cdbf9c' : '#dcd8c4', dat: [CLASE.seco, 0.5, 0.1, 0.5] }) }
    },
  },
  cuerpo(M, r, lod, E) {
    // Anillo de corteza que tapa la unión del tronco con el primer brazo.
    const u = E.tallos[0].p.at(-1)
    M.tubo([[u[0], u[1] - 0.05, u[2], u[3] * 0.98], [u[0], u[1], u[2], u[3] * 1.035], [u[0], u[1] + 0.06, u[2], u[3] * 0.96]], [22, 14, 8][lod], { col: (a, v) => rampa(['#3d352d', '#6f6357', '#8b7e70'], 0.5 + 0.5 * sin(a * 44 + 2 * sin(a * 17))), dat: [CLASE.tallo, 0, 0.1, 0.5] })
    // Racimos grandes que cuelgan de algunas puntas: la seña de esta yuca.
    const s0 = floor(r() * 1e6), cabezas = E.tallos.filter((t) => t.nivel === 4).map((t) => t.p), n = [44, 17, 6][lod]
    for (const [i, P] of cabezas.entries()) {
      const r = semilla(s0 + i * 97), a = P.at(-1), g = r() * TAU, o = [a[0], a[1] + 0.1, a[2]], fr = i % 3 === 1, fl = i % 2 === 0, L = mezcla(0.75, 1.15, r())
      // Falda de hojas secas pegada a cada brazo.
      for (let k = 0; k < [30, 14, 5][lod]; k++) { const t = r(), b = P[0], c = [0, 1, 2].map((j) => mezcla(b[j], a[j], mezcla(0.35, 1, t))), h = k * DORADO, f = [cos(h), 0, sin(h)], l = mezcla(0.28, 0.44, r()); hebra(M, [suma(c, f, 0.1), suma(suma(c, f, 0.2), [0, -1, 0], l * 0.45), suma(suma(c, f, 0.17 + 0.08 * r()), [0, -1, 0], l)], unidad([f[0], 0.35, f[2]]), [0.03, 0.045, 0.1][lod], '#8f7750', rampa(['#a88d5f', '#cbb488'], r()), [CLASE.seco, 0.25, 0.1, r()]) }
      if (!fl && !fr) continue
      const sale = 0.5, en = (t) => { const s = t * L; return [o[0] + cos(g) * (sale * sin(min(1, t * 2.4) * PI * 0.5) + 0.1 * t), o[1] + 0.32 * sin(min(1, t * 2.6) * PI * 0.78) - s * s * 0.95, o[2] + sin(g) * (sale * sin(min(1, t * 2.4) * PI * 0.5) + 0.1 * t)] }
      M.brota(fl ? 'flor' : 'fruto', r() * 0.6, o, () => {
        M.tubo([0, 0.14, 0.28, 0.45, 0.7, 1].map((t) => [...en(t), mezcla(0.018, 0.005, t)]), [6, 4, 3][lod], { col: fl ? '#a9b27a' : '#8a7a50', dat: tallo(0.5) })
        for (let k = 0; k < (fl ? n * 1.5 : n * 0.6); k++) {
          const t = mezcla(0.34, 1, (k + 0.5) / (fl ? n * 1.5 : n * 0.6)), h = k * DORADO, c = en(t), l = mezcla(0.17, 0.05, t) * mezcla(0.6, 1.1, r()), p = [c[0] + cos(h) * l, c[1] - 0.03 - l * 0.25, c[2] + sin(h) * l], d = unidad([cos(h) * 0.35, -1, sin(h) * 0.35]), q = [0.052, 0.062, 0.1][lod]
          if (!lod) M.tubo([[...c, 0.003], [...p, 0.0025]], 3, { col: '#b5bd8a', dat: tallo(0.5) })
          if (!fl) bola(M, suma(p, d, 0.03), [0.015, 0.034, 0.015].map((x) => x * [1, 1.2, 1.7][lod]), rampa(['#8fa15a', '#a98a55'], r()), [CLASE.piel, 0.05, 0.35, 0.5], d, [7, 5, 4][lod])
          else if (lod) bola(M, suma(p, d, q * 0.4), [q * 0.4, q * 0.55, q * 0.4], '#f4efd9', [CLASE.petalo, 0.6, 0.2, r()], d, 4)
          else for (let j = 0; j < 6; j++) { const w = (j / 6) * TAU, N = normalA(d), B = cruz(d, N), e = suma(N.map((x) => x * cos(w)), B, sin(w)); hebra(M, [p, suma(suma(p, d, q * 0.45), e, q * 0.34), suma(suma(p, d, q), e, q * 0.26)], e, 0.026, '#e6e6c0', '#fbf7e8', [CLASE.petalo, 0.6, 0.25, r()]) }
        }
      })
    }
  },
}

// ---------- Agave azul ----------
// Una penca: nace en [x, y, z], se abre hacia «a» con inclinación «inc» y mide L por W. Casi recta y casi plana.
function penca(M, r, lod, [x, y, z], a, inc, L, W, edad, arco = 0.05) {
  const dir = [cos(a), 0, sin(a)], lado = [-sin(a), 0, cos(a)], nu = [6, 4, 2][lod], nv = [8, 5, 3][lod], giro = azar(r, 0.06), az = azar(r, 0.5), seca = edad > 0.93 ? r() * 0.8 : 0
  const ancho = (v) => (W / 2) * (v < 0.5 ? mezcla(0.66, 1, sin(v * PI)) : pow(max(0, cos((v - 0.5) * PI)), 0.72))
  const medio = (v) => { const w = inc + arco * v * v, s = L * v; return [suma(suma([x, y, z], dir, sin(w) * s), [0, 1, 0], cos(w) * s), suma(dir, [0, 1, 0], 0).map((q, i) => (i === 1 ? sin(w) : -q * cos(w)))] }
  // cara: 1 haz, -1 envés
  const cara = (k) => M.parche(nu, nv, (u, v) => { const [c, n] = medio(v), q = (u - 0.5) * 2, g = ancho(v), grueso = 0.022 * (W / 0.1) * pow(1 - v, 0.8) * (1 - q * q); return suma(suma(c, lado, q * g + giro * v * L * 0.15), n, k > 0 ? g * 0.14 * q * q + grueso * 0.25 : g * 0.14 * q * q - grueso) }, {
    voltea: k > 0, dat: [CLASE.piel, 0.06, 0.2, 0.5],
    uv: (u, v) => [u, v],
    col: (u, v) => { const o = abs(u - 0.5) * 2, c = rampa(k > 0 ? ['#748f88', '#8ba59c', '#a9bcb0'] : ['#7c9790', '#95ada4', '#adc0b5'], limita(0.5 + az + 0.22 * sin(v * 19 + az * 9) * (1 - o) - 0.15 * edad)); return funde(funde(c, '#c9d6bf', 0.75 * exp(-v * 8)), seca && v > 0.55 ? '#a8895a' : '#7a4a2c', seca ? seca * suave(0.5, 0.95, v) : (o > 0.97 ? 0.4 : 0) * (lod ? 1 : 0.7)) },
  })
  cara(1); cara(-1)
  const [p1] = medio(1), [p0] = medio(0.97), d = unidad(resta(p1, p0)), pp = suma(p0, lado, giro * L * 0.15)
  if (lod < 2) pua(M, pp, suma(pp, d, 0.045 * (W / 0.1)), 0.0045 * (W / 0.1), '#6b3f28', '#2e1b16')
  // Dientes cafés en las dos orillas.
  if (!lod) { const n = round(L / 0.05); for (const s of [-1, 1]) for (let i = 1; i < n; i++) { const v = (i + azar(r, 0.25)) / n * 0.95, [c, q] = medio(v), g = ancho(v), o = suma(suma(c, lado, s * g + giro * v * L * 0.15), q, g * 0.14); pua(M, suma(o, lado, -s * 0.002), suma(suma(o, lado, s * 0.011), d, 0.004), 0.0035, '#8a5636', '#4a2c1c') } }
}
const agaveAzul = {
  alto: 1.35, semilla: 365, rigidez: 0, detalle: 2, hoja: { col: ['#7d9c9e', '#a3bcba'] }, aire: 1.15,
  cuerpo(M, r, lod) {
    const s0 = floor(r() * 1e6), roseta = (x, z, T, n, k) => {
      const paso = [1, 1, 2][lod]
      for (let i = 0; i < n; i += paso) {
        // t: 0 la más joven, parada en el centro; 1 la más vieja, casi acostada.
        const r = semilla(s0 + k * 500 + i), t = i / (n - 1), a = i * DORADO, inc = mezcla(2, 86, pow(t, 0.86)) * RAD + azar(r, 0.05), L = 1.02 * T * mezcla(0.78, 1, sin(PI * min(1, t * 0.8 + 0.22))) * mezcla(0.93, 1.06, r()), W = 0.1 * T * mezcla(0.62, 1, suave(0, 0.25, t)) * (lod > 1 ? 1.45 : 1), q = 0.13 * T * sqrt(t), y = T * mezcla(0.34, 0.1, t)
        M.brota(0.02 + 0.45 * (1 - t), r(), [x, 0.05 * T, z], () => penca(M, r, lod, [x + cos(a) * q, y, z + sin(a) * q], a, inc, L, W, T > 0.9 ? t : 0.3, mezcla(0, 0.07, t)))
      }
      // El corazón claro del que nacen las pencas.
      M.con(coloca([x, 0.17 * T, z], [0, 1, 0], 0, [0.15 * T, 0.2 * T, 0.15 * T]), () => M.esfera(1, [12, 8, 5][lod], { col: '#b9c6a8', dat: [CLASE.piel, 0, 0.2, 0.5] }))
    }
    roseta(0, 0, 1, 90, 0)
    // Hijuelos alrededor: así nacen las plantas nuevas.
    const g = r() * TAU
    for (let i = 0; i < 4; i++) { const a = g + i * 1.7 + azar(r, 0.3), d = mezcla(0.84, 1.02, r()); roseta(cos(a) * d, sin(a) * d, mezcla(0.24, 0.42, r()), 15, i + 1) }
  },
}

// ---------- Welwitschia ----------
// Cono hembra: cuatro filas de escamas como tejas.
function conoW(M, p, d, k, lod, col) {
  M.con(coloca(p, d, 0, k), () => M.torno([10, 7, 4][lod], [14, 7, 3][lod], (v, a) => [0.3 * pow(sin(PI * mezcla(0.08, 0.97, v)), 0.7) * (1 + (lod > 1 ? 0 : 0.1) * ((v * 7) % 1) + 0.05 * cos(a * 4)), v], { col: (u, v) => rampa(col, limita(((v * 7) % 1) * 0.9 + 0.1 * sin(u * 25))), dat: [CLASE.piel, 0.1, 0.4, 0.5] }))
}
const BORDE = [0.44, 0.3], DE_LADO = coloca([0, 0, 0], [0, 1, 0], PI / 2), welwitschia = {
  // Mide 45 cm, pero cubre 4 m: con 1.1 la lámina le da tierra suficiente y la compara con una niña, no con un lápiz.
  alto: 1.1, semilla: 366, rigidez: 0, detalle: 2.8, hoja: { col: ['#56704c', '#9a8060'] }, aire: 1.9,
  // Una hoja a cada lado de quien mira la lámina.
  cuerpo: (M, r, lod) => M.con(DE_LADO, () => {
    // Disco de madera hundido y partido en dos labios.
    const labio = (a) => 0.66 + 0.34 * pow(abs(sin(a)), 0.5)
    M.parche([72, 34, 14][lod], [16, 8, 4][lod], (u, v) => {
      // v: 0 centro, 0.72 filo del labio, 1 pie del tronco.
      const a = u * TAU, q = v < 0.72 ? pow(v / 0.72, 0.8) : 1 + 0.07 * sin(((v - 0.72) / 0.28) * PI) - 0.3 * pow((v - 0.72) / 0.28, 2), h = v < 0.72 ? 0.07 + 0.21 * pow(v / 0.72, 2.2) * labio(a) : mezcla(0.28 * labio(a), -0.06, pow((v - 0.72) / 0.28, 1.4))
      const m = lod > 1 ? 0 : 0.016 * sin(a * 9 + v * 5) + 0.013 * sin(a * 23 - v * 31) + 0.012 * sin(v * 34 + 2 * sin(a * 5)), z = BORDE[1] * sin(a) * q
      return [BORDE[0] * cos(a) * q * (1 + m * 1.6), h + m * 0.9 * suave(0, 0.3, v) - 0.08 * exp(-pow(z / 0.03, 2)) * (v < 0.85 ? 1 : 0.5), z * (1 + m * 1.6)]
    }, { cierra: true, voltea: false, uv: (u, v) => [u * 9, v * 5], col: (u, v) => funde(rampa(['#241d1a', '#4e4038', '#6b5848', '#87735f'], limita(0.42 + 0.3 * sin(v * 34 + 2 * sin(u * TAU * 5)) + 0.28 * sin(u * 171 + v * 13))), '#1f1917', v < 0.25 ? 0.6 : 0), dat: [CLASE.tallo, 0, 0.1, 0.5] })
    // Solo dos hojas, una por lado: cintas anchas que nacen enteras, se rompen en tiras y se secan en la punta.
    const s0 = floor(r() * 1e6), n = 12, nv = [34, 16, 8][lod], nu = [4, 2, 1][lod], A = (u) => mezcla(0.08, 0.92, u) * PI, rumbo = (a) => PI / 2 + (a - PI / 2) * 0.5, sube = (q) => 0.2 + 0.13 * sin(PI * min(1, q / 0.62) * 0.9) - 0.16 * suave(0.3, 0.95, q)
    for (const s of [1, -1]) {
      const largoHoja = mezcla(1.75, 2.15, r()), entera = mezcla(0.34, 0.5, r())
      // c = 1: tiras rotas que quedaron encima, cruzadas y más secas.
      for (let c = 0; c < (lod > 1 ? 1 : 2); c++) for (let i = 0; i < n; i++) {
        const r = semilla(s0 + i * 7 + c * 211 + (s > 0 ? 0 : 977))
        if (c && r() < 0.3) continue
        const am = A((i + 0.5) / n), L = largoHoja * mezcla(0.62, 1.05, r()) * (c ? 0.8 : 1), f = r() * 6, tuerce = azar(r, 1) * (r() < 0.4 ? 2.6 : 1), vira = azar(r, c ? 2.1 : 0.9) + (am - PI / 2) * 0.35, riza = mezcla(0.5, 1, r()), gasta = mezcla(0.5, 1, r()), az = r(), flaca = mezcla(0.45, 1.05, r()), enrolla = r() < 0.45 ? mezcla(0.12, 0.28, r()) : 0.03
        const eje = []
        let x = BORDE[0] * 0.97 * cos(am), z = BORDE[1] * 0.97 * sin(am), g = rumbo(am)
        for (let j = 0; j <= nv; j++) { const q = (L * j) / nv; eje.push([x, z, g]); if (q > entera) g += ((vira + 1.5 * sin(q * 4 + f) * (0.4 + 0.6 * abs(vira))) * L) / nv; x += (cos(g) * L) / nv; z += (sin(g) * L) / nv }
        M.brota(0.05 + 0.3 * az, 0, [0, 0.1, 0], () => M.parche(nu, nv, (u, v) => {
          const q = v * L, [ex, ez, eg] = eje[round(v * nv)], roto = suave(entera * 0.85, entera + 0.35, q), k = u - 0.5, ab = A((i + u) / n), ga = rumbo(ab), d = min(q, entera * 1.3), W = 0.098 * mezcla(1, flaca, roto) * (1 - 0.8 * pow(v, 6)), tw = tuerce * roto * v * 1.5
          // Mientras está entera, todas las tiras comparten la misma superficie.
          const bx = BORDE[0] * 0.97 * cos(ab) + cos(ga) * d, bz = BORDE[1] * 0.97 * sin(ab) + sin(ga) * d
          const lx = ex - sin(eg) * k * W * cos(tw), lz = ez + cos(eg) * k * W * cos(tw)
          const y = max(0.05, sube(q)) + roto * (c * 0.05 + 0.03 * az + 0.07 * riza * pow(abs(sin(q * 3.4 * riza + f)), 1.5) + k * W * sin(tw)) + c * 0.012 + enrolla * pow(max(0, v - 0.78) / 0.22, 2) + 0.01 * sin(ab * 14) * (1 - roto)
          return [mezcla(bx, lx, roto), max(0.045, y), s * mezcla(bz, lz, roto)]
        }, {
          voltea: s < 0, dat: [CLASE.paralela, 0.02, 0.2, az], uv: (u, v) => [mezcla(0.06, 0.42, u) + 0.1 * az, v * 3],
          col: (u, v) => { const k = (v / gasta) * (c ? 1.25 : 1) + 0.07 * sin(u * 9 + f) * v; return funde(rampa(['#8a9a7a', '#64805a', '#5a7048', '#6f7748', '#8f7c50', '#94775a', '#6f5d4e', '#574a42'], limita(k * 0.9)), az > 0.5 ? '#7d6a4a' : '#54694a', 0.22 * az) },
        }))
      }
    }
    // Conos en la orilla del disco: chicos y salmón en verano; maduros y café cuando sueltan semilla.
    const nc = [12, 9, 5][lod], conos = (t, col, k) => { for (let i = 0; i < nc; i++) { const s = i % 2 ? 1 : -1, a = mezcla(0.22, 0.78, r()) * PI, q = mezcla(0.9, 0.98, r()), p = [BORDE[0] * q * cos(a), 0.25, s * BORDE[1] * q * sin(a)], d = unidad([azar(r, 0.5), 1, s * mezcla(0, 0.7, r())]), l = mezcla(0.05, 0.11, r()), o = suma(p, d, l); M.brota(t, r() * 0.7, p, () => { M.tubo([[...p, 0.006], [...o, 0.005]], [5, 4, 3][lod], { col: '#8a6a4c', dat: tallo(0.5) }); conoW(M, o, d, k * mezcla(0.8, 1.15, r()), lod, col); if (!lod) conoW(M, suma(p, d, l * 0.5), unidad(suma(d, [azar(r, 1), 0, azar(r, 1)], 0.9)), k * 0.7, lod, col) }) } }
    conos('flor', ['#7fa08f', '#c9705a', '#d98a70'], 0.055)
    conos('fruto', ['#7d5a40', '#b8745a', '#c49a6c'], 0.082)
  }),
}

// ---------- Piedra viva ----------
// Dibujo de la cara: ventanas oscuras, hundidas, entre islas claras. Da 0 en la ventana y 1 en la isla.
const islas = (x0, z0, f) => { const x = x0 * 1.35, z = z0 * 1.35, a = sin(x * 9 + 2.2 * sin(z * 7 + f) + f), b = sin(z * 10 + 2 * sin(x * 8 - f) + f * 2), c = sin((x + z) * 17 + f * 3) * 0.35; return suave(-0.35, 0.3, a * b + c * 0.7) * mezcla(0.5, 1, suave(0.1, 0.5, abs(a) + abs(b) * 0.5)) }
const TIERRAS = [['#4f2a20', '#a9683f', '#cf9a70'], ['#5a3527', '#b98258', '#dbb088'], ['#4a3229', '#9c7a5e', '#c9ab8c'], ['#5b2c20', '#a35a3a', '#cb8a62']]
// Un par de hojas de talla k (ancho) en p. Cada mitad es una D que se hunde hacia el cuello.
function piedra(M, p, giro, k, lod, f, tono3, { fina = 0, abre = 0.05, hondo = 0.62 } = {}) {
  const nu = fina || [18, 11, 7][lod], nv = fina ? fina * 0.6 : [12, 7, 4][lod]
  M.con(coloca(p, [0, 1, 0], giro, k), () => {
    for (const s of [1, -1]) M.parche(nu, round(nv), (u, v) => {
      const a = u * TAU, c = cos(a), d = sin(a), cara = min(1, v / 0.68), lado = max(0, (v - 0.68) / 0.32), g = (cara < 1 ? sin(cara * PI * 0.5) * 0.985 + 0.015 * cara : 1 - 0.34 * pow(lado, 1.3))
      const X = 0.5 * Math.sign(c) * pow(abs(c), 0.8), Z = d > 0 ? 0.37 * pow(d, 0.72) : -0.05 * pow(-d, 0.4)
      const x = X * g, z = Z * g + 0.05 + 0.05 * (1 - g), hueco = islas(x, z * s, f) - 1
      return [x, 0.16 * (1 - pow(cara, 3.4)) + 0.05 * sin(PI * limita(z / 0.42)) * (1 - lado) + (cara < 1 ? 0.03 * hueco * (1 - pow(cara, 6)) : 0) - hondo * pow(lado, 1.15), s * (z + abre * 0.5)]
    }, {
      cierra: true, voltea: s > 0, uv: (u, v) => [u * 3, v * 3], dat: (u, v) => [CLASE.piel, 0.15, v < 0.6 ? 0.5 : 0.25, 0.5],
      col: (u, v) => { const a = u * TAU, cara = min(1, v / 0.68), g = sin(cara * PI * 0.5), x = 0.5 * cos(a) * g, z = (sin(a) > 0 ? 0.37 * sin(a) : 0) * g + 0.05, i = v > 0.66 ? 1 : max(islas(x, z * s, f), suave(0.9, 1, cara)), borde = exp(-pow((i - 0.55) / 0.16, 2)); return v > 0.7 ? funde(tono3[1], '#b5a08a', suave(0.7, 0.86, v)) : funde(funde(tono3[0], tono3[1], i), tono3[2], borde * 0.7) },
    })
  })
}
const piedraViva = {
  alto: 0.19, semilla: 367, rigidez: 0, detalle: 1.6, hoja: { col: ['#a9683f', '#b98258'] }, aire: 0.36,
  cuerpo(M, r, lod) {
    // Un montículo de arena gruesa: el motor siembra 4 cm abajo del pasto y una planta de 2 cm quedaría enterrada.
    // En sus dos orillas hay plantas, no arena: a ellas apuntan los rótulos «Hoja» y «Flor» de la lámina.
    const orilla = (a) => 0.235 * (1 + 0.04 * sin(a * 3 + 1) + 0.03 * sin(a * 7)), suelo = (x, z) => 0.07 * (1 - pow(min(1, Math.hypot(x - 0.035, z) / orilla(Math.atan2(z, x - 0.035))), 5))
    M.parche([40, 20, 10][lod], [12, 6, 3][lod], (u, v) => { const a = u * TAU, d = orilla(a) * v; return [0.035 + cos(a) * d, suelo(0.035 + cos(a) * d * 0.9999, sin(a) * d * 0.9999) + (v > 0.05 && v < 0.95 ? 0.004 * sin(a * 23 + v * 31) : 0), sin(a) * d] }, { cierra: true, voltea: true, uv: (u, v) => [u * 9, v * 4], dat: [CLASE.piel, 0, 0.05, 0.5], col: (u, v) => rampa(['#5f4230', '#7d5a3e', '#94704f'], 0.5 + 0.3 * sin(u * 77 + v * 53) + 0.2 * sin(u * 191 - v * 17)) })
    const sitios = [], flores = []
    for (let g = 0; g < 11; g++) {
      const a = g * DORADO + 0.4, d = 0.185 * sqrt((g + 0.25) / 9), c = g > 8 ? [[-0.187, 0.055], [0.222, 0.1]][g - 9] : [0.035 + cos(a) * d, sin(a) * d], n = [3, 2, 4, 1, 2, 3, 1, 2, 1, 1, 1][g], tono3 = TIERRAS[g % 4], g0 = r() * TAU
      for (let i = 0; i < n; i++) {
        const b = g0 + (i * TAU) / max(2, n), e = n > 1 ? 0.027 : 0, k = mezcla(0.04, 0.054, r()), x = c[0] + cos(b) * e, z = c[1] + sin(b) * e, y = suelo(x, z) + k * (g > 8 ? 0.5 : 0.14), giro = b + azar(r, 0.5)
        sitios.push([x, z, k * 0.56])
        M.brota(0.1 + 0.5 * r(), 0, [x, y, z], () => piedra(M, [x, y, z], giro, k, lod, r() * 9, tono3))
        // Funda seca de papel: lo que queda del par de hojas del año pasado.
        if (lod < 2 && i % 2 === 0) M.parche([14, 8][lod], 1, (u, v) => { const t = u * TAU, q = k * (0.5 + 0.1 * v) * (1 + 0.08 * sin(t * 5 + g)); return [x + cos(t) * q, y - 0.006 + v * (0.006 + 0.003 * sin(t * 6 + i)), z + sin(t) * q * 0.9] }, { cierra: true, col: (u, v) => rampa(['#a89478', '#d9cbb2', '#efe6d2'], v * 0.7 + 0.3 * sin(u * 40)), dat: [CLASE.seco, 0.4, 0.1, 0.5] })
        if (g === 10 || (g < 9 && (g + i) % 5 < 2)) flores.push([x, y + k * 0.1, z, k])
      }
    }
    for (const [i, [x, y, z, k]] of flores.entries()) {
      const d = unidad([azar(r, 0.25), 1, azar(r, 0.25)]), p = [x, y, z], t = 0.046 * mezcla(0.85, 1.15, r())
      M.brota('flor', r() * 0.7, p, () => (lod > 1 ? bola(M, suma(p, d, 0.008), [t * 0.46, t * 0.12, t * 0.46], '#f4cb25', [CLASE.petalo, 0.5, 0.2, 0.5], d, 6) : lod ? florita(M, p, d, t, 16, ['#f0bf1e', '#f9dc4a'], '#f7de6a', 1.5) : florita(M, p, d, t * 1.12, 30, ['#eab81c', '#f6d233'], '#f0cf52', 1.7)))
      if (lod < 2 && i % 2) M.brota('fruto', r() * 0.7, p, () => bola(M, suma(p, d, 0.004), [0.006, 0.005, 0.006], '#a98b66', [CLASE.piel, 0, 0.2, 0.5], d, 7))
    }
    // Guijarros del mismo color que las plantas: ahí está el disfraz.
    for (let i = 0, puestos = 0; i < 1200 && puestos < [250, 110, 40][lod]; i++) {
      const a = r() * TAU, d = orilla(a) * 0.95 * sqrt(r()), x = 0.035 + cos(a) * d, z = sin(a) * d, k = mezcla(0.0045, 0.02, pow(r(), 2.2)) * [1, 1.15, 1.6][lod]
      if (z * 0.35 - x > 0.195 || x * 0.75 + z * 0.35 > 0.2 || sitios.some(([sx, sz, sr]) => Math.hypot(x - sx, z - sz) < sr + k * 0.7)) continue
      puestos++
      const f = r() * 9, c = rampa(['#6f3f2e', '#8f563b', '#a27a5c', '#7d6a5a', '#b39c80', '#5f544c'], r())
      M.con(coloca([x, suelo(x, z) + k * 0.15, z], unidad([azar(r, 0.5), 1, azar(r, 0.5)]), r() * 6, [k, k * mezcla(0.45, 0.75, r()), k * mezcla(0.65, 1, r())]), () => M.torno([7, 5, 4][lod], [4, 3, 2][lod], (v, t) => [sin(PI * v) * (1 + 0.16 * sin(t * 2 + f) + 0.1 * sin(t * 3 - f)), -cos(PI * v)], { col: (u, v) => funde(c, '#e6d3b8', 0.22 * limita(sin(u * 11 + f + v * 5))), dat: [CLASE.piel, 0, 0.3, 0.7] }))
    }
  },
}

// ---------- Flores ----------
const FLORES = {
  'biznaga-dorada': {
    receptaculo: { r: 0.13, alto: 0.42, y: -0.4, col: '#b9a862', v: 1 },
    sepalos: { n: 26, espiral: true, largo: 0.36, ancho: 0.1, beta: [0.8, 1.2], abre: [30, 12], talla: [0.55, 1], radio: 0.14, sube: -0.1, escalon: -0.16, cae: 0.1, copa: 0.35, clase: CLASE.petalo, col: ['#9a6f2c', '#d9b244'] },
    petalos: [{ n: 46, espiral: true, largo: 0.52, ancho: 0.108, beta: [1.2, 0.8], abre: [30, 62], talla: [0.84, 1.02], radio: 0.07, escalon: 0.06, cae: 0.05, copa: 0.4, brillo: 0.7, pinta: pinta({ base: '#dd9a1a', punta: '#f9dc3a', garganta: '#c9861c', veta: 0.08 }) }],
    estambres: { n: 130, espiral: true, radio: 0.1, largo: 0.19, abre: [3, 46], col: '#f6dd7a', grueso: 0.0045, antera: { largo: 0.022, grueso: 0.009, col: '#eebb2c' } },
    pistilo: { largo: 0.27, grueso: 0.02, col: '#e6d98a', estigma: { n: 11, talla: 0.011, largo: 0.06, col: '#f2e7a6' } },
  },
  viejito: {
    receptaculo: { r: 0.14, alto: 0.62, y: -0.56, col: '#ecc9bf', v: 1 },
    sepalos: { n: 26, espiral: true, largo: 0.3, ancho: 0.13, beta: [0.9, 1], abre: [34, 10], talla: [0.45, 1], radio: 0.155, sube: -0.1, escalon: -0.34, cae: 0.1, copa: 0.3, clase: CLASE.petalo, col: ['#e3b3aa', '#f4d6cd'] },
    petalos: [{ n: 24, espiral: true, largo: 0.46, ancho: 0.17, beta: [1, 0.8], abre: [36, 74], talla: [0.82, 1.02], radio: 0.09, escalon: 0.04, cae: 0.3, copa: 0.3, brillo: 0.4, pinta: pinta({ base: '#fff6ec', punta: '#fae4dc', garganta: '#faf2e0', veta: 0.06, orilla: '#f0cdc4' }) }],
    estambres: { n: 120, espiral: true, radio: 0.13, largo: 0.24, abre: [6, 42], col: '#f5ead0', grueso: 0.005, antera: { largo: 0.024, grueso: 0.011, col: '#ecd89a' } },
    pistilo: { largo: 0.44, grueso: 0.022, col: '#f3ded0', estigma: { n: 9, talla: 0.013, largo: 0.07, col: '#f3e4b8' } },
  },
}
// Cirio y palma china
Object.assign(FLORES, {
  cirio: {
    pie: { largo: 0.3, grueso: 0.02, col: '#b0a468' }, receptaculo: { r: 0.09, alto: 0.08, col: '#c9bf86' },
    sepalos: { n: 5, largo: 0.3, ancho: 0.3, beta: [0.7, 0.9], abre: 20, radio: 0.09, copa: 0.5, col: ['#b9b06c', '#e6dca6'] },
    tubo: { largo: 0.7, radio: 0.13, boca: 0.25, curva: 1.3, col: '#f8f0cc' },
    petalos: [{ n: 5, largo: 0.36, ancho: 0.4, beta: [0.5, 0.7], abre: 98, radio: 0.24, sube: 0.66, cae: 0.3, copa: 0.3, brillo: 0.3, pinta: pinta({ base: '#f6ecc0', punta: '#fcf6dd', veta: 0.08 }) }],
    estambres: { n: 10, radio: 0.11, largo: 1.1, abre: [3, 10], col: '#f7edc8', grueso: 0.0075, curva: 0.05, antera: { largo: 0.055, grueso: 0.02, col: '#e6c257' } },
    pistilo: { ovario: { r: 0.07, alto: 0.16, col: '#b6bb70' }, largo: 0.98, grueso: 0.012, col: '#e8dca0', estigma: { n: 3, talla: 0.016, largo: 0.05, col: '#efe2a4' } },
  },
  'palma-china': {
    pie: { largo: 0.34, grueso: 0.03, col: '#b3bd86' }, receptaculo: { r: 0.11, alto: 0.1, col: '#c6cd9c' },
    petalos: [{ n: 3, vueltas: 2, largo: 0.8, ancho: 0.5, beta: [0.9, 0.85], abre: [44, 38], radio: 0.07, cae: -0.5, copa: 0.3, onda: 0, brillo: 0.35, pinta: pinta({ base: '#f2f3da', punta: '#fffdf3', garganta: '#dfe6bc', veta: 0.06 }) }],
    estambres: { n: 6, radio: 0.12, largo: 0.3, abre: 14, col: '#faf7ea', grueso: 0.028, curva: 0.04, giro: 0.5, antera: { largo: 0.045, grueso: 0.024, col: '#eccf63' } },
    pistilo: { ovario: { r: 0.085, alto: 0.42, col: '#b9c98e' }, largo: 0.5, grueso: 0.05, col: '#cfd9a8', estigma: { n: 3, talla: 0.035, largo: 0.05, col: '#eef0d4' } },
  },
})

// Agave azul y piedra viva. La welwitschia no da flores.
Object.assign(FLORES, {
  'agave-azul': {
    receptaculo: { r: 0.085, alto: 0.52, y: -0.5, col: '#8d9a6c', v: 4 },
    petalos: [{ n: 3, vueltas: 2, largo: 0.38, ancho: 0.3, beta: [0.6, 0.7], abre: [14, 10], radio: 0.065, copa: 0.25, cae: 0.06, onda: 0, varia: 0, pinta: pinta({ base: '#9dad6a', punta: '#c3cd90', veta: 0.14, orilla: '#d6dba8' }) }],
    estambres: { n: 6, largo: 0.82, abre: [9, 16], radio: 0.045, col: '#dfe3b0', grueso: 0.011, curva: 0.06, antera: { largo: 0.2, grueso: 0.017, col: '#e3c24c', cruza: true } },
    pistilo: { largo: 0.72, grueso: 0.014, col: '#d3d99c', estigma: { n: 3, talla: 0.016, largo: 0.02, col: '#e9e3a8' } },
  },
  'piedra-viva': {
    receptaculo: { r: 0.09, alto: 0.2, y: -0.2, col: '#a3ad80' },
    sepalos: { n: 6, largo: 0.24, ancho: 0.34, beta: [0.7, 0.8], abre: 58, radio: 0.08, copa: 0.4, col: ['#8c9a6b', '#b5bd8c'] },
    petalos: [{ n: 84, espiral: true, largo: 0.46, ancho: 0.082, beta: [0.6, 0.5], abre: [84, 52], talla: [1.04, 0.78], radio: 0.07, escalon: 0.05, cae: 0.18, copa: 0.15, brillo: 0.6, pinta: pinta({ base: '#f8e27a', punta: '#f2c21c', garganta: '#fdf3b8', veta: 0.06 }) }],
    estambres: { n: 110, espiral: true, radio: 0.05, largo: 0.17, abre: [2, 34], col: '#fbeea6', grueso: 0.005, antera: { largo: 0.022, grueso: 0.01, col: '#f3c832' } },
    pistilo: { largo: 0.07, grueso: 0.03, col: '#dfe0a0', estigma: { n: 6, talla: 0.01, largo: 0.1, col: '#f3ecb0' } },
  },
})

// ---------- Frutos ----------
const opaco = [CLASE.piel, 0.05, 0.35, 0.5]
const FRUTOS = {
  'biznaga-dorada': { tipo: 'Baya con lana', lana: 4200, rabo: 0, talla: 0.018, w: 0.66, e: 0.6, piel: (u, v) => funde(rampa(['#efe2a6', '#ece7d8', '#b9bd72', '#a8ac62'], limita(v + 0.1 * sin(u * 40))), '#fffdf4', pow(abs(sin(u * 57 + v * 23)), 6) * 0.6 * (1 - v)), dat: [CLASE.seco, 0.2, 0.15, 0.5], corte: 'largo', capas: [['Pared con lana', 1, '#e0d49a'], ['Interior con semillas', 0.86, ['#f1efd6', '#e6e6ba']]], semillas: { n: 70, r: [0, 0.74], a: 0.032, b: 0.04, col: '#4a2c17' } },
  viejito: { tipo: 'Baya', talla: 0.045, w: 0.62, e: 0.68, hombro: -0.1, piel: ['#ecc0b4', '#dd989a', '#cc7f86'], dat: [CLASE.piel, 0.15, 0.5, 0.95], corte: 'largo', capas: [['Cáscara con escamitas', 1, '#cf8088'], ['Pulpa con semillas', 0.9, ['#f9ece8', '#f0cdcb']]], semillas: { n: 170, r: [0, 0.8], a: 0.013, b: 0.016, col: '#1d1a18' }, rabo: 0 },
  cirio: { tipo: 'Cápsula', talla: 0.014, w: 0.44, e: 0.72, n: 3, hondo: 0.2, hombro: -0.1, piel: ['#b98f4c', '#d3b06c', '#c9a45f'], dat: opaco, corte: 'ancho', gajos: 3, capas: [['Cáscara seca', 1, '#b48a4a'], ['Tres cámaras', 0.86, ['#ecdcb0', '#f6ecce']]], pared: '#c9a45f', centro: 0.1, ancha: 0.12, semillas: { n: 12, r: [0.3, 0.62], a: 0.026, b: 0.045, col: '#b98f54' } },
  'palma-china': { tipo: 'Baya dulce que cuelga', talla: 0.07, w: 0.42, e: 0.58, punta: 0.07, n: 3, hondo: 0.05, piel: ['#7f9150', '#98a05c', '#a98a55'], dat: opaco, corte: 'ancho', gajos: 6, capas: [['Cáscara', 1, '#8c8f52'], ['Pulpa dulce', 0.94, ['#e6d6a4', '#f1e6c0']], ['Columnas de semillas', 0.66, ['#d9c68e', '#eadcae']]], pared: '#e3d3a0', centro: 0.14, semillas: { gajo: 1, r: [0.42, 0.42], a: 0.045, b: 0.05, col: '#1b1817' }, colgante: 0.5 },
}

Object.assign(FRUTOS, {
  'agave-azul': { tipo: 'Cápsula', talla: 0.045, w: 0.52, e: 0.62, n: 3, hondo: 0.24, piel: (u, v) => funde(rampa(['#5f4833', '#7a5f45', '#9a7f5c'], limita(v * 0.7 + 0.2)), '#33261a', 0.6 * pow(1 - abs(sin(u * PI * 3)), 6)), dat: opaco, corte: 'ancho', gajos: 3, capas: [['Cáscara seca', 1, '#6f553c'], ['Tres cámaras', 0.87, ['#e3d3a8', '#efe3c2']]], pared: '#a8895f', centro: 0.1, ancha: 0.11, semillas: { n: 42, r: [0.24, 0.72], a: 0.036, b: 0.026, col: '#1a1613' } },
  welwitschia: { especial: 'conoConAla', tipo: 'Cono hembra (no es fruto)', talla: 0.07 },
  'piedra-viva': { tipo: 'Cápsula que se abre con agua', talla: 0.013, w: 1.12, e: 0.56, hombro: -0.3, punta: 0.1, n: 6, hondo: 0.07, piel: ['#8f7350', '#a98b66', '#c6ab84'], dat: opaco, corte: 'ancho', gajos: 6, capas: [['Cáscara seca', 1, '#9a7c58'], ['Seis cámaras', 0.88, ['#ead9b6', '#f4e9cd']]], pared: '#b99a72', centro: 0.12, ancha: 0.1, semillas: { n: 66, r: [0.26, 0.76], a: 0.02, b: 0.026, col: '#7a4c2c' } },
})
// El cono de la welwitschia, con una semilla y su ala de papel a un lado.
const RAROS = {
  conoConAla(M, f, r, corte, fino, partes) {
    const filas = fino < 0.6 ? 9 : 13, x0 = -0.2, W = (t) => 0.25 * pow(sin(PI * mezcla(0.12, 0.95, t)), 0.75)
    M.con(coloca([x0, -0.44, 0], [0, 1, 0]), () => M.torno(14, 10, (v) => [W(v) * 0.9, v * 0.9], { col: '#8a5a44', dat: opaco }))
    // Escamas encimadas en cuatro filas, cada par cruzado con el de abajo.
    for (let i = 0; i < filas; i++) for (let j = 0; j < 4; j++) {
      const t = (i + 0.15) / filas, a = (j / 4) * TAU + (i % 2) * PI * 0.25 + 0.4, R = W(t), h = 0.155, c = funde(rampa(['#9a6a50', '#b8745a', '#c49a6c'], limita(0.3 + 0.5 * t + azar(r, 0.15))), '#7fa08f', 0.22 * r())
      M.parche(8, 6, (u, v) => { const q = (u - 0.5) * 1.5 * (1 - 0.72 * pow(v, 2.6)), g = R * (1 + 0.05 * sin(v * PI)) + 0.014 + 0.018 * v, b = a + q; return [x0 + cos(b) * g, -0.45 + t * 0.9 + v * h - 0.02 * q * q, sin(b) * g] }, { col: (u, v) => funde(c, v > 0.72 || abs(u - 0.5) > 0.42 ? '#e0bd92' : '#6f4632', v > 0.72 || abs(u - 0.5) > 0.42 ? 0.55 : 0.28 * (1 - v)), dat: opaco })
    }
    M.tubo([[x0 - 0.03, -0.66, 0, 0.032], [x0, -0.44, 0, 0.04]], 8, { col: '#8a6a4c', dat: [CLASE.tallo, 0, 0.25, 0.5] })
    // Semilla alada: casi redonda y delgada como papel.
    M.con(coloca([0.33, -0.08, 0.06], unidad([0.12, 1, 0.25])), () => {
      M.parche(26, 6, (u, v) => { const t = u * TAU, q = v * (0.17 + 0.012 * sin(t * 5) + 0.008 * sin(t * 11)); return [sin(t) * q * 0.95, 0.03 + cos(t) * q * 1.12, 0.012 * sin(t * 3 + v * 3) * v] }, { cierra: true, col: (u, v) => funde(rampa(['#cdb489', '#e8d9bc', '#f6ecd6'], v), '#b89a6c', 0.35 * pow(abs(sin(u * TAU * 16)), 6)), dat: [CLASE.seco, 0.6, 0.2, 0.5] })
      M.con(coloca([0, 0.02, 0], [0, 1, 0], 0, [0.045, 0.085, 0.024]), () => M.esfera(1, 10, { col: (u, v) => rampa(['#7a5a3c', '#a07c54'], v), dat: opaco }))
      M.tubo([[0, 0.1, 0.004, 0.006], [0, 0.225, 0.006, 0.001]], 5, { col: '#8a6844', dat: opaco })
    })
    partes.push({ n: 'Escamas en cuatro filas, como tejas', p: [x0 + 0.2, 0.08, 0.16] }, { n: 'Semilla', p: [0.33, -0.06, 0.1] }, { n: 'Ala de papel: se la lleva el viento', p: [0.45, 0.05, 0.08] })
  },
}

// ---------- Láminas de hoja ----------
// Un pedazo de tallo con costillas: pon dibuja lo que nace en cada areola.
function trozo(M, r, { filas = 3, cada = 4, piel, hondo = 0.13, ancho = 0.84 }, pon) {
  const z = (x) => hondo * pow(abs(cos((x / ancho + 0.5) * PI * filas + PI * 0.5)), 0.7)
  M.parche(filas * 14, 10, (u, v) => { const x = (u - 0.5) * ancho, q = z(x); return [x, v * 0.96 + 0.015 * sin(u * 21) * (v > 0.5 ? 1 : -1), q - 0.16 * pow(abs(u - 0.5) * 2, 3)] }, { col: (u, v) => rampa(piel, pow(abs(cos((u) * PI * filas + PI * 0.5)), 0.8)), dat: [CLASE.piel, 0.05, 0.45, 0.5], uv: (u, v) => [u * 3, v * 3] })
  for (let i = 0; i < filas; i++) for (let j = 0; j < cada; j++) { const x = ((i + 0.5) / filas - 0.5) * ancho; pon([x, (j + 0.5 + (i % 2) * 0.28 - 0.14) / cada * 0.96, z(x) - 0.16 * pow(abs(x / ancho) * 2, 3)], i, j) }
}
const HOJAS = {
  'biznaga-dorada': { t: 'espina', real: 0.11, dibuja: (M, r) => trozo(M, r, { piel: ['#33502c', '#56793f', '#86a55e'] }, (p) => {
    M.con(coloca(p, [0, 0, 1], 0, [0.022, 0.014, 0.036]), () => M.esfera(1, 10, { col: '#dccb8c', dat: [CLASE.polen, 0.1, 0.1, 0.5] }))
    for (let k = 0; k < 9; k++) { const a = (k / 9) * TAU + azar(r, 0.16), L = mezcla(0.17, 0.25, r()); M.tubo([0, 0.5, 1].map((t) => [p[0] + cos(a) * L * t, p[1] + sin(a) * L * t, p[2] + 0.02 + L * 0.42 * t - 0.03 * t * t, 0.0062 * (1 - t * 0.93)]), 6, { col: (u, v) => rampa(['#c58f26', '#eab92f', '#f7dc6a'], v), dat: [CLASE.piel, 0.45, 0.7, 0.5] }) }
    for (let k = 0; k < 4; k++) { const a = [-1.57, 0.5, 2.64, 1.57][k] + azar(r, 0.2), L = mezcla(0.28, 0.38, r()); M.tubo([0, 0.33, 0.66, 1].map((t) => [p[0] + cos(a) * L * 0.5 * t, p[1] + sin(a) * L * 0.5 * t - L * 0.34 * t * t, p[2] + 0.02 + L * 0.8 * t * (1 - 0.28 * t), 0.0095 * (1 - t * 0.94)]), 7, { col: (u, v) => funde(rampa(['#b57a22', '#dca92c', '#f6d760'], v), '#a06a1e', 0.35 * pow(abs(sin(v * 34)), 8)), dat: [CLASE.piel, 0.45, 0.7, 0.5] }) }
  }), puntos: [['Areola: de aquí brotan', 0, 0.36], ['Espina central, fuerte y curva', -0.27, 0.58], ['Espinas de la orilla', 0.4, 0.8], ['Costilla: se abre cuando llueve', 0.14, 0.04]] },
  viejito: { t: 'espina', real: 0.22, dibuja: (M, r) => trozo(M, r, { filas: 4, cada: 3, hondo: 0.07, piel: ['#4e6142', '#7b936a', '#a3b38c'] }, (p, i, j) => {
    M.con(coloca(p, [0, 0, 1], 0, [0.014, 0.009, 0.02]), () => M.esfera(1, 8, { col: '#d8ccb0', dat: [CLASE.polen, 0.1, 0.1, 0.5] }))
    for (let k = 0; k < 24; k++) { const a = r() * TAU, L = mezcla(0.3, 0.75, r()), f = r() * 6, o = azar(r, 0.16), q = mezcla(0.06, 0.16, r()); M.tubo([0, 0.16, 0.33, 0.5, 0.67, 0.84, 1].map((t) => [p[0] + cos(a) * 0.05 * min(1, t * 3) + o * t + 0.022 * sin(t * 11 + f) * (0.3 + t), p[1] + sin(a) * 0.05 * min(1, t * 3) - L * pow(t, 1.3) + 0.03 * t, p[2] + 0.01 + q * sin(min(1, t * 1.5) * PI * 0.6) + 0.018 * sin(t * 9 + f), 0.0022 * (1 - t * 0.6)]), 4, { col: rampa(['#cfc8b8', '#f4f1ea', '#ffffff'], r()), dat: [CLASE.piel, 0.5, 0.45, 0.5] }) }
    for (let k = 0; k < 3; k++) { const a = k * 2.1 + i + j, L = mezcla(0.1, 0.2, r()); M.tubo([[...p, 0.0055], [p[0] + cos(a) * L * 0.5, p[1] + sin(a) * L * 0.5, p[2] + L * 0.5, 0.004], [p[0] + cos(a) * L, p[1] + sin(a) * L - 0.01, p[2] + L * 0.9, 0.0005]], 6, { col: (u, v) => rampa(['#a8863a', '#d6b75a', '#f0dc98'], v), dat: [CLASE.piel, 0.4, 0.7, 0.5] }) }
  }), puntos: [['Pelo: son espinas muy finas', 0.3, 0.2], ['Espina fuerte, escondida', -0.16, 0.86], ['Areola', 0.1, 0.5], ['Tallo verde: hace la fotosíntesis', -0.41, 0.94]] },
  // Una varita con sus hojitas en grupos, cada uno junto a una espina.
  cirio: { t: 'simple', real: 0.13, dibuja(M, r) {
    const en = (t) => [0.04 * sin(t * 5), t * 0.98, 0.02 * cos(t * 4)]
    M.tubo([0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => [...en(t), mezcla(0.021, 0.008, t)]), 10, { col: (u, v) => rampa(['#6f604c', '#9a886c', '#b5a488'], 0.5 + 0.5 * sin(v * 50 + u * 9)), dat: tallo(0.5) })
    for (let i = 0; i < 9; i++) {
      const t = mezcla(0.06, 0.97, i / 8), p = en(t), a = i % 2 ? 0.15 : PI - 0.15, d = [cos(a), 0.35, 0.3 * sin(i * 2)]
      M.tubo([[...p, 0.011], [...suma(p, d, 0.07), 0.006], [...suma(p, d, 0.15), 0.0006]], 6, { col: (u, v) => rampa(['#8a7a62', '#5f5347', '#3f362e'], v), dat: tallo(0.5) })
      for (let k = 0; k < 4; k++) { const b = a + (k - 1.5) * 0.5, L = mezcla(0.17, 0.27, r()) * (1 - 0.3 * t); M.con(coloca(suma(p, d, 0.015), unidad([cos(b), 0.35 + 0.35 * sin(b * 2 + k), 0.55 * (k % 2 ? 1 : 0.3)]), 0, 1), () => lamina(M, { largo: L, ancho: 0.56, beta: [1.5, 0.6], cae: 0.15, copa: 0.2, pasos: 10, cara: 4, varia: 0.1, clase: CLASE.hoja, trans: 0.7, brillo: 0.35, col: ['#6a9440', '#a5c468'] }, r)) }
    }
  }, puntos: [['Hojita: se cae en primavera', 0.2, 0.62], ['Espina: resto de una hoja anterior', -0.12, 0.42], ['Varita', 0.03, 0.02]] },
  'palma-china': { t: 'paralela', real: 0.45, dibuja(M, r) {
    const W = (v) => 0.055 * pow(sin(PI * limita(0.2 + v * 0.77)), 0.55)
    M.parche(10, 40, (u, v) => { const k = (u - 0.5) * 2; return [k * W(v), v * 0.95, 0.03 * k * k - 0.02 * v * v] }, { col: (u, v) => funde(rampa(['#637b4e', '#7d9466', '#95aa7c'], 0.5 + 0.4 * sin(u * 34) * 0.6), abs(u - 0.5) > 0.46 ? '#8a5f3c' : v < 0.05 ? '#e6e2c4' : '#7d9466', abs(u - 0.5) > 0.46 || v < 0.05 ? 0.85 : 0), dat: [CLASE.paralela, 0.3, 0.4, 0.5] })
    M.tubo([[0, 0.94, -0.018, 0.009], [0, 0.975, -0.02, 0.006], [0, 1.01, -0.02, 0.0008]], 8, { col: (u, v) => rampa(['#8a5f3c', '#4a2c1c'], v), dat: [CLASE.tallo, 0, 0.5, 0.5] })
    for (let i = 0; i < 44; i++) { const v = mezcla(0.08, 0.92, (i + r()) / 44), s = i % 2 ? 1 : -1, l = mezcla(0.05, 0.14, r()), f = r() * 6, giro = mezcla(3, 7, r()); M.tubo([0, 0.14, 0.28, 0.42, 0.56, 0.7, 0.85, 1].map((t) => [s * (W(v) + l * 0.55 * t + 0.02 * sin(t * giro + f) * t), v + l * 0.5 * t + 0.022 * sin(t * giro) * t, 0.028 + 0.03 * sin(t * giro + 1) * t, 0.0034 * (1 - 0.5 * t)]), 4, { col: rampa(['#d9d2bd', '#fbf8ee'], r()), dat: [CLASE.piel, 0.5, 0.3, 0.5] }) }
  }, puntos: [['Hilos que se sueltan de la orilla', 0.13, 0.5], ['Espina de la punta', 0, 0.99], ['Hoja dura, en canal', 0, 0.3], ['Base clara, pegada al tronco', 0, 0.02]] },
}

Object.assign(HOJAS, {
  // Penca entera; la base va cortada para ver las fibras y el agua que guarda.
  'agave-azul': { t: 'penca', real: 1.05, dibuja(M, r) {
    const W = (v) => 0.062 * (v < 0.5 ? mezcla(0.7, 1, sin(v * PI)) : pow(max(0, cos((v - 0.5) * PI)), 0.72)), y = (v) => 0.02 + v * 0.93
    for (const k of [1, -1]) M.parche(14, 44, (u, v) => { const q = (u - 0.5) * 2; return [q * W(v), y(v), 0.022 * q * q * (1 - 0.5 * v) + (k > 0 ? 0 : -0.034 * pow(1 - v, 0.7) * (1 - q * q))] }, { voltea: k < 0, uv: (u, v) => [u, v * 3], dat: [CLASE.piel, 0.08, 0.25, 0.5], col: (u, v) => { const o = abs(u - 0.5) * 2, marca = exp(-pow((o - 0.72 + 0.35 * abs(v - 0.45)) * 14, 2)) * 0.45; return funde(funde(rampa(['#6f9094', '#86a5a6', '#a6bfbd'], limita(0.5 + 0.2 * sin(v * 23 + u * 3) + 0.14 * sin(u * 30))), '#b9cdc9', marca), o > 0.95 ? '#8a5a3c' : '#c9d6bf', o > 0.95 ? 0.65 : 0.85 * exp(-v * 11)) } })
    for (const s of [-1, 1]) for (let i = 1; i < 46; i++) { const v = (i + azar(r, 0.25)) / 46 * 0.96, x = s * W(v); M.tubo([[x * 0.97, y(v), 0.02, 0.0042], [x + s * 0.007, y(v) + 0.003, 0.022, 0.0026], [x + s * 0.011, y(v) + 0.008, 0.022, 0.0004]], 5, { col: (u, t) => rampa(['#9a6a48', '#7a4a2c', '#4a2c1c'], t), dat: [CLASE.tallo, 0, 0.5, 0.5] }) }
    M.tubo([[0, y(0.985), 0.004, 0.0075], [0, y(1.01), 0.004, 0.005], [0, y(1.045), 0.004, 0.0005]], 9, { col: (u, t) => rampa(['#6b3f28', '#3f2620', '#241512'], t), dat: [CLASE.piel, 0, 0.7, 0.5] })
    // Corte de la base
    M.parche(18, 4, (u, v) => { const t = u * TAU, q = cos(t); return [q * W(0) * v, 0.019 - 0.004 * v, 0.008 + (sin(t) > 0 ? 0.012 * q * q : -0.03 * (1 - q * q)) * v] }, { cierra: true, voltea: false, col: (u, v) => funde('#eef0da', '#9db79a', suave(0.8, 1, v)), dat: [CLASE.piel, 0.2, 0.5, 0.5] })
  }, puntos: [['Púa de la punta', 0, 1.0], ['Dientes de la orilla', 0.068, 0.62], ['Cera azulada: no deja salir el agua', 0, 0.45], ['Base clara, unida a la piña', 0, 0.06]] },
  // Una sola hoja: entera junto al tronco y rota en tiras hacia la punta.
  // Va como «simple»: el texto de «paralela» la haría pasar por monocotiledónea, y es gimnosperma.
  welwitschia: { t: 'simple', real: 2.5, dibuja(M, r) {
    const n = 8
    for (let i = 0; i < n; i++) {
      const u0 = i / n, m = (i + 0.5) / n - 0.5, L = mezcla(0.78, 0.98, r()), f = r() * 6, vira = m * 0.55 + azar(r, 0.09), tw = azar(r, 1.6), flaca = mezcla(0.5, 0.86, r()), gasta = mezcla(0.62, 0.95, r())
      M.parche(6, 60, (u, v) => {
        const sep = suave(0.34, 0.66, v), W = (0.54 / n) * mezcla(1.001, flaca, sep) * (1 - 0.8 * pow(v, 6)), q = u - 0.5, x = m * 0.54 + sep * vira * (v - 0.25) * 0.95 + 0.03 * sin(v * 9 + f) * sep, g = tw * sep * v * 1.4
        return [x + q * W * cos(g), v * L + 0.012 * sin(u * 3 + f) * (v > 0.98 ? 1 : 0), q * W * sin(g) + 0.05 * sin(v * 7 + f) * sep + 0.05 * cos((m * 0.54 + q * W) * 6) + 0.006 * sin((m * 0.54 + q * W) * 60) * (1 - sep)]
      }, { uv: (u, v) => [mezcla(u0, u0 + 1 / n, u), v], dat: [CLASE.paralela, 0.25, 0.3, 0.5], col: (u, v) => funde(rampa(['#a8bd9c', '#7f9d79', '#6f8f6a', '#748a58', '#9c9160', '#a58a66', '#8c7b6a'], limita((v / gasta) * 0.9 + 0.05 * sin(u * 8 + f))), '#7a5a42', 0.35 * suave(0.85, 1, v)) })
    }
    M.tubo([-0.3, -0.15, 0, 0.15, 0.3].map((x, i) => [x, -0.012 + 0.008 * sin(i * 2), -0.012, 0.034]), 10, { col: (u, v) => rampa(['#2f2723', '#4e4038', '#6f5c4c'], 0.5 + 0.5 * sin(v * 60 + u * 20)), dat: [CLASE.tallo, 0, 0.1, 0.5] })
  }, puntos: [['Aquí crece sin parar, toda la vida', 0, 0.06], ['Nervios paralelos', 0.1, 0.28], ['El viento la rompe en tiras', -0.2, 0.66], ['Punta vieja y seca', 0.24, 0.9]] },
  // Arriba, el par de hojas como se ve en el suelo; abajo, partido a la mitad.
  'piedra-viva': { t: 'jugosa', real: 0.07, dibuja(M, r) {
    M.con(coloca([0, 0.76, 0], unidad([0, 0.62, 0.9]), 0, 0.62), () => piedra(M, [0, 0, 0], 0, 1, 0, 2.3, TIERRAS[1], { fina: 84, hondo: 0.34 }))
    // Cada hoja por dentro: piel, tejido verde en forma de vaso y tejido transparente lleno de agua.
    for (const s of [-1, 1]) {
      const perfil = (k) => (u, v) => { const t = mezcla(-PI * 0.5, PI * 0.5, u), y = 0.5 + 0.5 * sin(t), ancho = (0.07 + 0.16 * pow(y, 0.6)) * sqrt(max(0, 1 - pow(max(0, y - 0.8) / 0.2, 2.2))) * k, x0 = 0.012 + (1 - k) * 0.1; return [s * (x0 + ancho * v), 0.03 + 0.36 * ((y - 0.5) * k + 0.5), 0.05 + (1 - k) * 0.03] }
      const capa = (k, col, trans, brillo) => M.parche(30, 8, perfil(k), { voltea: s < 0, col, dat: [CLASE.piel, trans, brillo, 0.5] })
      capa(1, (u) => rampa(['#c9b79c', '#b5a08a', '#a9683f', '#5a2f22'], limita(u * 1.02)), 0.05, 0.3)
      capa(0.94, () => funde('#5f8a4a', '#7fa862', 0.3), 0.2, 0.4)
      capa(0.82, (u, v) => rampa(['#dce6cc', '#eef4e0', '#f6f9ec'], 0.5 + 0.5 * sin(u * 30 + v * 12)), 0.55, 0.8)
    }
    M.tubo([[0, 0.05, 0.03, 0.055], [0, 0.0, 0.03, 0.032], [0.01, -0.07, 0.03, 0.016]], 12, { col: (u, v) => rampa(['#c9b79c', '#a08460', '#7a6044'], v), dat: [CLASE.tallo, 0, 0.2, 0.5] })
  }, puntos: [['Ventana: por aquí entra la luz', 0.17, 0.86], ['Rendija: de aquí sale la flor', -0.02, 0.77], ['Tejido verde: hace la fotosíntesis', 0.215, 0.2], ['Tejido transparente lleno de agua', -0.11, 0.24]] },
})

export default {
  formas: { 'biznaga-dorada': biznagaDorada, viejito, cirio, 'palma-china': palmaChina, 'agave-azul': agaveAzul, welwitschia, 'piedra-viva': piedraViva },
  flores: FLORES,
  frutos: FRUTOS,
  frutoRaro: RAROS,
  hojas: HOJAS,
  tallos: { 'biznaga-dorada': { tipo: 'costillas', n: 29, leña: 0 }, viejito: { tipo: 'costillas', n: 26, leña: 0 }, cirio: { tipo: 'esponja', claro: '#f2ead2', oscuro: '#cfc39c', n: 30, rot: { 0: 'Corteza lisa: no deja salir el agua' }, dice: ['Un tronco que guarda agua', 'Su madera es blanda y guarda agua para los meses secos.'] }, 'palma-china': { tipo: 'haces', fondo: '#dcc8a0', haz: '#7a5a3a', orilla: '#7b6d5f', n: 900, dice: ['No se cuenta su edad', 'Casi ninguna monocotiledónea engorda año con año, pero las yucas sí: agregan tubitos nuevos cerca de la orilla. No forman anillos que cuenten los años, así que su edad no se lee en el corte.'] }, 'agave-azul': { tipo: 'haces', fondo: '#f0ebd6', haz: '#c9bd8e', orilla: '#a9b78a', n: 620, dice: ['La piña es su tallo', 'Es corta, gorda y está llena de azúcar. Por dentro es un manojo de tubitos repartidos por todos lados, sin anillos para contar su edad.'] }, welwitschia: { sin: 1 }, 'piedra-viva': { sin: 1 } },
  anchoFlor: { 'biznaga-dorada': 0.05, viejito: 0.07, cirio: 0.01, 'palma-china': 0.05, 'agave-azul': 0.07, 'piedra-viva': 0.035 },
  partesFlor: {},
  diceHoja: {
    'agave-azul': ['Penca: una hoja que guarda agua', 'Tiene cera por fuera y por dentro un tejido con agua. Sus fibras la hacen dura; las de otros agaves se vuelven hilo.'],
    welwitschia: ['Hoja que no deja de crecer', 'Una sola lámina, sin rabito: sale directo del tallo. Por sus nervios entra el agua y sale el azúcar que fabrica.'],
  },
  mira: { 'palma-china': 58 },
}

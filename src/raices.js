import * as T from 'three'
import { CLASE, DORADO, PI, TAU, abs, cos, exp, floor, limita, max, mezcla, min, pow, rampa, sin, sqrt } from './vivo/base.js'
// Lo que no se ve: un bloque de tierra cortado y las raíces de cada planta, dibujadas según su tipo.
// Todo se mide en metros. El corte queda en z = 0 y las raíces asoman hacia quien mira.
const CORTEZA = ['#6f5436', '#a07d52', '#cdb28a', '#e2cfae'], JOVEN = ['#b99b6d', '#dcc9a4', '#efe3cb'], dato = (r) => [CLASE.tallo, 0.05, 0.25, r()]
export const TIPO_RAIZ = {
  extendida: ['Raíces extendidas', 'Corren casi al ras del suelo, muchas veces más allá de la sombra de la copa. Ahí está la mayor parte del agua, el aire y los nutrientes.'],
  pivotante: ['Raíz pivotante', 'Una raíz principal baja derecha y de ella salen las demás. Ancla a la planta y busca agua en lo hondo.'],
  contrafuertes: ['Raíces tabulares', 'En la selva el suelo fértil es delgado. En lugar de bajar, estas raíces se vuelven paredes que sostienen al gigante.'],
  fibrosa: ['Raíz fibrosa', 'Muchas raíces delgadas del mismo grueso, sin una principal. Amarran la tierra como una red. Así son casi todas las monocotiledóneas, y también otras plantas.'],
  zancos: ['Raíces zancudas', 'Salen del tronco y las ramas y se clavan en el lodo. Levantan al árbol y le ayudan a tomar aire, porque el lodo casi no tiene oxígeno.'],
  rizoma: ['Rizoma', 'Parece raíz, pero es un tallo que crece acostado bajo la tierra. De él salen raíces hacia abajo y brotes nuevos hacia arriba.'],
  aereas: ['Raíces aéreas', 'No tocan el suelo: se agarran de la corteza de un árbol. Una capa esponjosa, el velamen, absorbe agua de la lluvia y la neblina.'],
  trepadoras: ['Raíces que trepan', 'Salen a lo largo del tallo y se agarran de la corteza de un árbol. Algunas bajan hasta la tierra y ahí beben agua.'],
  superficial: ['Raíces superficiales', 'Se extienden a pocos centímetros de profundidad para atrapar la lluvia antes de que se evapore.'],
  anchas: ['Raíces anchas', 'Bajan pocos metros, pero se extienden más de treinta a la redonda. Así anclan al gigante y juntan el agua que necesita.'],
  bulbo: ['Bulbo', 'Es un tallo cortito rodeado de hojas gordas llenas de reservas. Con ellas la planta pasa la mala temporada y vuelve a brotar.'],
  tuberculos: ['Raíces tuberosas', 'Raíces engordadas que guardan reservas. En invierno la planta se seca, pero ellas siguen vivas bajo la tierra.'],
  nodulos: ['Raíz con nódulos', 'Esas bolitas son casas de bacterias. Toman nitrógeno del aire y lo convierten en alimento para la planta y para el suelo.'],
  cormo: ['Cormo', 'Parece raíz, pero es un tallo subterráneo, redondo y macizo, lleno de reservas. De él sale cada hoja nueva.'],
  rizoides: ['Rizoides', 'No son raíces: son pelitos que sujetan al musgo al suelo.'],
  flotantes: ['Raíces flotantes', 'Cuelgan en el agua sin tocar el fondo. Parecen plumas y de ahí toman sus minerales.'],
  columnares: ['Raíces columnares', 'Bajan colgando de las ramas. Al tocar el suelo engordan y se vuelven troncos que sostienen la copa.'],
  papas: ['Tubérculos', 'Las papas no son raíces: son tallos subterráneos hinchados. Sus «ojos» son yemas de las que puede nacer otra planta.'],
  zanahoria: ['Raíz engrosada', 'La zanahoria que te comes es la raíz principal. El primer año guarda azúcar; el segundo la gastaría en florecer.'],
}
// Lo que una planta cuenta distinto de su tipo: [título, explicación, { letrero: otro letrero }].
export const RAIZ_PROPIA = {}
// Una raíz que avanza con pequeñas desviaciones. baja: cuánto la atrae el fondo.
function raiz(M, r, p, d, largo, g, { baja = 0.1, ondula = 0.35, ramas = 0, orden = 0, col = CORTEZA, tope = 1e9, nodulo, fin } = {}) {
  const n = max(5, min(14, floor(6 + largo * 3))), l = [], paso = largo / n
  let q = [...p], v = [...d]
  for (let i = 0; i <= n; i++) {
    const t = i / n
    l.push([...q, max(g * pow(1 - t, 0.8), g * 0.1)])
    v = [v[0] + (r() - 0.5) * ondula, v[1] + (r() - 0.5) * ondula * 0.5 - baja * paso * 0.6, v[2] + (r() - 0.5) * ondula * 0.8 - q[2] * 0.12]
    const k = Math.hypot(...v)
    v = v.map((x) => x / k)
    q = [q[0] + v[0] * paso, max(-tope, min(-g * 0.4, q[1] + v[1] * paso)), limita(q[2] + v[2] * paso, 0.012, 1e9)]
  }
  M.tubo(l, orden ? 5 : 8, { col: (u, t) => rampa(orden ? JOVEN : col, limita(t * 0.9 + 0.08 * sin(u * TAU * 2))), dat: dato(r) })
  if (nodulo) for (let i = 0; i < nodulo; i++) { const a = l[1 + floor(r() * (n - 1))], s = mezcla(0.004, 0.0085, r()); M.con(new T.Matrix4().makeTranslation(a[0] + (r() - 0.5) * s, a[1] + (r() - 0.5) * s, a[2] + s * 0.6), () => M.esfera(s, 8, { col: r() < 0.5 ? '#d9a08a' : '#c98873', dat: [CLASE.piel, 0.2, 0.4, r()] })) }
  for (let i = 0; i < ramas; i++) {
    const t = mezcla(0.14, 0.95, (i + r()) / ramas), a = l[min(n, floor(t * n))], s = i % 2 ? 1 : -1
    raiz(M, r, a.slice(0, 3), [v[0] * 0.3 + s * (0.5 + r() * 0.5) * (abs(d[1]) > 0.7 ? 1 : 0.4), -0.45 - r() * 0.6, (r() - 0.3) * 0.5], largo * mezcla(0.16, 0.4, r()) * (1 - t * 0.5), a[3] * 0.5, { baja, ondula: ondula * 1.3, ramas: orden < 1 ? floor(ramas * 0.25) : 0, orden: orden + 1, tope })
  }
  fin?.(l[n], v)
  return l
}
// Dibuja el sistema completo. R: radio del tallo a ras del suelo. Devuelve los puntos que se señalan.
export function raices(M, tipo, { ancho, prof, R }, r) {
  const A = ancho / 2, puntos = [], m = (n, p) => puntos.push({ n, p }), op = { tope: prof * 0.94 }
  const abanico = (n, f) => { for (let i = 0; i < n; i++) f(i, (i + 0.5) / n) }
  const fibras = (n, largo, g, y = -0.01, w = R) => abanico(n, (i, t) => raiz(M, r, [(t - 0.5) * w * 1.7, y, 0.012 + r() * w * 0.4], [(t - 0.5) * 2.6 + (r() - 0.5) * 0.4, -1, r() * 0.35], largo * mezcla(0.65, 1.05, r()) * (1 - abs(t - 0.5) * 0.4), g * mezcla(0.7, 1.15, r()), { ...op, baja: 0.35 / largo, ondula: 0.3, ramas: 4, col: JOVEN }))
  switch (tipo) {
    case 'pivotante':
    case 'nodulos': {
      const nod = tipo === 'nodulos', c = raiz(M, r, [0, -0.01, 0.02 + R * 0.5], [0.03, -1, 0.02], prof * 0.92, R * 0.95, { ...op, ondula: 0.12, ramas: 4, nodulo: nod ? 18 : 0 })
      abanico(nod ? 14 : 12, (i, t) => { const a = c[min(c.length - 1, 1 + floor(t * (c.length - 2)))], s = i % 2 ? 1 : -1; raiz(M, r, a.slice(0, 3), [s, -0.25 - t * 0.5, 0.1 + r() * 0.3], A * mezcla(0.95, 0.35, t) * mezcla(0.8, 1.05, r()), R * mezcla(0.46, 0.16, t), { ...op, baja: 0.35 / A, ramas: 7, nodulo: nod ? 14 : 0 }) })
      m(nod ? 'Nódulos con bacterias' : 'Raíz principal', c[3].slice(0, 3)); m('Raíces laterales', [A * 0.62, -prof * 0.24, 0.05])
      break
    }
    case 'columnares':
    case 'extendida':
    case 'contrafuertes':
    case 'anchas':
    case 'superficial': {
      const red = tipo === 'superficial', s = red || tipo === 'anchas', b = tipo === 'contrafuertes', n = s ? 9 : 10
      abanico(n, (i, t) => { const l = i % 2 ? 1 : -1; raiz(M, r, [l * R * 0.5, -0.02 - r() * R * 0.4, 0.015 + r() * R * 0.8], [l, s ? -0.05 : -0.1 - t * 0.55, 0.12 + r() * 0.45], A * mezcla(1.02, 0.55, t) * mezcla(0.86, 1.05, r()), R * mezcla(b ? 0.62 : 0.5, 0.2, t), { ...op, baja: s ? 0.02 : 0.1 / A, ondula: s ? 0.16 : 0.26, ramas: s ? 6 : 9 }) })
      if (red) raiz(M, r, [0, -0.01, 0.03], [0.05, -1, 0.05], prof * 0.6, R * 0.4, { ...op, ramas: 5 })
      m(red ? 'Red a flor de tierra' : tipo === 'columnares' ? 'Cada columna echa sus raíces' : 'Raíces que sostienen', [A * 0.55, s ? -prof * 0.05 : -prof * 0.12, 0.05]); m('Raíces finas: beben agua', [-A * 0.72, -prof * (s ? 0.12 : 0.3), 0.05])
      break
    }
    case 'rizoma': {
      const y = -prof * 0.2, L = A * 1.25, g = max(R * 0.8, prof * 0.045), pts = []
      for (let i = 0; i <= 26; i++) { const t = i / 26; pts.push([mezcla(-L * 0.55, L * 0.75, t), y + sin(t * 7) * g * 0.5, 0.03 + g, g * (0.82 + 0.2 * abs(sin(i * 1.3))) * mezcla(1, 0.5, pow(t, 4))]) }
      M.tubo(pts, 12, { col: (u, t) => rampa(['#7a5a37', '#a98253', '#c7a474'], limita(0.5 + 0.5 * sin(t * 90) * 0.5 + 0.2 * sin(u * TAU))), dat: dato(r) })
      abanico(24, (i, t) => { const q = pts[floor(t * 26)]; raiz(M, r, [q[0], q[1] - g * 0.7, q[2]], [(r() - 0.5) * 0.9, -1, r() * 0.3], prof * mezcla(0.35, 0.68, r()), g * 0.13, { ...op, ramas: 3, col: JOVEN }) })
      for (const [x, h] of [[0, 1], [L * 0.38, 0.75], [L * 0.7, 0.45]]) M.tubo([[x, y + g * 0.5, 0.03 + g, g * 0.42], [x * 0.96, y * (1 - h * 0.55), 0.02 + g * 0.8, g * 0.34], [x * 0.93, y * (1 - h), 0.02, g * 0.12]], 9, { col: ['#e6dbb0', '#b9c777'][h > 0.9 ? 1 : 0], dat: dato(r) })
      m('Rizoma: un tallo acostado', [-L * 0.3, y, 0.03 + g]); m('Brote nuevo', [L * 0.7, y * 0.7, 0.03]); m('Raíces', [L * 0.2, -prof * 0.6, 0.03])
      break
    }
    case 'bulbo': {
      const h = prof * 0.36, w = h * 0.46, y0 = -prof * 0.14 - h
      M.con(new T.Matrix4().makeTranslation(0, y0, w * 0.55), () => {
        // Mitad cortada: se ven las capas y el brote al centro.
        for (let k = 0; k < 5; k++) { const q = 1 - k * 0.17; M.torno(28, 14, (v) => [w * q * pow(sin(PI * limita(v * 0.94 + 0.03)), 0.62) * (1 - v * 0.34), h * (0.02 + k * 0.03 + v * (0.98 - k * 0.09))], { col: (u, v) => rampa([['#b98a52', '#d8b67d', '#a97842'], ['#f4ead0', '#fbf5e4', '#dfe3ac']][k ? 1 : 0], v), dat: [CLASE.piel, 0.25, k ? 0.5 : 0.3, r()] }) }
      })
      M.tubo([[0, y0 + h * 0.86, w * 0.5, w * 0.24], [0, y0 * 0.4, w * 0.35, max(R, w * 0.18)], [0, 0, 0.01, max(R, w * 0.16)]], 10, { col: ['#eef0c8'][0], dat: dato(r) })
      abanico(26, (i, t) => raiz(M, r, [(t - 0.5) * w * 1.1, y0 + h * 0.04, w * 0.5 + r() * 0.01], [(t - 0.5) * 2, -1, r() * 0.4], prof * mezcla(0.3, 0.46, r()), w * 0.035, { ...op, ramas: 1, col: JOVEN }))
      m('Bulbo: hojas que guardan alimento', [w * 0.8, y0 + h * 0.45, w * 0.6]); m('Raíces', [-w * 0.6, y0 - prof * 0.2, 0.02])
      break
    }
    case 'tuberculos': {
      abanico(7, (i, t) => { const a = (t - 0.5) * 2.3, L = prof * mezcla(0.5, 0.72, r()), g = L * 0.16, d = [sin(a), -cos(a) * 0.9, 0.12 + r() * 0.3], p = (s) => [d[0] * L * s, -prof * 0.04 + d[1] * L * s - 0.05 * L * s * s, 0.04 + d[2] * L * s * 0.5]; M.tubo([0, 0.1, 0.25, 0.45, 0.65, 0.82, 0.94, 1].map((s) => [...p(s), g * [0.16, 0.22, 0.75, 1, 0.92, 0.55, 0.22, 0.08][[0, 0.1, 0.25, 0.45, 0.65, 0.82, 0.94, 1].indexOf(s)]]), 12, { col: (u, v) => rampa(['#8d6a45', '#b48c5e', '#a57c50'], limita(v + 0.1 * sin(u * 20))), dat: dato(r) }); if (i % 2) raiz(M, r, p(1), d, prof * 0.2, g * 0.12, { ...op, ramas: 2, col: JOVEN }) })
      fibras(16, prof * 0.4, prof * 0.006)
      m('Raíz tuberosa: su alacena', [prof * 0.3, -prof * 0.34, 0.1]); m('Raíces finas', [-prof * 0.28, -prof * 0.42, 0.03])
      break
    }
    case 'flotantes': m('Raíces que cuelgan en el agua', [-A * 0.3, prof * 0.95, 0.05]); break
    case 'cormo': {
      const w = prof * 0.26, y0 = -prof * 0.5
      M.con(new T.Matrix4().makeTranslation(0, y0, w * 0.5), () => M.torno(34, 20, (v, a) => { const q = sin(PI * limita(v * 0.96 + 0.02)); return [w * pow(q, 0.55) * (1 + 0.03 * sin(a * 3 + v * 6)), w * 1.25 * (v - 0.5)] }, { col: (u, v) => rampa(['#6f4f31', '#8d6a45', '#a5845b', '#7c5c3b'], limita(v + 0.1 * sin(v * 70) + 0.06 * sin(u * 40))), dat: [CLASE.tallo, 0.03, 0.2, r()] }))
      M.tubo([[0, y0 + w * 0.5, w * 0.5, w * 0.34], [0, y0 * 0.5, w * 0.3, max(R, w * 0.24)], [0, 0, 0.01, max(R, w * 0.2)]], 14, { col: (u, v) => rampa(['#e9dfc0', '#b7c286', '#8fa763'], v), dat: dato(r) })
      abanico(30, (i, t) => { const a = (t - 0.5) * 2.6; raiz(M, r, [sin(a) * w * 0.7, y0 + w * 0.46, w * (0.4 + r() * 0.4)], [sin(a) * 1.6, -0.15 - r() * 0.4, r() * 0.4], prof * mezcla(0.4, 0.8, r()), w * 0.05, { ...op, baja: 0.5 / prof, ramas: 3, col: JOVEN }) })
      m('Cormo: un tallo lleno de reservas', [w * 0.75, y0, w * 1.1]); m('Raíces: salen de arriba', [-w * 1.7, y0 + w * 0.1, 0.03])
      break
    }
    case 'rizoides': {
      fibras(90, prof * 0.3, max(prof * 0.0016, 0.00004), -0.002, A * 1.1)
      m('Rizoides: pelitos que sujetan', [A * 0.3, -prof * 0.12, 0.03 * prof])
      break
    }
    case 'papas': {
      fibras(20, prof * 0.75, prof * 0.007)
      const L = [[-0.62, -0.3], [0.5, -0.24], [0.74, -0.46], [-0.34, -0.52], [0.22, -0.58], [-0.82, -0.52]]
      for (const [x, y] of L) {
        const q = [x * A * 0.86, y * prof, 0.05 + r() * 0.03], s = prof * mezcla(0.075, 0.115, r())
        M.tubo([[0, -0.02, 0.02, prof * 0.008], [q[0] * 0.45, q[1] * 0.7, q[2], prof * 0.007], [q[0] - Math.sign(x) * s, q[1], q[2], prof * 0.006]], 6, { col: '#efe3c4', dat: dato(r) })
        M.con(new T.Matrix4().compose(new T.Vector3(...q), new T.Quaternion().setFromEuler(new T.Euler(0, 0, (r() - 0.5) * 1.2)), new T.Vector3(s * 1.35, s, s * 0.95)), () => { M.esfera(1, 20, { col: (u, v) => rampa(['#b98f56', '#d3ad72', '#c39a60'], limita(v + 0.12 * sin(u * 30) * sin(v * 17))), dat: [CLASE.piel, 0.03, 0.3, r()] }); for (let k = 0; k < 6; k++) { const a = k * DORADO, h = (k - 2.5) * 0.3, c = sqrt(max(0, 1 - h * h)); M.con(new T.Matrix4().makeTranslation(cos(a) * c, h, abs(sin(a)) * c), () => M.esfera(0.09, 6, { col: '#7d5a33', dat: dato(r) })) } })
      }
      m('Papa: un tallo lleno de almidón', [0.5 * A * 0.86, -0.24 * prof, 0.12]); m('Estolón: el tallo que la une', [-0.3 * A, -0.21 * prof, 0.05]); m('Raíces', [0, -prof * 0.66, 0.03])
      break
    }
    case 'zanahoria': {
      const L = prof * 0.66, w = L * 0.15
      M.con(new T.Matrix4().makeTranslation(0, 0, w * 0.6), () => M.torno(26, 34, (v, a) => { const q = 1 - v; return [w * pow(q, 0.62) * (1 + 0.03 * sin(q * 60) + 0.012 * sin(a * 5 + q * 20)) * min(1, v < 0.98 ? 1 : (1 - v) * 50), -L * v * 1] }, { voltea: true, col: (u, v) => rampa(['#d96a14', '#f08524', '#ec7a1a', '#f5a04a'], limita(v + 0.06 * sin(v * 60))), dat: [CLASE.piel, 0.15, 0.45, 0.5] }))
      abanico(22, (i, t) => { const s = i % 2 ? 1 : -1, y = -L * mezcla(0.1, 0.95, t); raiz(M, r, [s * w * pow(1 - t, 0.62) * 0.9, y, w * 0.6], [s, -0.4, r() * 0.4], prof * mezcla(0.1, 0.22, r()), w * 0.03, { ...op, ramas: 1, col: JOVEN }) })
      raiz(M, r, [0, -L * 0.97, w * 0.6], [0, -1, 0], prof * 0.24, w * 0.08, { ...op, ramas: 3, col: JOVEN })
      m('Raíz principal: lo que te comes', [w * 0.6, -L * 0.35, w * 1.4]); m('Raíces finas', [-w, -L * 0.75, w])
      break
    }
    case 'aereas': {
      // Una rama con corteza sostiene a la orquídea; sus raíces la abrazan.
      const g = min(prof * 0.24, A * 0.13), y = -g * 0.95
      M.tubo([-1, -0.6, -0.2, 0.2, 0.6, 1].map((t) => [t * A * 1.02, y + sin(t * 2) * g * 0.16, 0, g * (1 + 0.08 * sin(t * 9))]), 26, { col: (u, v) => rampa(['#4c3b2a', '#7a6349', '#927a5b'], limita(0.5 + 0.35 * sin(u * 60 + sin(v * 40)) + 0.2 * sin(v * 130))), dat: [CLASE.tallo, 0, 0.12, 0.5] })
      abanico(15, (i, t) => { const s = (t - 0.5) * 2, f = 0.4 + r() * 0.8, l = []; for (let k = 0; k <= 12; k++) { const u = k / 12, a = -u * (2.2 + r() * 0.12) * f, R1 = g * 1.04; l.push([s * A * (0.12 + 0.6 * u) + sin(u * 9 + i) * 0.006, y + cos(a) * R1, -sin(a) * R1, prof * 0.012 * (1 - u * 0.3)]) } M.tubo(l, 7, { col: (u, v) => rampa(['#c9cdb6', '#e3e6d6', '#a9c07c'], pow(v, 5)), dat: dato(r) }) })
      abanico(5, (i, t) => { const x = (t - 0.5) * A; M.tubo([[x * 0.4, y + g * 0.7, g * 0.7, prof * 0.012], [x, y - g * 0.6, g * 1.25, prof * 0.012], [x * 1.2, y - g * 1.8, g * 1.1, prof * 0.011], [x * 1.25, y - g * (2.4 + r()), g * 1.15, prof * 0.004]], 7, { col: (u, v) => rampa(['#d5d8c6', '#e7e9dc', '#8fb36a'], pow(v, 4)), dat: dato(r) }) })
      m('Velamen: la esponja blanca', [A * 0.42, y - g * 0.4, g]); m('Rama que la sostiene', [-A * 0.75, y, g]); m('Punta verde: también hace fotosíntesis', [A * 0.62, y - g * 2.3, g])
      break
    }
    default:
      fibras(tipo === 'zancos' ? 46 : 38, prof * 0.86, max(R * 0.09, prof * 0.006), -0.01, max(R, prof * 0.05))
      m(tipo === 'zancos' ? 'Raíces en el lodo' : tipo === 'trepadoras' ? 'Raíces que llegaron al suelo' : 'Raíces todas parecidas', [prof * 0.24, -prof * 0.42, 0.03])
  }
  return puntos
}
// Corte del suelo pintado por horizontes: hojarasca, tierra negra, subsuelo y roca que se deshace.
const SUELO = {
  tierra: [['#2c1f15', 0], ['#3a291b', 0.09], ['#4a3422', 0.3], ['#74522f', 0.42], ['#86613a', 0.66], ['#a07d50', 0.8], ['#ab8a5e', 1]],
  arena: [['#a8875a', 0], ['#b8966a', 0.12], ['#c4a273', 0.45], ['#cbae82', 0.75], ['#bfa27a', 1]],
  lodo: [['#2f2c22', 0], ['#38342a', 0.25], ['#45402f', 0.6], ['#575039', 1]],
}
export function corteSuelo(ancho, prof, cual = 'tierra', r = Math.random) {
  const W = 1024, H = max(256, min(1024, Math.round((W * prof) / ancho))), c = document.createElement('canvas'), g = c.getContext('2d')
  c.width = W; c.height = H
  const d = g.createLinearGradient(0, 0, 0, H)
  for (const [k, t] of SUELO[cual]) d.addColorStop(t, k)
  g.fillStyle = d
  g.fillRect(0, 0, W, H)
  // Límites ondulados entre capas, manchas, piedras y raicillas viejas.
  for (let k = 0; k < 900; k++) { const x = r() * W, y = pow(r(), 0.8) * H, s = 3 + r() * 26; g.fillStyle = r() < 0.5 ? 'rgba(20,12,6,.055)' : 'rgba(255,226,180,.045)'; g.beginPath(); g.ellipse(x, y, s * 1.7, s * 0.6, (r() - 0.5) * 0.5, 0, TAU); g.fill() }
  for (let k = 0; k < 5200; k++) { const y = r() * H; g.fillStyle = r() < 0.55 ? `rgba(18,11,5,${0.1 + r() * 0.24})` : `rgba(255,232,190,${0.05 + r() * 0.16})`; g.fillRect(r() * W, y, 1 + r() * 2.2, 1 + r() * 1.6) }
  const piedras = cual === 'lodo' ? 10 : 58
  for (let k = 0; k < piedras; k++) {
    const y = H * mezcla(0.12, 1, sqrt(r())), x = r() * W, s = mezcla(4, 21, r() * r()) * (0.6 + y / H), a = r() * PI
    g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(15,9,4,.4)'; g.beginPath(); g.ellipse(1.5, 2.5, s * 1.25, s * 0.82, 0, 0, TAU); g.fill()
    const q = g.createRadialGradient(-s * 0.3, -s * 0.35, 1, 0, 0, s * 1.3); q.addColorStop(0, '#cbbb9d'); q.addColorStop(1, '#8c795c'); g.fillStyle = q; g.beginPath(); g.ellipse(0, 0, s * 1.2, s * 0.78, 0, 0, TAU); g.fill(); g.restore()
  }
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 0, W, 3)
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 8
  return t
}
// Bloque: cara cortada al frente, costados y una tapa con relieve suave. cosa: color de la superficie.
export function bloque({ ancho, prof, fondo, suelo, color, agua = 0, r }) {
  const G = new T.Group(), tex = corteSuelo(ancho, prof, suelo, r), pared = new T.MeshLambertMaterial({ map: tex })
  const cara = new T.Mesh(new T.PlaneGeometry(ancho, prof).translate(0, -prof / 2, 0), pared)
  cara.receiveShadow = true
  G.add(cara)
  for (const s of [-1, 1]) { const o = new T.Mesh(new T.PlaneGeometry(fondo, prof).translate(0, -prof / 2, 0), pared); o.rotation.y = (s * PI) / 2; o.position.set((s * ancho) / 2, 0, -fondo / 2); G.add(o) }
  const n = 56, tapa = new T.PlaneGeometry(ancho, fondo, n, 20).rotateX(-PI / 2).translate(0, 0, -fondo / 2), P = tapa.attributes.position, col = new Float32Array(P.count * 3), a = new T.Color(color[0]), b = new T.Color(color[1]), k = new T.Color()
  const alza = min(ancho * 0.008, prof * 0.03)
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), q = sin(x * 9 / ancho * 3 + 1) * sin(z * 31 / ancho) + sin(x * 67 / ancho + z * 41 / ancho) * 0.5; P.setY(i, z > -1e-6 ? 0 : q * alza * (1 - exp(z / alza / 6))); k.lerpColors(a, b, limita(0.5 + q * 0.35 + (r() - 0.5) * 0.5)); col.set([k.r, k.g, k.b], i * 3) }
  tapa.setAttribute('color', new T.BufferAttribute(col, 3))
  tapa.computeVertexNormals()
  const t = new T.Mesh(tapa, new T.MeshLambertMaterial({ vertexColors: true }))
  t.receiveShadow = true
  if (agua) { t.position.y = cara.position.y = -agua; for (const o of G.children) o.position.y = -agua } 
  G.add(t)
  if (agua) {
    const w = new T.Mesh(new T.BoxGeometry(ancho, agua, fondo).translate(0, -agua / 2, -fondo / 2), new T.MeshLambertMaterial({ color: '#3f8f8c', transparent: true, opacity: 0.34, depthWrite: false }))
    w.renderOrder = 3
    G.add(w)
  }
  G.userData.libera = () => { tex.dispose(); G.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.() }) }
  return G
}
// Silueta de una niña de 1.30 m, para comparar tamaños.
export function silueta() {
  const c = document.createElement('canvas'), g = c.getContext('2d')
  c.width = 220; c.height = 520
  g.fillStyle = '#fff'
  g.translate(110, 0)
  g.beginPath(); g.ellipse(0, 54, 39, 46, 0, 0, TAU); g.fill()
  g.beginPath(); g.moveTo(-41, 44); g.quadraticCurveTo(-56, 88, -43, 118); g.lineTo(-24, 96); g.lineTo(24, 96); g.lineTo(43, 118); g.quadraticCurveTo(56, 88, 41, 44); g.closePath(); g.fill()
  g.fillRect(-11, 90, 22, 30)
  g.beginPath(); g.moveTo(-34, 116); g.quadraticCurveTo(0, 106, 34, 116); g.lineTo(44, 210); g.lineTo(68, 318); g.quadraticCurveTo(0, 338, -68, 318); g.lineTo(-44, 210); g.closePath(); g.fill()
  g.lineWidth = 17; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#fff'
  g.beginPath(); g.moveTo(-32, 128); g.lineTo(-56, 206); g.lineTo(-52, 276); g.stroke()
  g.beginPath(); g.moveTo(32, 128); g.lineTo(64, 196); g.lineTo(90, 150); g.stroke()
  g.lineWidth = 21
  g.beginPath(); g.moveTo(-20, 322); g.lineTo(-22, 492); g.moveTo(20, 322); g.lineTo(22, 492); g.stroke()
  g.beginPath(); g.ellipse(-28, 505, 22, 11, 0, 0, TAU); g.ellipse(28, 505, 22, 11, 0, 0, TAU); g.fill()
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  const o = new T.Mesh(new T.PlaneGeometry((1.3 * 220) / 516, 1.3 * (520 / 516)).translate(0, 0.65, 0), new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.4, side: T.DoubleSide }))
  return o
}
// Un lápiz de 18 cm parado en la tierra: la misma idea, para las plantas pequeñas.
export function lapiz(M) {
  const seis = (a, b, y0, y1, col) => M.parche(12, 1, (u, v) => { const g = u * TAU, q = 1 - 0.06 * abs(sin(g * 3)); return [cos(g) * mezcla(a, b, v) * q, mezcla(y0, y1, v), sin(g) * mezcla(a, b, v) * q] }, { cierra: true, voltea: true, col, dat: [CLASE.piel, 0, 0.55, 0.5] })
  seis(0.0037, 0.0037, -0.004, 0.012, '#d98a92')
  seis(0.0041, 0.0041, 0.012, 0.022, '#c9c4b2')
  seis(0.0038, 0.0038, 0.022, 0.157, '#d99a2b')
  seis(0.0038, 0.0013, 0.157, 0.173, '#ead2a4')
  seis(0.0013, 0.0001, 0.173, 0.18, '#2a2a2c')
}

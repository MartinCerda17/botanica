import { DORADO, PI, TAU, abs, cos, exp, floor, hypot, limita, max, mezcla, min, pow, semilla, sin, sqrt, suave, tono } from './vivo/base.js'
// Corte transversal del tallo, pintado punto por punto según cómo crece cada planta.
// tipo: anillos (árboles), haces (palmas y maíz), vainas (plátano), helecho, esponja (baobab), costillas (cactus).
export const A = (claro, oscuro, corazon, duramen = 0.6, n = 34, marca = 1) => ({ tipo: 'anillos', claro, oscuro, corazon, duramen, n, marca })
export const C = (n, claro, orilla, hueco = 0, r = 0.68, lados = 0) => ({ tipo: 'corona', n, claro, orilla, hueco, r, lados }), H = (n, fondo, orilla) => ({ tipo: 'haces', n, fondo, haz: '#5f7f38', orilla, tierno: true })
export const TALLO = {
  ahuehuete: A('#e2bd85', '#a9713c', '#b67a4a', 0.68, 60), sauce: A('#ead8b6', '#bd9a68', '#c79a72', 0.5, 24), encino: A('#dcbc8a', '#a77a45', '#a8754a', 0.66, 44), pino: A('#edcf98', '#b97a38', '#cf9150', 0.5, 40), oyamel: A('#efdcb4', '#c09a63', '#d9b987', 0.4, 38),
  colorin: A('#efe4c6', '#d3bd8c', '#e2cfa2', 0.3, 18, 0.4), ceiba: A('#e8d5b0', '#c4a273', '#cfae82', 0.3, 30, 0.35), cacao: A('#e6c9a0', '#b98a5c', '#b5835c', 0.5, 20, 0.4), mangle: A('#dfb08a', '#a9643f', '#a2553a', 0.66, 26, 0.45), jacaranda: A('#eedfbe', '#cdb283', '#d9bf95', 0.4, 26, 0.6), framboyan: A('#ecdcae', '#cbae72', '#c79a62', 0.45, 24, 0.5),
  cerezo: A('#e7c08c', '#b07644', '#a9623e', 0.7, 28), magnolia: A('#ece0b8', '#b9a673', '#a99a62', 0.45, 34), bugambilia: A('#e7d8b2', '#c7a874', '#c9a878', 0.3, 14, 0.5), ginkgo: A('#f0dea8', '#cba85e', '#d8b975', 0.4, 46), arce: A('#ecd0a4', '#c39561', '#b88457', 0.35, 48), abedul: A('#f0dcb8', '#d0ab78', '#dcb98a', 0.3, 32), secuoya: A('#e3a878', '#8d3f22', '#b05a38', 0.86, 96), araucaria: A('#eed6a4', '#c89d60', '#cda068', 0.4, 50),
  aguacate: A('#e6c8a2', '#bd9068', '#bd8a66', 0.5, 20, 0.5), naranjo: A('#f0dc96', '#cfae5c', '#dcc27a', 0.35, 26), mango: A('#ddb684', '#a4763f', '#94673a', 0.6, 32, 0.45), manzano: A('#e2b888', '#a8714a', '#96573c', 0.64, 30), rosa: A('#e7dcae', '#b9a86a', '#cbbf86', 0.2, 8), hibisco: A('#efe3bf', '#cdb685', '#d8c493', 0.2, 12, 0.5), nochebuena: A('#eee6c4', '#cfc08c', '#e0d5a8', 0.2, 9, 0.5),
  palma: { tipo: 'haces', fondo: '#d9bb8b', haz: '#6a4524', orilla: '#7d5631', n: 1150 }, maiz: { tipo: 'haces', fondo: '#e9efc4', haz: '#8f9a55', orilla: '#7fa04a', n: 210 }, platano: { tipo: 'vainas' }, 'helecho-arborescente': { tipo: 'helecho' }, baobab: { tipo: 'esponja', claro: '#ecdfc6', oscuro: '#c7b08c', n: 40 }, saguaro: { tipo: 'costillas', n: 18, leña: 17 }, biznaga: { tipo: 'costillas', n: 24, leña: 0 }, nopal: { tipo: 'costillas', n: 0, leña: 0 },
  liquidambar: A('#ecd9b8', '#c2a076', '#a8704a', 0.55, 36), madrono: A('#ecd0b0', '#c08e68', '#a9684a', 0.6, 30), cafe: A('#efe4c4', '#cdb88a', '#d6c396', 0.2, 12, 0.5), cazahuate: A('#efe6cc', '#d3c39c', '#ddd0ac', 0.2, 16, 0.45), plumeria: A('#f0e7cb', '#d6c79c', '#e0d3ae', 0.2, 14, 0.45), camelia: A('#ecd3b0', '#c0966c', '#c4946c', 0.35, 34), ocotillo: A('#e9dcae', '#b9a468', '#c9b67e', 0.2, 10, 0.55), tejocote: A('#ecd2ae', '#ba8b62', '#a96f4c', 0.5, 28),
  // Tallos tiernos. «corona»: haces en anillo, como en casi todas las hierbas de hojas con nervios en red.
  amapola: C(14, '#cfe0a6', '#8fb25a'), girasol: C(26, '#eef0d6', '#8fae5c', 0, 0.62), cempasuchil: C(18, '#d5e3ac', '#86a854'), dalia: C(16, '#dfe9c0', '#7f9f56', 0.42), lavanda: C(12, '#dfe5c6', '#8a9a72', 0, 0.55, 4), frijol: C(12, '#d3e6a8', '#7fa84e', 0.2), calabaza: C(10, '#dcebb4', '#7fa652', 0.4, 0.68, 5), chile: C(16, '#dde9b6', '#6f9a48'), jitomate: C(18, '#dcebb6', '#7da552'), papa: C(14, '#dbe9b8', '#7a9f55', 0.24, 0.62, 3), fresa: C(12, '#ead9b8', '#b98a6a', 0, 0.6), maracuya: C(16, '#efe9c4', '#9aa660', 0.12, 0.66), helecho: { ...C(18, '#e9d6ac', '#5a3a24', 0, 0.6), vena: '#4a2c1a' },
  zanahoria: { tipo: 'raiz' }, nenufar: { tipo: 'canales', claro: '#e3e8c4', oscuro: '#8a6a52', canales: [[4, 0.36, 0.17], [8, 0.68, 0.07]] }, 'cola-de-caballo': { tipo: 'canales', claro: '#dfe6b6', oscuro: '#3f6a34', canales: [[1, 0, 0.6], [20, 0.79, 0.055]], costillas: 20 },
  tulipan: H(70, '#dceab8', '#6f9450'), azucena: H(90, '#dbe8b4', '#6a8f4c'), alcatraz: H(110, '#e2ebc0', '#7a9a52'), 'ave-del-paraiso': H(150, '#e6e9c2', '#7a9450'), orquidea: H(120, '#e2ebbc', '#7f9c54'), pina: H(420, '#f3ecc8', '#a9a05a'), maguey: H(700, '#f7f0dc', '#b5a878'), tule: H(160, '#e9edc6', '#7f9a55'), vainilla: H(110, '#dbe8b0', '#5f8f3f'), tigridia: H(80, '#dfeab8', '#7a9c52'), sabila: H(130, '#e6efc8', '#6f8f5a'), bambu: { ...H(260, '#efe9c0', '#6f9440'), hueco: 0.56 },
  lobelia: C(16, '#dde7bc', '#8a5a4c', 0.2, 0.68), mirasol: C(16, '#d9e8b2', '#7fa552'), amaranto: C(20, '#f0d3d6', '#b8325a', 0, 0.62), cicada: { ...A('#ecd9ae', '#b98f58', '#d9bd86', 0.1, 9, 0.5), medula: 0.46 },
}
// Estas cuatro llevan azúcar a los dos lados del agua.
for (const k of ['calabaza', 'chile', 'jitomate', 'papa']) TALLO[k].doble = true
const EXPLICA = {
  anillos: ['Lee los anillos', 'Cada año el árbol añade una capa de madera debajo de la corteza: clara cuando crece rápido y oscura cuando crece despacio. Un anillo ancho suele contar un buen año, con lluvia y calor suficientes; uno angosto, un año difícil.'],
  suaves: ['Anillos que no siempre son años', 'En el trópico casi no hay invierno y muchos anillos salen borrosos. Donde hay una sola temporada seca al año, otros árboles sí forman un anillo por año.'],
  haces: ['No tiene anillos', 'Casi ninguna monocotiledónea engorda año con año. Su tallo es un manojo de tubitos repartidos por todos lados: por eso es flexible y no se puede saber su edad contando anillos.'],
  vainas: ['Un tronco hecho de hojas', 'Lo que parece tronco son bases de hojas enrolladas una dentro de otra, llenas de huecos con aire. El tallo verdadero está abajo, y por el centro sube la flor.'],
  helecho: ['Tronco sin madera verdadera', 'Los helechos no fabrican madera. Lo sostienen bandas duras y oscuras que rodean los conductos del agua, y una funda de raicillas.'],
  esponja: ['Una esponja gigante', 'Su madera es blanda y guarda muchísima agua. Se encoge en la sequía y se hincha con la lluvia.'],
  corona: ['Una corona de tubos', (t) => `Los haces forman un anillo. Cada uno tiene dos tipos de tubos: ${t.doble ? 'en medio sube el agua desde la raíz y a los dos lados' : 'por dentro sube el agua desde la raíz y por fuera'} se reparte el azúcar que hicieron las hojas. ${t.hueco ? 'El centro está hueco.' : 'El centro guarda agua y alimento.'}`],
  raiz: ['La raíz que te comes', 'Lo anaranjado de afuera es el floema: por ahí baja y se guarda el azúcar. El corazón más claro es el xilema: por ahí sube el agua.'],
  canales: ['Un tallo con popotes', (t) => (t.costillas ? 'Le gusta el suelo mojado, donde hay poco oxígeno. Sus canales guardan aire y lo reparten por dentro.' : 'Vive con los pies en el agua, donde casi no hay oxígeno. Sus canales llevan aire desde arriba hasta la raíz.')],
  medula: ['Un tronco con corazón blando', 'Tiene muy poca madera. El centro es una médula grande que guarda almidón, y por fuera lo protegen las bases duras de sus hojas viejas.'],
  costillas: ['Un tanque de agua', 'Casi todo el interior es tejido que guarda agua. El tallo se hincha cuando llueve y se encoge en la sequía; donde hay costillas, se abren como acordeón.'],
}
// Una planta puede traer su propia explicación en `dice`, sus propias `marcas`, otro nombre para alguna (`rot`), de quién es la historia que cuentan los anillos (`quien`), y con `sin` no lleva lámina de tallo.
export const explica = (id) => { const t = TALLO[id], [n, d] = t.dice || EXPLICA[t.medula ? 'medula' : t.tipo === 'anillos' && t.marca < 0.7 ? 'suaves' : t.tipo]; return [n, d.call ? d(t) : d] }
const ruido = (x, y) => { const s = sin(x * 127.1 + y * 311.7) * 43758.5453; return s - floor(s) }
const suaveR = (x, y) => { const i = floor(x), j = floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return mezcla(mezcla(ruido(i, j), ruido(i + 1, j), a), mezcla(ruido(i, j + 1), ruido(i + 1, j + 1), a), b) }
export function rodaja(id, corteza, lado = 1024) {
  const q = TALLO[id], r = semilla(id.length * 97 + id.charCodeAt(0)), c = document.createElement('canvas'), g = c.getContext('2d'), im = g.createImageData(lado, lado), D = im.data, h = lado / 2
  c.width = c.height = lado
  const hex = (x) => tono(x).map((v) => v * 255), cor = [corteza?.[0] || '#5b4632', corteza?.[1] || '#8d7456'].map(hex), B = q.tipo === 'costillas' || id === 'maiz' ? 0.975 : id === 'secuoya' ? 0.86 : 0.93
  // Ancho de cada anillo: años buenos y malos.
  const n = q.n || 30, w = Array.from({ length: n }, (_, i) => mezcla(1.25, 0.6, i / n) * mezcla(0.62, 1.4, r())), secos = q.tipo === 'anillos' && q.marca >= 0.7 ? [floor(n * 0.42), floor(n * 0.71)] : []
  for (const i of secos) { w[i] = 0.2; w[i + 1] = 0.3 }
  const tot = w.reduce((a, b) => a + b, 0), radios = []
  w.reduce((s, x) => (radios.push(((s + x) / tot) * B), s + x), 0)
  const busca = new Float32Array(2048)
  for (let k = 0, i = 0; k < 2048; k++) { const R = (k / 2047) * B; while (i < n - 1 && R > radios[i]) i++; const a = i ? radios[i - 1] : 0; busca[k] = i + limita((R - a) / (radios[i] - a), 0, 0.999) }
  const disco = (cx, cy, s, X, Y) => suave(s, s * 0.86, hypot(X - cx, Y - cy)), tubos = (q.canales || []).flatMap(([m, rr, s]) => Array.from({ length: m }, (_, k) => { const a = ((k + 0.5) / m) * TAU + (m === 8 ? 0.4 : 0); return [cos(a) * rr, sin(a) * rr, s] }))
  const col = (P, i, k, a) => { D[i] = P[0] * k; D[i + 1] = P[1] * k; D[i + 2] = P[2] * k; D[i + 3] = a }
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
  const cl = hex(q.claro || q.fondo || '#e8dcb4'), os = hex(q.oscuro || '#b59a68'), co = hex(q.corazon || q.oscuro || '#b59a68'), agua = [214, 226, 168], agua2 = [170, 196, 120], leña = [186, 154, 98]
  // Dónde van los tubos del agua y los del azúcar dentro de cada haz, y qué tan gruesos son.
  const [xz, xg, fz, fg] = q.doble ? [0, 0.04, 0.066, 0.032] : [-0.045, 0.055, 0.045, 0.045]
  for (let y = 0; y < lado; y++) for (let x = 0; x < lado; x++) {
    const X = (x - h) / h, Y = (y - h) / h, R = hypot(X, Y), i = (y * lado + x) * 4
    if (R > 1.004) continue
    const a = Math.atan2(Y, X), z = R * (1 + 0.022 * sin(a * 3 + 1.2) * (1 - R) * 3 + 0.05 * (suaveR(cos(a) * 3 + 9, sin(a) * 3 + 9) - 0.5) * (1 - R * R)), al = R > 1 ? 0 : 255, gr = 0.96 + 0.08 * ruido(x * 0.37, y * 0.53)
    if (R > B) { const t = (R - B) / (1 - B), f = suaveR(a * 26, R * 40), P = q.tipo === 'costillas' ? [86, 128, 66] : id === 'maiz' ? [126, 160, 72] : q.tipo === 'corona' || q.tierno ? hex(q.orilla) : q.tipo === 'canales' ? hex(q.oscuro) : q.tipo === 'raiz' ? [206, 92, 20] : mix(cor[0], cor[1], limita(f * 1.2 - 0.2 + t * 0.2)); col(t < 0.07 && q.tipo === 'anillos' ? [120, 74, 44] : P, i, gr * (0.82 + 0.3 * f), al); continue }
    if (q.tipo === 'anillos' || q.tipo === 'esponja') {
      const v = busca[floor(limita(z / B) * 2047)], f = v - floor(v), m = q.marca ?? 0.35, tarde = pow(suave(0.35, 0.98, f), 2.2) * m, dur = q.duramen ? suave(q.duramen + 0.03, q.duramen - 0.03, z / B + 0.03 * (suaveR(a * 4, 3) - 0.5)) : 0
      let P = mix(mix(cl, co, dur * 0.72), mix(os, mix(os, co, 0.5).map((k) => k * 0.72), dur), tarde * 0.85)
      const rayo = pow(suaveR(a * 210, z * 3), 5) * 0.2, rag = max(0, 1 - abs(a - 0.62 - 0.04 * sin(R * 20)) * 110 * (0.35 + R)) * suave(0.06, 0.3, R) * suave(0.86, 0.6, R) * (q.tipo === 'anillos' ? 0.72 : 0)
      const med = suave((q.medula || 0.02) + 0.01, (q.medula || 0.02) - 0.008, z)
      P = q.medula ? mix(P, [242, 230, 196], med) : mix(P, os.map((k) => k * 0.45), max(rag, med * 0.7))
      if (q.tipo === 'esponja') P = mix(P, os, 0.55 * pow(suaveR(X * 90, Y * 90), 3) + 0.25 * suaveR(X * 22, Y * 22))
      const gris = P[0] * 0.3 + P[1] * 0.59 + P[2] * 0.11
      col(mix(P, [gris * 1.03, gris, gris * 0.93], 0.24), i, gr * (1 + rayo) * (1 - 0.05 * suaveR(X * 14, Y * 14)), al)
    } else if (q.tipo === 'corona') {
      // Epidermis, corteza, haces en anillo y médula de células grandes.
      const cel = suaveR(X * 46, Y * 46), P = mix(mix(cl, [250, 250, 232], 0.45 * cel * suave(0.7, 0.2, z)), hex(q.orilla), suave(q.r + 0.12, 0.97, z) * 0.7), g = (((a / TAU) * q.n) % 1 + 1) % 1 - 0.5, u = (g * TAU * z) / (0.86 * PI * q.r), f = z - q.r, dentro = u * u + f * f * 100, xil = u * u * 1.5 + pow((f - xz) / xg, 2), flo = u * u * 1.3 + pow(((q.doble ? abs(f) : f) - fz) / fg, 2), poro = suave(0.62, 0.42, suaveR(X * 130, Y * 130))
      let Q = mix(P, hex(q.vena || '#7a9a4a'), suave(1.05, 0.85, dentro) * 0.45)
      Q = mix(Q, mix(hex(q.vena || '#b5614a'), [250, 236, 208], poro * 0.8), suave(1.05, 0.8, xil))
      Q = mix(Q, hex(q.vena || '#4f7f3a'), suave(1.05, 0.8, flo) * 0.85)
      if (q.hueco) Q = mix(Q, [70, 84, 46], suave(q.hueco + 0.02, q.hueco - 0.02, z + 0.03 * (suaveR(a * 5 + 7, 2) - 0.5)) * 0.75)
      col(Q, i, gr * (0.95 + 0.1 * cel), al)
    } else if (q.tipo === 'raiz') {
      const n = 0.46 + 0.025 * sin(a * 9) + 0.02 * suaveR(a * 7, 1), xil = suave(n + 0.015, n - 0.015, z), ray = pow(suaveR(a * 40, z * 2), 3), P = mix([236, 120, 28], [222, 98, 18], suave(0.6, 0.95, z)), Q = mix([246, 176, 72], [250, 206, 110], ray)
      let U = mix(mix(P, [246, 150, 60], ray * 0.6), Q, xil)
      U = mix(U, [255, 220, 140], suave(0.02, 0.006, abs(z - n)) * 0.8)
      col(U, i, gr * (0.95 + 0.09 * suaveR(X * 60, Y * 60)), al)
    } else if (q.tipo === 'canales') {
      let h0 = 0, bor = 0
      for (const [cx, cy, s] of tubos) { h0 = max(h0, disco(cx, cy, s, X, Y)); bor = max(bor, disco(cx, cy, s * 1.14 + 0.008, X, Y)) }
      const P = mix(cl, hex(q.oscuro), suave(0.72, 0.99, z) * 0.6 + 0.1 * suaveR(X * 40, Y * 40))
      col(mix(mix(P, [150, 160, 96], (bor - h0) * 0.8), [58, 66, 40], h0 * 0.82), i, gr, al)
    } else if (q.tipo === 'haces') col(mix(mix(cl, hex(q.orilla), suave(0.66, 0.97, R) * 0.62), [92, 96, 62], q.hueco ? suave(q.hueco + 0.012, q.hueco - 0.012, R) * 0.8 : 0), i, gr * (0.94 + 0.12 * suaveR(X * 60, Y * 60)), al)
    else if (q.tipo === 'costillas') { const mad = id === 'nopal' ? 0 : suave(0.05, 0.02, abs(z - 0.42)) * (q.leña ? suave(0.15, 0.5, sin(a * q.leña) * 0.5 + 0.5) : 0.5), P = mix(mix(agua2, agua, suave(0.2, 0.6, suaveR(X * 26, Y * 26))), [104, 150, 74], suave(0.86, 0.975, R)); col(mix(z < 0.3 ? mix(P, [236, 236, 200], 0.6) : P, leña, mad * 0.9), i, gr, al) }
    else if (q.tipo === 'helecho') { const an = 0.62 + 0.09 * sin(a * 9) + 0.05 * sin(a * 4 + 1), b = suave(0.045, 0.02, abs(z - an)) , b2 = suave(0.03, 0.012, abs(z - an + 0.085)), P = mix(mix([222, 200, 150], [188, 156, 104], suaveR(X * 30, Y * 30)), [240, 226, 178], b2 * 0.7); col(mix(P, [44, 28, 18], b), i, gr, al) }
    else { const t = a / TAU + 0.5, e = z * 9 + t * 1.0, k = floor(e), f = e - k, pared = suave(0.16, 0.05, min(f, 1 - f)), celda = suave(0.12, 0.3, abs((((a * (5 + k * 3)) / TAU + k * 0.37) % 1 + 1) % 1 - 0.5) * 2) , P = mix([206, 219, 160], [238, 243, 214], pared), hueco = (1 - pared) * suave(0.05, 0.3, celda) * suave(0.1, 0.2, z); col(z < 0.11 ? [246, 246, 226] : mix(P, [128, 146, 84], hueco * 0.75), i, gr, al) }
  }
  g.putImageData(im, 0, 0)
  if (q.tipo === 'haces') {
    // Cada haz lleva sus dos tipos de tubos: unos suben agua y otros reparten azúcar.
    for (let k = 0; k < q.n; k++) { const t = sqrt((k + 0.5) / q.n), R = mezcla(q.hueco ? q.hueco + 0.03 : 0, 1, pow(t, id === 'palma' ? 0.72 : 0.8)) * (B - 0.02) * h, a = k * DORADO, s = lado * (q.n > 500 ? mezcla(0.0036, 0.0052, r()) : mezcla(0.0075, 0.0095, r()) * min(1.5, max(0.8, sqrt(210 / q.n)))), x = h + cos(a) * R, y = h + sin(a) * R; g.fillStyle = q.haz; g.beginPath(); g.ellipse(x, y, s * 1.15, s * 0.85, a, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,248,225,.85)'; g.beginPath(); g.arc(x + cos(a) * s * 0.2, y + sin(a) * s * 0.2, s * 0.34, 0, TAU); g.fill() }
  }
  // Dónde pasa de verdad un anillo: el tronco no es un círculo perfecto.
  const donde = (z, a) => { let R = z; for (let i = 0; i < 4; i++) R = z / (1 + 0.022 * sin(a * 3 + 1.2) * (1 - R) * 3 + 0.05 * (suaveR(cos(a) * 3 + 9, sin(a) * 3 + 9) - 0.5) * (1 - R * R)); return R }
  const en = (n, R, a) => ({ n, r: R, a }), P = q.marcas ? q.marcas.map((m) => en(...m)) : q.medula ? [en('Bases de hojas viejas', (1 + B) / 2, -0.35), en('Anillo de madera', (q.medula + B) / 2, 2.7), en('Médula: guarda almidón', q.medula * 0.5, 0.5)]
    : q.tipo === 'anillos' ? [en('Corteza: su protección', (1 + B) / 2, -0.35), en('Cámbium: aquí crece cada año', B, 0.25), en('Albura: sube el agua', (q.duramen + 1) * 0.5 * B, 2.6), en('Duramen: sostiene al árbol', q.duramen * 0.6 * B, 3.6), en('Médula', 0.005, 0)]
    : q.tipo === 'esponja' ? [en('Corteza lisa: se repara sola', (1 + B) / 2, -0.35), en('Madera blanda llena de agua', 0.5, 2.8)]
    : q.tipo === 'haces' ? [en(id === 'maiz' ? 'Corteza verde de la caña' : q.tierno ? 'Epidermis: su piel' : 'Corteza', (1 + B) / 2, -0.3), en('Haz: unos tubos suben agua y otros reparten azúcar', q.hueco ? 0.76 : 0.62, 2.7), en(q.hueco ? 'Centro hueco: ligero y resistente' : 'Tejido de relleno', 0.2, 0.4)]
    : q.tipo === 'corona' ? [en('Epidermis: su piel', (1 + B) / 2, -0.35), en(q.doble ? 'Haz: agua en medio, azúcar a los dos lados' : 'Haz: agua por dentro, azúcar por fuera', q.r, 2.75), en(q.hueco ? 'Centro hueco' : 'Médula: guarda agua', q.hueco ? q.hueco * 0.5 : 0.25, 0.5)]
    : q.tipo === 'raiz' ? [en('Piel', 0.975, -0.35), en('Floema: guarda el azúcar', 0.72, 2.7), en('Xilema: sube el agua', 0.22, 0.45)]
    : q.tipo === 'canales' ? [en('Epidermis', (1 + B) / 2, -0.35), en('Canales de aire', q.canales[0][1] || 0.2, 0.785), en(q.costillas ? 'Un canal por cada costilla' : 'Canales pequeños', q.canales[1][1], 2.75)]
    : q.tipo === 'vainas' ? [en('Base de una hoja', 0.86, -0.4), en('Canales con aire', 0.6, 2.7), en('Por aquí sube la flor', 0.03, 0.4)]
    : q.tipo === 'helecho' ? [en('Funda de raicillas', (1 + B) / 2, -0.3), en('Banda dura que sostiene', 0.7, 2.7), en('Centro blando', 0.15, 0.4)]
    : [en('Piel con cera: casi no deja salir el agua', 0.985, -0.35), ...(id === 'nopal' ? [] : [en(q.leña ? 'Costillas de madera' : 'Cilindro que conduce', 0.42, 2.6)]), en('Tejido que guarda agua', 0.68, 0.5)]
  for (const k in q.rot) P[k].n = q.rot[k]
  return { canvas: c, donde, partes: P, radios: q.tipo === 'anillos' && !q.medula ? radios : [], secos, B, tipo: q.tipo, lados: q.lados || 0, costillas: q.tipo === 'costillas' ? q.n : q.costillas || 0 }
}

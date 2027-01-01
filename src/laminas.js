// Lo que se estudia de cada planta: hojas dibujadas a detalle, nombres de cada parte y tamaños reales.
import { definicion } from './invento.js'
import { CLASE, DORADO, PI, RAD, TAU, abs, coloca, cos, funde, limita, mezcla, pow, rampa, sin, unidad } from './vivo/base.js'
import { SILUETA, hoja, lamina, nervio } from './vivo/hoja.js'
import { FLORES } from './vivo/flores.js'
import { FRUTOS } from './vivo/fruto.js'

// ---------- Hojas ----------
export const TIPO_HOJA = {
  simple: ['Hoja simple', 'Una sola lámina, casi siempre unida al tallo por un pecíolo. Por sus nervios entra el agua y sale el azúcar que fabrica.'],
  compuesta: ['Hoja compuesta', 'Cada piececita es un folíolo y todos juntos forman una sola hoja. La pista: la yema sólo sale en la base de la hoja completa, nunca en la de un folíolo.'],
  bicompuesta: ['Hoja dos veces compuesta', 'Se divide y se vuelve a dividir en muchos folíolos. El aire pasa entre ellos y la hoja se calienta menos.'],
  digitada: ['Hoja digitada', 'Es una hoja compuesta: sus folíolos salen del mismo punto, como los dedos de una mano.'],
  trifoliada: ['Hoja de tres folíolos', 'Es una hoja compuesta: dos folíolos nacen frente a frente y el tercero va en la punta, con un tallito más largo.'],
  palmeada: ['Hoja palmeada', 'Sus nervios principales salen de un mismo punto y se abren como los dedos de una mano.'],
  aguja: ['Hojas de aguja', 'Delgadas y con cera: pierden poca agua. Las del pino y el oyamel trabajan también en invierno; las del ahuehuete caen cada año con su ramita.'],
  escama: ['Hojas de escama', 'Cortas, duras y pegadas a la rama. Cada una pierde muy poca agua.'],
  fronda: ['Fronda', 'Así se llama la hoja del helecho. Nace enrollada como un bastón y se va desenrollando.'],
  paralela: ['Hoja de nervios paralelos', 'Los nervios corren uno junto al otro, sin formar red. Es una buena pista para reconocer a una monocotiledónea.'],
  espina: ['Espinas: hojas transformadas', 'Una hoja grande perdería mucha agua en el desierto. Aquí las hojas se volvieron espinas: defienden, dan un poco de sombra y el tallo verde hace la fotosíntesis.'],
  penca: ['Penca: una hoja que guarda agua', 'Es gruesa, tiene cera por fuera y por dentro un tejido lleno de agua. Sus fibras largas se vuelven hilo.'],
  jugosa: ['Hoja gruesa y jugosa', 'Guarda agua en un gel transparente. Su piel lleva cera y casi no deja que el agua se escape.'],
  hilos: ['Hoja partida en hilos', 'Es una sola hoja, dividida hasta quedar en hilos. Casi no hace sombra a las de abajo.'],
  vaina: ['Hojas diminutas', 'Sus hojas son dientes pequeñísimos soldados en una corona alrededor del nudo. El tallo verde hace la fotosíntesis.'],
  flotante: ['Hoja flotante', 'Flota gracias a sus cámaras de aire. Respira por la cara de arriba, porque la de abajo toca el agua.'],
  abanico: ['Hoja de abanico', 'Sus nervios se dividen en dos una y otra vez, sin formar red. Es una forma muy antigua.'],
}
// Lo que una planta cuenta distinto de su tipo de hoja: [título, explicación].
export const HOJA_PROPIA = {}
const L0 = { tipo: 'simple', largo: 1, cae: 0.16, varia: 0 }, PAR = { ...L0, clase: CLASE.paralela, trans: 0.7, brillo: 0.5 }
const verde = ['#2f5f24', '#6d9a3c']
// Rama corta con agujas o escamas de verdad, no cartas.
function rama(M, r, { n, largo, ancho = 0.08, filas = false, abre = 62, col, tallo = '#7a5f3e', gordo = 0.02, beta = [0.35, 0.55], sube = 0.95 }) {
  M.tubo([[0, -0.12, 0, gordo], [0, 0.4, 0, gordo * 0.8], [0, sube, 0, gordo * 0.35]], 8, { col: tallo, dat: [CLASE.tallo, 0, 0.2, 0.5] })
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, a = filas ? (i % 2 ? 1 : -1) * PI * 0.5 + PI * 0.5 + (r() - 0.5) * 0.5 : i * DORADO, k = largo * pow(sin(PI * mezcla(0.16, 0.93, t)), 0.5), g = abre * RAD * mezcla(1, 0.5, t * t)
    M.con(coloca([cos(a) * gordo * 0.6, t * sube, sin(a) * gordo * 0.6], [cos(a) * sin(g), cos(g), sin(a) * sin(g) + 0.08], filas ? 0 : r() * 0.4, 1), () => lamina(M, { largo: k, ancho, beta, cae: 0.12, pliegue: 0.2, pasos: 7, cara: 3, varia: 0.12, clase: CLASE.aguja, trans: 0.35, brillo: 0.55, col }, r))
  }
}
// Pedazo de tallo de cactus con sus areolas y espinas.
function areolas(M, r, { filas, cada, n, largo, col, piel, plano, central = 1 }) {
  const W = 1.3, P = []
  M.parche(70, 34, (u, v) => { const x = (u - 0.5) * W, f = plano ? 0 : pow(abs(cos(((u * filas) % 1) * PI)), 0.8), z = plano ? -0.32 * x * x * 1.4 - 0.1 * pow(v - 0.5, 2) : -0.55 * x * x - 0.17 * f; return [x, v * 1.15 - 0.08, z] }, { voltea: true, col: (u, v) => rampa(piel, limita((plano ? 0.5 : 1 - pow(abs(cos(((u * filas) % 1) * PI)), 0.8)) * 0.8 + 0.14 * sin(v * 23 + u * 9))), dat: [CLASE.piel, 0.05, 0.35, 0.5] })
  for (let i = 0; i < filas; i++) for (let j = 0; j < cada; j++) {
    const u = plano ? (i + 0.5 + (j % 2 ? 0.25 : -0.25)) / filas : (i + 0.5) / filas, v = (j + 0.6 + (plano ? 0 : (i % 2) * 0.3)) / (cada + 0.4), x = (u - 0.5) * W, y = v * 1.15 - 0.08, z = plano ? -0.448 * x * x - 0.1 * pow(v - 0.5, 2) : -0.55 * x * x
    P.push([x, y, z])
    M.con(coloca([x, y, z], [0, 0, 1], 0, [0.035, 0.014, 0.045]), () => M.esfera(1, 10, { col: '#d9cba4', dat: [CLASE.polen, 0, 0.1, r()] }))
    for (let k = 0; k < n + central; k++) { const c = k >= n, a = k * DORADO, d = unidad(c ? [(r() - 0.5) * 0.5, (r() - 0.5) * 0.5, 1] : [cos(a), sin(a), 0.42 + 0.3 * r()]), l = largo * (c ? 1.35 : mezcla(0.6, 1, r())); M.tubo([[x, y, z, 0.0075 * (c ? 1.4 : 1)], [x + d[0] * l * 0.6, y + d[1] * l * 0.6, z + d[2] * l * 0.6, 0.005 * (c ? 1.4 : 1)], [x + d[0] * l, y + d[1] * l, z + d[2] * l, 0.0008]], 6, { col: (u, v) => rampa(col, limita(v + (r() - 0.5) * 0.1)), dat: [CLASE.tallo, 0, 0.6, r()] }) }
  }
  return P
}
const fronda = (p, q) => ({ t: 'fronda', h: q })
// t: tipo · real: largo verdadero en metros · h: forma · dibuja: cuando no es una lámina común.
export const HOJAS = {
  ahuehuete: { t: 'aguja', real: 0.12, dibuja: (M, r) => rama(M, r, { n: 54, filas: true, largo: 0.24, ancho: 0.085, abre: 66, col: ['#4f7f34', '#93b85a'], gordo: 0.011 }), puntos: [['Hojita plana y suave', 0.2, 0.55], ['Ramita que se cae completa', 0, 0.25]] },
  oyamel: { t: 'aguja', real: 0.1, dibuja: (M, r) => rama(M, r, { n: 74, largo: 0.33, ancho: 0.07, abre: 74, col: ['#1f4a33', '#5b8a58'], gordo: 0.024 }), puntos: [['Aguja plana, con dos líneas claras abajo', 0.28, 0.5], ['Ramita', 0, -0.05]] },
  secuoya: { t: 'escama', real: 0.06, dibuja: (M, r) => rama(M, r, { n: 130, largo: 0.16, ancho: 0.3, abre: 30, beta: [0.3, 0.9], col: ['#24482a', '#5f8a45'], tallo: '#5a7a3c', gordo: 0.05 }), puntos: [['Escama en punta', 0.09, 0.55], ['Cubren toda la ramita', -0.07, 0.25]] },
  araucaria: { t: 'escama', real: 0.16, dibuja: (M, r) => rama(M, r, { n: 88, largo: 0.27, ancho: 0.46, abre: 52, beta: [0.32, 0.8], col: ['#1f4427', '#4f7c3c'], tallo: '#4a6a34', gordo: 0.075 }), puntos: [['Hoja dura, con punta que pica', 0.22, 0.6], ['Vive unos 24 años en la rama', -0.18, 0.35]] },
  pino: { t: 'aguja', real: 0.26, dibuja(M, r) {
    M.tubo([[0, -0.14, 0, 0.02], [0, 0.0, 0, 0.024], [0, 0.09, 0, 0.02]], 10, { col: (u, v) => rampa(['#5a3a22', '#a87b4e', '#c9a06a'], v), dat: [CLASE.seco, 0, 0.3, 0.5] })
    for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + 0.3, w = mezcla(0.1, 0.34, (i % 3) / 2) * (i % 2 ? 1 : -1); M.tubo([0, 0.2, 0.45, 0.7, 0.9, 1].map((t) => [cos(a) * 0.008 + w * t * t * 0.9, 0.04 + t * 1.0 * (1 - 0.16 * t * abs(w) * 3), sin(a) * 0.01 + sin(a) * 0.12 * t * t, 0.0085 * (1 - pow(t, 6))]), 6, { col: (u, v) => rampa(['#3f6a34', '#5d8a45', '#86a85a'], v), dat: [CLASE.aguja, 0.2, 0.5, r()] }) }
  }, puntos: [['Acícula: la aguja', 0.2, 0.7], ['Haz de cinco agujas', 0.0, 0.16], ['Vaina que las une', 0, 0.02]] },
  nenufar: { t: 'flotante', real: 0.3, h: { tipo: 'palmeada', largo: 0.52, cae: 0.02, onda: 0.012, varia: 0, polar: { abre: 172, pasos: 110, copa: 0.05, nervios: ['abanico', 0.35], radio: (a) => (0.98 + 0.035 * abs(sin(a * 13))) * (1 - 0.94 * pow(limita((abs(a) / PI - 0.925) / 0.05), 1.6)) }, col: ['#3f6d2c', '#7da04a'], brillo: 0.85, trans: 0.4, peciolo: 0.5, nervio: '#8a6a4a' }, puntos: [['Cera: el agua resbala', 0.3, 0.45], ['Corte donde entra el tallito', 0, 0.12], ['Pecíolo: llega hasta el fondo', 0, -0.1]] },
  'cola-de-caballo': { t: 'vaina', real: 0.05, dibuja(M, r) {
    for (const [a, b] of [[-0.2, 0.42], [0.42, 1.08]]) M.parche(60, 4, (u, v) => { const g = u * TAU, R = 0.13 * (1 + 0.05 * cos(g * 20)); return [cos(g) * R, mezcla(a, b, v), sin(g) * R] }, { cierra: true, voltea: true, col: (u) => rampa(['#2f5a34', '#5f8f4a'], 0.5 + 0.5 * cos(u * TAU * 20)), dat: [CLASE.piel, 0.05, 0.4, 0.5] })
    for (const y of [0.3, 0.96]) M.parche(80, 8, (u, v) => { const g = u * TAU, d = pow(abs(sin(g * 10)), 0.8), R = 0.146 * (1 + 0.03 * cos(g * 20)) + 0.004 * v; return [cos(g) * R, y + v * (0.13 + 0.045 * (1 - d)), sin(g) * R] }, { cierra: true, voltea: true, col: (u, v) => rampa(['#1d1812', '#c9bd96', '#b5a578', '#17120d'], limita(v * 1.02)), dat: [CLASE.seco, 0, 0.3, 0.5] })
  }, puntos: [['Vaina: corona de hojitas soldadas', 0.14, 0.38], ['Nudo', -0.13, 0.31], ['Tallo hueco con costillas ásperas', 0.13, 0.7]] },
  orquidea: { t: 'paralela', real: 0.16, dibuja(M, r) {
    M.torno(22, 14, (v, a) => [0.15 * pow(sin(PI * mezcla(0.08, 0.97, v)), 0.7) * (1 + 0.03 * cos(a * 9)), -0.16 + v * 0.4], { col: (u, v) => rampa(['#7a8f4a', '#9db062', '#7f9a50'], v), dat: [CLASE.piel, 0.05, 0.45, 0.5] })
    M.con(coloca([0, 0.22, 0], [0.12, 1, 0.05]), () => lamina(M, { ...PAR, largo: 0.92, ancho: 0.2, beta: [0.45, 0.55], cae: 0.24, pliegue: 0.35, pasos: 20, cara: 6, trans: 0.3, brillo: 0.65, col: ['#43702f', '#86ab55'] }, r))
  }, puntos: [['Hoja carnosa', 0.14, 0.7], ['Pseudobulbo: guarda agua', -0.13, 0.04]] },
  'ave-del-paraiso': { t: 'paralela', real: 0.75, h: { ...PAR, ancho: 0.4, beta: [0.62, 0.75], largo: 0.62, clase: CLASE.hoja, pliegue: 0.3, col: ['#3c6a4a', '#7fa27a'], nervio: '#b9b86a', peciolo: 0.72, grueso: 0.022 } },
  saguaro: { t: 'espina', real: 0.12, dibuja: (M, r) => areolas(M, r, { filas: 4, cada: 5, n: 14, largo: 0.17, col: ['#6b5a45', '#cfc3a4', '#8a7f6a'], piel: ['#3f6136', '#5f8450', '#86a86a'], central: 2 }), puntos: [['Areola: de aquí brotan', 0.16, 0.72], ['Espina', -0.24, 0.35], ['Tallo verde: hace la fotosíntesis', 0.0, 0.05]] },
  nopal: { t: 'espina', real: 0.14, dibuja(M, r) { const P = areolas(M, r, { filas: 4, cada: 4, n: 2, largo: 0.2, col: ['#efe6c8', '#d9cda0', '#8a7a55'], piel: ['#5f8a4c', '#7fa862', '#93b872'], plano: true, central: 0 }); for (const [x, y, z] of P) { for (let k = 0; k < 16; k++) { const a = k * DORADO, l = 0.035; M.tubo([[x, y, z, 0.0028], [x + cos(a) * l * 0.6, y + sin(a) * l * 0.6, z + l * 1.2, 0.0006]], 3, { col: '#d9a45a', dat: [CLASE.tallo, 0, 0.4, r()] }) } if (y > 0.7) M.tubo([[x, y - 0.02, z, 0.017], [x + 0.01, y - 0.05, z + 0.05, 0.014], [x + 0.02, y - 0.04, z + 0.1, 0.002]], 8, { col: ['#6fa04c'][0], dat: [CLASE.hoja, 0.3, 0.5, 0.5] }) } }, puntos: [['Espina', 0.2, 0.4], ['Ahuates: espinitas con ganchos', -0.16, 0.42], ['Hoja verdadera: se cae pronto', 0.18, 0.96], ['Penca: es el tallo', -0.05, 0.12]] },
  biznaga: { t: 'espina', real: 0.12, dibuja: (M, r) => areolas(M, r, { filas: 4, cada: 5, n: 6, largo: 0.2, col: ['#a8763a', '#e3c27a', '#c98f4a'], piel: ['#345a34', '#5a8350', '#7f9f66'], central: 1 }), puntos: [['Areola', 0.16, 0.72], ['Espina dura, con anillos', -0.24, 0.35], ['Costilla: se abre cuando llueve', 0.0, 0.05]] },
  maguey: { t: 'penca', real: 1.5, dibuja(M, r) {
    const W = (v) => 0.17 * pow(limita(1 - v), 0.6) * mezcla(0.8, 1.12, sin(PI * limita(v * 1.5))) + 0.003
    M.parche(26, 40, (u, v) => { const a = u * TAU, w = W(v), x = cos(a) * w, g = sin(a) > 0 ? 0.24 : 0.5; return [x, v * 1.1 - 0.05, sin(a) * w * g + (x * x) / (w + 0.01) * 0.5 - 0.1 * v * v] }, { cierra: true, voltea: true, col: (u, v) => (v > 0.955 ? [0.05, 0.03, 0.02] : rampa(['#4c6d62', '#7f9f8f', '#a9c0ae'], limita(0.25 + 0.4 * v + 0.2 * sin(u * TAU) + 0.06 * sin(u * 90)))), dat: [CLASE.paralela, 0.05, 0.3, 0.5] })
    for (let j = 1; j < 17; j++) for (const s of [-1, 1]) { const v = j / 18, w = W(v), y = v * 1.1 - 0.05, z = w * 0.5 - 0.1 * v * v; M.tubo([[s * w * 0.97, y, z, 0.012], [s * (w + 0.018), y + 0.006, z, 0.007], [s * (w + 0.034), y + 0.022, z, 0.001]], 6, { col: '#4a2f22', dat: [CLASE.tallo, 0, 0.6, r()] }) }
  }, puntos: [['Púa: antes fue aguja e hilo', 0, 1.03], ['Dientes del borde', 0.18, 0.45], ['Capa de cera', -0.08, 0.6]] },
  tulipan: { t: 'paralela', real: 0.25, h: { ...PAR, ancho: 0.25, beta: [0.42, 0.85], pliegue: 0.45, onda: 0.02, col: ['#4f7d58', '#8cb07c'], sinPeciolo: true, peciolo: 0 } },
  amapola: { t: 'simple', real: 0.14, h: { ...L0, ancho: 0.5, beta: [0.9, 1], lobulos: [6, 0.74], dientes: [18, 0.18], col: ['#3f6f3a', '#7ba25a'], trans: 0.7, brillo: 0.2 } },
  azucena: { t: 'paralela', real: 0.16, h: { ...PAR, ancho: 0.2, beta: [0.5, 1], col: ['#3c6d2e', '#7fa848'], peciolo: 0.05 } },
  girasol: { t: 'simple', real: 0.25, h: { tipo: 'palmeada', largo: 1, polar: SILUETA.girasol, col: ['#2f5f24', '#6d9a3c'], trans: 0.7, brillo: 0.2, peciolo: 0.42, cae: 0.2, varia: 0, onda: 0.04, nervio: '#8fa85a' }, forma: 'corazón' },
  cempasuchil: { t: 'compuesta', real: 0.15, h: { ...L0, tipo: 'pinnada', foliolos: 6, folio: { largo: 0.36, ancho: 0.24, beta: [0.8, 1], dientes: [9, 0.22], cara: 4 }, abre: 58, col: ['#2c5a26', '#6a9640'], trans: 0.8, brillo: 0.3, peciolo: 0.08 } },
  dalia: { t: 'compuesta', real: 0.2, h: { ...L0, tipo: 'pinnada', foliolos: 2, folio: { largo: 0.46, ancho: 0.56, beta: [0.85, 1], dientes: [9, 0.14], cara: 5 }, abre: 62, col: ['#2b5426', '#64903c'], trans: 0.75, brillo: 0.35, peciolo: 0.2 } },
  lavanda: { t: 'simple', real: 0.045, h: { ...L0, ancho: 0.1, beta: [0.45, 0.6], pliegue: -0.3, col: ['#5d7a62', '#a9bb9c'], peciolo: 0, sinPeciolo: true, brillo: 0.1, trans: 0.3 } },
  alcatraz: { t: 'simple', real: 0.35, h: { tipo: 'palmeada', largo: 1, polar: SILUETA.alcatraz, col: ['#26582a', '#5f9346'], trans: 0.6, brillo: 0.75, peciolo: 0.6, cae: 0.18, varia: 0, onda: 0.05, nervio: '#a8b86a' }, forma: 'flecha' },
  frijol: { t: 'trifoliada', real: 0.14, h: { ...L0, tipo: 'digitada', foliolos: 3, tallito: 0.3, abre: 100, ancho: 0.8, beta: [0.62, 1.05], peciolo: 0.55, col: ['#33682a', '#77a848'], trans: 0.85, brillo: 0.2 } },
  calabaza: { t: 'palmeada', real: 0.28, h: { tipo: 'palmeada', largo: 1, polar: SILUETA.calabaza, cae: 0.16, varia: 0, onda: 0.04, col: ['#2f5f27', '#6c9a42'], trans: 0.75, brillo: 0.15, peciolo: 0.55, nervio: '#a3b86a' } },
  chile: { t: 'simple', real: 0.08, h: { ...L0, ancho: 0.46, beta: [0.8, 1.2], col: ['#2a5d22', '#64973a'], brillo: 0.6, trans: 0.75, peciolo: 0.3 } },
  jitomate: { t: 'compuesta', real: 0.22, h: { ...L0, tipo: 'pinnada', foliolos: 3, folio: { largo: 0.4, ancho: 0.54, beta: [0.8, 1.1], lobulos: [3, 0.42], cara: 5 }, abre: 66, col: ['#2f5c26', '#6f9a42'], trans: 0.75, brillo: 0.2, peciolo: 0.15 } },
  papa: { t: 'compuesta', real: 0.2, h: { ...L0, tipo: 'pinnada', foliolos: 3, folio: { largo: 0.42, ancho: 0.66, beta: [0.75, 0.95], cara: 5 }, abre: 66, col: ['#2f5f28', '#6f9b45'], trans: 0.75, brillo: 0.25, peciolo: 0.12 } },
  zanahoria: { t: 'bicompuesta', real: 0.25, h: { tipo: 'fronda', largo: 1, ancho: 0.62, pinnas: 9, folio: { n: 9, ancho: 0.3 }, abre: 58, silueta: (t) => (t < 0.3 ? 0 : pow(sin(PI * limita((t - 0.28) / 0.74)), 0.7)), col: ['#3b7530', '#86b850'], nervio: '#8fae5c', sinPeciolo: true, peciolo: 0 } },
  tule: { t: 'paralela', real: 1.5, h: { ...PAR, ancho: 0.035, beta: [0.25, 0.5], pliegue: 0.3, onda: 0.004, col: ['#55773c', '#9ab560'], sinPeciolo: true, peciolo: 0 } },
  vainilla: { t: 'paralela', real: 0.2, h: { ...PAR, ancho: 0.32, beta: [0.8, 0.95], pliegue: 0.2, trans: 0.4, brillo: 0.9, col: ['#3f7a2c', '#86b54c'], peciolo: 0.05 } },
  tigridia: { t: 'paralela', real: 0.4, h: { ...PAR, ancho: 0.13, beta: [0.6, 0.9], pliegue: 0.7, col: ['#4a7a34', '#93b85a'], sinPeciolo: true, peciolo: 0 } },
  sabila: { t: 'jugosa', real: 0.5, dibuja(M, r) {
    const W = (v) => 0.12 * pow(limita(1 - v), 0.72) + 0.002
    M.parche(26, 40, (u, v) => { const a = u * TAU, w = W(v), x = cos(a) * w, g = sin(a) > 0 ? 0.12 : 0.66; return [x, v * 1.1 - 0.05, sin(a) * w * g + (x * x) / (w + 0.01) * 0.34 - 0.12 * v * v] }, { cierra: true, voltea: true, col: (u, v) => rampa(['#6f8f5a', '#93b277', '#a8bd84'], limita(0.2 + 0.6 * v + 0.22 * pow(sin(u * 40 + v * 26), 8))), dat: [CLASE.piel, 0.2, 0.55, 0.5] })
    for (let j = 1; j < 19; j++) for (const s of [-1, 1]) { const v = j / 20, w = W(v), y = v * 1.1 - 0.05, z = w * 0.3 - 0.12 * v * v; M.tubo([[s * w * 0.97, y, z, 0.0055], [s * (w + 0.016), y + 0.007, z, 0.001]], 5, { col: '#efe8cc', dat: [CLASE.tallo, 0, 0.4, r()] }) }
  }, puntos: [['Dientecitos blandos', 0.13, 0.35], ['Piel con cera', -0.05, 0.62], ['Adentro: gel, casi pura agua', 0.02, 0.12]] },
  mirasol: { t: 'hilos', real: 0.09, dibuja(M, r) {
    const hilo = (p, d, l, g, n) => {
      const q = [p[0] + d[0] * l, p[1] + d[1] * l, 0.03 * sin(p[1] * 9)]
      M.tubo([[...p, g], [(p[0] + q[0]) / 2 + d[0] * 0.01, (p[1] + q[1]) / 2 + 0.012, 0.01, g * 0.85], [...q, g * 0.35]], 6, { col: (u, v) => rampa(['#4f8a30', '#86b552'], v), dat: [CLASE.hoja, 0.6, 0.3, 0.5] })
      if (n) for (const [t, s] of [[0.34, 1], [0.34, -1], [0.66, 1], [0.66, -1]]) hilo([p[0] + d[0] * l * t, p[1] + d[1] * l * t, 0.01], unidad([d[0] + d[1] * 0.8 * s, d[1] - d[0] * 0.8 * s + 0.12, 0]), l * mezcla(0.46, 0.3, t), g * 0.8, n - 1)
    }
    M.tubo([[0, -0.12, 0, 0.014], [0, 0.5, 0.01, 0.012], [0, 1, 0, 0.004]], 7, { col: '#6f9a40', dat: [CLASE.tallo, 0, 0.3, 0.5] })
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) hilo([0, 0.12 + i * 0.145, 0], unidad([s, 0.72, 0]), 0.42 * sin(PI * (0.3 + i * 0.105)), 0.0085, i < 5 ? 1 : 0)
  }, puntos: [['Hilo: un pedacito de la misma hoja', 0.24, 0.66], ['Eje de la hoja', 0, 0.36]] },
  lobelia: { t: 'simple', real: 0.15, h: { ...L0, ancho: 0.27, beta: [0.7, 1.1], dientes: [14, 0.08], peciolo: 0.08, col: ['#2f5f2a', '#74a046'], trans: 0.75, brillo: 0.4 } },
  amaranto: { t: 'simple', real: 0.12, h: { ...L0, ancho: 0.44, beta: [0.72, 1.1], peciolo: 0.4, col: ['#3f6f2c', '#8aa84a'], nervio: '#c77a92', trans: 0.8, brillo: 0.3 } },
  fresa: { t: 'digitada', real: 0.1, h: { ...L0, tipo: 'digitada', foliolos: 3, abre: 88, ancho: 0.82, beta: [0.85, 0.6], dientes: [8, 0.16], peciolo: 0.7, col: ['#2c6326', '#6fa040'], trans: 0.8, brillo: 0.35 }, tres: true },
}
// Las que ya tienen hoja en el motor sólo dicen su tipo y su tamaño verdadero.
export const DEL_MOTOR = { sauce: 'simple', encino: 'simple', colorin: 'trifoliada', cicada: ['compuesta', 1.2], ceiba: 'digitada', cacao: 'simple', palma: ['compuesta', 4.5], mangle: 'simple', 'helecho-arborescente': ['fronda', 2.2], platano: ['paralela', 2.4], pina: ['paralela', 0.8, true], maracuya: 'palmeada', helecho: ['fronda', 0.8], hibisco: 'simple', jacaranda: 'bicompuesta', framboyan: 'bicompuesta', cerezo: 'simple', magnolia: 'simple', bugambilia: 'simple', ginkgo: ['abanico', 0.09], arce: 'palmeada', abedul: 'simple', baobab: 'digitada', rosa: 'compuesta', nochebuena: 'simple', maiz: ['paralela', 0.9, true], aguacate: 'simple', naranjo: 'simple', mango: 'simple', manzano: 'simple', liquidambar: 'palmeada', madrono: 'simple', cafe: 'simple', ocotillo: 'simple', cazahuate: 'simple', plumeria: 'simple', camelia: 'simple', bambu: ['paralela', 0.11], tejocote: 'simple' }
const MARGEN = (h) => (h.lobulos ? 'Borde con lóbulos' : h.dientes || h.polar?.dientes ? 'Borde con dientes' : 'Borde liso')
export function laHoja(p, sp) {
  const e = HOJAS[p.id], d = [].concat(DEL_MOTOR[p.id] || []), h = e?.h || { ...sp.hoja, cae: Math.min(sp.hoja?.cae ?? 0.4, 0.22), varia: 0 }, t = e?.t || d[0], real = e?.real || d[1] || (sp.hoja?.largo ?? 0.1)
  return {
    t, real,
    dibuja: e?.dibuja || ((M, r) => hoja(M, h, r, { fino: 2.2 })),
    puntos: e?.puntos || (() => {
      const L = h.largo, pe = h.sinPeciolo ? 0 : (h.peciolo ?? 0.12) * L, w = (h.ancho ?? 0.5) * L * 0.5, l = []
      // Con z el punto queda justo ahí; sin z, en lo más cercano del dibujo.
      const pon = (n, x, y, z) => l.push([n, x, y, z])
      if (t === 'simple' || t === 'palmeada' || t === 'abanico') {
        const pal = h.tipo === 'palmeada', W = pal ? L * 0.7 : w, arco = h.polar?.nervios?.[0] === 'arco'
        pon(t === 'abanico' ? 'Borde de abanico' : 'Ápice: la punta', 0, pe + L * (t === 'abanico' ? 0.95 : 0.99))
        pon(t === 'abanico' ? 'Nervios que se parten en dos' : pal && !arco ? 'Nervios que salen de un punto' : 'Nervio central', pal && !arco ? L * 0.12 : 0, pe + L * (pal ? 0.32 : 0.42))
        if (arco) pon('Nervios que se curvan hacia la orilla', L * 0.2, pe + L * 0.55)
        if (!pal) pon('Nervios secundarios', -w * 0.55, pe + L * 0.62)
        if (t !== 'abanico') pon(pal && t === 'palmeada' ? 'Lóbulo' : MARGEN(h), W * (pal ? 0.95 : 1), pe + L * (pal ? 0.35 : 0.5))
        pon('Limbo: atrapa la luz', -W * 0.42, pe + L * 0.26)
        if (pe > 0.02 * L) pon('Pecíolo: la une al tallo', 0, pe * 0.35)
      } else if (t === 'paralela') {
        pon('Punta', 0, pe + L * 0.98); pon('Nervio central', 0, pe + L * 0.5); pon('Nervios paralelos', w * 0.7, pe + L * 0.62)
        // El tercer dato de maíz y piña: su hoja no tiene pecíolo.
        pon(!pe || d[2] ? 'Base: abraza al tallo' : pe > 0.1 * L ? 'Pecíolo' : 'Pecíolo muy corto', 0, pe ? pe * 0.4 : L * 0.03)
      } else if (t === 'digitada') {
        pon('Folíolo', w * 0.1, pe + L * 0.72); pon('Aquí se juntan los folíolos', 0, pe); pon('Pecíolo', 0, pe * 0.4); pon(e?.tres ? 'Tres folíolos, una sola hoja' : 'Todos forman una sola hoja', -L * 0.5, pe + L * 0.3)
      } else if (t === 'trifoliada') {
        const s = h.tallito * L
        pon('Folíolo de la punta', w * 0.1, pe + s + L * 0.72); pon('Tallito del folíolo de la punta', 0, pe + s * 0.6, 0); pon('Aquí nacen los dos de abajo', 0, pe, 0); pon('Pecíolo', 0, pe * 0.3, 0); pon('Tres folíolos, una sola hoja', -L * 0.45, pe - L * 0.02)
      } else if (t === 'compuesta') {
        const f = (h.folio?.largo ?? 0.3) * L
        if (!h.par && L < 0.99 || h.foliolos < 12) pon('Folíolo de la punta', 0, pe + L + f * 0.6)
        pon('Folíolo: una parte de la hoja', f * 0.62, pe + L * 0.62); pon('Raquis: el eje', 0, pe + L * 0.4); pon('Pecíolo', 0, pe * 0.4)
      } else if (t === 'bicompuesta') {
        pon('Pinna', L * 0.18, pe + L * 0.6); pon('Folíolo: mide unos milímetros', -L * 0.2, pe + L * 0.72); pon('Raquis: el eje', 0, pe + L * 0.36)
      } else if (t === 'fronda') {
        pon('Punta: es lo último que se desenrolla', 0, L * 0.98); pon('Pinna', w * 0.7, L * 0.5); pon('Pínula', -w * 0.55, L * 0.64); pon('Raquis: el eje', 0, L * 0.22)
      }
      return l
    })(),
  }
}

// ---------- Flores ----------
// Ancho real de la flor abierta, en metros (1 en el modelo).
export const ANCHO = { nenufar: 0.12, sauce: 0.05, encino: 0.07, colorin: 0.07, ceiba: 0.055, cacao: 0.015, palma: 0.014, mangle: 0.02, platano: 0.05, orquidea: 0.15, 'ave-del-paraiso': 0.17, pina: 0.026, maracuya: 0.075, hibisco: 0.13, saguaro: 0.09, nopal: 0.08, biznaga: 0.06, maguey: 0.09, jacaranda: 0.055, framboyan: 0.11, cerezo: 0.034, magnolia: 0.24, bugambilia: 0.05, arce: 0.012, abedul: 0.06, baobab: 0.16, rosa: 0.09, tulipan: 0.09, amapola: 0.075, azucena: 0.15, girasol: 0.26, cempasuchil: 0.075, dalia: 0.13, lavanda: 0.012, alcatraz: 0.17, nochebuena: 0.27, maiz: 0.014, frijol: 0.022, calabaza: 0.12, chile: 0.024, jitomate: 0.022, papa: 0.03, zanahoria: 0.08, fresa: 0.028, aguacate: 0.011, naranjo: 0.036, mango: 0.007, manzano: 0.042, tule: 0.28, lobelia: 0.045, liquidambar: 0.1, madrono: 0.008, cafe: 0.03, vainilla: 0.08, ocotillo: 0.014, sabila: 0.012, cazahuate: 0.07, plumeria: 0.07, camelia: 0.08, mirasol: 0.06, tigridia: 0.13, amaranto: 0.01, tejocote: 0.02 }
const K = ['Cáliz', 'Los sépalos envuelven y protegen a la flor cuando todavía es botón.'], CO = ['Corola', 'Los pétalos son un anuncio: con color, forma y aroma llaman a quien lleva el polen.'], TE = ['Tépalos', 'Cuando sépalos y pétalos se parecen tanto que no se distinguen, se llaman tépalos.'], A = ['Estambres', 'La parte masculina. En la punta, las anteras fabrican el polen.'], G = ['Pistilo', 'La parte femenina. El estigma atrapa el polen, y en el ovario se formarán las semillas y el fruto.'], P0 = ['Rabito', 'Sostiene a la flor. Se llama pedúnculo si la flor va sola y pedicelo si es parte de un ramo.'], TA = ['Tépalos de afuera', 'Cubren a la flor cuando todavía es botón.']
const LIG = ['Flores liguladas', 'Cada «pétalo» es una florecita alargada que sirve de anuncio; en el girasol no da semilla. Lo que parece una flor es un ramo.'], BR = ['Brácteas', 'Hojitas verdes que protegen al ramo, como lo haría un cáliz.'], FEM = ['Flor femenina', 'Un pistilo diminuto que espera el polen que trae el viento. Aquí se ve ampliado.']
const AME = { 1: ['Brácteas', 'Escamitas que cubren a cada flor. No hay pétalos: el viento no los necesita.'], 3: ['Amento de estambres', 'Un colgante con muchas flores masculinas que sueltan nubes de polen.'], 4: FEM }
export const PROPIOS = {
  nenufar: { 2: ['Pétalos', 'Muchos y en varias vueltas. Los nenúfares salen de una de las ramas más antiguas de las plantas con flor.'] },
  encino: AME, abedul: AME,
  sauce: { 1: ['Brácteas', 'Escamitas que cubren a cada flor. No tiene pétalos, pero sí glándulas con néctar.'], 3: ['Amento de estambres', 'Un ramito de flores masculinas con polen y néctar. Lo visitan abejas y también ayuda el viento.'], 4: ['Flor femenina', 'Un pistilo diminuto que espera el polen de las abejas o del viento. Aquí se ve ampliado.'] },
  colorin: { 1: ['Cáliz', 'Sus sépalos están unidos y forman una copa.'], 2: ['Corola', 'Un pétalo larguísimo, el estandarte, esconde a los demás y forma un tubo: por ahí cabe el pico de un colibrí.'], 3: ['Estambres', 'Diez: nueve unidos y uno suelto.'] },
  frijol: { 2: ['Corola de mariposa', 'Un estandarte, dos alas y una quilla de dos pétalos soldados que esconde los estambres.'], 3: ['Estambres', 'Diez: nueve unidos y uno suelto.'] },
  cacao: { 3: ['Estaminodios', 'Cinco hilos rojos que no dan polen: rodean al pistilo. Los estambres fértiles se esconden en los pétalos.'] },
  palma: { 2: ['Tépalos', 'Seis, duros como cuero, en dos vueltas de tres.'], 4: ['Pistilo', 'Esta flor es masculina y su pistilo no funciona. Las femeninas nacen en la base del mismo ramo.'] },
  platano: { 2: ['Tépalos', 'Cinco unidos y uno libre y transparente.'], 4: ['Pistilo y ovario', 'El ovario queda debajo de la flor: es el que se vuelve plátano.'] },
  orquidea: { 1: ['Tres sépalos', 'Tienen el mismo color que los pétalos.'], 2: ['Dos pétalos y un labelo', 'El tercer pétalo es distinto: es la pista donde aterriza la abeja.'], 4: ['Columna', 'Estambre y pistilo están unidos en una sola pieza. El polen viaja en paquetitos.'] },
  'ave-del-paraiso': { 1: ['Espata', 'Una hoja dura con forma de pico guarda varias flores.'], 2: ['Tépalos anaranjados', 'Tres por flor, bien visibles desde lejos.'], 3: ['Flecha azul', 'Dos tépalos forman una flecha que guarda los estambres. Al posarse, el pájaro la abre.'] },
  pina: { 4: ['Pistilo y ovario', 'Los ovarios de todas las flores se unen y forman la piña.'] },
  maracuya: { 2: ['Corola y corona', 'Los filamentos rayados forman una corona que guía hacia el néctar.'], 4: ['Pistilo', 'Tres estigmas que bajan hasta la espalda de la abeja.'] },
  hibisco: { 3: ['Columna de estambres', 'Los filamentos se unen en un tubo que rodea al estilo.'], 4: ['Estigmas', 'Cinco, como las cinco cámaras de su ovario.'] },
  baobab: { 3: ['Esfera de estambres', 'Cientos de estambres salen de un mismo tubo.'] },
  maguey: { 2: ['Tépalos', 'Seis, unidos en un tubo lleno de néctar.'], 3: ['Estambres', 'Largos, para empolvar la cara de los murciélagos.'], 4: ['Pistilo y ovario', 'El ovario queda debajo de los tépalos.'] },
  jacaranda: { 2: ['Corola', 'Cinco pétalos unidos en una campana.'], 3: ['Estambres', 'Cuatro con polen y uno peludo que estorba: obliga a la abeja a rozar a los demás.'] },
  magnolia: { 2: TE, 3: ['Estambres', 'Muchos, planos y en espiral, igual que los pistilos.'], 4: ['Pistilos en espiral', 'Decenas de carpelos separados sobre un eje. Cada uno será un folículo con semillas.'] },
  bugambilia: { 2: ['Brácteas', 'Son hojas de color, no pétalos.'], 3: ['Las flores verdaderas', 'Tres tubitos de color crema, uno en cada bráctea.'] },
  arce: { 1: ['Cáliz', 'Es verde amarillento y cumple el trabajo de los pétalos, que aquí no hay.'] },
  rosa: { 2: ['Pétalos', 'La rosa silvestre tiene cinco. En las de jardín, muchos estambres se convirtieron en pétalos.'] },
  girasol: { 1: BR, 2: LIG, 3: ['Flores del disco', 'Cientos de florecitas en espiral. Cada una puede dar una pepita.'] },
  cempasuchil: { 1: BR, 2: LIG }, dalia: { 1: BR, 2: LIG },
  lavanda: { 1: ['Cáliz', 'Un tubo morado que guarda el aceite perfumado.'], 2: ['Corola de dos labios', 'El labio de abajo es una pista de aterrizaje para abejas.'] },
  alcatraz: { 2: ['Espata', 'Una sola hoja blanca enrollada. No es pétalo.'], 3: ['Espádice', 'La barra amarilla lleva cientos de flores diminutas: arriba las masculinas y abajo las femeninas.'] },
  nochebuena: { 2: ['Brácteas rojas', 'Hojas que cambian de color. No son pétalos.'], 3: ['Ciatios: ramitos de flores diminutas', 'Las bolitas amarillas del centro, con una gota de néctar.'] },
  maiz: { 1: ['Glumas', 'Hojitas secas que protegen a las flores, como cáscaras.'], 3: ['Flor masculina', 'Sus anteras cuelgan de la espiga, en lo alto de la planta, y sueltan polen al viento.'], 4: ['Flor femenina', 'Un ovario con un estilo larguísimo: el cabello del elote. Cada grano tuvo el suyo.'] },
  calabaza: { 3: ['Estambres unidos', 'Esta flor es masculina. La femenina lleva una calabacita debajo.'] },
  jitomate: { 3: ['Cono de anteras', 'Las anteras están pegadas. El abejorro vibra y el polen cae como sal de un salero.'] },
  zanahoria: { 0: ['Rayos de la umbela', 'Los tallitos salen del mismo punto, como varillas de una sombrilla.'], 1: BR, 2: ['Cientos de flores', 'Cada puntito blanco es una flor con cinco pétalos.'], 3: ['Estambres y pistilos', 'Son tan pequeños que casi no se ven.'] },
  fresa: { 4: ['Muchos pistilos', 'Cada uno será una «semillita». El centro crece y se vuelve la parte roja.'] },
  aguacate: { 2: TE, 3: ['Estambres', 'La flor abre dos veces: primero como femenina y al otro día como masculina.'] },
  mango: { 3: ['Un solo estambre fértil', 'Los demás casi nunca dan polen.'] },
  tule: { 3: ['Espiga masculina', 'Va arriba. Son puros estambres: sueltan el polen y se secan.'], 4: ['Espiga femenina', 'Va abajo. Miles de flores diminutas; cuando maduran forman la salchicha café.'] },
  lobelia: { 2: ['Corola de dos labios', 'Dos lóbulos arriba y tres abajo. No hay dónde pararse: la visita es volando.'], 3: ['Tubo de estambres', 'Los cinco están unidos. La punta gris empolva la cabeza del colibrí.'] },
  liquidambar: { 1: AME[1], 3: ['Racimo de estambres', 'Puras flores masculinas, sin pétalos. El viento se lleva su polen.'], 4: ['Bolita femenina', 'Muchas flores juntas. Al madurar será la bola con picos.'] },
  madrono: { 2: ['Corola de campanita', 'Cinco pétalos unidos que casi cierran la boca.'], 3: ['Estambres', 'Diez, escondidos adentro.'] },
  cafe: { 2: ['Corola', 'Cinco lóbulos blancos unidos en un tubo.'] },
  vainilla: { 1: ['Tres sépalos', 'Se parecen mucho a los pétalos.'], 2: ['Dos pétalos y un labelo', 'El tercer pétalo se enrolla y forma un tubo.'], 4: ['Columna', 'Aquí están juntos el polen y el estigma, separados por una lengüita. Para polinizarla a mano se levanta esa lengüita.'] },
  ocotillo: { 2: ['Corola de tubo', 'Cinco pétalos unidos, con las puntas dobladas hacia afuera.'], 3: ['Estambres', 'Salen del tubo y empolvan a quien se asoma.'] },
  sabila: { 2: ['Tépalos', 'Seis, unidos en la base en un tubo.'], 3: ['Estambres', 'Seis, un poco más largos que el tubo.'] },
  cazahuate: { 2: ['Corola de embudo', 'Cinco pétalos unidos en una sola campana.'] },
  plumeria: { 2: ['Corola en rehilete', 'Cinco pétalos que se enciman todos hacia el mismo lado.'], 3: ['Estambres y pistilo', 'Están escondidos en el fondo del tubo: desde arriba no se ven.'] },
  camelia: { 3: ['Anillo de estambres', 'Son muchos y se unen abajo, como una corona.'] },
  mirasol: { 1: BR, 2: ['Flores liguladas', 'Ocho lengüetas de color. Cada una es una flor que sirve de anuncio.'], 3: ['Flores del disco', 'Las amarillas del centro. Cada una puede dar una semilla.'] },
  tigridia: { 2: ['Tres tépalos grandes y tres chicos', 'Juntos forman una copa manchada, como piel de jaguar.'], 3: ['Columna de estambres', 'Tres, unidos en un tubo.'], 4: ['Estigmas', 'Se parten en puntas finas, arriba de los estambres.'] },
  amaranto: { 1: ['Brácteas y tépalos', 'Secos y de color. No hay pétalos de anuncio.'], 3: ['Pedacito de la espiga', 'Muchas flores masculinas y femeninas, mezcladas.'], 4: FEM },
}
export const DE_FRENTE = ['orquidea', 'frijol', 'colorin', 'vainilla']
// Cuántos grados se inclina cada flor para verla de frente.
export const MIRA = { paraiso: 6, alcatraz: 50, lavanda: 26, maiz: 6, sauce: 6, encino: 6, abedul: 6, liquidambar: 6, amaranto: 6, tule: 6, madrono: 16, lobelia: 20, ocotillo: 16, sabila: 14, tulipan: 34, zanahoria: 26, platano: 24, maguey: 14, pina: 24, jacaranda: 30 }
export function laFlor(p) {
  if (!p.flor) return null
  if (p.inventada) return { modelo: definicion(), ancho: p.ancho, partes: { 0: P0, 1: K, 2: CO, 3: A, 4: G }, eje: 'y', mira: 40 }
  const m = p.flor.modelo || (FLORES[p.modelo] ? p.modelo : FLORES[p.id] ? p.id : null)
  if (!m) return null
  const tep = /(^|·|\s)P/.test(p.flor.formula) && !PROPIOS[p.id]?.[2], base = { 0: P0, 1: tep ? TA : K, 2: tep ? TE : CO, 3: A, 4: G }
  return { modelo: m, ancho: ANCHO[p.id] ?? 0.05, partes: { ...base, ...PROPIOS[p.id] }, eje: DE_FRENTE.includes(m) ? 'z' : 'y', mira: DE_FRENTE.includes(m) ? 4 : MIRA[m] ?? 46 }
}
// ---------- Frutos ----------
export const FRUTO = { 'cola-de-caballo': 'cola', 'helecho-arborescente': 'soros', helecho: 'osmunda', 'ave-del-paraiso': 'paraiso', azucena: 'lirio', ahuehuete: 'ahuehuete' }
export function elFruto(p) {
  if (!p.fruto) return null
  const m = p.fruto.modelo || FRUTO[p.id] || (FRUTOS[p.id] ? p.id : FRUTOS[p.modelo] ? p.modelo : null), f = m && FRUTOS[m]
  if (!f) return null
  const esp = ['bellota', 'vaina', 'fresa', 'pina', 'platano'].includes(f.especial)
  return { modelo: m, f, abre: !f.especial || esp, ancho: f.corte === 'ancho' || f.especial === 'platano', girar: f.especial !== 'platano' }
}

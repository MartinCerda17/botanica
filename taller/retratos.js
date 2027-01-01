// Página de apoyo de «npm run miniaturas»: retrata plantas, flores y frutos con las mismas mallas del jardín.
import { PLANTA } from '../src/plantas.js'
import { FLORES, dibujaFlor } from '../src/vivo/flores.js'
import { FRUTOS, dibujaFruto } from '../src/vivo/fruto.js'
import { ANTIGUAS } from '../src/vivo/antiguas.js'
import { ESPECIES } from '../src/vivo/especies.js'
import { JARDIN, calidad } from '../src/vivo/jardin.js'
import '../src/nuevas/indice.js'
import * as T from 'three'
import { Malla, coloca, semilla } from '../src/vivo/base.js'
import { tejido } from '../src/vivo/materia.js'
import { retratista } from '../src/vivo/retrato.js'
import { forma } from '../src/parque.js'
import { laHoja } from '../src/laminas.js'
import { raices } from '../src/raices.js'
import { definicion } from '../src/invento.js'
import { hoja } from '../src/vivo/hoja.js'
const E = retratista()
calidad.fino = 0.8
const webp = (c, q = 0.8) => c.toDataURL('image/webp', q)
const chica = (g, w, h, q) => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = w; c.height = h; x.imageSmoothingQuality = 'high'; x.drawImage(g, 0, 0, w, h); return webp(c, q) }
window.planta = (id) => {
  const p = PLANTA[id], sp = JARDIN[p.modelo] || ESPECIES[p.modelo] || ANTIGUAS[p.modelo], flor = p.flor && !['palma', 'platano', 'maiz', 'arce', 'naranjo', 'manzano', 'mango', 'aguacate', 'cacao', 'jitomate', 'chile', 'calabaza', 'fresa', 'pina', 'encino', 'sauce', 'abedul', 'zanahoria', 'mangle', 'baobab', 'cafe', 'tejocote', 'tule', 'liquidambar', 'sandia', 'papaya', 'vid', 'olivo', 'cacahuate', 'hule'].includes(p.modelo)
  // Dos tamaños: la grande baja al abrir el Herbario; la chica, para la tira del jardín, cuenta en la primera visita.
  const g = E.retrata(sp, { ancho: 660, alto: 550, piso: true, prepara: (e) => e.temporada.value.set(1, flor ? 1 : 0, 0, flor ? 0 : 1) })
  return [chica(g, 330, 275, 0.55), chica(g, 150, 125, 0.6)]
}
window.flor = (id) => webp(E.retrata({ alto: 0.9, semilla: 5, cuerpo: (M, r) => dibujaFlor(M, id === 'inventada' ? definicion() : id, r, { fino: 1 }) }, { ancho: 300, alto: 300, piso: false, alzado: 0.75, margen: 0.05, expo: 0.92 }))
window.fruto = (id, corte) => webp(E.retrata({ alto: 1, semilla: 5, cuerpo: (M, r) => M.con(coloca([0, 0.5, 0], [0, 1, FRUTOS[id].corte === 'ancho' && corte ? 1.1 : 0.12]), () => dibujaFruto(M, id, r, { corte })) }, { ancho: 260, alto: 260, piso: false, giro: corte ? 0.15 : 0.6, alzado: 0.14, margen: 0.05, expo: 1.02 }))
// Hojas para «Detective de hojas» y raíces comestibles para «¿Qué parte te comes?».
const te = tejido({ brillo: 1 })
window.hoja = (id) => {
  const p = PLANTA[id], M = new Malla()
  if (p) laHoja(p, forma(p.modelo)).dibuja(M, semilla(11)); else hoja(M, { tipo: 'simple', largo: 1, ancho: 0.62, beta: [0.62, 0.95], cae: 0.16, varia: 0, col: ['#22531f', '#5c9437'], trans: 0.6, brillo: 0.55, peciolo: 0.42, grueso: 0.022, onda: 0.05 }, semilla(3), { fino: 2.2 })
  const g = M.geometria({ verticilos: true }), b = (g.computeBoundingBox(), g.boundingBox), k = 1 / Math.max(b.max.y - b.min.y, (b.max.x - b.min.x) * 0.84), mide = (b.max.y - b.min.y) * k
  g.translate(-(b.max.x + b.min.x) / 2, -b.min.y, 0).scale(k, k, k)
  const o = new T.Mesh(g, te.m)
  o.castShadow = o.receiveShadow = true
  return webp(E.retrata({ alto: mide }, { objeto: o, ancho: 560, alto: 560, piso: false, giro: 0.12, alzado: 0.05, margen: 0.03, expo: 0.92 }))
}
// Todas en pequeño, en una sola imagen: el juego enseña cuarenta hojitas con una descarga.
window.plancha = async (fotos) => {
  const c = document.createElement('canvas'), n = 10, t = 76
  c.width = n * t; c.height = Math.ceil(fotos.length / n) * t
  const x = c.getContext('2d')
  x.imageSmoothingQuality = 'high'
  for (const [i, f] of fotos.entries()) { const m = new Image(); m.src = f; await m.decode(); x.drawImage(m, (i % n) * t + 3, Math.floor(i / n) * t + 3, t - 6, t - 6) }
  return webp(c)
}
window.raiz = (id) => webp(E.retrata({ alto: 0.62, semilla: 4, cuerpo: (M, r) => M.con(coloca([0, 0.6, 0], [0, 1, 0]), () => raices(M, id === 'cebolla' ? 'bulbo' : PLANTA[id].raiz, { ancho: 1, prof: 0.62, R: 0.02 }, r)) }, { ancho: 260, alto: 260, piso: false, giro: 0, alzado: 0.05, margen: 0.04, expo: 1 }))
window.lista = { flores: Object.keys(FLORES), frutos: Object.keys(FRUTOS) }
window.listo = true

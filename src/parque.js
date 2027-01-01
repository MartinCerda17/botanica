import * as T from 'three'
import { trae } from './nuevas/trae.js'
import { FLOR, HOJA } from './tonos.js'
import { PLANTAS } from './plantas.js'
import { INVERNADERO, LARGO as LV, ANCHO as AV, vidrios } from './invernadero.js'
import { LADO, LAGO, PETALOS, VIVERO, enVivero, dentro, dibuja, siembra, zona } from './plano.js'
import { anual, crecido, temporadaDe, vuelta } from './tiempo.js'
import { ESPECIES } from './vivo/especies.js'
import { ANTIGUAS } from './vivo/antiguas.js'
import { JARDIN, calidad } from './vivo/jardin.js'
import { especie, nitidez } from './vivo/planta.js'
import { bosque } from './vivo/bosque.js'
import { aire } from './vivo/materia.js'
import { clima } from './vivo/luz.js'
import { dia } from './vivo/dia.js'
import { terreno } from './vivo/terreno.js'
import { suelo } from './vivo/suelo.js'
import { agua } from './vivo/agua.js'
import { cesped } from './vivo/cesped.js'
import { paseo } from './vivo/camara.js'
import { noche } from './vivo/noche.js'
import { ritmo } from './vivo/ritmo.js'
const { min, max, hypot, exp, sin, abs, PI } = Math, limita = T.MathUtils.clamp, mezcla = T.MathUtils.lerp, ss = T.MathUtils.smoothstep
const OBRA = { invernadero: INVERNADERO }
export const forma = (id) => JARDIN[id] || ESPECIES[id] || ANTIGUAS[id] || OBRA[id]
export const DE_MODELO = Object.fromEntries(PLANTAS.map((p) => [p.modelo, p]))
// 0 celular, 1 equipo modesto, 2 computadora. px son los tamaños de las cartas de hojas de árboles y de matas.
const CALIDAD = [
  { px: 224, baja: 160, corte: 256, cupo: 10, retrato: 80, sombra: 1024, lejana: 1024, hierba: 0.3, ralo: 1.5, suelo: 512, malla: 160, alcance: 62, aniso: 2, fino: 0.4, detalle: 0.62, plano: 1024 },
  { px: 320, baja: 192, corte: 512, cupo: 24, retrato: 112, sombra: 1536, lejana: 2048, hierba: 0.6, ralo: 1.2, suelo: 1024, malla: 224, alcance: 90, aniso: 4, fino: 0.5, detalle: 0.8, plano: 2048 },
  { px: 384, baja: 256, corte: 512, cupo: 48, retrato: 144, sombra: 2048, lejana: 2048, hierba: 1, ralo: 1, suelo: 1024, malla: 256, alcance: 125, aniso: 4, fino: 0.55, detalle: 1, plano: 2048 },
]
// Color de una planta vista de muy lejos: hojas más lo que tenga en flor.
const lineal = (l) => { const c = l.map((x) => new T.Color(x)); return [0, 1, 2].map((i) => c.reduce((s, x) => s + x.toArray()[i], 0) / c.length) }
// Las pruebas que revisan vértices piden que no se suelten: ?mallas
const GUARDA = /[?&]mallas\b/.test(location.search)
// Cede el paso cada 40 ms, no en cada pieza: con más de cien pausas seguidas, el navegador hace esperar 4 ms en cada una.
let plazo = 0
const respira = async () => {
  if (performance.now() < plazo) return
  await (globalThis.scheduler?.yield ? scheduler.yield() : new Promise((r) => setTimeout(r)))
  plazo = performance.now() + 40
}
// La luna sale baja, detrás del estanque: cabe en la misma mirada que el agua.
const LUNA = [-0.45, 0.32, 0.5], AZ_LUNA = Math.atan2(0.45, -0.5)
export function parque({ R, foto, lienzo, nivel = 2, calma = false, avisa = () => {}, alTocar = () => {} }) {
  const q = CALIDAD[nivel], S = new T.Scene(), D = dia(S, R, { sombra: q.sombra })
  let G = null, A = null, B = null, N = null, Cs = [], fuga = 5, t = 0, sel = null, marca = 0, anillo = null, velo = 1, veloM = 1, dorado = 0, hora = 10.4
  // mes: el que se ve; meta: hacia dónde va; brota: ola de crecimiento con la que nace el jardín.
  let mes = 3.45, meta = 3.45, brota = 0, creciendo = true, listo = false, cambio = 0, pendiente = 0
  const grupos = new Map(), troncos = new Map(), plano = { L: null, camino: () => 0 }
  const cam = paseo(lienzo, { altura: (x, z) => (G ? G.altura(x, z) : 0) }, { limite: 112, orilla: LADO / 2 - 14, cerca: 3, lejos: 330, fov: 38, quieta: calma, alTocar, alMover: (x) => avisa('camara', x), estorbos: (x, z) => (troncos.get((x >> 3) * 4096 + (z >> 3)) || []).filter((s) => !s.anual || cam.modo !== 'pie' || crecido(s.anual, mes) > 0.3) })
  const F = new T.Frustum(), som = new T.Vector3(), cen = new T.Vector3(), v3 = new T.Vector3(), frente = new T.Vector3()
  cam.pon({ x: 0, z: 14, d: 236, alza: 0 })
  // Se construye por pasos cortos para no congelar la página.
  async function abre(progreso = () => {}) {
    calidad.fino = q.fino
    // En celular cada nivel empieza antes, pero la foto lejana no: a treinta metros un árbol todavía llena media pantalla.
    nitidez.lejos = [1.5, 1.5, limita(devicePixelRatio || 1, 1, 1.5)][nivel]
    await trae()
    const L = (plano.L = siembra(q.ralo)), dib = dibuja(L, q.plano), orden = Object.keys(L).filter((id) => forma(id)).sort((a, b) => forma(b).alto - forma(a).alto), altas = orden.filter((id) => forma(id).alto > 1.7)
    plano.camino = dib.camino
    let k = 0
    const total = 7 + orden.length, da = async () => { progreso(++k / total); await respira() }
    const suelos = []
    for (const [n, o] of [['pasto', { seco: 0.03, col: ['#43602a', '#6a8b3c', '#93ad54'] }], ['hojarasca', {}], ['grava', { col: ['#8f8064', '#cdbd9c'], base: ['#6e604a', '#a08e70', '#bcab8a'] }], ['barro', { col: ['#2b1f16', '#4c382a', '#634d3a'], piedras: 160 }]]) { suelos.push(suelo(R, n, o, q.suelo)); await da() }
    D.pon({ hora, azimut: -38, era: 1, agua: 0, dorado, luna: LUNA })
    S.environmentIntensity = 2.1
    G = terreno(R, { lado: LADO, semilla: 17, ondula: 7, menudo: 1.4, borde: 30, bulto: 0.1, vega: 5.5, hondo: 1.7, lagos: [{ x: 0, z: 0, r: LAGO / 0.62, n: 1 }], plano: [{ x: 0, z: 0, r: 122, y: 1.12 }], tintes: PETALOS.map((p) => ({ x: p.x, z: p.z, r: 26, c: p.tinte })), dibujo: dib.lienzo, sotobosque: 0.12, verdor: [0.05, 0.075, 0.025, 0], cesped: { sube: [2.1, 2.1, 1.5], col: [0.115, 0.165, 0.034], prado: 1, hojarasca: [2.8, 2.3, 1.65] }, escala: [3.4, 4, 3, 4] }, { suelos, malla: q.malla, mapa: 512 })
    // El terreno ya tiene su copia de los suelos, todos en una sola textura.
    suelos.forEach((x) => x.libera())
    S.add(G.malla)
    A = agua(G, D)
    S.add(A)
    // Césped de verdad cerca de quien mira: una orilla tupida, otra más suelta alrededor y florecitas.
    const cu = [0.3, 0.6, 1][nivel]
    Cs = [
      cesped(S, G, { ancho: 22, n: 17000 * cu, hojas: 10, tramos: 3, hoja: 0.0046, radio: 0.13, talla: [0.08, 0.22], semilla: 5 }),
      cesped(S, G, { ancho: 78, n: 42000 * cu, hojas: 6, tramos: 2, radio: 0.24, dentro: [6, 10], talla: [0.1, 0.27], grueso: 0.0009, semilla: 9 }),
      // Bajo los árboles no hay césped: brotan helechitos entre la hojarasca.
      cesped(S, G, { ancho: 56, n: 11000 * cu, hasta: 84, forma: 'fronda', hojas: 5, tramos: 6, radio: 0.12, hoja: 0.0042, talla: [0.14, 0.42], ralo: 0.1, bosque: true, comba: 1.1, pie: ['#33401c', '#3d4f22'], punta: ['#55803a', '#7fa04a'], seco: ['#7d6238', '#9a7d49'], semilla: 21 }),
      cesped(S, G, { ancho: 30, n: 1500 * cu, flor: ['#ffffff', '#f6d23a', '#e9b21f'], ralo: 0.05, semilla: 13 }),
    ]
    N = noche(S, G, { luciernagas: [160, 320, 520][nivel], neblina: 1 })
    B = bosque(S, R, { px: q.retrato, alista: (o) => foto.prepara(o, cam.C, S) })
    await da()
    const piso = G.altura(VIVERO.x, VIVERO.z) - 0.04
    const vidrio = vidrios(D.bov.u.sol)
    vidrio.position.set(VIVERO.x, piso, VIVERO.z)
    vidrio.rotation.y = -VIVERO.giro
    S.add(vidrio)
    // Sus muros y mesas detienen a quien camina; las puertas de los extremos quedan libres.
    for (const [x0, x1, z0, z1] of [1, -1].flatMap((s) => [[-LV / 2, LV / 2, s * AV / 2, s * AV / 2], [-LV / 2 + 0.9, LV / 2 - 0.9, s * (AV / 2 - 1.1), s * (AV / 2 - 1.1)], ...[-1, 1].map((e) => [e * LV / 2, e * LV / 2, s * 1.2, s * AV / 2])])) { const n = Math.ceil(hypot(x1 - x0, z1 - z0) / 0.5); for (let i = 0; i <= n; i++) { const [x, z] = enVivero(mezcla(x0, x1, i / n), mezcla(z0, z1, i / n)), c = (x >> 3) * 4096 + (z >> 3); for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = c + a * 4096 + b; if (!troncos.has(k)) troncos.set(k, []); troncos.get(k).push({ x, z, r: 0.34 }) } } }
    for (const id of orden) {
      const sp = forma(id), alta = altas.includes(id), l = (q.hierba < 1 && (id === 'hierba' || id === 'helechito') ? L[id].filter((_, i) => (i * 0.618) % 1 < q.hierba) : L[id]).map((p) => ({ ...p, y: p.agua ? 0.03 : id === 'invernadero' ? piso : p.sobre ? piso + p.sobre : G.altura(p.x, p.z) - 0.04 }))
      // En una cama las matas se traslapan: cada una lleva menos plantas y su versión con volumen sólo se usa muy de cerca.
      const cama = l.length > 40 && sp.mata && id !== 'hierba' && id !== 'helechito' && id !== 'cola' && id !== 'nenufar' && !sp.flota
      // Las hojas del maíz son tan delgadas que su retrato de lejos sale cortado: conserva su volumen al doble de distancia.
      const E = especie(R, cama ? { ...sp, mata: { ...sp.mata, n: max(2, Math.round(sp.mata.n * 0.55)) } } : sp, { px: alta ? q.px : q.baja, corte: q.corte, luego: !OBRA[id], ligera: !GUARDA, variantes: alta && l.length > 5 && nivel ? 2 : 1, detalle: q.detalle * (cama ? 0.85 : sp.mata && sp.florece ? 0.66 : anual(id) && sp.tronco ? 1.6 : sp.alto < 3.2 ? 0.8 : 1) }), p = DE_MODELO[id]
      if (p) E.temporada.value.set(...temporadaDe(p, mes))
      const g = B.siembra(E, l, OBRA[id] ? { lejos: false } : alta ? { foto: sp.alto > 20 && nivel ? 1.25 : sp.alto > 7 ? 1 : 0.7 } : { lejos: false, alcance: id === 'hierba' ? q.alcance * 0.5 : q.alcance, celda: 12, ligera: !!(sp.mata && sp.florece) })
      Object.assign(g, { id, p, lista: l, anual: anual(id), hecha: E.temporada.value.toArray(), demora: Float32Array.from({ length: g.n }, (_, i) => hypot(g.x[i], g.z[i]) * 0.0125 + g.a[i] * 0.5) })
      // De chica se ve con sus cartas de lejos, y una sola, de canto, no se ve: con menos de dos crece por partes.
      if (g.anual && E.partes.every((q) => q.l !== 1 || q.follaje?.g.index.count > 12)) g.adulta = { t: g.t.slice(), c: g.c.slice(), s: g.s.slice() }
      if (!calma) crece(g, 0)
      grupos.set(id, g)
      if (sp.tronco && !sp.leno && sp.alto > 1.4) for (const p of l) { const c0 = (p.x >> 3) * 4096 + (p.z >> 3); for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = c0 + i * 4096 + j; if (!troncos.has(c)) troncos.set(c, []); troncos.get(c).push({ x: p.x, z: p.z, r: (sp.tronco.radio || 0.2) * p.talla * 1.25, anual: g.anual && id }) } }
      await da()
    }
    B.limpia()
    tine()
    cam.pon({})
    aire.ojo.value.copy(cam.C.position)
    brota = calma ? 9 : 0
    prepara(0.016)
    sombra()
    D.lejana = calma ? 1 : 0
    await foto.prepara(S, cam.C)
    if (calma) termina()
    progreso(1)
    listo = true
    veloM = 0
    avisa('listo')
  }
  // ---------- El año ----------
  // Pinta en el suelo el color que tienen a lo lejos las camas de flores.
  function tine() {
    const l = []
    for (const g of grupos.values()) {
      if (g.alcance > 1e6 || g.id === 'hierba' || g.id === 'arenisca' || g.id === 'roca') continue
      const s = g.E.temporada.value, h = lineal(HOJA[g.id] ? [HOJA[g.id]] : forma(g.id).hoja?.col || ['#4a7034']).map((x) => x * 0.9), f = FLOR[g.id] && lineal([FLOR[g.id]]), k = f ? s.y * 0.86 : 0, c = g.anual ? crecido(g.id, mes) : 1
      if (c < 0.12 || g.id === 'nenufar' || forma(g.id)?.flota) continue
      l.push({ lista: g.lista, radio: max(0.34, g.radio * 0.8) * (0.4 + 0.6 * c), col: h.map((x, i) => mezcla(x, f ? f[i] * 1.25 : x, k)), fuerza: 1.25 * c })
    }
    G.mata(l, q.alcance * 0.24, q.alcance * 0.72)
  }
  const claveG = (v) => [v.x, v.y, v.z, v.w]
  function estacion(dt) {
    const falta = ((meta - mes + 18) % 12) - 6
    if (abs(falta) > 0.0005) {
      const paso = falta * (1 - exp(-dt * 5)), tope = dt * 5.5
      mes = vuelta(abs(falta) < 0.004 ? meta : mes + limita(paso, -tope, tope))
      for (const g of grupos.values()) if (g.p) g.E.temporada.value.set(...temporadaDe(g.p, mes))
      cambio = 0.35
      pendiente = 1
      avisa('mes', mes)
    }
    // Los retratos lejanos se renuevan de uno en uno, empezando por el que más cambió.
    let peor = null, k = 0.035
    for (const g of grupos.values()) {
      if (!g.retratos) continue
      const a = g.hecha, b = claveG(g.E.temporada.value), e = max(abs(a[0] - b[0]), abs(a[1] - b[1]) * 1.2, abs(a[2] - b[2]), abs(a[3] - b[3]) * 0.6)
      if (e > k) ((k = e), (peor = g))
    }
    if (peor) { B.retrata(peor); peor.hecha = claveG(peor.E.temporada.value) }
    if (cambio > 0) {
      cambio -= dt
      if (((pendiente += dt) > 1.18 || cambio <= 0) && !creciendo) { pendiente = 1; tine() }
      if (cambio <= 0 && !peor && !creciendo) sombra()
      else if (cambio <= 0) cambio = 0.05
    }
  }
  // Cuánto ha crecido una planta, de 0 a 1. Los árboles crecen rama por rama. Las de temporada que tienen `adulta`
  // crecen de tamaño, con todas sus hojas: de jóvenes son plantas chicas, no varas pelonas, igual de cerca y de lejos.
  function crece(g, c, i) {
    if (i === undefined) { for (let j = 0; j < g.n; j++) crece(g, c, j); return }
    const a = g.adulta, k = a ? c * ss(c, 0, 0.2) : 1
    g.crece[i] = a ? +(k > 0) : c
    if (a) ((g.t[i] = a.t[i] * k), (g.c[i] = a.c[i] * k), (g.s[i] = a.s[i] * k))
  }
  function crecen(dt) {
    if (creciendo) {
      brota += dt
      let falta = false
      for (const g of grupos.values()) {
        const c = g.anual ? crecido(g.id, mes) : 1, dura = g.E.sp.alto > 4 ? 2.3 : 1.5
        for (let i = 0; i < g.n; i++) { const u = limita((brota - g.demora[i]) / dura, 0, 1); if (u < 1) falta = true; crece(g, c * (1 - (1 - u) ** 3), i) }
      }
      if (!falta) termina()
    } else for (const g of grupos.values()) if (g.anual) { const c = crecido(g.id, mes); if (g.ultimo !== c) { crece(g, c); g.ultimo = c } }
  }
  function termina() {
    creciendo = false
    for (const g of grupos.values()) crece(g, g.anual ? crecido(g.id, mes) : 1)
    sombra()
    avisa('crecido')
  }
  let sombraA = calma ? 1 : 0
  function sombra() {
    D.sombraLejana(LADO / 2, () => B.todas(), q.lejana)
    B.vuelve()
    som.set(-D.dir.x / D.dir.y, 0, -D.dir.z / D.dir.y)
  }
  // ---------- Cada cuadro ----------
  function prepara(dt) {
    const C = cam.C, pie = cam.modo === 'pie', a = cam.actual
    C.updateMatrixWorld()
    frente.set(0, 0, -1).applyQuaternion(C.quaternion)
    aire.ojo.value.copy(C.position)
    // Sin nada que despejar, las copas apartadas vuelven poco a poco.
    let foco = { x: a.x, y: 0, z: a.z, r: 0, dt }
    if (sel && a.d < 130) foco = { x: sel.x, y: sel.y + sel.alto * 0.5, z: sel.z, r: limita(max(sel.ancho * 0.9, sel.alto * 0.3), 0.08, 12), dt, g: sel.g, i: sel.i, pie: sel.y + sel.alto * mezcla(0.24, 0.06, ss(sel.alto, 0.5, 2.5)), deja: sel.y - max(0, G.altura(sel.x, sel.z)) > 0.3 ? grupos.get('invernadero') : null }
    else if (!pie && a.d < 62) foco = { x: a.x, y: max(0, G.altura(a.x, a.z)) + 1.2, z: a.z, r: limita(a.d * 0.15, 1.6, 7), dt, alto: 4.2 }
    som.set(-D.dir.x / D.dir.y, 0, -D.dir.z / D.dir.y)
    B.cuida(dt, { ms: cam.volando ? 2.5 : 5, cupo: q.cupo, quieto: !cam.volando && cam.ocio > 0.3, urge: pie ? null : sel?.g, cual: sel?.i, lejos: sel ? hypot(C.position.x - sel.x, C.position.y - sel.y, C.position.z - sel.z) / sel.talla : 0 })
    B.reparte(C, som, foco)
    // Desde muy arriba una brizna mide menos que un pixel: ahí basta el color del suelo.
    for (const c of Cs) c.sigue(C.position, frente, pie ? null : a, pie ? 1 : 1 - ss(a.d, c.hasta * 0.7, c.hasta))
    if (pie) { v3.set(0, 0, -1).applyQuaternion(C.quaternion); cen.set(C.position.x + v3.x * 20, 0, C.position.z + v3.z * 20); D.sigue(cen, 32, !creciendo) } else { cen.set(a.x, 0, a.z); D.sigue(cen, limita(a.d * 0.82, 9, creciendo ? 170 : 72), !creciendo) }
  }
  // Si el equipo no alcanza, baja la resolución antes que la fluidez, y al final aligera el bosque.
  const rit = ritmo(min(devicePixelRatio || 1, [1.25, 1.35, 1.5][nivel]), (r) => { aire.lupa.value = r.ligero ? 1.6 : 1; mide() })
  function mide() {
    const w = lienzo.clientWidth, h = lienzo.clientHeight
    if (!w || !h) return
    R.setPixelRatio(rit.pr)
    R.setSize(w, h, false)
    cam.mide(w, h)
    // En vertical la flor completa sólo cabe desde más alto.
    cam.lejos = w < h ? min(620, 330 / (w / h) ** 0.72) : 330
  }
  // Con la vista quieta solo se mueve el viento: bastan treinta cuadros por segundo y el equipo descansa.
  const reposa = () => cam.ocio > 8 && !cam.volando && !creciendo && velo === veloM
  function anima(dt) {
    if (!listo) return false
    // En reposo se dibuja a la mitad a propósito: eso no cuenta como lentitud.
    if (velo < 0.5 && !reposa()) rit.cuadro(dt)
    const h = min(dt, 0.05), a = cam.actual
    t += h
    aire.tiempo.value = t
    velo += (veloM - velo) * (1 - exp(-dt * (veloM ? 7 : 2)))
    if (abs(velo - veloM) < 0.004) velo = veloM
    clima.copaP.value.z = 0
    clima.humedad.value = 0
    estacion(h)
    // Las plantas brotan en el mismo tiempo aunque el equipo dibuje pocos cuadros.
    crecen(min(dt, 0.2))
    if (!creciendo) {
      // A la planta elegida no la oscurece la sombra de los árboles que se apartaron para verla.
      const s = sel && cam.modo !== 'pie' && a.d < 130 ? 0.4 : 1
      if (sombraA !== s) D.lejana = sombraA = s > sombraA ? min(s, sombraA + h * 0.7) : max(s, sombraA - h * 0.7)
    }
    cam.actualiza(h)
    prepara(h)
    // En los bosques de México las luciérnagas salen con las lluvias, de junio a agosto.
    N.actualiza(cam.modo === 'pie' ? cam.pie : cam.actual, clima.noche.value, lienzo.height, ss(mes, 4.8, 5.4) * (1 - ss(mes, 7.6, 8.2)))
    estrella(h)
    const lj = cam.modo === 'pie' ? 0 : a.d
    S.fog.near = 95 + lj * 0.95
    S.fog.far = 430 + lj * 1.7
    const m = G.uniforms.marca.value
    marca += ((sel ? 1 : 0) - marca) * (1 - exp(-dt * 3))
    const r0 = sel ? max(sel.alto, sel.radio) : 1
    if (sel) { const r = max(0.5, min(sel.radio * 0.7, 5)); m.x = sel.x; m.y = sel.z; m.z = anillo !== sel ? r : mezcla(m.z, r, 0.1); anillo = sel }
    m.w = marca * (0.42 + 0.06 * sin(t * 1.1)) * (cam.modo === 'pie' ? 0 : ss(a.d, r0 * 1.9, r0 * 1.9 + 24))
    const u = foto.u, n = clima.noche.value, cerca = cam.modo === 'pie' ? 0 : 1 - ss(a.d, 9, 36)
    u.foco.value = sel ? hypot(cam.C.position.x - sel.x, cam.C.position.y - sel.y - sel.alto * 0.5, cam.C.position.z - sel.z) : a.d
    u.velo.value = velo
    u.veloC.value.set('#f4eee0')
    u.t.value = t % 7
    u.onda.value.w = 0
    u.expo.value = mezcla(1.24, 2.35, n) + dorado * 0.22
    u.sat.value = 1.06
    u.natural.value = 1 - n * 0.7
    u.frio.value = n * 0.5
    u.noche.value = n
    foto.mAO.uniforms.radio.value = 0.8
    foto.pinta(S, cam.C, { abre: sel && nivel && !rit.ligero ? cerca * 0.3 : 0, oclusion: !rit.ligero && (nivel || a.d < 60) ? 1 : 0 })
    return true
  }
  // ---------- El cielo ----------
  // A pie, solo se levanta la cabeza. Desde arriba, se baja a la orilla del estanque, hacia donde sale la luna.
  function cielo() {
    if (cam.modo === 'pie') return cam.voltea(AZ_LUNA, 0.36)
    const d = LAGO * 1.5 + 12
    sel = null
    cam.suelta()
    // Viendo al cielo no hay suelo de donde agarrar: arrastrar mira alrededor.
    cam.vuela({ x: 0, z: 0, d, az: AZ_LUNA, ...cam.haciaArriba(0.4), alza: 0.76, fija: 1, cerca: 8 }, 3)
  }
  // De noche cae una estrella fugaz de vez en cuando, cerca de donde se mira. Con movimiento reducido no hay.
  const fz = D.bov.u.fugaz.value
  function estrella(dt) {
    if (calma || clima.noche.value < 0.7) return void (fz.w = 0)
    if (fz.w <= 0 && (fuga -= dt) > 0) return
    if (fuga <= 0) { fuga = 8 + Math.random() * 14; fz.set((cam.modo === 'pie' ? cam.pie.az : cam.actual.az) + Math.PI + (Math.random() - 0.5) * 0.9, 0.3 + Math.random() * 0.35, 0, 0.001) }
    fz.z += dt * 1.25
    fz.w = fz.z >= 1 ? 0 : max(0.001, sin(fz.z * Math.PI))
  }
  // ---------- Tocar y elegir ----------
  // Medidas de la planta ya crecida: así la cámara no se pega al suelo cuando apenas es un brote.
  const medidas = (g, i) => { const k = (g.adulta || g).t[i]; return { talla: k, alto: g.alto * k, radio: g.radio * k, ancho: g.ancho * k } }
  function toca(x, y) {
    if (!listo) return null
    const ry = cam.rayo(x, y)
    let piso = null, s = ry.direction.y < 0 ? max(0, (34 - ry.origin.y) / ry.direction.y) : 0
    for (let k = 0; k < 420 && s < 700; k++) { v3.copy(ry.origin).addScaledVector(ry.direction, s); const e = v3.y - max(-0.05, G.altura(v3.x, v3.z)); if (e < 0.03) { piso = v3.clone(); break } s += max(0.05, e * 0.55) }
    const b = B.toca(ry, piso, { chicas: cam.actual.d < 95 || cam.modo === 'pie', vale: (g) => !!g.p })
    if (b) return { tipo: 'planta', ...b, ...medidas(b.g, b.i), id: b.g.p.id }
    return piso ? { tipo: 'suelo', x: piso.x, z: piso.z, zona: zona(piso.x, piso.z) } : null
  }
  // En una pantalla angosta cabe menos a lo ancho: la cámara se aleja para que se vea completa.
  const holga = () => { const k = cam.C.aspect; return k < 1 ? 1 + (1 - k) * 0.55 : 1 }
  function elige(o, { vuela = true } = {}) {
    sel = o
    if (!o) return cam.suelta()
    if (!vuela) return
    // De pie, en el celular, lo que manda es lo ancho de la copa.
    const d = max(max(1.15, o.alto * (1.72 + 0.34 * ss(o.alto, 4, 14)) + o.radio * 0.5 + 0.35) * holga(), (o.ancho * 1.8) / (0.69 * cam.C.aspect))
    cam.vuela({ x: o.x, z: o.z, d, alza: o.alto * 0.5 + max(0, o.y - max(0, G.altura(o.x, o.z))), inc: cam.aNivel(d, mezcla(mezcla(0.5, 0.33, ss(o.alto, 0.12, 0.5)), 0.13, ss(o.alto, 0.6, 9))), cerca: limita(o.alto * 0.8, 0.55, 4.5), az: mira(o, d) }, 2.4)
  }
  // Se busca un ángulo sin troncos gruesos ni copas en medio, del lado al que le da el sol y cerca del que ya se tenía. Lo que va a crecer cuenta como crecido.
  function mira(o, d) {
    // Sobre la mesa del invernadero estorban también las macetas vecinas; en el suelo, solo lo alto.
    const a0 = cam.actual.az, mesa = o.y - max(0, G.altura(o.x, o.z)) > 0.3, desde = mesa ? max(0.2, o.alto * 0.8) : 1.5, aire = mesa ? 0.12 : 0.4
    let mej = a0, k = 1e9
    const sol = Math.atan2(D.dir.x, D.dir.z)
    for (let i = 0; i < 12; i++) {
      const az = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.42
      let pena = Math.ceil(i / 2) * 0.35 + 1.8 * ss(abs(Math.atan2(sin(az - sol), Math.cos(az - sol))), 1.3, 2.7)
      // Desde afuera del invernadero, un poste quedaría delante: se mira desde el pasillo.
      if (mesa) { const a = o.x + sin(az) * d - VIVERO.x, b = o.z + Math.cos(az) * d - VIVERO.z; pena += 20 * max(0, abs(b * Math.cos(VIVERO.giro) - a * sin(VIVERO.giro)) - AV / 2 + 0.25) }
      for (const g of grupos.values()) {
        if (g.E.sp.alto < desde) continue
        const { t } = g.adulta || g
        for (let j = 0; j < g.n; j++) {
          if (g === o.g && j === o.i) continue
          const dx = g.x[j] - o.x, dz = g.z[j] - o.z, u = dx * sin(az) + dz * Math.cos(az)
          if (u < aire || u > d) continue
          const l = abs(dx * Math.cos(az) - dz * sin(az)), r = g.radio * t[j] * 0.55
          if (l < r + aire) pena += 0.3
        }
      }
      if (pena < k) ((k = pena), (mej = az))
    }
    return mej
  }
  // Un ejemplar: el mejor plantado de su colección o, si se pide otro, uno al azar lejos del que se ve.
  function ejemplar(id, lejosDe) {
    const p = PLANTAS.find((x) => x.id === id), g = p && grupos.get(p.modelo)
    if (!g) return null
    const a = cam.actual, z = PETALOS.find((x) => x.id === p.col)
    let m = -1, k = 1e9
    for (let i = 0; i < g.n; i++) {
      const x = g.x[i], y = g.z[i]
      if (hypot(x, y) > 112) continue
      if (lejosDe && hypot(x - lejosDe.x, y - lejosDe.z) < min(1.5, g.radio)) continue
      const d = lejosDe ? Math.random() * 10 : hypot(x - a.x, y - a.z) * 0.02 + abs((g.adulta || g).t[i] - 1) * 6 + (z && dentro(z, x, y) > 1.05 ? 9 : 0) + (p.col === 'raras' && zona(x, y) !== 'raras' ? 9 : 0)
      if (d < k) ((k = d), (m = i))
    }
    return m < 0 ? null : { tipo: 'planta', id, g, i: m, x: g.x[m], y: g.y[m], z: g.z[m], ...medidas(g, m) }
  }
  // ¿Hay un tronco grueso entre quien camina y ese punto?
  function trasTronco(x, z) {
    const o = cam.C.position, dx = x - o.x, dz = z - o.z, l = dx * dx + dz * dz || 1
    for (const g of grupos.values()) {
      const R = g.E.sp.tronco?.radio
      if (!R || g.alto < 4) continue
      for (let i = 0; i < g.n; i++) { const a = g.x[i] - o.x, b = g.z[i] - o.z, u = (a * dx + b * dz) / l; if (u > 0 && u < 0.95 && hypot(dx * u - a, dz * u - b) < R * g.t[i] * 1.8) return true }
    }
    return false
  }
  // El ejemplar de una especie más cercano a un punto, para poner su letrero.
  function cercano(id, x, z, r) {
    const g = grupos.get(PLANTAS.find((p) => p.id === id)?.modelo)
    if (!g) return null
    let m = -1, k = r * r
    for (let i = 0; i < g.n; i++) { const a = g.x[i] - x, b = g.z[i] - z, d = a * a + b * b; if (d < k && g.crece[i] > 0.15 && g.ve[i] > 0.5) ((k = d), (m = i)) }
    return m < 0 || (cam.modo === 'pie' && trasTronco(g.x[m], g.z[m])) ? null : { x: g.x[m], y: g.y[m], z: g.z[m], alto: g.alto * g.t[m] * g.crece[m] }
  }
  // Una hierba que ya se secó o todavía es semilla.
  const dormida = (id, t = mes) => { const m = PLANTAS.find((p) => p.id === id).modelo; return anual(m) && crecido(m, t) < 0.15 }
  function pantalla(x, y, z) { v3.set(x, y, z).project(cam.C); return { x: ((v3.x + 1) / 2) * lienzo.clientWidth, y: ((1 - v3.y) / 2) * lienzo.clientHeight, ve: v3.z < 1 && abs(v3.x) < 1.02 && abs(v3.y) < 1.02 } }
  return {
    S, cam, D, abre, anima, reposa, mide, toca, elige, ejemplar, cercano, dormida, frente, pantalla, nivel, grupos, plano, PI,
    get sel() { return sel },
    get listo() { return listo },
    get creciendo() { return creciendo },
    get mes() { return mes },
    // A qué mes va el calendario, aunque todavía no llegue.
    get destino() { return meta },
    // Mover el mes: directo si se arrastra, con recorrido si se salta de un mes a otro.
    pon(m, ya) { meta = vuelta(m); if (ya || calma) { mes = vuelta(meta - 0.002) } },
    termina() { if (creciendo) termina() },
    cielo,
    altura: (x, z) => G.altura(x, z),
    async hora(h, d = 0) { hora = h; dorado = d; if (!listo) return; veloM = 0.9; await new Promise((r) => setTimeout(r, calma ? 0 : 420)); D.pon({ hora: h, dorado: d }); sombra(); veloM = 0 },
    // Velo de color papel para entrar y salir: «velo» llega poco a poco, «tapa» de inmediato.
    set velo(x) { veloM = x },
    set tapa(x) { velo = veloM = x },
    get ritmo() { return { pr: rit.pr, ligero: rit.ligero, visibles: B?.visibles } },
    F,
  }
}

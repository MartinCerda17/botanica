// Botánica: arma la sala, reparte las órdenes de los botones y dibuja cada cuadro.
import { PLANTA, PLANTAS } from './plantas.js'
import { pintor } from './pintor.js'
import { nivelDeEquipo } from './vivo/ritmo.js'
import { parque } from './parque.js'
import { COL, INICIO, mirador } from './mirador.js'
import { estudio } from './estudio.js'
import { paginas } from './paginas.js'
import { mesDe } from './tiempo.js'
import { sonido } from './sonido.js'
import { regreso } from './comun/regreso.js'
import { $, I, btn, calma, icono, portal, vistas } from './ui.js'
import { ArrowLeft, FlaskConical, GraduationCap, Info, LibraryBig, Maximize, Minimize, Trees } from 'lucide'

const lienzo = $('lienzo'), cuerpo = document.body
const FLOR = `<svg width="36" height="36" viewBox="0 0 32 32" aria-hidden="true"><g fill="#c23f63">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="16" cy="8" rx="4" ry="6.4" transform="rotate(${a} 16 16)"/>`).join('')}</g><circle cx="16" cy="16" r="3.7" fill="#e2a52b"/></svg>`
let R, foto, P, M, E, H, modo = 'jardin', aviso = 0
const S = sonido({ alCambiar: () => cabeza(), nota })

let dicho = 0
export function nota(t, ms = 2800) { const m = $('aviso'); dicho = performance.now(); m.textContent = t; m.classList.add('ve'); clearTimeout(aviso); aviso = setTimeout(() => m.classList.remove('ve'), ms) }
// ---------- Dirección y botón «atrás» ----------
// La dirección dice dónde estás, y cada cosa abierta encima del jardín es una capa que «atrás» quita. Una lección cuenta
// como una sola: mientras dura, ella abre y cierra lo demás.
let pagina = '', mesPedido = 0
const capas = () => H?.guion ? 1 : (pagina ? pagina.split('/').length : 0) + (modo === 'estudio') + !!(M?.ficha || M?.tour) + (modo === 'jardin' && P?.cam.modo === 'pie')
const marca = regreso({
  capas, ve: (h) => ve(h), ocupada: () => cambiando || !P?.listo,
  donde: () => pagina || (modo === 'estudio' ? E.id + '/' + E.lamina : M?.ficha ? M.ficha.id : M?.zona ? 'coleccion/' + M.zona : mesPedido && mesDe(P.mes) === mesPedido - 1 ? 'mes/' + mesPedido : ''),
  cierra(n) {
    if (H.guion) H.actua('saleClase')
    if (pagina.includes('/') && capas() === n + 1) return H.abre(pagina.split('/')[0])
    if (capas() > n && pagina) H.cierra()
    if (capas() > n && modo === 'estudio') vuelve()
    if (capas() > n && (M.ficha || M.tour)) { M.para(); M.cierra() }
    if (capas() > n && P.cam.modo === 'pie') M.vista('pie')
  },
})
// Va a donde pide la dirección: #ahuehuete, #ahuehuete/hoja, #coleccion/lago, #laboratorio/angulo, #mes/10…
function ve(h, inicio) {
  const [pide, como] = h.split('/')
  if (pide === 'mes') { if (!inicio) ORDEN.jardin(); mesPedido = Math.max(1, Math.min(12, +como || 1)); P.pon(mesPedido - 0.5, true) }
  else if (pide === 'inventada') return estudia(pide), true
  else if (PLANTA[pide]) return como ? (H.abierta && H.cierra(), modo === 'estudio' ? ORDEN.estudia(pide + '.' + como) : estudia(pide, como)) : (P.termina(), inicio ? M.elige(pide) : ORDEN.planta(pide)), true
  else if (COL[como] && pide === 'coleccion') return inicio ? M.coleccion(como, 3) : ORDEN.coleccion(como), true
  else if (['herbario', 'laboratorio', 'clase', 'guia'].includes(pide)) H.abre(pide, como)
  else if (!inicio) ORDEN.jardin()
}
function cabeza() {
  const a = H?.abierta || 'jardin'
  $('cabeza').innerHTML = `<a class="marca" href="${portal}" title="Volver al Museo de Mundos">${FLOR}<span><b>Botánica</b><small>Museo de Mundos</small></span></a>
  <nav aria-label="Secciones">${[['jardin', Trees, 'Jardín'], ['herbario', LibraryBig, 'Herbario'], ['laboratorio', FlaskConical, 'Laboratorio'], ['clase', GraduationCap, 'Clase']].map(([id, ic, t]) => btn(id, I(ic, 17) + t, (a === 'guia' ? 'jardin' : a) === id ? 'activo' : '').replace('<button', `<button${(a === 'guia' ? 'jardin' : a) === id ? ' aria-current="page"' : ''}`)).join('')}</nav>
  <div class="ajustes">${S.botones()}${icono('guia', Info, 'Guía y fuentes')}${document.fullscreenEnabled ? icono('completa', document.fullscreenElement ? Minimize : Maximize, 'Pantalla completa') : ''}</div>`
}
// ---------- Entrar y salir del estudio ----------
let cambiando = false
async function estudia(id, lamina) {
  if (cambiando || !(PLANTA[id] || id === 'inventada')) return
  cambiando = true
  M.para(); M.paraAnio()
  P.velo = 1
  await new Promise((r) => setTimeout(r, calma ? 0 : 340))
  E ??= estudio({ R, foto, lienzo, nivel: P.nivel, calma, nota, avisa: deEstudio })
  modo = 'estudio'
  cuerpo.classList.replace('enJardin', 'enEstudio')
  $('jardin').hidden = true
  P.cam.activa = false
  await E.abre(id, { lamina, mes: P.mes })
  S.escena('estudio')
  if (PLANTA[id]) vistas.pon(id)
  cambiando = false
  marca()
}
function vuelve() {
  if (modo !== 'estudio') return
  const id = E.id
  S.calla()
  E.cierra()
  modo = 'jardin'
  cuerpo.classList.replace('enEstudio', 'enJardin')
  $('jardin').hidden = false
  P.cam.activa = true
  P.mide()
  P.D.pon({})
  P.tapa = 1
  P.velo = 0
  antes = performance.now()
  S.escena('jardin')
  if (PLANTA[id] && M.ficha?.id !== id && !H.guion) M.elige(id, { vuela: false })
  M.encuadra()
  document.querySelector('#ficha .cuerpo')?.focus({ preventScroll: true })
  marca()
}
const deEstudio = () => marca()
// ---------- Avisos del jardín ----------
let espera = 0
function deJardin(que, x) {
  marca()
  if (que === 'ficha') { if (x) { S.toca(vistas.lista().includes(x.id) ? 1 : 3); vistas.pon(x.id) } if (!M?.tour) S.calla() }
  else if (que === 'mes') M?.marcaMes()
  else if (que === 'hora') { cuerpo.classList.toggle('noche', x === 'noche'); S.escena(x === 'noche' ? 'noche' : 'jardin') }
  else if (que === 'zona') S.zona(x)
  // En el paseo se queda con cada planta hasta que termina la voz o da tiempo de leer.
  else if (que === 'parada') return new Promise((r) => { clearTimeout(espera); S.cuenta(x.id).then((hubo) => { espera = setTimeout(r, hubo ? 1500 : 12500) }) })
  else if (que === 'paseo' && !x) S.calla()
}
// ---------- Órdenes ----------
const ORDEN = {
  jardin() { if (H.abierta) H.cierra(); if (modo === 'estudio') return vuelve(); M.general() },
  herbario: () => H.abre('herbario'), laboratorio: (k) => H.abre('laboratorio', k), clase: (k) => H.abre('clase', k), guia: () => H.abre('guia'),
  cierraPagina: () => H.cierra(),
  completa: () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())?.catch(() => nota('Este navegador no permite pantalla completa')),
  limpia: () => { const on = cuerpo.classList.toggle('limpio'); $('vuelve').hidden = !on },
  planta(id) { M.para(); if (H.abierta) H.cierra(); if (modo === 'estudio') vuelve(); M.elige(id) },
  // En una clase guiada la cámara va a la planta sin abrir su ficha.
  mira(id) { if (H.abierta) H.cierra(); if (modo === 'estudio') vuelve(); M.mira(id) },
  estudia(k) { const [id, l] = k.split('.'); if (H.abierta) H.cierra(); if (modo === 'estudio') return E.id === id ? l && E.lamina !== l && E.pon(l) : E.abre(id, { lamina: l, mes: P.mes }); estudia(id, l) },
  coleccion: (k) => { if (H.abierta) H.cierra(); if (modo === 'estudio') vuelve(); M.coleccion(k) },
  vuelve, cierra: () => { M.para(); M.cierra() }, asa: () => M.asa(), otra: () => M.otra(), azar: () => M.azar(), solapa: (k) => M.solapa(k), florece: () => M.florece(),
  mas: () => P.cam.acerca(0.72), menos: () => P.cam.acerca(1 / 0.72), cenital: () => { M.para(); M.vista('cenital') }, pie: () => { M.para(); M.vista('pie') },
  girar: () => M.gira(), cielo: () => M.cielo(),
  hora: (k) => M.ponHora(k), luz: () => M.ponHora('otra'), anio: () => { M.para(); M.pasaAnio() }, paseo: () => M.pasea(),
  mes(k) { M.paraAnio(); if (H.abierta) H.cierra(); P.pon(+k + 0.5) }, hoy() { const d = new Date(); M.paraAnio(); P.pon(d.getMonth() + (d.getDate() - 1) / 31) },
}
function actua(cmd) { hace(cmd); marca() }
function hace(cmd) {
  // Un aviso ya leído no estorba lo siguiente.
  if (performance.now() - dicho > 350) $('aviso').classList.remove('ve')
  const i = cmd.indexOf(':'), op = i < 0 ? cmd : cmd.slice(0, i), k = i < 0 ? undefined : cmd.slice(i + 1)
  if (S.actua(op, k) || H.actua(op, k) || (modo === 'estudio' && E.actua(op, k))) return
  ORDEN[op]?.(k)
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-ir]'); if (b) actua(b.dataset.ir) })
document.addEventListener('fullscreenchange', cabeza)
document.addEventListener('keydown', (e) => {
  if (H?.abierta || !P?.listo) return
  if (e.key === 'Escape') {
    if (cuerpo.classList.contains('limpio')) ORDEN.limpia()
    else if (modo === 'estudio') vuelve()
    else if (M.tour) M.para()
    else if (!M.cierra() && P.cam.modo === 'pie') M.vista('pie')
    marca()
  }
})
// Con ratón, el nombre aparece al pasar por encima.
let previo = 0
lienzo.addEventListener('pointermove', (e) => {
  if (modo !== 'jardin' || e.pointerType !== 'mouse' || performance.now() - previo < 90 || !P.listo) return
  previo = performance.now()
  const n = !e.buttons && M.sobre(e.clientX, e.clientY), t = $('nombre')
  lienzo.style.cursor = n ? 'pointer' : ''
  t.hidden = !n
  if (n) { t.textContent = n; t.style.transform = `translate(${Math.min(e.clientX + 16, innerWidth - 190)}px,${e.clientY - 38}px)` }
})
lienzo.addEventListener('pointerleave', () => ($('nombre').hidden = true))
// ---------- Cada cuadro ----------
let antes = 0, alterno = 0
function cuadro(ms) {
  requestAnimationFrame(cuadro)
  const dt = Math.min((ms - antes) / 1000, 0.185)
  // Con otra hoja encima o la pestaña oculta no se dibuja nada.
  if (H.abierta || document.hidden) { antes = ms; return }
  if (modo === 'estudio') { antes = ms; return E.anima(dt) }
  // Si nadie toca nada por un minuto, dibuja la mitad de los cuadros y ahorra batería.
  if (P.cam.ocio > 60 && !M.tour && !M.anda && (alterno ^= 1)) return
  antes = ms
  if (P.anima(dt)) M.cuadro(dt)
}
function falla(e, t) { console.error(e); const x = $('entrada'); x.classList.remove('sale'); x.querySelector('span').innerHTML = t + ` <a href="${portal}">Volver al museo</a>` }
async function arranca() {
  try { ({ R, foto } = pintor(lienzo)) } catch (e) { return falla(e, 'Para ver el jardín hace falta un navegador con WebGL 2 y aceleración gráfica.') }
  const x = $('entrada')
  P = parque({ R, foto, lienzo, nivel: nivelDeEquipo(R.getContext()), calma, avisa: deJardin, alTocar: (a, b) => { if (modo === 'jardin' && !H.abierta) { M.para(); M.toca(a, b) } } })
  M = mirador({ P, lienzo, nota, avisa: deJardin, escucha: S.boton })
  H = paginas({ alCambiar: (h) => { pagina = h || ''; cabeza(); if (!h) antes = performance.now(); marca() }, voz: S, actua, nota, mes: () => mesDe(P.mes) })
  cuerpo.insertAdjacentHTML('beforeend', btn('limpia', I(ArrowLeft, 16) + 'Ver controles', 'accion').replace('<button', '<button id="vuelve" hidden'))
  cabeza()
  P.mide()
  M.muelle(); M.mando(); M.donde(); M.etiqueta()
  new ResizeObserver(() => { if (modo === 'jardin') { P.mide(); M.encuadra(); M.mando() } else E.mide() }).observe(lienzo)
  const FRASES = ['Preparando la tierra…', 'Sembrando bosques…', 'Regando el huerto…', 'Abriendo las flores…']
  await P.abre((p) => { x.style.setProperty('--p', p.toFixed(3)); $('entradaTexto').textContent = FRASES[Math.min(3, Math.floor(p * 4))] })
  x.classList.add('sale')
  // El jardín se descubre desde lo alto y la cámara baja hasta los árboles.
  P.cam.pon({ ...INICIO, d: INICIO.d * 1.3, az: -0.26, inc: INICIO.inc + 0.22 })
  requestAnimationFrame(cuadro)
  setTimeout(S.saluda, 700, 'saludo', 'botanica')
  M.encuadra()
  const directo = ve(location.hash.slice(1), true)
  marca()
  if (directo) return
  P.cam.vuela({ ...INICIO }, calma ? 0.01 : 5.5)
  setTimeout(() => { if (!M.tocado && modo === 'jardin' && !H.abierta && !H.guion) nota('Mueve los meses o toca una colección para entrar', 5200) }, calma ? 600 : 5200)
}
globalThis.jardin = { get P() { return P }, get M() { return M }, get E() { return E }, get H() { return H }, get S() { return S }, get modo() { return modo }, get cambiando() { return cambiando }, actua, plantas: PLANTAS }
arranca().catch((e) => falla(e, 'No se pudo preparar el jardín. Vuelve a cargar la página.'))

// El jardín visto desde la interfaz: letreros, calendario, tira de plantas, fichas y paseo guiado.
import { COLECCIONES, LINAJES, PLANTA, PLANTAS, VISITAS } from './plantas.js'
import { FUENTES } from './fuentes.js'
import { PARIENTES } from './parientes.js'
import { PETALOS, VIVERO, dentroVivero } from './plano.js'
import { MESES, enMes, estado, mesDe, vuelta } from './tiempo.js'
import { giro } from './vivo/giro.js'
import { $, I, angosto, btn, calma, conOtro, dedo, esc, ext, formula, foto, icono, sala, unaLuz } from './ui.js'
import { CalendarDays, Cherry, CircleCheck, CirclePause, CirclePlay, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Dices, Eye, Expand, Flower2, Footprints, Leaf, Lightbulb, Map as Mapa, Microscope, Minus, MoonStar, Plus, Rotate3d, Route, Shuffle, Sprout, Sun, Sunset, Telescope, TreePine, X } from 'lucide'

const HORAS = [['dia', Sun, 'De día'], ['tarde', Sunset, 'Atardecer'], ['noche', MoonStar, 'De noche']], RELOJ = { dia: [10.4, 0], tarde: [17.2, 0.85], noche: [21.5, 0] }
export const COL = Object.fromEntries(COLECCIONES.map((c) => [c.id, c]))
// Al abrir se ve la flor completa: siete pétalos alrededor del lago. `fija: 0` deja que arrastrar mueva el jardín; con 1
// giraría alrededor de un punto, como pasa con una planta elegida.
export const INICIO = { x: 0, get z() { return angosto() ? 27 : 22 }, get d() { return angosto() ? 340 : 215 }, az: 0, get inc() { return angosto() ? -0.06 : -0.13 }, alza: 0, fija: 0 }
const enFlor = (m) => PLANTAS.filter((p) => p.flor && p.meses.flor.includes(m + 1)), conFruto = (m) => PLANTAS.filter((p) => p.meses.fruto?.includes(m + 1))
const FLORES_MES = MESES.map((_, m) => enFlor(m).length), TOPE = Math.max(...FLORES_MES)
const tipo = (p) => (/Árbol|Palma/.test(p.porte) ? TreePine : p.flor ? Flower2 : Sprout)
const minuscula = (t) => t[0].toLowerCase() + t.slice(1)
export const lugar = (id) => { const p = PETALOS.find((q) => q.id === id); return p ? { x: p.x, z: p.z } : id === 'raras' ? { x: VIVERO.x, z: VIVERO.z } : { x: 0, z: 0 } }

// Cuándo florece, da fruto o cambia de color una planta.
export function calendario(p, mes = -1) {
  const f = [['flor', p.flor ? 'Flor' : 'Polen', '#c8466a'], ['fruto', { musgos: 'Esporas', helechos: 'Esporas', cicadas: 'Conos', coniferas: 'Conos', gnetofitas: 'Conos', ginkgos: 'Semillas' }[p.linaje] || 'Fruto', '#d58a1f'], ['otono', 'Otoño', '#b5502a'], ['sinHoja', 'Sin hojas', '#8b8a7c']].filter(([k]) => p.meses[k]?.length)
  return `<div class="calendario"><div class="tr cab"><span></span>${MESES.map((m, i) => btn('mes:' + i, m[0], i === mes ? 'hoy' : '', 'Ver ' + minuscula(m))).join('')}</div>${f.map(([k, n, c]) => `<div class="tr" style="--k:${c}"><span>${n}</span>${MESES.map((_, i) => `<i${p.meses[k].includes(i + 1) ? ' class="si"' : ''}></i>`).join('')}</div>`).join('')}<small>Meses habituales: ${esc(p.calendario)}. El clima puede adelantarlos o atrasarlos.</small></div>`
}
export const formulaHtml = (f) => `<div class="formula">${formula(f).map((l) => l.map((x) => (x.sexo ? `<span><b>${x.t}</b>${x.sexo}</span>` : `<span><b>${esc(x.t)}</b>${x.d || ''}</span>`)).join('')).join('')}</div>`

export function mirador({ P, lienzo, nota, avisa, escucha = () => '' }) {
  let zona = null, solapa = 'flor', ficha = null, hora = 'dia', tour = 0, anda = 0, alta = false, freno = 0, tocado = false, tic = 0, viaje = null, mesA = -1, turno = 0, rotulos = [], vuelta5 = 0
  const lista = () => (solapa === 'flor' ? enFlor(mesDe(P.mes)) : solapa === 'fruto' ? conFruto(mesDe(P.mes)) : PLANTAS)

  // ---------- Dónde estoy ----------
  function donde(cruza) {
    const s = $('donde'), t = s.firstElementChild, c = zona && COL[zona], m = mesDe(P.mes), n = FLORES_MES[m]
    s.style.setProperty('--c', c ? c.col : '#d99a2b')
    t.innerHTML = c ? `<div class="ceja"><i></i>${PLANTAS.filter((p) => p.col === zona).length} plantas</div><h1>${c.nombre}</h1><p>${c.idea}</p>` : `<div class="ceja"><i></i>${PLANTAS.length} plantas vivas</div><h1>El jardín en ${minuscula(MESES[m])}</h1><p>${n} ${n === 1 ? 'planta está' : 'plantas están'} en flor</p>`
    if (cruza && !calma) { s.classList.remove('cruza'); void s.offsetWidth; s.classList.add('cruza') }
  }
  // En una pantalla chica no caben los nueve letreros: esta lista lleva a todas las colecciones.
  $('donde').insertAdjacentHTML('beforeend', `<select id="irA" aria-label="Ir a una colección"><option value="">Colecciones</option>${COLECCIONES.map((c) => `<option value="${c.id}">${c.nombre}</option>`).join('')}</select>`)
  $('irA').addEventListener('change', (e) => { const k = e.target.value; e.target.value = ''; tocado = true; if (k) coleccion(k, 2) })
  // Colección que queda al centro de la vista; desde muy arriba se ve el jardín completo.
  function dondeMira() {
    const a = P.cam.destino, pie = P.cam.modo === 'pie', c = pie ? P.cam.C.position : a
    if (!pie && a.d > 150) return null
    if (Math.hypot(c.x, c.z) < 21) return 'lago'
    if (dentroVivero(c.x, c.z) || (!pie && a.d < 60 && Math.hypot(c.x - VIVERO.x, c.z - VIVERO.z) < 12)) return 'raras'
    let q = null, k = pie ? 46 : 52
    for (const p of PETALOS) { const d = Math.hypot(p.x - c.x, p.z - c.z); if (d < k) ((k = d), (q = p.id)) }
    return q
  }
  // ---------- El año ----------
  function muelle() {
    $('muelle').innerHTML = `<div class="anio"><div class="fila"><output for="mes" id="mesAhora"></output>${btn('anio', '', 'liso', '')}${btn('hoy', I(CalendarDays, 16) + 'Hoy', 'liso', 'Ir al mes en que estamos')}</div>
      <div class="riel"><div class="floracion" aria-hidden="true" title="Cuántas plantas del jardín florecen cada mes">${FLORES_MES.map((n) => `<i style="--n:${(n / TOPE).toFixed(2)}"></i>`).join('')}</div>
      <input type="range" id="mes" min="0" max="11.99" step="0.01" aria-label="Mes del año"><ol class="meses" aria-hidden="true">${MESES.map((m) => `<li>${m[0]}</li>`).join('')}</ol></div></div>
      <div class="plantas"><div class="fila"><div class="solapas" role="group" aria-label="Qué plantas mostrar"></div><span style="margin-left:auto"></span>${btn('azar', I(Dices, 17) + '<span class="t">Sorpréndeme</span>', 'liso', 'Ver una planta al azar')}${btn('paseo', '', 'liso', '')}</div><div id="tira"></div></div>`
    $('mes').addEventListener('input', (e) => { tocado = true; paraAnio(); P.pon(+e.target.value, true); marcaMes() })
    botones()
    mesA = -1
    marcaMes()
  }
  function botones() {
    const a = document.querySelector('[data-ir=anio]'), p = document.querySelector('[data-ir=paseo]')
    if (a) { a.innerHTML = I(anda ? CirclePause : CirclePlay, 17) + (anda ? 'Detener' : 'Ver pasar el año'); a.setAttribute('aria-pressed', !!anda) }
    if (p) { p.innerHTML = I(tour ? CirclePause : Route, 17) + '<span class="t">' + (tour ? 'Detener' : 'Paseo guiado') + '</span>'; p.setAttribute('aria-label', tour ? 'Detener el paseo' : 'Paseo guiado'); p.setAttribute('aria-pressed', !!tour) }
  }
  function marcaMes() {
    const t = P.mes, m = mesDe(t), r = $('mes')
    if (!r) return
    if (document.activeElement !== r || anda) r.value = t.toFixed(2)
    r.setAttribute('aria-valuetext', MESES[m])
    if (m === mesA) return
    mesA = m
    $('mesAhora').textContent = MESES[m]
    for (const s of ['.floracion', '.meses']) document.querySelectorAll(s + ' > *').forEach((x, i) => x.classList.toggle('hoy', i === m))
    if (!zona) donde()
    tira()
    if (ficha) { const c = $('ficha').querySelector('.calendario'); if (c) c.outerHTML = calendario(PLANTA[ficha.id], m); estadoFicha() }
  }
  function tira() {
    const m = mesDe(P.mes), b = document.querySelector('.solapas')
    b.innerHTML = [['flor', 'En flor', FLORES_MES[m]], ['fruto', 'Con fruto', conFruto(m).length], ['todas', 'Todas', '']].map(([k, t, n]) => btn('solapa:' + k, t + (n === '' ? '' : ` <b>${n}</b>`), '', '', solapa === k)).join('')
    $('tira').innerHTML = lista().map((p) => btn('planta:' + p.id, foto(p, 'tira') + '<span>' + conOtro(p) + '</span>', 'mini', conOtro(p), ficha?.id === p.id).replace('<button', `<button style="--c:${COL[p.col].col}"`)).join('') || '<p style="padding:14px 8px;color:var(--tenue)">Este mes casi todo descansa. Mueve el calendario hacia la primavera.</p>'
    centra()
  }
  function centra() { const s = document.querySelector('.mini[aria-pressed="true"]'), b = $('tira'); if (s) b.scrollTo({ left: s.offsetLeft - b.offsetLeft - b.clientWidth / 2 + s.offsetWidth / 2, behavior: calma ? 'auto' : 'smooth' }) }
  // Un año completo en medio minuto.
  function pasaAnio() { if (anda) return paraAnio(); anda = 1; viaje = null; tocado = true; if (!ficha && P.cam.modo !== 'pie' && P.cam.actual.d > 240) P.cam.vuela({ x: 0, z: 10, d: 205 }, 3); botones() }
  function paraAnio() { if (anda) { anda = 0; viaje = null; botones() } }

  // ---------- Mandos ----------
  function mando() {
    const pie = P.cam.modo === 'pie', cen = P.cam.cenital
    $('mando').innerHTML = `<div role="group" aria-label="Acercamiento" class="soloAncho">${icono('mas', Plus, 'Acercar')}${icono('menos', Minus, 'Alejar')}</div><div role="group" aria-label="Punto de vista">${icono('cenital', Mapa, 'Ver desde arriba', cen)}${icono('pie', Footprints, 'Caminar por el jardín', pie)}${icono('girar', Rotate3d, 'Girar al arrastrar', P.cam.gira)}${icono('cielo', Telescope, 'Mirar al cielo')}</div><div role="group" aria-label="Luz">${unaLuz() ? icono('luz', HORAS.find((h) => h[0] === hora)[1], 'Cambiar la luz: ' + HORAS.find((h) => h[0] === hora)[2]) : HORAS.map(([k, ic, t]) => icono('hora:' + k, ic, t, hora === k)).join('')}</div><div role="group" aria-label="Pantalla" class="soloAncho">${icono('limpia', Expand, 'Ocultar controles')}</div>`
  }
  const rueda = giro($('giro'), P.cam, [ChevronUp, ChevronRight, ChevronDown, ChevronLeft].map((x) => I(x, 20)))
  function gira() {
    const on = (P.cam.gira = !P.cam.gira)
    mando()
    // A pie siempre se mira alrededor, y con una planta elegida siempre se gira en torno a ella.
    nota(P.cam.modo === 'pie' ? `Desde el aire, arrastrar va a ${on ? 'girar' : 'mover'} el jardín` : on ? 'Ahora arrastrar gira y levanta la mirada' : ficha ? 'Ahora arrastrar mueve el jardín. Con una planta elegida, gira a su alrededor' : 'Ahora arrastrar mueve el jardín', 2600)
  }
  function cielo() { para(); cierra(false); P.cielo(); mando() }
  function ponHora(k) { if (k === 'otra') k = HORAS[(HORAS.findIndex((h) => h[0] === hora) + 1) % 3][0]; if (hora === k) return; hora = k; P.hora(...RELOJ[k]); mando(); avisa('hora', k) }
  function vista(k) {
    if (k === 'pie') {
      const entra = P.cam.modo !== 'pie'
      P.cam.vista(entra ? 'pie' : 'aire')
      if (entra) { cierra(false); nota(dedo() ? 'Arrastra para mirar y toca el suelo para caminar' : 'Arrastra para mirar. Camina con W A S D o haz clic en el suelo', 4600) }
    } else P.cam.vista(P.cam.cenital ? 'aire' : 'cenital')
    mando()
  }

  // ---------- Letreros ----------
  function etiqueta() {
    const D = $('rotulos')
    D.innerHTML = COLECCIONES.map((c) => btn('coleccion:' + c.id, '<i></i>' + c.nombre, 'rotulo zona', 'Ir a ' + c.nombre)).join('') + PLANTAS.map((p) => btn('planta:' + p.id, I(tipo(p), 15) + conOtro(p), 'rotulo', conOtro(p))).join('')
    rotulos = [...D.children].map((el, i) => {
      const c = COLECCIONES[i], p = c ? null : PLANTAS[i - COLECCIONES.length]
      el.style.setProperty('--c', (c || COL[p.col]).col)
      const o = c && lugar(c.id)
      return { el, c, p, a: 0, w: el.offsetWidth, h: el.offsetHeight, x: 0, y: 0, q: c && { x: o.x, z: o.z, alto: { mundo: 20, selva: 17, bosque: 15, flor: 11, raras: 6 }[c.id] || 4 } }
    })
  }
  // Cuánto lleva quieta la cámara, en segundos. Girar, acercarse o recorrer cuenta igual: lo que cambia en la pantalla.
  const ant = { x: 0, z: 0, d: 1, az: 0 }
  let reposo = 0
  function mideReposo(dt) {
    const a = P.cam.actual, v = (Math.hypot(a.x - ant.x, a.z - ant.z) / a.d + Math.abs(a.az - ant.az) + Math.abs(Math.log(a.d / ant.d))) / Math.max(dt, 0.001)
    Object.assign(ant, { x: a.x, z: a.z, d: a.d, az: a.az })
    reposo = P.cam.volando ? 0 : v > 0.22 ? Math.min(reposo, 0) : reposo + dt
  }
  // Desde lejos se leen las colecciones; al acercarse, el nombre de cada planta. Si dos se enciman queda la más cercana.
  // Los nombres salen cuando la vista se detiene: mientras se mueve, solo siguen los que ya estaban.
  function coloca(dt) {
    const w = lienzo.clientWidth, h = lienzo.clientHeight, pie = P.cam.modo === 'pie', a = P.cam.actual, mov = angosto(), fw = ficha && !mov ? $('ficha').offsetWidth + 14 : 0, puestos = [], cam = P.cam.C.position
    const y0 = $('cabeza').offsetHeight, y1 = h - (ficha && mov ? $('ficha').offsetHeight : $('muelle').offsetHeight + 12), dq = $('donde'), mq = $('mando').getBoundingClientRect(), gq = $('giro').getBoundingClientRect(), lejos = !pie && a.d > 118
    // Hasta dónde llegan el título y la lista de colecciones. «tapa» da la orilla que hay que librar, o cero.
    const cajas = [...dq.children].filter((e) => e.offsetWidth).map((e) => [dq.offsetLeft + e.offsetLeft + e.offsetWidth + 10, dq.offsetTop + e.offsetTop + e.offsetHeight + 6]), tapa = (u, v, r) => cajas.reduce((X, [x, y]) => (v > dq.offsetTop && v - r.h < y && u - r.w * 0.5 < x ? Math.max(X, x) : X), 0)
    // Las plantas se buscan por turnos: cada cuadro revisa unas cuantas.
    for (let i = 0; i < 6; i++) { const r = rotulos[COLECCIONES.length + (vuelta5 = (vuelta5 + 1) % PLANTAS.length)]; if (!lejos) r.q = P.cercano(r.p.id, pie ? cam.x + P.frente.x * 6 : a.x, pie ? cam.z + P.frente.z * 6 : a.z, pie ? 15 : a.d * 0.62 + 4) }
    for (const r of rotulos) {
      const q = r.q
      r.ve = 0
      if (!q || anda || tour || P.creciendo || (r.c ? !lejos : lejos || ficha)) continue
      if (P.cam.volando ? r.p || r.a < 0.4 : reposo < 0.3 && !pie && r.a < 0.4) continue
      if (r.p && P.dormida(r.p.id)) continue
      const y = (q.y || 0) + q.alto * (r.p ? 1.03 : 1), s = P.pantalla(q.x, y, q.z)
      // Los letreros que ya se ven tienen preferencia: así no se turnan parpadeando.
      r.D = Math.hypot(cam.x - q.x, cam.y - y, cam.z - q.z) * (r.a > 0.4 ? 0.8 : 1)
      if (r.p && r.D > (pie ? 15 : 20 + q.alto * 7)) continue
      let u = s.x
      const v = s.y - 12, m = r.w * 0.5 + 6
      // El nombre de una colección se recorre un poco para no salirse de la pantalla ni tapar el título.
      if (r.c) {
        u = Math.max(m, Math.min(w - fw - m, u))
        const x = tapa(u, v, r); if (x) u = x + r.w * 0.5
        if (Math.abs(u - s.x) > r.w * 0.7) continue
      }
      if (!s.ve || v - r.h < y0 || v > y1 || u < m || u > w - fw - m || tapa(u, v, r) || (u + r.w * 0.5 > mq.left - 6 && v > mq.top - 6 && v - r.h < mq.bottom + 6) || (u - r.w * 0.5 < gq.right + 6 && v > gq.top - 6 && v - r.h < gq.bottom + 6)) continue
      r.x = u; r.y = v; r.ve = 1
    }
    let n = 0
    for (const r of rotulos.filter((r) => r.ve).sort((p, q) => p.D - q.D)) {
      if ((r.p && n >= (pie ? 3 : mov ? 4 : 8)) || puestos.some((o) => Math.abs(o.x - r.x) < (o.w + r.w) * 0.5 + 16 && Math.abs(o.y - r.y) < (o.h + r.h) * 0.5 + 16)) { r.ve = 0; continue }
      puestos.push(r)
      n++
    }
    for (const r of rotulos) {
      r.a += ((r.ve ? 1 : 0) - r.a) * Math.min(1, dt * (r.ve ? 4 : 9))
      const v = r.a > 0.02
      if (v !== r.v) { r.v = v; r.el.style.visibility = v ? 'visible' : 'hidden' }
      if (v) { r.el.style.opacity = r.a.toFixed(2); r.el.style.transform = `translate3d(${r.x.toFixed(1)}px,${r.y.toFixed(1)}px,0) translate(-50%,-100%)`; r.el.style.pointerEvents = r.a > 0.5 ? 'auto' : 'none' }
    }
  }

  // ---------- Ficha ----------
  function estadoFicha() {
    const p = PLANTA[ficha?.id], e = $('ficha').querySelector('.estado')
    if (!p || !e) return
    const [k, t] = estado(p, P.mes), pico = p.flor && k !== 'flor' && p.meses.flor.length
    e.innerHTML = `<span class="fichita">${I(k === 'flor' ? Flower2 : k === 'fruto' ? Cherry : k === 'descansa' ? Sprout : Leaf, 16)}${t} en ${minuscula(MESES[mesDe(P.mes)])}</span>${pico ? btn('florece', I(Flower2, 16) + 'Verla en flor', 'fichita') : ''}`
  }
  function html(p) {
    const c = COL[p.col], l = LINAJES[p.linaje], pr = PARIENTES[p.id] || [], f = FUENTES[p.id]
    return `<div class="tope"><span class="cejilla"><i></i>${c.nombre} · ${p.porte}</span>${icono('cierra', X, 'Cerrar ficha')}</div>
    <h2>${p.nombre}</h2><p class="cientifico"><i>${p.cientifico}</i></p>
    <div class="acciones">${escucha(p.id)}${btn('estudia:' + p.id, I(Microscope, 17) + '<span>Estudiar<span class="mas"> por dentro</span></span>', 'accion fuerte')}${btn('otra', I(Shuffle, 16) + 'Ver otra', 'accion')}</div>
    <p class="gancho">${p.gancho}</p><p data-cuento="${p.id}">${p.texto}</p>
    <h4>Su año</h4><div class="fichas estado"></div>${calendario(p, mesDe(P.mes))}
    <dl class="datos"><dt>Origen</dt><dd>${p.origen}</dd><dt>Altura</dt><dd>${p.altura}</dd><dt>Vida</dt><dd>${p.vida}</dd><dt>Familia</dt><dd>${p.familia}</dd></dl>
    <h4>Hoja</h4><p>${p.hoja}</p>
    ${p.flor ? `<h4>Flor</h4>${formulaHtml(p.flor.formula)}<p>${p.flor.texto}</p>` : ''}
    ${p.fruto ? `<h4>${/helechos|musgos/.test(p.linaje) ? 'Reproducción' : ['cicadas', 'coniferas', 'gnetofitas', 'ginkgos'].includes(p.linaje) ? 'Semillas' : 'Fruto: ' + minuscula(p.fruto.tipo)}</h4><p>${p.fruto.texto}</p>` : ''}
    <h4>${p.linaje === 'musgos' ? '¿Quién la ayuda?' : `¿Quién lleva su ${p.linaje === 'helechos' ? 'espora' : 'polen'}?`}</h4><div class="fichas">${(p.visita || []).map((v) => `<span class="fichita">${VISITAS[v]}</span>`).join('') || 'No encontramos una fuente que lo confirme.'}</div>
    <h4>¿Sabías que…?</h4><ul>${p.saber.map((s) => `<li>${s}</li>`).join('')}</ul>
    ${p.cuidado ? `<h4>Cuidado</h4><p>${p.cuidado}</p>` : ''}
    <details class="piensa"><summary>${I(Lightbulb, 18)}<span>${p.pregunta[0]}<small>Toca para ver la respuesta</small></span></summary><p>${p.pregunta[1]}</p></details>
    <h4>${l[0]}</h4><p>${l[1]}.</p>
    ${pr.length ? `<h4>Sus parientes de la época de los dinosaurios</h4><div class="fichas">${pr.map(([id, n]) => `<a class="fichita" href="${sala('mesozoico', 'planta/' + id)}">${n}</a>`).join('')}</div>` : ''}
    <div class="pie">${f ? ext('Fuente: ' + f[0], f[1]) + (f[2] ? ' · ' + ext(f[2], f[3]) : '') + (f[4] ? ' · ' + ext(f[4], f[5]) : '') : ''}</div>`
  }
  function encuadra() {
    if (!ficha) return P.cam.corre(0, 0)
    // En el celular la planta queda al centro de lo que dejan libre la cabecera y la hoja.
    if (angosto()) { const h = innerHeight; P.cam.corre(0, 1 - ($('cabeza').getBoundingClientRect().bottom + h - (alta ? altaDe() : chica)) / h) }
    else P.cam.corre(-Math.min(0.36, ($('ficha').offsetWidth + 20) / innerWidth), 0.04)
  }
  function elige(o, { vuela = true } = {}) {
    if (typeof o === 'string') o = P.ejemplar(o)
    const p = o && PLANTA[o.id]
    if (!p) return
    if (viaje) paraAnio()
    const nueva = !ficha, f = $('ficha')
    tocado = true
    ficha = { id: p.id, o }
    alta = false
    f.style.setProperty('--c', COL[p.col].col)
    // La agarradera va después del texto: con teclado o lector, al terminar la frase lo que sigue es «Ampliar ficha».
    f.innerHTML = `<div class="cuerpo" tabindex="-1">${html(p)}</div><button type="button" class="asa" data-ir="asa" aria-expanded="false" aria-label="Ampliar ficha"><i></i></button>`
    sueltaHoja()
    f.hidden = false
    f.classList.remove('alta')
    document.body.classList.add('conFicha')
    mideHoja()
    encuadra()
    estadoFicha()
    tira()
    P.elige(o, { vuela })
    if (vuela && !anda && P.dormida(p.id, P.destino)) nace(p)
    if (nueva && vuela) f.querySelector('.cuerpo').focus({ preventScroll: true })
    mando()
    avisa('ficha', p)
  }
  function cierra(mueve = true) {
    if (!ficha) return false
    if (viaje) paraAnio()
    ficha = null
    sueltaHoja()
    $('ficha').hidden = true
    document.body.classList.remove('conFicha')
    encuadra()
    P.elige(null)
    tira()
    if (mueve && P.cam.modo !== 'pie' && P.cam.actual.d < 22) P.cam.vuela({ d: 34 }, 1.6)
    avisa('ficha', null)
    return true
  }
  // El mes de en medio de su temporada de flor. Cae a mitad de ese mes: en la raya entre dos, el letrero dudaría.
  function enFlorDe(p) { const m = p?.meses.flor; if (!m?.length) return null; let i = 0; while (i < m.length && m.includes(((m[i] + 10) % 12) + 1)) i++; return vuelta(Math.floor(m[i % m.length] - 1 + Math.min(m.length, 12) / 2) + 0.5) }
  function florece() { const m = enFlorDe(PLANTA[ficha?.id]); if (m !== null) P.pon(m, false) }
  // Una planta que todavía es semilla no se ve: los meses avanzan hasta su flor para verla crecer.
  function nace(p) {
    const a = enFlorDe(p), hoy = P.destino, [k, t] = estado(p, hoy), mes = (t) => minuscula(MESES[mesDe(t)])
    if (a === null) return
    nota(`En ${mes(hoy)} ${k === 'descansa' ? minuscula(t) : 'apenas brota'}. ${calma ? 'Así se ve en ' + mes(a) : 'Mira cómo crece'}`, 4200)
    if (calma) return P.pon(a, true)
    // Empieza cuando la cámara ya va llegando.
    viaje = { a, falta: 1.3, paso: Math.max(1.2, vuelta(a - hoy) / 3.2) }
    anda = 1
    botones()
  }
  function mira(id) { para(); cierra(false); P.cam.vista('aire'); encuadra(); P.elige(P.ejemplar(id)) }
  function coleccion(id, dura = 2.6) { const q = lugar(id); para(); cierra(false); P.cam.vuela({ ...q, d: { lago: 52, raras: 24, flores: 44, huerto: 46, desierto: 52 }[id] || 72, inc: -0.08, fija: 0 }, dura) }
  function general(dura = 2.6) { para(); cierra(false); P.cam.vuela({ ...INICIO }, dura) }

  // ---------- Tocar el jardín ----------
  function toca(x, y) {
    const o = P.toca(x, y)
    paraAnio()
    if (!o) return void cierra()
    if (o.tipo === 'planta') return elige(o)
    if (P.cam.modo === 'pie') return void P.cam.caminaA(x, y)
    if (ficha) return void cierra()
    if (P.cam.actual.d > 118) return o.zona ? coleccion(o.zona, 2) : undefined
    if (P.cam.actual.d > 26) P.cam.vuela({ x: o.x, z: o.z, d: Math.max(15, P.cam.actual.d * 0.42) }, 1.8)
  }
  function sobre(x, y) {
    const o = P.toca(x, y)
    return o?.tipo === 'planta' ? conOtro(PLANTA[o.id]) : o?.zona && COL[o.zona] && P.cam.actual.d > 118 ? COL[o.zona].nombre : null
  }

  // ---------- Paseo guiado: una planta de cada colección ----------
  function para() { if (!tour) return false; tour = 0; turno++; botones(); avisa('paseo', false); return true }
  async function pasea() {
    if (para()) return
    paraAnio()
    tour = 1
    botones()
    avisa('paseo', true)
    const mio = ++turno, m = mesDe(P.mes) + 1
    for (const id of ['lago', 'mundo', 'bosque', 'desierto', 'huerto', 'flores', 'selva', 'flor']) {
      const l = PLANTAS.filter((p) => p.col === id && !P.dormida(p.id)), v = l.filter((p) => p.flor && p.meses.flor.includes(m)), p = (v.length ? v : l)[Math.floor(Math.random() * (v.length || l.length))]
      elige(p.id)
      await avisa('parada', p)
      if (mio !== turno) return
    }
    para()
    general(4)
    nota('Terminó el paseo. Ahora explora a tu gusto', 3600)
  }

  // ---------- Hoja del celular: se sube, se baja o se cierra con el dedo ----------
  // Se abre chica: nombre, botones y una frase, para que la planta se vea entera. Al jalarla o tocar la frase, crece.
  let chica = 220, jala = null
  const altaDe = () => Math.min(innerHeight * 0.62, 640)
  function mideHoja() {
    const f = $('ficha')
    // Dentro del estudio la ficha no se dibuja: se mide al regresar.
    if (!ficha || !angosto() || !f.offsetHeight) return
    const fin = f.querySelector('.gancho'), c = f.querySelector('.cuerpo'), era = f.classList.contains('alta')
    f.classList.remove('alta')
    // Acostado se pudo haber recorrido el texto: chica, siempre empieza por el nombre.
    if (!era) c.scrollTop = 0
    chica = Math.round(Math.max(140, Math.min(innerHeight * 0.5, fin.getBoundingClientRect().bottom - f.getBoundingClientRect().top + c.scrollTop + 16 + parseFloat(getComputedStyle(f).paddingBottom))))
    f.classList.toggle('alta', era)
    document.body.style.setProperty('--chica', chica + 'px')
  }
  function asa() {
    alta = !alta
    const f = $('ficha'), b = f.querySelector('.asa'), c = f.querySelector('.cuerpo')
    if (!alta) c.scrollTop = 0
    f.classList.toggle('alta', alta)
    b.setAttribute('aria-expanded', alta)
    b.setAttribute('aria-label', alta ? 'Reducir ficha' : 'Ampliar ficha')
    // Quien la amplió con el teclado sigue leyendo desde el texto.
    if (alta && document.activeElement === b) c.focus({ preventScroll: true })
    encuadra()
  }
  function sueltaHoja() {
    const f = $('ficha')
    jala = null
    for (const p of ['transition', 'translate', 'height']) f.style.removeProperty(p)
    f.classList.remove('crece')
  }
  const amplia = () => { if (ficha && angosto() && !alta) asa() }
  $('ficha').addEventListener('wheel', (e) => { if (e.deltaY > 0 && !e.ctrlKey) amplia() }, { passive: true })
  $('ficha').addEventListener('keydown', (e) => { if (e.key === 'ArrowDown' || e.key === 'PageDown') amplia() })
  addEventListener('resize', () => { if (ficha) { mideHoja(); encuadra() } })
  $('ficha').addEventListener('pointerdown', (e) => { if (!e.isPrimary || !angosto() || (alta && !e.target.closest('.asa,.tope'))) return; jala = { id: e.pointerId, y: e.clientY, m: 0, h: $('ficha').offsetHeight } })
  $('ficha').addEventListener('pointermove', (e) => {
    // Solo cuenta el primer dedo.
    if (e.pointerId !== jala?.id) return
    // Con ratón se pudo soltar afuera de la ficha.
    if (e.pointerType === 'mouse' && !e.buttons) return sueltaHoja()
    // Un dedo nunca cae quieto: hasta 14 px sigue siendo un toque al botón.
    const f = $('ficha'), m = (jala.m = e.clientY - jala.y), toque = e.pointerType === 'touch' ? 14 : 7
    if (!jala.va && Math.abs(m) < toque) return
    if (!jala.va) { jala.va = Math.sign(m) * toque; f.setPointerCapture(e.pointerId) }
    const n = m - jala.va
    // La hoja sigue al dedo: crece hasta su tamaño completo y, más abajo de la chica, se va.
    f.style.transition = 'none'
    f.style.height = Math.min(altaDe(), Math.max(chica, jala.h - n)) + 'px'
    f.style.translate = '0 ' + Math.max(0, chica - jala.h + n) + 'px'
    // Al crecer ya trae su texto.
    f.classList.toggle('crece', !alta && jala.h - n > chica)
  })
  // Lo que se jala no aprieta además el botón que quedó debajo del dedo.
  $('ficha').addEventListener('click', (e) => {
    if (performance.now() - freno < 260) { e.stopPropagation(); e.preventDefault() }
    else if (angosto() && !alta && e.target.closest('.gancho')) asa()
  }, true)
  for (const n of ['pointerup', 'pointercancel']) $('ficha').addEventListener(n, (e) => {
    if (e.pointerId !== jala?.id) return
    const { m, h, va } = jala
    sueltaHoja()
    if (!va) return
    if (h - m < chica - 60) { para(); cierra() }
    else if (alta ? m > 60 : m < -40) asa()
    freno = performance.now()
  })

  function cuadro(dt) {
    rueda.pinta(P.cam.rumbo)
    mideReposo(dt)
    if (viaje && viaje.falta > 0) viaje.falta -= dt
    else if (anda) {
      const queda = viaje ? vuelta(viaje.a - P.mes) : 12, paso = Math.min(dt * (viaje?.paso ?? 0.4), queda)
      P.pon(vuelta(P.mes + paso), true)
      marcaMes()
      if (viaje && queda - paso < 0.01) paraAnio()
    }
    coloca(dt)
    if ((tic += dt) < 0.3) return
    tic = 0
    // Al volar, el título es el de la llegada, no el de cada colección que se cruza en el camino.
    if (reposo < 0.25 && P.cam.modo !== 'pie' && !P.cam.volando) return
    const z = dondeMira()
    if (z !== zona) { zona = z; donde(true); avisa('zona', z) }
  }
  return {
    cuadro, elige, cierra, toca, sobre, vista, ponHora, mando, muelle, donde, etiqueta, encuadra, mideHoja, marcaMes, pasaAnio, paraAnio, pasea, para, coleccion, general, florece, mira,
    asa() { if (performance.now() - freno > 260) asa() },
    otra() { const e = ficha && P.ejemplar(ficha.id, ficha.o); if (e) elige(e) },
    azar() { const l = PLANTAS.filter((p) => p.id !== ficha?.id && !P.dormida(p.id)); para(); elige(l[Math.floor(Math.random() * l.length)].id) },
    gira, cielo,
    solapa(k) { if (solapa === k) return; solapa = k; tira(); $('tira').scrollTo({ left: 0 }) },
    get ficha() { return ficha }, get tour() { return !!tour }, get anda() { return !!anda }, get zona() { return zona }, get tocado() { return tocado }, get hora() { return hora },
  }
}

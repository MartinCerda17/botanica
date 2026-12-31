// Lo que se lee en papel: Herbario, Laboratorio, Clase y Guía. Mientras una página está abierta, el jardín descansa.
import { COLECCIONES, LINAJES, PLANTA, PLANTAS } from './plantas.js'
import { FUENTES } from './fuentes.js'
import { CLASES } from './clases.js'
import { DICE, fabrica } from './fabrica.js'
import { ORO, dice, espiral } from './espiral.js'
import { comer, detective } from './juegos.js'

import { MESES } from './tiempo.js'
import { $, I, btn, calma, esc, ext, foto, icono, sala, vistas } from './ui.js'
import { ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight, Clock, CirclePlay, House, Lightbulb, Printer, Repeat2, Search, X } from 'lucide'

const COLOR = Object.fromEntries(COLECCIONES.map((c) => [c.id, c.col])), llano = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const img = (ruta, alt = '') => `<img src="${ruta}.webp" alt="${alt}" loading="lazy" decoding="async">`

export function paginas({ alCambiar, voz, actua, nota, mes }) {
  const D = $('pagina'), fuera = ['lienzo', 'jardin', 'estudio']
  let abierta = null, vivo = null, lugar = 0
  function monta(n, html, k) {
    vivo?.para?.()
    vivo = null
    const primera = !abierta
    abierta = n
    D.className = n
    D.setAttribute('aria-label', { herbario: 'Herbario', laboratorio: 'Laboratorio', clase: 'Clase', guia: 'Guía y fuentes' }[n])
    D.innerHTML = `<div class="hojaP">${html}</div>`
    if (!D.open) D.show()
    D.scrollTop = 0
    document.body.classList.add('enPagina')
    for (const x of fuera) $(x).inert = true
    const h = D.querySelector('h1')
    h.tabIndex = -1
    h.focus({ preventScroll: true })
    alCambiar(n + (k ? '/' + k : ''))
    if (primera) voz.calla()
  }
  function cierra() {
    if (!abierta) return
    vivo?.para?.()
    vivo = null
    abierta = null
    D.close()
    // El teclado sigue desde el menú y no desde el principio de la página.
    document.querySelector('#cabeza nav [data-ir="jardin"]')?.focus({ preventScroll: true })
    D.innerHTML = ''
    document.body.classList.remove('enPagina')
    for (const x of fuera) $(x).inert = false
    alCambiar(null)
  }
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && abierta) { e.preventDefault(); abierta === 'laboratorio' && vivo?.sub ? lab() : cierra() } })

  // ---------- Herbario ----------
  const F = { orden: 'coleccion', filtro: 'todas', busca: '' }
  const FILTROS = [['todas', 'Todas', () => true], ['arbol', 'Árboles', (p) => /Árbol|Palma/.test(p.porte)], ['flor', () => 'En flor en ' + MESES[mes()].toLowerCase(), (p) => p.flor && p.meses.flor.includes(mes() + 1)], ['mexico', 'De México', (p) => /México|Sonora|Mesoamérica/.test(p.origen) || ['encino', 'ceiba', 'mangle'].includes(p.id)], ['come', 'Se comen', (p) => p.come]]
  const ejemplar = (p, hechas) => btn('planta:' + p.id, `<i class="mancha"></i>${foto(p)}<b>${p.nombre}</b><em>${p.cientifico}</em>${p.flor && p.meses.flor.includes(mes() + 1) ? '<small class="florece">En flor</small>' : ''}${hechas.has(p.id) ? `<small class="ya" title="Ya la conociste">${I(Check, 13)}</small>` : ''}`, 'pliego', '').replace('<button', `<button style="--c:${COLOR[p.col]}"`)
  function pliegos() {
    const f = FILTROS.find((x) => x[0] === F.filtro)[2], b = llano(F.busca.trim()), hechas = new Set(vistas.lista()), l = PLANTAS.filter((p) => f(p) && (!b || llano([p.nombre, p.cientifico, p.familia, p.origen, p.porte, LINAJES[p.linaje][0]].join(' ')).includes(b)))
    if (!l.length) return `<p class="nada">No hay plantas con eso. Prueba con otro nombre o quita el filtro.</p>`
    const serie = (q) => `<div class="serie">${q.map((p) => ejemplar(p, hechas)).join('')}</div>`
    if (F.orden === 'coleccion') return COLECCIONES.map((c) => [c, l.filter((p) => p.col === c.id)]).filter(([, q]) => q.length).map(([c, q]) => `<section class="grupoH" style="--c:${c.col}"><header><h2>${c.nombre}</h2><p>${c.idea}</p></header>${serie(q)}</section>`).join('')
    if (F.orden === 'altura') return `<section class="grupoH">${serie([...l].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')))}</section>`
    // Árbol de parentesco: cada nudo es un invento que heredaron todas las que nacen de él.
    const rama = (k) => { const q = l.filter((p) => p.linaje === k); return q.length ? `<div class="rama"><header><h2>${LINAJES[k][0]}</h2><p>${LINAJES[k][1]}</p></header>${serie(q)}</div>` : '' }, nudo = (t, d, dentro) => (dentro ? `<div class="nudo"><p class="invento"><b>${t}</b> ${d}</p>${dentro}</div>` : '')
    return `<div class="parentesco">${nudo('Tubos para el agua', 'Todas estas plantas tienen conductos que la llevan de la raíz a la punta. Así pudieron crecer altas.', rama('helechos') + nudo('Semillas', 'Una plantita con alimento y abrigo: ya no hace falta una gota de agua para reproducirse.', nudo('Semillas al descubierto', 'Crecen en conos o en la punta de un tallito, sin fruto.', rama('cicadas') + rama('ginkgos') + rama('coniferas')) + nudo('Flores y frutos', 'La semilla crece guardada en un ovario. Son casi nueve de cada diez especies de plantas terrestres.', rama('basales') + rama('monocotiledoneas') + rama('eudicotiledoneas'))))}</div>`
  }
  function herbario() {
    const n = new Set(vistas.lista().filter((id) => PLANTA[id])).size
    monta('herbario', `<header class="titulo"><div><h1>Herbario</h1><p>Un herbario guarda plantas prensadas para compararlas. Aquí están las ${PLANTAS.length} del jardín: toca una para ir a verla viva.</p></div><div class="conoces"><b>${n}</b><span>de ${PLANTAS.length} que ya conociste</span><i style="--v:${(n / PLANTAS.length).toFixed(3)}"></i></div></header>
    <div class="barraH"><label class="busca">${I(Search, 18)}<input type="search" id="busca" placeholder="Nombre, familia o lugar" aria-label="Buscar en el herbario" value="${esc(F.busca)}"></label><div class="chips" role="group" aria-label="Filtrar">${FILTROS.map(([k, t]) => btn('filtro:' + k, t.call ? t() : t, 'chip', '', F.filtro === k)).join('')}</div><div class="solapas" role="group" aria-label="Ordenar">${[['coleccion', 'Colección'], ['linaje', 'Parentesco'], ['altura', 'A–Z']].map(([k, t]) => btn('orden:' + k, t, '', '', F.orden === k)).join('')}</div></div><div id="pliegos">${pliegos()}</div>`)
    $('busca').addEventListener('input', (e) => { F.busca = e.target.value; $('pliegos').innerHTML = pliegos() })
  }

  // ---------- Laboratorio ----------
  const LAB = {
    flor: { nombre: 'Inventa una flor', d: 'Escoge forma, color, aroma y hora. Según lo que hagas llegará una abeja, un colibrí, un murciélago… o nadie.', ir: 'estudia:inventada', v: `<div class="muestra m1">${img('flores/inventada')}</div>` },
    azucar: { nombre: 'La fábrica de azúcar', d: 'Entra a una hoja y maneja la luz, el agua y el aire. ¿Qué la frena?', v: '<div class="muestra m2"><canvas width="1000" height="640"></canvas></div>' },
    angulo: { nombre: 'El ángulo de oro', d: 'Un girasol acomoda cientos de semillas con una sola regla. Cámbiala un grado y mira qué pasa.', v: '<div class="muestra m3"><canvas width="640" height="640"></canvas></div>' },
    hojas: { nombre: 'Detective de hojas', d: 'Una hoja misteriosa y cuatro preguntas. Aprende a leer nervios y bordes como lo hace un botánico.', v: `<div class="muestra m4">${img('hojas/arce')}${img('hojas/ginkgo')}${img('hojas/encino')}</div>` },
    comer: { nombre: '¿Qué parte te comes?', d: 'Raíz, tallo, hoja, flor, fruto o semilla. La fresa y la papa engañan a casi todos.', v: `<div class="muestra m5">${img('frutos/fresa')}${img('raices/zanahoria')}${img('frutos/maiz')}</div>` },
  }
  function lab(k) {
    if (k && LAB[k] && !LAB[k].ir) return HACE[k]()
    monta('laboratorio', `<header class="titulo"><div><h1>Laboratorio</h1><p>Cinco experimentos para entender cómo funciona una planta. Aquí equivocarse es parte del juego.</p></div></header><div class="tablero">${Object.entries(LAB).map(([id, x]) => btn(x.ir || 'laboratorio:' + id, `${x.v}<span class="pieLab"><b>${x.nombre}</b><em>${x.d}</em></span>`, 'experimento e-' + id)).join('')}</div>`)
    // Las portadas de los experimentos son el experimento mismo, detenido en un buen momento.
    const a = D.querySelector('.m2 canvas'), b = D.querySelector('.m3 canvas'), A = fabrica(a, () => {}, { letreros: false }), B = espiral(b)
    A.adelanta(6); A.para(); B.pon(ORO); B.para()
  }
  const cabezal = (k, extra = '') => `<div class="tope">${btn('laboratorio', I(ArrowLeft, 17) + 'Todos los experimentos', 'liso')}${extra}</div><h1>${LAB[k].nombre}</h1>`
  const perilla = (id, n, v, extra) => `<label class="perilla"><span>${n}<output id="o-${id}"></output></span><input type="range" id="${id}" value="${v}" ${extra}></label>`
  const mueve = (e) => e.style.setProperty('--v', (e.value - e.min) / (e.max - e.min))
  const HACE = {
    azucar() {
      monta('laboratorio', `${cabezal('azucar')}<div class="banco azucar"><figure class="escena"><canvas id="escena" role="img" aria-label="Corte de una hoja: entran luz, agua y dióxido de carbono; salen oxígeno y azúcar"></canvas><figcaption class="leyendaF"><span><i style="--c:#f2b01e"></i>Luz</span><span><i style="--c:#3d9bd1"></i>Agua</span><span><i style="--c:#4d534f"></i>CO₂</span><span><i style="--c:#e8614a"></i>Oxígeno</span><span><i style="--c:#ffd154"></i>Azúcar</span></figcaption></figure>
      <div class="tablero2"><div class="veredicto" id="veredicto" aria-live="polite"></div><div class="medidor"><span>Ritmo de la fábrica</span><i id="ritmo"></i></div><div class="medidor frasco"><span>Azúcar guardada</span><i id="frasco"></i></div>
      ${perilla('p-luz', 'Luz', 0.8, 'min="0" max="1" step="0.01"')}${perilla('p-agua', 'Agua en el suelo', 0.85, 'min="0" max="1" step="0.01"')}${perilla('p-aire', 'CO₂ en el aire', 0.62, 'min="0.02" max="1" step="0.01"')}
      <div class="acciones">${btn('escena:noche', 'Noche', 'accion')}${btn('escena:sequia', 'Sequía', 'accion')}${btn('escena:manana', 'Mañana de sol', 'accion')}</div></div></div>
      <div class="notasP"><p>La receta: seis partes de CO₂ y seis de agua, con la energía de la luz, dan una de azúcar y seis de oxígeno.</p><p>Cada estoma es una puerta con un dilema: si la abre entra CO₂, pero se escapa el agua. Por eso muchas plantas la entrecierran en los mediodías secos y calurosos.</p><p>Es un modelo para jugar: los ritmos y tamaños están simplificados.</p></div>`, 'azucar')
      let de = '-', lleno = false
      const A = fabrica($('escena'), (e) => {
        $('ritmo').style.setProperty('--v', e.ritmo.toFixed(2)); $('frasco').style.setProperty('--v', (e.hecho / 100).toFixed(2))
        if (e.freno !== de) { de = e.freno; $('veredicto').innerHTML = `<h2>${DICE[de][0]}</h2><p>${DICE[de][1]}</p>` }
        if (e.hecho >= 100 && !lleno) { lleno = true; nota('¡Llenaste el frasco! Con eso la planta hace raíces, flores y frutos', 4200); setTimeout(() => { lleno = false; A.vacia() }, 4200) }
      })
      const dice2 = (id, v) => ({ luz: v < 0.04 ? 'Noche' : v < 0.35 ? 'Sombra' : v < 0.7 ? 'Nublado' : 'Pleno sol', agua: v < 0.25 ? 'Suelo seco' : v < 0.55 ? 'Un poco' : 'Suelo húmedo', aire: v < 0.3 ? 'Muy poco' : v < 0.75 ? 'Como en el aire' : 'Extra' })[id]
      const pon = (id, v) => { const e = $('p-' + id); e.value = v; mueve(e); $('o-p-' + id).textContent = dice2(id, v); e.setAttribute('aria-valuetext', dice2(id, v)); if (id === 'luz') $('escena').style.setProperty('--luz', Math.min(100, 12 + v * 125).toFixed(0) + '%'); A.pon(id, +v) }
      for (const id of ['luz', 'agua', 'aire']) { $('p-' + id).addEventListener('input', (e) => pon(id, +e.target.value)); pon(id, +$('p-' + id).value) }
      vivo = { sub: 'azucar', A, para: () => A.para(), actua(op, k) { if (op !== 'escena') return false; for (const [i, v] of Object.entries({ noche: { luz: 0 }, sequia: { luz: 0.9, agua: 0.08 }, manana: { luz: 0.8, agua: 0.85, aire: 0.62 } }[k])) pon(i, v); return true } }
    },
    angulo() {
      monta('laboratorio', `${cabezal('angulo')}<div class="banco angulo"><figure class="escena redonda"><canvas id="escena" role="img" aria-label="Cabeza de girasol con seiscientas semillas acomodadas según el ángulo elegido"></canvas></figure>
      <div class="tablero2"><p>Cada semilla se acomoda girada siempre el mismo ángulo respecto a la anterior, del centro hacia la orilla. En un girasol de verdad el orden es al revés. Mueve el ángulo y busca el que no deja huecos.</p>${perilla('p-ang', 'Ángulo entre semillas', 130.3, 'min="90" max="180" step="0.1"')}
      <div class="fino">${icono('gira:-0.1', ChevronLeft, 'Una décima menos')}<span class="chico">De décima en décima</span>${icono('gira:0.1', ChevronRight, 'Una décima más')}</div>
      <div class="medidor"><span>Espacio aprovechado <output id="o-esp"></output></span><i id="ritmo"></i></div><div class="veredicto" id="veredicto" aria-live="polite"></div>
      <div class="acciones">${btn('oro', 'Usar 137.5°', 'accion fuerte')}${btn('crece', I(CirclePlay, 17) + 'Ver crecer', 'accion')}${btn('brazos:34', 'Ver 34 brazos', 'accion', '', false)}${btn('brazos:55', 'Ver 55 brazos', 'accion', '', false)}</div></div></div>
      <div class="notasP"><p>En una cabeza como esta los brazos se cuentan 34 hacia un lado y 55 hacia el otro; en otras aparecen 89. Son números de Fibonacci: cada uno es la suma de los dos anteriores: 1, 2, 3, 5, 8, 13, 21, 34, 55, 89…</p><p>En un estudio con 657 girasoles, tres de cada cuatro conteos dieron un número de esa lista. ${ext('Ver el estudio', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4892450')}</p><p>Búscalo también en la piña, en las piñas de los pinos, en las biznagas de bolitas (Mammillaria) y en la dalia.</p></div>
      <div class="hilera">${[['girasol', 'flores/girasol'], ['pina', 'frutos/pina'], ['pino', 'frutos/cono'], ['dalia', 'flores/dalia']].map(([id, f]) => btn(`estudia:${id}${id === 'pina' || id === 'pino' ? '.fruto' : '.flor'}`, img(f) + `<span>${PLANTA[id].nombre}</span>`, 'ejemplar')).join('')}</div>`, 'angulo')
      const A = espiral($('escena')), e = $('p-ang')
      const pon = (v, ya) => { v = Math.round(Math.max(90, Math.min(180, v)) * 10) / 10; e.value = v; mueve(e); const [p, t, d] = dice(v); $('o-p-ang').textContent = v.toFixed(1) + '°'; $('o-esp').textContent = p + ' %'; $('ritmo').style.setProperty('--v', p / 100); $('veredicto').innerHTML = `<h2>${t}</h2><p>${d}</p>`; if (!ya) A.pon(Math.abs(v - 137.5) < 0.05 ? ORO : v) }
      e.addEventListener('input', () => pon(+e.value))
      pon(130.3)
      const marca = (b) => { for (const x of D.querySelectorAll('[data-ir^="brazos:"]')) x.setAttribute('aria-pressed', x.dataset.ir === 'brazos:' + b) }
      vivo = { sub: 'angulo', para: () => A.para(), actua(op, k) { if (op === 'gira') pon(+e.value + +k); else if (op === 'oro') pon(137.5); else if (op === 'crece') A.crece(); else if (op === 'brazos') { if (Math.abs(e.value - 137.5) > 0.05) pon(137.5); marca(A.brazos(+k)) } else return false; return true } }
    },
    hojas: () => juego('hojas', detective(), 'Los botánicos usan claves como esta: cada respuesta descarta plantas hasta que queda una.'),
    comer: () => juego('comer', comer(), 'En el mercado casi nadie pregunta de qué parte de la planta viene lo que compra. Adivínalo tú.'),
  }
  function juego(k, J, t) {
    monta('laboratorio', `${cabezal(k)}<p class="entradaJ">${t}</p><div id="juego">${J.html()}</div>`, k)
    vivo = { sub: k, J, actua(op, x) { if (!J.actua(op, x)) return false; $('juego').innerHTML = J.html(); const f = $('juego').querySelector('.respuesta .accion, .resuelto .accion, .final .accion') || $('juego').querySelector('.lado button:not(:disabled)'); f?.focus({ preventScroll: true }); if (innerWidth <= 760) $('juego').querySelector('.respuesta, .resuelto')?.scrollIntoView({ block: 'nearest', behavior: calma ? 'auto' : 'smooth' }); return true } }
  }

  // ---------- Clase ----------
  function clase(k) {
    const c = CLASES.find((x) => x.id === k)
    if (c) return monta('clase', `<div class="tope">${btn('clase', I(ArrowLeft, 17) + 'Todas las clases', 'liso')}</div><div class="fichaC"><div><h1>${c.nombre}</h1><p class="bajada">${c.idea}</p><p class="cejilla">${c.para} · ${I(Clock, 16)} ${c.min} minutos</p><div class="acciones">${btn('leccion:' + c.id, I(CirclePlay, 18) + 'Empezar la clase', 'accion fuerte')}${btn('guion:' + c.id, I(Printer, 17) + 'Imprimir la guía', 'accion')}</div></div><div class="muestra grande">${img(c.foto)}</div></div>
      <h2 class="sub">Paso por paso</h2><ol class="pasos">${c.pasos.map((p, i) => `<li>${btn(`leccion:${c.id}.${i}`, `<b>${p.t}</b><span>${p.d}</span>`)}</li>`).join('')}</ol><section class="encargo"><h2>${I(House, 22)} ${c.casa[0]}</h2><p>${c.casa[1]}</p></section>`, k)
    monta('clase', `<header class="titulo"><div><h1>Clase</h1><p>Lecciones listas para proyectar. El jardín se mueve solo a cada planta y en cada paso hay algo que mirar y una pregunta para platicar.</p></div></header><div class="lecciones">${CLASES.map((c) => btn('clase:' + c.id, `<span class="muestra">${img(c.foto)}</span><span><b>${c.nombre}</b><em>${c.idea}</em><small>${c.para} · ${c.min} min</small></span>`, 'leccion')).join('')}</div><p class="consejo">${I(Lightbulb, 20)}<span>Desde cualquier planta puedes imprimir una hoja de trabajo con el dibujo numerado y las respuestas aparte: entra a «Estudiar por dentro» y toca «Hoja de trabajo».</span></p>`)
  }
  // La lección avanza sobre el jardín y el estudio con una barra: qué mirar, qué preguntar, anterior y siguiente.
  let guion = null, turno = 0, aviso = false
  const B = document.createElement('section')
  B.id = 'paso'
  B.hidden = true
  B.setAttribute('aria-label', 'Lección en curso')
  document.body.append(B)
  new ResizeObserver(() => { if (guion) { document.body.style.setProperty('--paso', B.offsetHeight + 'px'); globalThis.jardin?.E?.abierto && globalThis.jardin.E.mide() } }).observe(B)
  async function leccion(id, i = 0) {
    const c = CLASES.find((x) => x.id === id), p = c?.pasos[i], yo = ++turno
    if (!p) return
    guion = { c, i }
    document.body.classList.add('enClase')
    B.hidden = false
    const fin = i === c.pasos.length - 1
    B.innerHTML = `<div class="avance" role="img" aria-label="Paso ${i + 1} de ${c.pasos.length}">${c.pasos.map((_, j) => `<i class="${j <= i ? 'si' : ''}"></i>`).join('')}</div>${icono('saleClase', X, 'Terminar la clase')}
      <div class="dicho"><h2 tabindex="-1">${p.t}</h2><p>${p.d}</p></div><details class="platica"><summary>${I(Lightbulb, 18)}<span>${p.p}</span></summary><p>${p.r}</p></details>
      <div class="mueve">${i ? icono(`leccion:${c.id}.${i - 1}`, ArrowLeft, 'Paso anterior') : ''}${icono('repite', Repeat2, 'Volver a mostrar')}${fin ? btn('cierraClase', c.cierre[1] + I(ArrowRight, 17), 'accion fuerte') : btn(`leccion:${c.id}.${i + 1}`, 'Siguiente' + I(ArrowRight, 17), 'accion fuerte')}</div>`
    B.querySelector('h2').focus({ preventScroll: true })
    await corre(p.ir, yo)
    // En el celular las láminas llevan números: al tocarlos sale su nombre.
    if (yo === turno && !aviso && document.querySelector('#estudio:not([hidden]).numeros')) { aviso = true; nota('Toca los números para ver sus nombres', 3600) }
  }
  // Da las órdenes una tras otra; «listo» espera a que la lámina termine de aparecer.
  async function corre(ir, yo) {
    for (const x of ir) {
      if (yo !== turno) return
      if (x === 'listo') { for (let n = 0; n < 160 && yo === turno; n++) { const E = globalThis.jardin.E; if (E?.listo && !globalThis.jardin.cambiando) break; await new Promise((r) => setTimeout(r, 60)) } await new Promise((r) => setTimeout(r, calma ? 0 : 700)) } else actua(x)
    }
  }
  function sale() { if (!guion) return; turno++; guion = null; B.hidden = true; document.body.classList.remove('enClase'); document.body.style.removeProperty('--paso'); actua('hora:dia'); globalThis.jardin.E?.abierto && globalThis.jardin.E.mide() }
  function imprime(id) {
    const c = CLASES.find((x) => x.id === id), e = document.createElement('section'), linea = '<i class="linea"></i>'
    $('impreso')?.remove()
    e.id = 'impreso'
    e.innerHTML = `<article><header><div><h1>${c.nombre}</h1><p>${c.para} · ${c.min} minutos · Botánica, Museo de Mundos</p></div></header><p><b>Para qué:</b> ${c.idea}</p><ol class="guion">${c.pasos.map((p) => `<li><h2>${p.t}</h2><p>${p.d}</p><p><b>Pregunta:</b> ${p.p}<br><b>Respuesta:</b> ${p.r}</p></li>`).join('')}</ol><h2>Para hacer después: ${c.casa[0]}</h2><p>${c.casa[1]}</p></article><article><header><div><h1>${c.nombre}</h1></div><p class="datos2">Nombre: ${linea}<br>Fecha: ${linea}</p></header><ol class="guion">${c.pasos.map((p) => `<li><p>${p.p}</p>${linea}${linea}</li>`).join('')}</ol><h2>Dibuja lo que más te sorprendió</h2><div class="cuadro alto"></div></article>`
    document.body.append(e)
    addEventListener('afterprint', () => e.remove(), { once: true })
    print()
  }

  // ---------- Guía y fuentes ----------
  function guia() {
    const f = (t, l) => `<section><h2>${t}</h2>${l}</section>`, tecla = (k, d) => `<dt>${k.split(' ').map((x) => `<kbd>${x}</kbd>`).join(' ')}</dt><dd>${d}</dd>`
    monta('guia', `<header class="titulo"><div><h1>Guía y fuentes</h1><p>Cómo recorrer el jardín, cómo se hizo y de dónde salen los datos.</p></div></header><div class="columnas">
    ${f('Recorrer el jardín', `<ul><li>Arrastra para mover el jardín. Acerca con la rueda del ratón o con dos dedos.</li><li>Mueve los meses para ver qué florece, qué da fruto y quién pierde sus hojas.</li><li>Toca una planta para leer su ficha. «Estudiar por dentro» abre su raíz, tallo, hoja, flor y fruto.</li><li>Con el botón de huellas caminas entre los árboles.</li><li>La rueda de flechas gira el jardín y levanta la mirada; en pantalla táctil, gira con dos dedos.</li><li>De noche, el telescopio te lleva a la orilla del lago a ver la luna. De junio a agosto salen las luciérnagas, como en los bosques de Tlaxcala.</li></ul>`)}
    ${f('Con el teclado', `<dl class="teclas">${tecla('← ↑ → ↓', 'Mover el jardín o girar la lámina')}${tecla('+ −', 'Acercar y alejar')}${tecla('W A S D', 'Caminar')}${tecla('Q E', 'Girar')}${tecla('R F', 'Subir o bajar la mirada')}${tecla('Esc', 'Cerrar o regresar')}</dl>`)}
    ${f('Cómo se hizo', `<ul><li>Árboles, hojas, flores y frutos se dibujan con código en tu equipo. No hay fotos ni modelos descargados.</li><li>Las formas siguen las descripciones botánicas, pero son ideales: cada planta real es distinta.</li><li>En el jardín las plantas están juntas para compararlas, aunque en la naturaleza vivan en lugares muy distintos.</li><li>Los meses son los habituales en el lugar que indica cada ficha. El clima los mueve.</li><li>Los cortes de tronco son ejemplos, no un árbol en particular.</li></ul>`)}
    ${f('Cuidar', `<ul><li>Ninguna planta silvestre se come sin que la identifique alguien que la conozca bien.</li><li>Las especies protegidas no se cortan ni se compran si no vienen de un vivero autorizado.</li></ul>`)}</div>
    ${f('Fuentes', `<p>Fuentes generales: ${ext('Rasgos de las flores y sus visitantes, Servicio Forestal de EE. UU.', 'https://www.fs.usda.gov/managing-land/wildflowers/pollinators/syndromes')} · ${ext('Parentesco de las plantas verdes, Nature 2019', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6872490')} · ${ext('Espirales del girasol, Royal Society 2016', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4892450')} · ${ext('Qué espirales son más comunes, Smith College', 'https://www.science.smith.edu/phyllo/About/Classification.html')} · ${ext('Cómo abren los estomas, LibreTexts', 'https://bio.libretexts.org/Courses/Norco_College/BIO_5%3A_General_Botany_(Friedrich_Finnern)/12%3A_Transport/12.05%3A_Stomatal_Opening_and_Closure')} · ${ext('Las luciérnagas de Nanacamilpa, Revista Mexicana de Biodiversidad', 'https://revista.ib.unam.mx/index.php/bio/article/view/5091')}</p><p>Las fuentes de cada planta, revisadas en diciembre de 2026:</p><ul class="fuentes">${PLANTAS.filter((p) => FUENTES[p.id]).map((p) => `<li><b>${p.nombre}.</b> ${ext(FUENTES[p.id][0], FUENTES[p.id][1])}${FUENTES[p.id][2] ? ' · ' + ext(FUENTES[p.id][2], FUENTES[p.id][3]) : ''}</li>`).join('')}</ul>`)}
    ${f('Licencias', `<p>Tipografías Fraunces y DM Sans, y la biblioteca three.js, con licencias libres: <a href="licencias.txt" target="_blank" rel="noopener">ver el texto completo</a>.</p>`)}
    <p class="vecinas"><a class="accion" href="${sala('mesozoico')}">Mesozoico: plantas entre dinosaurios</a> <a class="accion" href="${sala('meridiano')}">Meridiano: los bosques del mundo</a></p>`)
  }

  // ---------- Órdenes ----------
  const ABRE = { herbario, laboratorio: lab, clase, guia }
  const ORDEN = {
    filtro(k) { F.filtro = k; for (const b of D.querySelectorAll('.chip')) b.setAttribute('aria-pressed', b.dataset.ir === 'filtro:' + k); $('pliegos').innerHTML = pliegos() },
    orden(k) { F.orden = k; for (const b of D.querySelectorAll('.barraH .solapas button')) b.setAttribute('aria-pressed', b.dataset.ir === 'orden:' + k); $('pliegos').innerHTML = pliegos() },
    leccion(k) { const [id, i] = k.split('.'); leccion(id, +i || 0) },
    repite() { const { c, i } = guion; corre(c.pasos[i].ir, ++turno) },
    saleClase: sale,
    cierraClase() { const x = guion.c.cierre[0]; sale(); actua(x) },
    guion: imprime,
    mesozoico() { location.href = sala('mesozoico') },
  }
  return {
    get abierta() { return abierta }, get guion() { return guion && { id: guion.c.id, i: guion.i } }, get vivo() { return vivo }, cierra, ABRE,
    abre(n, k) { ABRE[n]?.(k) },
    actua(op, k) { if (abierta && vivo?.actua?.(op, k)) return true; if (!Object.hasOwn(ORDEN, op)) return false; ORDEN[op](k); return true },
  }
}

// El recorrido de Botánica: nueve pasos para mover el jardín, el mes y la luz, y para abrir una planta por dentro. La tarjeta y el pasaporte son de src/comun/guia.js.
import { guia } from './comun/guia.js'
import { angosto, unaLuz } from './ui.js'
const ve = (q) => [...document.querySelectorAll(q)].find((e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden') || null
const chica = () => angosto() || matchMedia('(max-height: 550px) and (orientation: landscape)').matches
// Con muy poca altura los letreros no caben o quedan debajo de la tarjeta: a las colecciones se llega por la lista.
const bajita = () => matchMedia('(max-width: 640px) and (max-height: 540px), (max-width: 760px) and (max-height: 550px) and (orientation: landscape)').matches
const LIBRE = '#cabeza, #donde, #mando, #giro, #muelle, #ficha, .rotulo.zona'
// En una pantalla chica no está la rueda de flechas, y la tarjeta baja sobre los botones para dejar libre el jardín: por eso hay pasos con dos versiones.
const segun = (p, otra, si = chica) => [{ ...p, si: () => !si() }, { ...p, evita: '#cabeza, #donde, .rotulo.zona', ...otra, si }]
// El aro solo señala lo que de verdad se puede tocar. Si a medio paso alguien abrió otra cosa encima, señala cómo regresar.
const tocable = (q) => { const e = ve(q), r = e?.getBoundingClientRect(), o = e && document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return o && (e.contains(o) || o.closest('.guiaT')) ? e : null }
const primero = (l, f) => { for (const q of l) { const e = f(q); if (e) return e } return null }
const lejos = () => document.body.matches('.enPagina, .enEstudio, .enClase, .limpio')
const salida = () => primero(['#vuelve', '#paso [data-ir="saleClase"]', '#lamina :is([data-ir="vuelve"], [data-ir="laboratorio"])', '#ficha [data-ir="cierra"]', '#cabeza nav [data-ir="jardin"]'], tocable)
const aqui = (...q) => () => (lejos() ? null : primero(q, tocable)) || salida()
// Lo mismo con una lámina: si se cambió de parte o se salió, señala por dónde se vuelve a ella. El control se sube a la vista una
// vez, y otra si se gira el teléfono; si después alguien recorre el panel y lo esconde, se señala el panel.
const subidos = new WeakMap()
const enLamina = (l, q) => () => {
  if (document.body.matches('.enPagina, .limpio')) return salida()
  const e = ve('#estudia ' + q), pie = angosto()
  if (e && subidos.get(e) !== pie) { subidos.set(e, pie); e.scrollIntoView({ block: 'nearest' }) }
  return (e && (tocable('#estudia ' + q) || ve('#lamina'))) || ve(`.laminas [data-ir="lamina:${l}"][aria-pressed="false"]`) || primero(['.otras [data-ir="otraPlanta:1"]', '#ficha [data-ir^="estudia:"]', '#tira'], tocable) || salida()
}
// M da lo que la sala sabe hacer: jardin({ hora, mes, vista }) y lamina(parte) la dejan lista para un paso, y movido(), andado(), mes(), hora() y lo demás dicen qué pasó.
export const recorrido = (M) => guia({
  sala: 'botanica', nombre: 'Botánica', dura: 'dos minutos', evita: LIBRE,
  ruta: M.ruta, pdf: M.pdf, limpia: M.limpia, puede: M.puede, cambia: M.cambia, calla: M.calla,
  capitulos: [
    { id: 'jardin', titulo: 'El jardín', pasos: [
      ...segun({ t: 'Mueve el jardín', d: 'Arrástralo y se va contigo. Para darle la vuelta, usa la rueda de flechas.', haz: 'Arrastra el jardín', gesto: 'arrastra', antes: () => M.jardin(), mira: M.movido, listo: (a, b) => b - a > 0.05, en: () => (lejos() ? salida() : null), ya: '¡Eso! Así se recorre todo.' }, { d: 'Arrástralo y se va contigo. Con dos dedos le das la vuelta.' }),
      ...segun({ t: 'Entra a una colección', d: 'Hay nueve, y cada una guarda plantas distintas. Su letrero te lleva volando.', haz: 'Toca un letrero', gesto: 'toca', en: aqui('.rotulo.zona[data-ir="coleccion:flores"]', '.rotulo.zona'), antes: () => M.jardin({ mes: 4 }), mira: M.zona, listo: (a, b) => !!b && a !== b, ya: '¡Llegaste! Con «Jardín» regresas.' }, { d: 'Hay nueve, y cada una guarda plantas distintas. Escoge una y vas volando.', haz: 'Abre la lista Colecciones', en: aqui('#irA'), evita: LIBRE }, bajita),
    ] },
    { id: 'tiempo', titulo: 'El mes y la hora', pasos: [
      ...segun({ t: 'Haz pasar los meses', d: 'Unas plantas florecen, otras dan fruto y otras se quedan sin hojas.', haz: 'Arrastra el punto rojo', gesto: 'desliza', en: aqui('.riel'), antes: () => M.jardin(), mira: M.mes, listo: (a, b) => a !== b, ya: '¡Mira cómo cambió el jardín!' }, { evita: () => (innerHeight > 900 ? '#donde, ' : '') + '#mando, #muelle' }),
      ...segun({ t: 'Que caiga la noche', d: 'También cambia la luz. De noche, el telescopio te lleva a ver la luna sobre el lago.', haz: 'Toca el botón de la luna', gesto: 'toca', en: aqui('#mando [data-ir="hora:noche"]', '#mando [data-ir="luz"]'), antes: () => M.jardin(), mira: M.hora, listo: (a, b) => b === 'noche' && a !== b, ya: 'Así se ve el jardín de noche.' }, { haz: 'Toca el botón hasta que sea de noche' }, unaLuz),
      ...segun({ t: 'Camina de noche', d: 'Estamos en julio, frente al lago. De junio a agosto salen las luciérnagas.', haz: 'Toca las huellas y luego el suelo', gesto: 'toca', en: () => (M.aPie() && !lejos() ? null : aqui('#mando [data-ir="pie"]')()), antes: () => M.jardin({ hora: 'noche', mes: 7, vista: M.ORILLA }), mira: M.andado, listo: (a, b) => b > 1, ya: 'Arrastra para mirar alrededor.' }, { evita: '#mando, #muelle' }),
    ] },
    { id: 'dentro', titulo: 'Por dentro', pasos: [
      { t: 'Abre una planta', d: 'Cada una cuenta su historia. Escoge la que más te guste.', haz: 'Toca una planta y luego Estudiar por dentro', gesto: 'toca', en: aqui('#ficha [data-ir^="estudia:"]', '#ficha .cuerpo', '#tira'), antes: () => M.jardin(), mira: M.estudio, listo: (a, b) => b && !a, ya: 'Aquí se ve hasta la raíz.' },
      { t: 'Hazla crecer', d: 'Toda planta empieza chiquita. Regresa el tiempo y vuelve a verla crecer.', haz: 'Arrastra el punto rojo de un lado al otro', gesto: 'desliza', queda: true, en: enLamina('planta', '.perilla:has([data-perilla="vida"])'), antes: () => M.lamina('planta'), mira: M.edad, listo: (a, b) => Math.abs(a - b) > 0.2, ya: 'Ahora regrésalo y mírala crecer.' },
      { t: 'Desarma la flor', d: 'Una flor tiene varias piezas y cada una hace un trabajo.', haz: 'Toca Desarmar la flor', gesto: 'toca', en: enLamina('flor', '[data-ir="desarma"]'), evita: '#cabeza, .verticilos [aria-pressed="true"]', antes: () => M.lamina('flor'), mira: M.abierta, listo: (a, b) => b && !a, ya: 'Toca una pieza y te dice qué hace.' },
      { t: 'Hay mucho más', d: 'Busca plantas en Herbario, juega en Laboratorio o sigue una clase. Con «atrás» siempre regresas.', haz: 'Abre Herbario, Laboratorio o Clase', gesto: 'toca', en: () => tocable('#cabeza nav') || salida(), antes: () => M.jardin(), mira: M.pagina, listo: (a, b) => !!b && a !== b, ya: '¡Listo! Ya sabes usar la sala.' },
    ] },
  ],
  manejo: [
    ['Mover el jardín', 'Arrastra', 'Arrastra con un dedo', 'Flechas'], ['Girar y ver hacia arriba', 'Rueda de flechas, o arrastra con el botón derecho', 'Dos dedos', 'Q y E, R y F'], ['Acercarte o alejarte', 'Rueda del ratón', 'Pellizca', '+ y −'],
    ['Caminar', 'Botón de huellas y clic en el suelo', 'Botón de huellas y toca el suelo', 'Botón de huellas y W A S D'], ['Abrir una planta', 'Clic en ella o en su dibujo', 'Tócala, o toca su dibujo', 'Tab y Enter'], ['Girar una lámina', 'Arrastra', 'Arrastra', 'Flechas'], ['Cerrar o regresar', 'La X, o «atrás»', 'La X, o «atrás»', 'Esc'],
  ],
  ideas: [['Inventar una flor para un colibrí', '#inventada'], ['Contar los anillos de un encino', '#encino/tallo'], ['Adivinar qué parte te comes', '#laboratorio/comer']],
})

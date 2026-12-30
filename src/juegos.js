// Dos juegos del laboratorio: reconocer una hoja con una clave botánica y saber qué parte de la planta te comes.
import { PLANTA } from './plantas.js'
import { CLAVE, JUEGAN, RASGOS } from './clave.js'
import { I, baraja, btn } from './ui.js'
import { Apple, ArrowRight, Bean, Carrot, Check, Flower2, Leaf, Microscope, RotateCcw, Sprout, X } from 'lucide'

const img = (dir, id, alt = '') => `<img src="${dir}/${id}.webp" alt="${alt}" width="300" height="300" decoding="async">`
// Dibujitos de cada rasgo, para elegir sin leer.
const D = (d) => `<svg viewBox="0 0 48 48" width="44" height="44" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`
const GOTA = 'M24 5c10 7 14 14 14 22 0 7-6 12-14 12s-14-5-14-12C10 19 14 12 24 5Z'
const RASGO = {
  aguja: D('<path d="M24 43V30M24 30 12 6M24 30 19 4M24 30V3M24 30 29 4M24 30 36 6"/>'), lamina: D(`<path d="${GOTA}M24 5v40"/>`), dedos: D('<path d="M24 45V27M24 27C19 19 20 9 24 4c4 5 5 15 0 23ZM24 27C15 25 8 18 7 11c8 1 15 7 17 16ZM24 27c9-2 16-9 17-16-8 1-15 7-17 16ZM24 27C15 30 8 29 4 25M24 27c9 3 16 2 20-2"/>'), pluma: D('<path d="M24 45V6M24 36c-7 0-12-3-14-7M24 36c7 0 12-3 14-7M24 27c-7 0-11-3-13-7M24 27c7 0 11-3 13-7M24 18c-5 0-9-3-10-6M24 18c5 0 9-3 10-6"/>'),
  red: D(`<path d="${GOTA}M24 5v40M24 33l-9-7M24 33l9-7M24 24l-9-7M24 24l9-7"/>`), mano: D(`<path d="${GOTA}M24 45V8M24 37 12 24M24 37l12-13M24 37 16 14M24 37l8-23"/>`), paralelos: D('<path d="M24 4c7 8 9 16 9 24 0 6-3 12-9 16-6-4-9-10-9-16 0-8 2-16 9-24ZM24 6v36M20 14c-1.500 9-1 18 1.500 26M28 14c1.500 9 1 18-1.500 26"/>'),
  liso: D(`<path d="${GOTA}"/>`), dientes: D('<path d="m24 5 4 5 1 5 5 3-1 5 4 5-3 4 1 4-6 2-3 3-2-2-2 2-3-3-6-2 1-4-3-4 4-5-1-5 5-3 1-5Z"/>'),
  angosta: D('<path d="M24 3c4 9 5 16 5 24s-2 13-5 18c-3-5-5-10-5-18s1-15 5-24Z"/>'), ovalada: D(`<path d="${GOTA}"/>`), redonda: D('<path d="M24 7c12 5 18 12 18 20 0 8-8 13-18 13S6 35 6 27C6 19 12 12 24 7Z"/>'),
  tres: D('<path d="M24 45V29M24 29c-7-7-7-18 0-25 7 7 7 18 0 25ZM24 29C14 31 7 27 4 20c9-2 17 1 20 9ZM24 29c10 2 17-2 20-9-9-2-17 1-20 9Z"/>'), muchas: D('<path d="M24 45V27M24 27C19 19 20 9 24 4c4 5 5 15 0 23ZM24 27C15 25 8 18 7 11c8 1 15 7 17 16ZM24 27c9-2 16-9 17-16-8 1-15 7-17 16ZM24 27C15 30 8 29 4 25M24 27c9 3 16 2 20-2"/>'),
  entera: D(`<path d="M24 45V6"/><path d="M24 26C14 26 9 20 8 12c9 0 15 5 16 14ZM24 26c10 0 15-6 16-14-9 0-15 5-16 14Z"/>`), dividida: D('<path d="M24 45V4M24 34 8 24M24 34l16-10M24 20 10 10M24 20l14-10M19 31v-5M15 28.500v-5M19 31l-5 1M15 28l-5 1M29 31v-5M33 28.500v-5M29 31l5 1M33 28l5 1M19 16v-5M29 16v-5"/>'),
}
// ---------- Detective de hojas ----------
export function detective() {
  let bolsa = [], hoja, quedan, sabe, preg, pista, listo, buenas = 0, mal
  const cumple = (id) => Object.entries(sabe).every(([k, v]) => CLAVE[id][k] === v)
  // La siguiente pregunta es la primera que de verdad separa a las que quedan.
  const siguiente = () => Object.keys(RASGOS).find((k) => !(k in sabe) && CLAVE[hoja][k] && new Set(quedan.map((id) => CLAVE[id][k])).size > 1)
  function nueva() { if (!bolsa.length) bolsa = baraja(JUEGAN); hoja = bolsa.pop(); sabe = {}; quedan = JUEGAN; pista = ''; listo = false; mal = 0; preg = siguiente() }
  nueva()
  const cuadro = () => {
    const p = PLANTA[hoja]
    if (listo) return `<div class="resuelto"><p class="cejilla">${I(Check, 18)}Hoja identificada</p><h2>${p.nombre}</h2><p class="cientifico"><i>${p.cientifico}</i> · ${p.familia}</p><p>${p.hoja}</p><div class="acciones">${btn('caso', I(ArrowRight, 17) + 'Otra hoja', 'accion fuerte')}${btn(`estudia:${hoja}.hoja`, I(Microscope, 17) + 'Verla en 3D', 'accion')}</div></div>`
    if (!preg) return `<h2>Compárala con el herbario</h2><p>Quedan ${quedan.length}. Fíjate en la punta, la base y los nervios. ¿Cuál es igual?</p>${pista ? `<p class="pista" role="status">${pista}</p>` : ''}<div class="iguales">${quedan.map((id) => btn('igual:' + id, img('hojas', id) + `<span>${PLANTA[id].nombre}</span>`, 'ejemplar')).join('')}</div>`
    const [t, op] = RASGOS[preg], hay = new Set(quedan.map((id) => CLAVE[id][preg]).filter(Boolean))
    return `<h2>${t}</h2>${pista ? `<p class="pista" role="status">${pista}</p>` : ''}<div class="rasgos">${Object.entries(op).filter(([k]) => hay.has(k)).map(([k, n]) => btn('rasgo:' + k, RASGO[k] + `<span>${n}</span>`, 'rasgo')).join('')}</div>`
  }
  const html = () => `<div class="mesa"><figure class="lupa${listo ? ' ya' : ''}">${img('hojas', hoja, 'Hoja misteriosa')}<figcaption>${listo ? 'Hoja ' + buenas + ' de tu colección' : '¿De quién es esta hoja?'}</figcaption></figure><div class="lado"><div class="cuadro2">${cuadro()}</div>
    <div class="sospechosas" aria-label="Plantas posibles: ${quedan.length}">${JUEGAN.map((id, i) => `<i style="--x:${i % 10};--y:${Math.floor(i / 10)}"${quedan.includes(id) ? '' : ' class="fuera"'}></i>`).join('')}</div><p class="chico">${listo ? '' : quedan.length + ' plantas posibles'}</p></div></div>`
  return {
    html,
    actua(op, k) {
      if (op === 'caso') nueva()
      else if (op === 'rasgo') {
        const bien = CLAVE[hoja][preg]
        if (k === bien) { sabe[preg] = k; quedan = quedan.filter(cumple); pista = ''; mal = 0; preg = quedan.length > 1 ? siguiente() : null; if (quedan.length === 1) { listo = true; buenas++ } } else { mal++; pista = mal > 1 ? `Mírala con calma: ${RASGOS[preg][1][bien].toLowerCase()}.` : 'Vuelve a mirarla de cerca.' }
      } else if (op === 'igual') {
        if (k === hoja) { quedan = [hoja]; listo = true; buenas++ } else { quedan = quedan.filter((x) => x !== k); pista = `No es de ${PLANTA[k].nombre.toLowerCase()}. Sigue comparando.`; if (quedan.length === 1) { listo = true; buenas++ } }
      } else return false
      return true
    },
    get estado() { return { hoja, preg, quedan: quedan.length, listo } }, responde() { return preg ? 'rasgo:' + CLAVE[hoja][preg] : 'igual:' + hoja },
  }
}
// ---------- ¿Qué parte te comes? ----------
const PARTES = { raiz: ['Raíz', Carrot], tallo: ['Tallo', Sprout], hoja: ['Hoja', Leaf], flor: ['Flor', Flower2], fruto: ['Fruto', Apple], semilla: ['Semilla', Bean] }
const MODELO = { naranjo: 'naranja', manzano: 'manzana', palma: 'coco' }
const f = (id, dir, parte, texto, nombre, y) => ({ id, dir, parte, texto, nombre: nombre || PLANTA[id]?.nombre, y, foto: (dir === 'frutos' && MODELO[id]) || id })
const COMIDA = [
  f('papa', 'raices', 'tallo', 'Engorda bajo la tierra, pero sus «ojos» son yemas, como las de cualquier rama.'),
  f('zanahoria', 'raices', 'raiz', 'La principal. Ahí guardó la planta el azúcar que iba a usar para florecer.'),
  f('dalia', 'raices', 'raiz', 'De las tuberosas: están llenas de reservas para el invierno.', 'Camote de dalia'),
  f('nopal', 'plantas', 'tallo', 'La penca es un tallo aplanado. Sus hojas son chiquitas y se caen pronto; las espinas son hojas transformadas.', 'Nopales'),
  f('colorin', 'flores', 'flor', 'Se comen cocidas, en tortitas. Las semillas, en cambio, son venenosas.', 'Flor de colorín'),
  f('calabaza', 'flores', 'flor', 'Para las quesadillas se cortan sobre todo las masculinas: las femeninas se dejan para que den calabazas.', 'Flor de calabaza'),
  f('calabaza', 'frutos', 'fruto', 'Nace de la flor y guarda las pepitas.'),
  f('maiz', 'frutos', 'semilla', 'Cada grano es un fruto diminuto con una sola semilla adentro. Están tan pegados que se comen juntos.', 'Granos de elote', 'fruto'),
  f('frijol', 'frutos', 'semilla', 'La vaina es el fruto y los frijoles son sus semillas.', 'Frijoles'),
  f('cacao', 'frutos', 'semilla', 'El chocolate se hace con las semillas que hay dentro de la mazorca.', 'Chocolate'),
  f('girasol', 'frutos', 'semilla', 'La pepita con cáscara es el fruto. Tú te comes la semilla que está adentro.', 'Pepitas de girasol'),
  f('palma', 'frutos', 'semilla', 'La pulpa blanca y el agua son el alimento que la semilla guarda para la nueva palma.', 'Coco'),
  f('platano', 'frutos', 'fruto', 'Una baya. Los puntitos negros del centro son semillas que no se formaron.'),
  f('jitomate', 'frutos', 'fruto', 'Nace de la flor y guarda semillas. Para la botánica es un fruto, aunque vaya en la ensalada.'),
  f('chile', 'frutos', 'fruto', 'Una baya hueca. Lo que más pica son las venas donde se pegan las semillas.'),
  f('aguacate', 'frutos', 'fruto', 'Una baya con una sola semilla enorme: el hueso.'),
  f('naranjo', 'frutos', 'fruto', 'Cada gajo está lleno de pelitos hinchados de jugo.', 'Naranja'),
  f('mango', 'frutos', 'fruto', 'Te comes la pulpa. La semilla está dentro del hueso plano.'),
  f('pina', 'frutos', 'fruto', 'Son muchos frutos unidos: cada escudo de la cáscara fue una flor.'),
  f('fresa', 'frutos', 'flor', '¡Sorpresa! Lo rojo es el receptáculo: la base de la flor, que engordó. Los frutos verdaderos son los puntitos.', null, 'fruto'),
  f('manzano', 'frutos', 'fruto', 'Casi toda la pulpa es la base de la flor, que creció alrededor. El fruto verdadero es el corazón con las semillas.', 'Manzana', 'flor'),
  f('cebolla', 'raices', 'hoja', '¿Quién lo diría? Son hojas gordas que guardan alimento, apretadas alrededor de un tallo cortito.', 'Cebolla'),
  f('espinaca', 'hojas', 'hoja', 'Tierna y con todo y su pecíolo.', 'Espinaca'),
]
const CORTA = ['frijol', 'cacao', 'palma', 'platano', 'maiz', 'girasol']
export function comer() {
  let ronda, i, dicho, puntos, fallas
  const nueva = () => { const u = baraja(COMIDA), ojo = u.filter((x) => ['hoja', 'raiz', 'tallo', 'flor'].includes(x.parte)).slice(0, 5); ronda = baraja([...ojo, ...u.filter((x) => !ojo.includes(x)).slice(0, 5)]); i = 0; dicho = null; puntos = 0; fallas = [] }
  nueva()
  const foto = (q) => img(q.dir, q.foto + (q.dir === 'frutos' && CORTA.includes(q.id) ? '-corte' : ''), q.nombre)
  const html = () => {
    if (i >= ronda.length) return `<div class="final"><h2>${puntos} de ${ronda.length}</h2><p>${puntos > 8 ? 'Ya puedes dar la clase.' : puntos > 5 ? '¡Muy bien! Hay comidas que engañan a cualquiera.' : 'Casi todos fallan la primera vez: las plantas esconden muy bien sus partes.'}</p><div class="iguales">${ronda.map((q) => `<div class="ejemplar quieto${fallas.includes(q) ? ' fallo' : ''}">${foto(q)}<span>${q.nombre}</span><small>${I(fallas.includes(q) ? X : Check, 14)}${PARTES[q.parte][0]}</small></div>`).join('')}</div><div class="acciones">${btn('otraRonda', I(RotateCcw, 17) + 'Jugar otra vez', 'accion fuerte')}</div></div>`
    const q = ronda[i], bien = dicho && (dicho === q.parte || dicho === q.y)
    return `<div class="mesa"><figure class="lupa comida">${foto(q)}<figcaption>${q.nombre}</figcaption></figure><div class="lado"><p class="cejilla">${i + 1} de ${ronda.length}</p><h2>¿Qué parte de la planta te comes?</h2><div class="partes">${Object.entries(PARTES).map(([k, [n, ic]]) => btn('come:' + k, I(ic, 22) + `<span>${n}</span>`, 'parte' + (dicho && k === q.parte ? ' bien' : dicho === k && !bien ? ' mal' : '')).replace('<button', dicho ? '<button disabled' : '<button')).join('')}</div>${dicho ? `<div class="respuesta" role="status"><p><b>${I(bien ? Check : X, 18)}${bien ? '¡Sí!' : 'Es ' + { raiz: 'una raíz', tallo: 'un tallo', hoja: 'una hoja', flor: 'parte de la flor', fruto: 'un fruto', semilla: 'una semilla' }[q.parte] + '.'}</b> ${q.texto}</p><div class="acciones">${btn('sigueComida', (i + 1 < ronda.length ? 'Siguiente' : 'Ver resultado') + I(ArrowRight, 17), 'accion fuerte')}${PLANTA[q.id] ? btn('estudia:' + q.id, I(Microscope, 17) + 'Estudiar la planta', 'accion') : ''}</div></div>` : ''}</div></div>`
  }
  return {
    html,
    actua(op, k) {
      const q = ronda[i]
      if (op === 'come') { if (dicho) return true; dicho = k; if (k === q.parte || k === q.y) puntos++; else fallas.push(q) } else if (op === 'sigueComida') { i++; dicho = null } else if (op === 'otraRonda') nueva()
      else return false
      return true
    },
    get estado() { return { i, n: ronda.length, parte: ronda[i]?.parte, puntos } },
  }
}
export { COMIDA }

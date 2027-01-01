// «Atrás» cierra lo que está abierto y solo sale de la sala cuando ya no queda nada. En un celular es el gesto más usado.
import { abre, assert, direccion, espera } from './base.mjs'
const { p, errores, cierra, haz } = await abre('', { w: 390, h: 844, movil: true, q: '?nivel=0', quieto: true })
const ANTES = 'data:text/html,<title>antes</title>antes', ve = () => p.evaluate(() => (globalThis.jardin ? [jardin.H?.guion ? 'clase ' + jardin.H.guion.id : '', jardin.H?.abierta || '', jardin.modo === 'estudio' ? 'estudio' : '', jardin.M?.ficha?.id || '', jardin.P?.cam.modo === 'pie' ? 'pie' : '', '#' + location.hash.slice(1)].filter(Boolean).join(' · ') : document.title))
const lista = () => p.waitForFunction(() => globalThis.jardin?.P?.listo && !jardin.cambiando && document.getElementById('entrada').classList.contains('sale'), { timeout: 30000 })
const pasos = [], es = async (q, n) => { for (let i = 0; i < 50 && (await ve()) !== q; i++) await espera(120); assert.equal(await ve(), q, n + ' (antes: ' + pasos.slice(-3).join(' → ') + ')'); pasos.push(n) }
const atras = async (q, n) => { await p.evaluate(() => history.back()).catch(() => {}); await espera(300); await es(q, n) }
try {
  await p.goto(ANTES); await p.goto(direccion + '?nivel=0'); await lista(); await espera(300); await es('#', 'llegar')
  // Ficha, estudio y de vuelta, una capa a la vez.
  await haz('planta:jacaranda'); await es('jacaranda · #jacaranda', 'ficha'); await haz('estudia:jacaranda.flor'); await es('estudio · jacaranda · #jacaranda/flor', 'estudio'); await haz('estudia:jacaranda.hoja'); await es('estudio · jacaranda · #jacaranda/hoja', 'otra lámina')
  await atras('jacaranda · #jacaranda', 'atrás del estudio'); await p.evaluate(() => history.back()); await espera(500); assert.match(await ve(), /^#(coleccion|$)/, 'atrás de la ficha')
  // Lo que se cierra con su botón no deja pasos muertos; una página con otra dentro son dos.
  await haz('planta:cacao'); await haz('cierra'); await espera(300); await haz('laboratorio'); await es('laboratorio · #laboratorio', 'laboratorio'); await haz('laboratorio:azucar'); await es('laboratorio · #laboratorio/azucar', 'experimento')
  await atras('laboratorio · #laboratorio', 'atrás del experimento'); await p.evaluate(() => history.back()); await espera(500); assert.match(await ve(), /^#(coleccion|$)/, 'atrás del laboratorio')
  // Abrir y cerrar muy rápido no confunde al historial.
  await haz('planta:cacao'); await espera(300)
  for (let i = 0; i < 40; i++) { await haz('laboratorio'); await espera(15 + (i % 5) * 12); await haz('cierraPagina'); await espera(10 + (i % 3) * 14) }
  await espera(400); await es('cacao · #cacao', 'abrir y cerrar rápido'); await haz('cierra'); await espera(300)
  await haz('pie'); await espera(500); assert.match(await ve(), /^pie · #/); await p.evaluate(() => history.back()); await espera(500); assert.match(await ve(), /^#/, 'atrás de caminar')
  // Una lección cuenta como una sola capa, por más láminas que abra.
  await haz('clase:partes'); await espera(300); await haz('leccion:partes.0'); await lista(); await espera(900); assert.match(await ve(), /^clase partes/); await haz('leccion:partes.1'); await lista(); await espera(900); assert.match(await ve(), /^clase partes/)
  await p.evaluate(() => history.back()); await espera(900); assert.match(await ve(), /^#/, 'atrás de la clase')
  // Una dirección escrita a mano, y de regreso.
  await p.evaluate(() => { location.hash = '#girasol/flor' }); await lista(); await es('estudio · #girasol/flor', 'escribir una lámina'); await p.evaluate(() => { location.hash = '#herbario' }); await espera(600); assert.match(await ve(), /^herbario/)
  // Un enlace a un mes enseña el jardín, no la ficha que estaba abierta.
  await p.evaluate(() => { location.hash = '#girasol/flor' }); await lista(); await espera(600); await p.evaluate(() => { location.hash = '#mes/5' }); await espera(900); await es('#mes/5', 'un mes desde una lámina')
  // Con todo cerrado, se llega a la página anterior sin quedarse atorado.
  let n = 0; while ((await ve()) !== 'antes' && n < 7) { await p.evaluate(() => history.back()).catch(() => {}); await espera(900); n++ }
  assert.equal(await ve(), 'antes'); assert(n <= 5, 'hizo falta regresar ' + n + ' veces')
  // Quien llega con un enlace directo a una lámina y la mira, sale de una vez.
  await p.goto(direccion + '?nivel=0#dalia/flor'); await lista(); await es('estudio · #dalia/flor', 'enlace directo'); await espera(300); await p.evaluate(() => history.back()).catch(() => {}); await espera(1200); assert.equal(await ve(), 'antes', 'el enlace directo no deja salir')
  assert.deepEqual(errores, []); console.log('Atrás cierra lámina, ficha, experimento, caminata y clase, y después sale de la sala OK')
} finally { await cierra() }

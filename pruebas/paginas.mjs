// Herbario, laboratorio y guía: buscar, filtrar, jugar completo y que no falte ninguna imagen.
import fs from 'node:fs'
import { abre, assert, espera } from './base.mjs'
const { p, errores, cierra, haz, toca, hasta, di } = await abre('herbario', { w: 1180, h: 740, quieto: true })
const imagenes = async (donde) => {
  const l = await di(() => [...document.querySelectorAll('#pagina img')].map((i) => decodeURI(i.getAttribute('src'))))
  for (const f of l) assert(fs.existsSync('docs/' + f), donde + ': falta la imagen ' + f)
  return l.length
}
const cuantas = () => di(() => document.querySelectorAll('#pliegos [data-ir^="planta:"], #pliegos [data-ir^="estudia:"]').length)
try {
  await hasta(() => jardin.H.abierta === 'herbario')
  const todas = await cuantas()
  assert.equal(todas, 132); let n = await imagenes('herbario')
  for (const orden of ['parentesco', 'az', 'coleccion']) { await haz('orden:' + orden); assert.equal(await cuantas(), 132, orden) }
  // Buscar sin acentos y por familia; al borrar vuelven todas.
  const busca = async (t) => { await p.click('#busca', { clickCount: 3 }); await p.keyboard.press('Backspace'); if (t) await p.type('#busca', t); return cuantas() }
  assert.equal(await busca('maguey'), 1); assert((await busca('mexico')) >= 10); assert((await busca('fabaceae')) >= 3); assert.equal(await busca('zzz'), 0)
  assert.match(await di(() => document.getElementById('pliegos').textContent), /\S/); assert.equal(await busca(''), 132)
  const filtros = await di(() => [...document.querySelectorAll('[data-ir^="filtro:"]')].map((b) => b.dataset.ir)); assert(filtros.length >= 4)
  for (const f of filtros) { await haz(f); const k = await cuantas(); assert(f.endsWith('todas') ? k === 132 : k > 3 && k < 132, f + ' ' + k) }
  // Laboratorio: los cinco experimentos.
  await toca('laboratorio', 200); n += await imagenes('laboratorio')
  await haz('laboratorio:azucar', 250)
  const ritmo = async (l, a, c) => di((l, a, c) => { const pon = (k, v) => { const e = document.getElementById('p-' + k); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })) }; pon('luz', l); pon('agua', a); pon('aire', c); jardin.H.vivo.A.adelanta(8); return jardin.H.vivo.A.estado.ritmo }, l, a, c)
  const bien = await ritmo(0.9, 0.9, 0.8), noche = await ritmo(0, 0.9, 0.8), seca = await ritmo(0.9, 0.03, 0.8)
  assert(bien > 0.5 && noche < 0.05 && seca < bien * 0.5, [bien, noche, seca].join(' '))
  await haz('laboratorio:angulo', 250); await haz('oro'); const oro = await di(() => document.getElementById('pagina').textContent); await haz('gira:0.1'); await haz('gira:0.1'); assert.notEqual(await di(() => document.getElementById('pagina').textContent), oro); await haz('brazos:34'); await haz('crece')
  // El medidor: de los 901 ángulos sólo dos aprovechan todo el espacio, y calcularlo no traba el control.
  const med = await di(() => { const e = document.getElementById('p-ang'), cien = [], t = performance.now(); for (let v = 900; v <= 1800; v++) { e.value = v / 10; e.dispatchEvent(new Event('input', { bubbles: true })); if (document.getElementById('o-esp').textContent.startsWith('100')) cien.push(v / 10) } return [cien.join(' '), (performance.now() - t) / 901] })
  assert.equal(med[0], '99.5 137.5'); assert(med[1] < 8, 'medidor: ' + med[1] + ' ms')
  // Detective: con las respuestas correctas siempre llega a la hoja; con una equivocada no se rompe.
  for (let ronda = 0; ronda < 3; ronda++) {
    await haz('laboratorio:hojas', 60); await haz('caso')
    const h = await di(() => { const J = jardin.H.vivo.J, quien = J.estado.hoja; for (let i = 0; i < 8 && !J.estado.listo; i++) jardin.actua(J.responde()); return [quien, J.estado.listo, document.querySelector('#juego .resuelto')?.textContent.length || 0] })
    assert(h[1] && h[2] > 30, 'detective: ' + h)
  }
  n += await imagenes('detective')
  await haz('laboratorio:comer', 60)
  const fin = await di(() => { const J = jardin.H.vivo.J; for (let i = 0; i < 40 && J.estado.i < J.estado.n; i++) { jardin.actua('come:' + J.estado.parte); jardin.actua('sigueComida') } return [J.estado.puntos, J.estado.n, !!document.querySelector('#juego .final')] })
  assert(fin[2] && fin[0] === fin[1] && fin[1] >= 5, 'comer: ' + fin); await haz('otraRonda'); n += await imagenes('comer')
  // Fuentes: cada planta con las suyas y ningún enlace roto por escrito.
  await haz('fuentes', 150)
  const g = await di(() => [...document.querySelectorAll('#pagina a[href]')].map((a) => a.getAttribute('href'))); assert(g.length > 132); for (const u of g) assert((/^(https:\/\/|#|\.\.?\/)/.test(u) || fs.existsSync('docs/' + u)), 'enlace raro: ' + u)
  await p.keyboard.press('Escape'); await hasta(() => !jardin.H.abierta)
  // Con el teclado se llega a los botones y siempre se ve dónde estás.
  await p.keyboard.press('Tab'); const foco = await di(() => { const e = document.activeElement, s = getComputedStyle(e); return [e.tagName, s.outlineStyle !== 'none' || s.boxShadow !== 'none'] }); assert(foco[0] !== 'BODY' && foco[1], foco.join(' '))
  // Invento: cada forma, color, aroma y hora deja una visita o explica por qué no llegó nadie.
  await haz('estudia:inventada'); await hasta(() => jardin.modo === 'estudio' && jardin.E.listo)
  const opciones = await di(() => [...document.querySelectorAll('#lamina [data-ir^="inv:"]')].map((b) => b.dataset.ir)); assert(opciones.length >= 12, 'opciones ' + opciones.length)
  for (const o of opciones) { await haz(o); assert(await di(() => document.getElementById('lamina').textContent.length > 200), o) }
  await espera(200); assert.deepEqual(errores, [])
  console.log(`Herbario, 5 experimentos, juegos, fuentes (${g.length} enlaces) y ${n} imágenes OK`)
} finally { await cierra() }

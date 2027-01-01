// Cada control hace lo que dice: arrastrar, tocar, cerrar, regresar e imprimir, con ratón y con el dedo.
import { abre, assert, espera } from './base.mjs'
const cam = () => { const { x, z, az } = jardin.P.cam.meta; return { x, z, az } }, quieta = () => !jardin.P.cam.volando, aviso = () => document.getElementById('aviso').textContent
async function raton() {
  const { p, errores, cierra, haz, hasta, di } = await abre('', { w: 1280, h: 768, q: '?nivel=0', quieto: true })
  try {
    await di(() => jardin.P.termina())
    // Arrastrar mueve el jardín en las vistas generales, y con una planta elegida gira a su alrededor.
    const arrastra = async () => { await hasta(quieta); await espera(250); const a = await di(cam); await p.mouse.move(620, 330); await p.mouse.down(); await p.mouse.move(740, 370, { steps: 8 }); await p.mouse.up(); await espera(80); const b = await di(cam); return [Math.hypot(a.x - b.x, a.z - b.z), Math.abs(a.az - b.az)] }
    for (const o of ['jardin', 'coleccion:selva', 'cenital']) { await haz(o, 150); const [mueve, gira] = await arrastra(); assert(mueve > 2 && gira < 0.01, `arrastrar en «${o}» movió ${mueve.toFixed(1)} m y giró ${gira.toFixed(2)}`) }
    await haz('planta:ceiba', 200); let [mueve, gira] = await arrastra(); assert(mueve < 0.5 && gira > 0.2, `con una planta elegida: ${mueve}, ${gira}`)
    // El botón «Girar al arrastrar» dice la verdad en cada caso.
    await haz('girar', 60); assert.match(await di(aviso), /^Ahora arrastrar gira/); await haz('girar', 60); assert.match(await di(aviso), /Con una planta elegida, gira/)
    await haz('cierra', 100); await haz('jardin', 100); await haz('girar', 60); [mueve, gira] = await arrastra(); assert(mueve < 0.5 && gira > 0.2, 'con «Girar al arrastrar» no gira'); await haz('girar', 60); assert.equal(await di(aviso), 'Ahora arrastrar mueve el jardín')
    // Viendo la luna, arrastrar mira alrededor.
    await haz('cielo', 200); [mueve, gira] = await arrastra(); assert(gira > 0.05, 'viendo al cielo, arrastrar no hace nada'); await haz('jardin', 100)
    // La pestaña elegida se lee también con el ratón encima.
    await haz('estudia:jacaranda.planta'); await hasta(() => jardin.modo === 'estudio' && jardin.E.listo); await p.hover('.laminas [aria-pressed=true]'); await espera(400)
    const [c, f] = await di(() => { const s = getComputedStyle(document.querySelector('.laminas [aria-pressed=true]')); return [s.color, s.backgroundColor] }); assert.notEqual(c, f, 'la pestaña elegida se queda sin letras con el ratón encima')
    // La hoja de trabajo siempre trae la planta adulta, y la pantalla se queda como estaba.
    const hoja = await di(async () => { globalThis.print = () => {}; const e = document.querySelector('[data-perilla=vida]'); e.value = 0.4; e.dispatchEvent(new Event('input', { bubbles: true })); await new Promise((r) => setTimeout(r, 300)); jardin.actua('trabajo'); await new Promise((r) => setTimeout(r, 300)); return [document.querySelectorAll('#impreso .respuestas ol li').length, +e.value, document.querySelectorAll('#impreso .banco span').length] })
    assert(hoja[0] >= 5 && hoja[2] === hoja[0] && Math.abs(hoja[1] - 0.4) < 0.01, 'hoja de trabajo de una planta joven: ' + hoja)
    // Escape sale primero de la lección, y luego de la lámina.
    await haz('leccion:partes.0'); await hasta(() => jardin.H.guion && !jardin.cambiando); await haz('leccion:partes.1'); await hasta(() => !jardin.cambiando && jardin.modo === 'estudio' && jardin.E.listo)
    await p.keyboard.press('Escape'); await espera(200); assert.deepEqual(await di(() => [jardin.H.guion || null, jardin.modo, document.getElementById('paso').offsetHeight]), [null, 'estudio', 0], 'Escape no salió de la lección'); await p.keyboard.press('Escape'); await hasta(() => jardin.modo === 'jardin')
    assert.deepEqual(errores, [])
  } finally { await cierra() }
}
async function dedo() {
  const { p, errores, cierra, haz, hasta, di } = await abre('', { w: 390, h: 844, movil: true, q: '?nivel=0', quieto: true })
  try {
    assert.equal(await di(() => getComputedStyle(document.getElementById('entrada')).pointerEvents), 'none', 'la pantalla de carga atrapa los toques')
    // A todas las colecciones se llega desde la lista, aunque su letrero no quepa.
    const l = await di(() => [...document.querySelectorAll('#irA option')].map((o) => o.value).filter(Boolean)); assert.equal(l.length, 8)
    for (const k of l) { await p.select('#irA', k); await hasta((k) => jardin.M.zona === k && !jardin.P.cam.volando, k); assert.equal(await di(() => document.getElementById('irA').value), '') }
    // El toque que abre una ficha no aprieta también lo que apareció debajo del dedo.
    await haz('coleccion:selva', 100); await hasta(quieta); await espera(300)
    const t = await di(() => { const l = []; for (let y = 500; y < 640; y += 9) for (let x = 30; x < 320; x += 41) if (jardin.P.toca(x, y)?.tipo === 'planta' && document.elementFromPoint(x, y).id === 'lienzo') l.push([x, y]); return l }); let abrio = 0
    for (const [x, y] of t.filter((_, i) => i % Math.ceil(t.length / 7) === 0)) {
      await haz('coleccion:selva', 60); await hasta(quieta); await espera(200); await p.touchscreen.tap(x, y); await espera(450)
      const r = await di(() => [!!jardin.M.ficha, document.getElementById('ficha').classList.contains('alta'), jardin.modo, jardin.cambiando]); abrio += r[0]; assert.deepEqual(r.slice(1), [false, 'jardin', false], `el toque en ${x}, ${y} pasó a la ficha`); await haz('cierra', 60)
    }
    assert(abrio > 1, 'ningún toque abrió una planta')
    // La X de la ficha completa se alcanza y la cierra.
    await haz('planta:cacao', 200); await hasta(quieta); await haz('asa', 600)
    const x = await di(() => { const b = document.querySelector('#ficha [data-ir=cierra]'), r = b.getBoundingClientRect(), X = r.x + r.width / 2, Y = r.y + r.height / 2; return [X, Y, document.getElementById('ficha').classList.contains('alta'), b.contains(document.elementFromPoint(X, Y))] }); assert(x[2] && x[3], 'el menú tapa la X de la ficha')
    await p.touchscreen.tap(x[0], x[1]); await espera(300); assert.deepEqual(await di(() => [!!jardin.M.ficha, jardin.H.abierta || null]), [false, null])
    assert.deepEqual(errores, [])
  } finally { await cierra() }
}
await Promise.all([raton(), dedo()])
console.log('Arrastrar, girar, lista de colecciones, toques, X de la ficha, hoja de trabajo y Escape OK')
process.exit(0)

// Cada control hace lo que dice: arrastrar, tocar, cerrar, regresar e imprimir, con ratón y con el dedo.
import { abre, assert, espera } from './base.mjs'
const cam = () => { const { x, z, az } = jardin.P.cam.meta; return { x, z, az } }, quieta = () => !jardin.P.cam.volando, aviso = () => document.getElementById('aviso').textContent
// Dónde queda la planta elegida en la pantalla, de -1 a 1, y cómo está la cámara.
const planta = () => { const o = jardin.P.sel, C = jardin.P.cam.C, c = jardin.P.cam, v = o ? C.position.clone().set(o.x, o.y + o.alto * 0.5, o.z).project(C) : { x: 9, y: 9 }, k = C.projectionMatrix.elements; return { x: v.x + k[8], y: v.y + k[9], lejos: o ? Math.hypot(C.position.x - o.x, C.position.z - o.z) : 0, sube: C.position.y, cie: c.mirada, fija: c.meta.fija } }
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
    await haz('cielo', 200); [mueve, gira] = await arrastra(); assert(gira > 0.05, 'viendo al cielo, arrastrar no hace nada')
    // Bajar la mirada y regresarla sin soltar la deja como estaba; al alejarse, vuelve al jardín.
    await haz('cielo', 100); await hasta(quieta); await espera(300); const c0 = await di(planta); assert(c0.cie > 0.3, 'el telescopio no mira al cielo')
    await p.mouse.move(620, 200); await p.mouse.down(); await p.mouse.move(620, 420, { steps: 12 }); await p.mouse.move(620, 200, { steps: 12 }); await p.mouse.up(); await espera(1200); const c1 = await di(planta); assert(Math.abs(c1.cie - c0.cie) < 0.08 && Math.abs(c1.sube - c0.sube) < 1.5, `ida y vuelta viendo al cielo: ${JSON.stringify([c0, c1])}`)
    for (let i = 0; i < 7; i++) await haz('menos', 60); await espera(1500); const c2 = await di(planta); assert(c2.cie < 0.01 && c2.sube > 20 && c2.fija < 0.1, `al alejarse del cielo no se ve el jardín: ${JSON.stringify(c2)}`); await haz('jardin', 100)
    // Lo más abajo que llega de lejos: sobre las copas y dentro del terreno, nunca detrás de los cerros ni entre los troncos.
    const baja = await di(async () => { const c = jardin.P.cam, mal = [], cuadro = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); for (const d of [120, 200, 320]) for (let i = 0; i < 6; i++) { const az = i * 1.05; c.pon({ x: 0, z: 14, d, az, inc: -9 }); await cuadro(); const p = c.C.position, e = Math.atan2(p.y, Math.hypot(p.x, p.z - 14)), orilla = d * Math.sin(0.33) / Math.sin(e + 0.33); if (p.y < 20 || Math.abs(Math.sin(az) * orilla) > 210 || Math.abs(14 + Math.cos(az) * orilla) > 210) mal.push([d, az, p.y, orilla].map(Math.round)) } return mal }); assert.deepEqual(baja, [], 'de lejos, la cámara baja de más'); await haz('jardin', 100)
    // La aguja de la rueda endereza la vista sin soltar la planta, aunque sea chica. Vista desde abajo, al alejarse la cámara sube.
    await haz('planta:musgo', 100); await hasta(quieta); await espera(600); await p.click('#giro [data-norte]'); await hasta(quieta); await espera(900); const n = await di(planta); assert(Math.abs(n.x) < 0.1 && Math.abs(n.y) < 0.12 && n.fija > 0.9, `la aguja soltó la planta: ${JSON.stringify(n)}`)
    await haz('planta:ceiba', 100); await hasta(quieta); await p.mouse.move(500, 420); await p.mouse.down(); await p.mouse.move(500, 120, { steps: 10 }); await p.mouse.up(); for (let i = 0; i < 8; i++) await haz('menos', 60); await espera(1500); assert((await di(planta)).sube > 25, 'al alejarse, la cámara se queda entre los troncos')
    // Con la ficha enfocada, las flechas son para leerla.
    await haz('planta:ceiba', 100); await hasta(quieta); await espera(300); await di(() => document.querySelector('#ficha .cuerpo').focus()); const f0 = await di(planta); await p.keyboard.down('ArrowDown'); await espera(450); await p.keyboard.up('ArrowDown'); await espera(300); const f1 = await di(planta); assert(Math.abs(f1.lejos - f0.lejos) < 0.2 && await di(() => document.querySelector('#ficha .cuerpo').scrollTop > 20), 'con la ficha enfocada, las flechas mueven el jardín'); await haz('cierra', 100); await haz('jardin', 100)
    // Las letras, en cambio, siguen girando la vista alrededor de ella.
    { await haz('planta:ceiba', 100); await hasta(quieta); await espera(200); await di(() => document.querySelector('#ficha .cuerpo').focus()); const a = await di(cam); await p.keyboard.down('e'); await espera(400); await p.keyboard.up('e'); await espera(250); const b = await di(cam); assert(Math.abs(b.az - a.az) > 0.1 && (await di(planta)).fija > 0.9, `con la ficha enfocada, «E» no gira: ${a.az}, ${b.az}`) }
    // Acercarse o alejarse a medio vuelo no da un brinco.
    await haz('jardin', 200); await hasta(quieta)
    const brinca = await di(async () => { const c = jardin.P.cam, L = []; c.quieta = false; for (const o of ['menos', 'mas']) { jardin.actua('jardin'); await new Promise((r) => setTimeout(r, 3200)); jardin.actua('planta:ceiba'); let t0 = performance.now(), ya = false, d = c.actual.d, peor = 0, antes = t0; await new Promise((fin) => { const f = (t) => { const q = c.actual.d, dt = Math.max(16, t - antes); peor = Math.max(peor, Math.abs(Math.log(q / d)) * 16 / dt); d = q; antes = t; if (!ya && t - t0 > 2000) { ya = c.volando; jardin.actua(o) } t - t0 < 4200 ? requestAnimationFrame(f) : fin() }; requestAnimationFrame(f) }); L.push([o, ya, +peor.toFixed(3)]) } c.quieta = true; return L })
    for (const [o, ya, peor] of brinca) assert(ya && peor < 0.1, `«${o}» a medio vuelo brinca: ${JSON.stringify(brinca)}`)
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
    const l = await di(() => [...document.querySelectorAll('#irA option')].map((o) => o.value).filter(Boolean)); assert.equal(l.length, 9)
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
    // Aunque se toque el jardín a medio vuelo, la cámara llega a la planta elegida.
    await haz('jardin', 200); await hasta(quieta); await di(() => { jardin.P.cam.quieta = false }); await haz('planta:lavanda', 1100); assert(await di(() => jardin.P.cam.volando), 'el vuelo ya había terminado')
    await p.touchscreen.touchStart(90, 300); for (let i = 1; i <= 6; i++) { await p.touchscreen.touchMove(90 + i * 8, 300 + i * 3); await espera(16) } await p.touchscreen.touchEnd(); await hasta(quieta); await espera(900)
    const v = await di(planta); assert(Math.abs(v.x) < 0.12 && Math.abs(v.y) < 0.15 && v.lejos < 12, `tocar a medio vuelo la deja lejos: ${JSON.stringify(v)}`); await di(() => { jardin.P.cam.quieta = true })
    // Tocar el jardín justo después de cerrar la ficha no lo deja atorado: el segundo arrastre lo mueve.
    await haz('planta:lavanda', 300); await hasta(quieta); await espera(300); await di(() => { jardin.P.cam.quieta = false }); await haz('cierra', 250)
    const jalon = async () => { await p.touchscreen.touchStart(200, 330); for (let i = 1; i <= 8; i++) { await p.touchscreen.touchMove(200 - i * 14, 330); await espera(16) } await p.touchscreen.touchEnd(); await espera(700) }
    await jalon(); const s0 = await di(cam); await jalon(); const s1 = await di(cam), fija = (await di(planta)).fija; assert(fija < 0.01 && Math.hypot(s1.x - s0.x, s1.z - s0.z) > 0.3 && Math.abs(s1.az - s0.az) < 0.01, `tras cerrar la ficha el jardín quedó atorado: ${JSON.stringify([fija, s0, s1])}`)
    await di(() => { jardin.P.cam.quieta = true }); await haz('planta:lavanda', 300); await hasta(quieta)
    // Girar el celular no descompone la ficha: ni con el texto recorrido, ni dentro del estudio.
    const hoja = () => di(() => { const f = document.getElementById('ficha').getBoundingClientRect(), h = document.querySelector('#ficha h1,#ficha h2').getBoundingClientRect(); return [Math.round(f.height), h.top >= f.top && h.bottom <= f.bottom] }), pon = async (w, h) => { await p.setViewport({ width: w, height: h, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }); await espera(500) }
    await pon(844, 390); await di(() => { document.querySelector('#ficha .cuerpo').scrollTop = 300 }); await pon(390, 844); let g = await hoja(); assert(g[0] > 150 && g[0] < 330 && g[1], 'al girar el celular la ficha quedó mal: ' + g)
    await haz('estudia:lavanda.planta'); await hasta(() => jardin.modo === 'estudio' && jardin.E.listo && !jardin.cambiando); await pon(844, 390); await pon(390, 844); await di(() => history.back()); await hasta(() => jardin.modo === 'jardin' && !jardin.cambiando); await espera(500); g = await hoja(); assert(g[0] > 150 && g[0] < 330 && g[1], 'al volver del estudio la ficha quedó mal: ' + g)
    assert.deepEqual(errores, [])
  } finally { await cierra() }
}
await Promise.all([raton(), dedo()])
console.log('Arrastrar, girar, lista de colecciones, toques, X de la ficha, hoja de trabajo, cielo, aguja, vuelos interrumpidos y giros del celular OK')
process.exit(0)

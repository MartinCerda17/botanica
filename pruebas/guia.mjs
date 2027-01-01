// El recorrido completo, haciendo cada cosa con ratón o dedo de verdad: cada paso se cumple al hacerlo, y nunca solo.
//   node pruebas/guia.mjs 0/3    una pantalla; «solo» espera cinco segundos en cada paso sin tocar nada
//   node pruebas/guia.mjs estorba    a medio paso se abre otra cosa encima y hay que poder regresar
//   FOTOS=carpeta node pruebas/guia.mjs 768x1024    otra pantalla, con una foto de cada paso
import { abre, assert, espera } from './base.mjs'
const pide = process.argv[2] || '0/3', [W, H] = pide.split('x').map(Number), MEDIDAS = [[1366, 768], [390, 844], [320, 568]], fotos = process.env.FOTOS
// Cuenta los relojes de menos de medio segundo que siguen corriendo: con la guía cerrada no debe quedar ninguno. El del sonido es más lento.
const relojes = () => { const v = (globalThis.RELOJES = new Set()), a = setInterval, b = clearInterval; globalThis.setInterval = (...x) => { const n = a(...x); if (x[1] < 500) v.add(n); return n }; globalThis.clearInterval = (n) => { v.delete(n); b(n) } }
const lee = () => {
  const t = document.querySelector('.guiaT.ve'), a = document.querySelector('.guiaA.ve'), c = (e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height } }
  return { hecho: jardin.G.hecho, t: t && c(t), titulo: t?.querySelector('h2').textContent, largo: t && t.scrollWidth > t.clientWidth + 1, a: a && !a.matches('.no') && +getComputedStyle(a).opacity > 0.5 ? c(a) : null, w: innerWidth, h: innerHeight }
}
// Lo que hay de verdad en medio del aro, y si de ahí se puede tocar.
const senala = () => {
  const a = document.querySelector('.guiaA.ve'); if (!a || a.matches('.no')) return null
  const r = a.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, e = document.elementFromPoint(x, y), b = e?.closest('button, a, input, select, label, nav, #tira, #lamina')
  return { x, y, que: b ? b.dataset.ir || b.id || b.closest('[id]').id : 'nada: ' + (e?.id || e?.className) }
}
const cruza = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y))
// La tarjeta cabe, no tapa lo que señala, y lo que señala está a la vista.
function revisa(g, de) {
  const e = `${de}: «${g.titulo}»`
  assert(!g.hecho, e + ' ya estaba hecho'); assert(!g.largo, e + ' se desborda')
  assert(g.t.x >= 0 && g.t.y >= 0 && g.t.x + g.t.w <= g.w + 1 && g.t.y + g.t.h <= g.h + 1, e + ' se sale')
  if (!g.a) return assert(['Mueve el jardín'].includes(g.titulo), e + ' no señala nada')
  assert(cruza(g.t, g.a) < g.a.w * g.a.h * 0.12, e + ' tapa lo que señala'); assert(g.a.x >= -8 && g.a.y >= -8 && g.a.x + g.a.w <= g.w + 8 && g.a.y + g.a.h <= g.h + 8, e + ' señala algo que no cabe en la pantalla')
}
async function recorre([w, h]) {
  const de = `${w}×${h}`, movil = w < 1100, { p, di, errores, cierra } = await abre('', { w, h, movil, q: '?nivel=0', guia: true, antes: relojes })
  try {
    const clic = (x, y) => (movil ? p.touchscreen.tap(x, y) : p.mouse.click(x, y))
    // Toca el centro de un botón, si de verdad está a la vista y nada lo tapa.
    const toca = async (q) => {
      await p.waitForFunction((q) => [...document.querySelectorAll(q)].some((e) => { const r = e.getBoundingClientRect(); return r.width && e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)) }), { timeout: 6000 }, q).catch(() => assert(false, `${de}: no se alcanza ${q}`))
      const [x, y] = await di((q) => { for (const e of document.querySelectorAll(q)) { const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2; if (r.width && e.contains(document.elementFromPoint(x, y))) return [x, y] } }, q)
      await clic(x, y)
    }
    const arrastra = async (x, y, X, Y) => {
      if (movil) { await p.touchscreen.touchStart(x, y); for (let i = 1; i <= 8; i++) await p.touchscreen.touchMove(x + ((X - x) * i) / 8, y + ((Y - y) * i) / 8); await p.touchscreen.touchEnd() } else { await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(X, Y, { steps: 8 }); await p.mouse.up() }
    }
    const perilla = async (q, a) => { const c = await di((q) => { const e = [...document.querySelectorAll(q)].find((x) => x.offsetWidth), r = e.getBoundingClientRect(), k = (e.value - e.min) / (e.max - e.min); return { x: r.x + 11 + k * (r.width - 22), y: r.y + r.height / 2, i: r.x + 11, d: r.right - 11 } }, q); await arrastra(c.x, c.y, a < 0 ? c.i : c.x + (c.d - c.x) * a, c.y) }
    // Un punto del jardín sin nada encima; con «suelo», uno donde no hay plantas.
    const libre = (suelo) => di((suelo) => { const l = document.getElementById('lienzo'); for (const y of suelo ? [0.62, 0.68, 0.56, 0.74, 0.5] : [0.45, 0.55, 0.36, 0.62]) for (const x of [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8, 0.12, 0.9]) { const X = innerWidth * x, Y = innerHeight * y; if (document.elementFromPoint(X, Y) !== l || document.elementFromPoint(X - 60, Y) !== l) continue; const o = suelo && jardin.P.toca(X, Y); if (!suelo || (o && o.tipo !== 'planta' && !o.zona?.startsWith?.('lago'))) return [X, Y] } return null }, suelo)
    const HACE = {
      'Mueve el jardín': async () => { const q = await libre(); assert(q, de + ': la tarjeta no deja dónde arrastrar'); await arrastra(q[0], q[1], q[0] - 80, q[1] + 12) },
      'Entra a una colección': async () => { const q = await di(senala); if (q.que === 'irA') await p.select('#irA', 'lago'); else await clic(q.x, q.y) },
      'Haz pasar los meses': () => perilla('#mes', 0.6),
      'Que caiga la noche': async () => { for (let i = 0; i < 2 && (await di(() => jardin.M.hora)) !== 'noche'; i++) { await toca('#mando [data-ir="hora:noche"], #mando [data-ir="luz"]'); await espera(350) } },
      'Camina de noche': async () => { await toca('#mando [data-ir="pie"]'); await p.waitForFunction(() => jardin.P.cam.modo === 'pie' && !jardin.P.cam.volando, { timeout: 8000 }); await espera(500); if (fotos) await p.screenshot({ path: `${fotos}/${w}-4b.png` }); const q = await libre(true); assert(q, de + ': no hay suelo libre para caminar'); await clic(...q) },
      'Abre una planta': async () => { await toca('#tira .mini'); await espera(800); if (fotos) await p.screenshot({ path: `${fotos}/${w}-5b.png` }); const g = await di(lee); assert(g.a && cruza(g.t, g.a) < g.a.w * g.a.h * 0.12, de + ': la tarjeta tapa «Estudiar por dentro»'); await toca('#ficha [data-ir^="estudia:"]') },
      'Hazla crecer': () => perilla('#estudia [data-perilla="vida"]', -1),
      'Desarma la flor': () => toca('#estudia [data-ir="desarma"]'),
      'Hay mucho más': () => toca('#cabeza nav [data-ir="herbario"]'),
    }
    // Al cumplir el paso, la tarjeta deja ver lo que cambió.
    const DEJA = {
      'Haz pasar los meses': async (t) => { const r = await di(() => { const r = document.getElementById('mes').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height } }); assert(cruza(t, r) < 1, de + ': la tarjeta tapa el calendario') },
      'Camina de noche': async (t) => { if (movil) return; const r = await di(() => { const r = document.querySelector('#donde > div').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height } }); assert(cruza(t, r) < 1, de + ': la tarjeta tapa el título') },
      // Tocar una pieza de la flor sube a la vista lo que hace, sin nada encima.
      'Desarma la flor': async () => {
        const L = await di(() => { const l = [], r = document.getElementById('lamina').getBoundingClientRect(), lado = r.right < innerWidth * 0.9, cx = lado ? (r.right + innerWidth) / 2 : innerWidth / 2, cy = innerHeight * (lado ? 0.5 : 0.3); for (let y = 60; y < innerHeight; y += 14) for (let x = 14; x < innerWidth; x += 14) if (document.elementFromPoint(x, y)?.id === 'lienzo') l.push([x, y, Math.hypot(x - cx, y - cy)]); return l.sort((a, b) => a[2] - b[2]) }), elige = () => di(() => !!document.querySelector('.verticilos [aria-pressed="true"]'))
        for (const [x, y] of L.slice(0, 60)) { await clic(x, y); if (await elige()) break }
        assert(await elige(), de + ': ninguna pieza respondió'); await espera(900)
        assert(await di(() => { const r = document.querySelector('.verticilos [aria-pressed="true"] span').getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('.verticilos') }), de + ': no se ve lo que hace la pieza')
        if (fotos) await p.screenshot({ path: `${fotos}/${w}-pieza.png` })
      },
    }
    // La invitación llega sola, no roba el foco y cabe.
    await p.waitForSelector('.guiaI.ve', { timeout: 20000 }); assert(await di(() => document.activeElement === document.body), de + ': la invitación robó el foco')
    const r = await p.$eval('.guiaI', (e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, innerWidth - r.right, innerHeight - r.bottom] }); assert(r.every((x) => x >= 0), de + ': la invitación se sale ' + r)
    const antes = await di(() => RELOJES.size); await toca('.guiaI [data-guia=empieza]')
    const n = await di(() => jardin.G.pasos.length); assert.equal(n, Object.keys(HACE).length, de + ': faltan pasos en la prueba')
    for (let i = 0; i < n; i++) {
      await p.waitForFunction((i) => jardin.G.paso === i && document.querySelector('.guiaT.ve .gVa')?.ariaLabel.startsWith(`Paso ${i + 1} `), { timeout: 12000 }, i); await espera(600)
      const g = await di(lee); assert(g.titulo in HACE, 'paso desconocido: ' + g.titulo); revisa(g, de)
      if (fotos) await p.screenshot({ path: `${fotos}/${w}-${i}.png` })
      await HACE[g.titulo](); await p.waitForFunction(() => jardin.G.hecho, { timeout: 9000 }).catch(() => assert(false, `${de}: «${g.titulo}» no se dio por hecho`))
      await espera(500); const y = await di(lee); assert(y.t.x >= 0 && y.t.y >= 0 && y.t.x + y.t.w <= y.w + 1 && y.t.y + y.t.h <= y.h + 1, `${de}: al cumplir «${g.titulo}» la tarjeta se sale`)
      if (fotos) await p.screenshot({ path: `${fotos}/${w}-${i}h.png` })
      await DEJA[g.titulo]?.(y.t)
      await toca('.guiaT [data-guia=sigue]')
    }
    // Al terminar: el sello, la sala como al llegar y ningún reloj corriendo.
    await p.waitForFunction(() => jardin.G.hoja); if (fotos) { await espera(700); await p.screenshot({ path: `${fotos}/${w}-fin.png` }) }
    assert(await di(() => JSON.parse(localStorage['museo:guia']).sellos.includes('botanica')), de + ': no se guardó el sello')
    await p.keyboard.press('Escape'); await p.waitForFunction(() => !jardin.P.cam.volando); await espera(300)
    assert.deepEqual(await di(() => [jardin.G.capas, location.hash, jardin.modo, jardin.M.hora, jardin.H.abierta || null, jardin.M.ficha || null, jardin.P.cam.modo, Math.round(jardin.P.cam.meta.d), !!document.querySelector('.guiaT.ve, .guiaA.ve, .guiaH[open]')]), [0, '', 'jardin', 'dia', null, null, 'aire', await di(() => ((innerWidth <= 760 && (innerHeight > 550 || innerHeight >= innerWidth)) || innerWidth / innerHeight < 9 / 11 ? 340 : 215)), false], de + ': la sala no quedó como al llegar')
    assert.equal(await di(() => RELOJES.size), antes, de + ': la guía cerrada dejó un reloj corriendo')
    // «Atrás» cierra la hoja y el foco vuelve al botón.
    await toca('#cabeza [data-guia=boton]'); await p.waitForFunction(() => jardin.G.hoja); await espera(150); await p.goBack(); await p.waitForFunction(() => !jardin.G.capas, { timeout: 4000 }); assert.equal(await di(() => document.activeElement.dataset.guia), 'boton', de + ': el foco se perdió')
    assert.deepEqual(errores, [])
  } finally { await cierra() }
}
// Nadie toca nada: ningún paso se cumple solo. Un capítulo por ventana.
async function solo(cap) {
  const { p, di, errores, cierra } = await abre('', { w: 1100, h: 700, q: '?nivel=0' })
  try {
    await di((c) => jardin.G.empieza(c), cap)
    for (let i = 0, n = 9; i < n; i++) {
      const q = await p.waitForFunction((v) => { const t = document.querySelector('.guiaT.ve h2')?.textContent; return t && t !== v ? t : jardin.G.hoja ? 'fin' : null }, { timeout: 12000 }, globalThis['v' + cap] || '').then((x) => x.jsonValue()); if (q === 'fin') break
      globalThis['v' + cap] = q; await espera(5000); assert(!(await di(() => jardin.G.hecho)), `«${q}» se cumplió solo`); await di(() => document.querySelector('.guiaT [data-guia=sigue]').click())
    }
    assert.deepEqual(errores, [])
  } finally { await cierra() }
}
// A medio paso se abre otra cosa encima: el aro señala siempre algo que se puede tocar, y al seguirlo se regresa al paso.
async function estorba(casos) {
  const { p, di, haz, errores, cierra } = await abre('', { w: 390, h: 844, movil: true, q: '?nivel=0', quieto: true })
  try {
    for (const [paso, cosa] of casos) {
      const cap = paso < 3 ? 'jardin' : paso < 6 ? 'tiempo' : 'dentro', llega = (i) => p.waitForFunction((i) => jardin.G.paso === i && document.querySelector('.guiaT.ve .gVa')?.ariaLabel.startsWith(`Paso ${i + 1} `), { timeout: 12000 }, i)
      await di((c) => jardin.G.empieza(c), cap); for (let i = { jardin: 0, tiempo: 2, dentro: 5 }[cap]; i < paso - 1; i++) { await llega(i); await di(() => document.querySelector('.guiaT [data-guia=sigue]').click()) }
      await llega(paso - 1); await espera(300); const quiere = (await di(senala))?.que, ruta = []
      await haz(cosa, 700); await p.waitForFunction(() => !jardin.cambiando); await espera(600)
      for (let q = await di(senala); q?.que !== quiere; q = await di(senala)) { ruta.push(q?.que); assert(q && !q.que.startsWith('nada') && ruta.length < 6, `paso ${paso} con «${cosa}»: el aro no lleva de regreso (${ruta.join(' → ')})`); await p.touchscreen.tap(q.x, q.y); await espera(1000) }
      assert(ruta.length, `paso ${paso} con «${cosa}»: el aro siguió señalando algo tapado`)
    }
    // Al girar el teléfono, lo que señala el aro vuelve a quedar a la vista.
    if (casos[0][0] === 7) {
      await di(() => jardin.G.empieza('dentro')); await espera(900); for (let i = 5; i < 7; i++) { await di(() => document.querySelector('.guiaT [data-guia=sigue]').click()); await espera(2500) }
      const quiere = (await di(senala))?.que; assert(/desarma/i.test(quiere), 'el paso 8 no señala el botón: ' + quiere)
      for (const [width, height] of [[844, 390], [390, 844]]) { await p.setViewport({ width, height, isMobile: true, hasTouch: true }); await espera(1200); assert.equal((await di(senala))?.que, quiere, `al girar a ${width}×${height} el aro perdió el botón`) }
    }
    assert.deepEqual(errores, [])
  } finally { await cierra() }
}
// Quien aprieta «Siguiente» con prisa no deja una lámina abierta detrás del jardín, y quien llegó con un enlace directo sale primero del recorrido.
async function prisa() {
  const { p, di, haz, errores, cierra } = await abre('sauce/planta', { w: 390, h: 844, movil: true, q: '?nivel=0' })
  try {
    await p.waitForFunction(() => jardin.modo === 'estudio' && !jardin.cambiando && history.state?.piso === 1, { timeout: 15000 })
    await di(() => jardin.G.empieza('dentro')); await p.waitForFunction(() => document.querySelector('.guiaT.ve') && history.state?.piso === 0, { timeout: 8000 }); await haz('planta:sauce', 500)
    for (let i = 0; i < 400 && (await di(() => jardin.G.paso)) < 8; i++) { await di(() => document.querySelector('.guiaT [data-guia=sigue]').click()); await espera(90) }
    await espera(2500); assert.deepEqual(await di(() => [jardin.G.paso, jardin.modo, jardin.E.abierto, document.getElementById('estudio').hidden]), [8, 'jardin', false, true], 'quedó una lámina abierta detrás del jardín')
    await p.goBack(); await p.waitForFunction(() => !jardin.G.capas, { timeout: 4000 }); assert.deepEqual(errores, [])
  } finally { await cierra() }
}
// Dos toques seguidos en «Siguiente» avanzan un paso y no dos, y mandar a imprimir con la tarjeta puesta no la deja muda.
async function deprisa() {
  const { p, di, errores, cierra } = await abre('', { w: 390, h: 844, movil: true, q: '?nivel=0' }), sigue = () => di(() => document.querySelector('.guiaT [data-guia=sigue]').click()), lista = (i) => p.waitForFunction((i) => jardin.G.paso === i && !document.querySelector('.guiaT').ariaBusy, { timeout: 12000 }, i)
  try {
    await di(() => jardin.G.empieza('tiempo')); await lista(2); await p.emulateMediaType('print'); await espera(700); await p.emulateMediaType('screen'); await sigue(); await lista(3); await espera(500)
    assert(await di(() => document.querySelector('.guiaA.ve') && !document.querySelector('.guiaA').matches('.no')), 'después de imprimir, el paso siguiente no señala nada')
    await sigue(); await espera(150); await sigue(); await espera(150); await sigue(); await lista(4); await espera(400); assert.equal(await di(() => jardin.G.paso), 4, 'con prisa se saltó un paso')
    await di(() => jardin.G.cierra()); await espera(500); await di(() => jardin.G.empieza('jardin')); await lista(0); await espera(900); const c = await di(() => { const r = document.querySelector('.guiaT [data-guia=sigue]').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2] }); await p.touchscreen.tap(...c); await lista(1); await di(() => { const b = document.querySelector('.guiaT [data-guia=sigue]'); b.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 })) }); await espera(600); assert.equal(await di(() => jardin.G.paso), 1, 'dos toques seguidos se saltaron un paso')
    // Con el foco en la tarjeta, las flechas mueven el jardín.
    await di(() => jardin.G.cierra()); await espera(500); await di(() => jardin.G.empieza('jardin')); await lista(0); await espera(600); assert(await di(() => document.querySelector('.guiaT').contains(document.activeElement)))
    await p.keyboard.down('ArrowRight'); await espera(900); await p.keyboard.up('ArrowRight'); await p.waitForFunction(() => jardin.G.hecho, { timeout: 4000 }).catch(() => assert(false, 'con el foco en la tarjeta, las flechas no mueven el jardín')); assert.deepEqual(errores, [])
  } finally { await cierra() }
}
// Con algo abierto, Escape y «atrás» quitan primero la guía y dejan lo demás.
async function sale() {
  const { p, di, haz, errores, cierra } = await abre('', { w: 390, h: 844, movil: true, q: '?nivel=0', quieto: true })
  try {
    for (const quita of [() => p.keyboard.press('Escape'), () => p.goBack()]) {
      await di(() => jardin.G.empieza('dentro')); await p.waitForFunction(() => jardin.G.paso === 5 && document.querySelector('.guiaT.ve'), { timeout: 12000 }); await haz('planta:jacaranda', 100); await p.waitForFunction(() => history.state?.sala === 2, { timeout: 8000 }); await quita(); await p.waitForFunction(() => !jardin.G.capas, { timeout: 4000 }); await espera(300)
      assert.deepEqual(await di(() => [jardin.G.capas, jardin.M.ficha?.id]), [0, 'jacaranda'], 'al salir de la guía se cerró de más'); await haz('cierra', 100); await p.waitForFunction(() => history.state?.sala === 0, { timeout: 8000 })
    }
    assert.deepEqual(errores, [])
  } finally { await cierra() }
}
// Quien dice «Ahora no» ya no la vuelve a ver, y #guia abre la hoja sin dejar huella en el historial.
async function invita() {
  const { p, di, cierra } = await abre('', { w: 1280, h: 720, q: '?nivel=0', guia: true, quieto: true })
  try {
    await p.waitForSelector('.guiaI.ve', { timeout: 20000 }); await p.click('.guiaI [data-guia=no]'); await espera(300); assert(await di(() => !document.querySelector('.guiaI') && JSON.parse(localStorage['museo:guia']).no === 1))
    // Quien empieza desde la invitación y sale con Escape se queda en el botón «Guía», no en la nada.
    await di(() => localStorage.removeItem('museo:guia')); await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForSelector('.guiaI.ve', { timeout: 30000 }); await p.click('.guiaI [data-guia=empieza]'); await p.waitForSelector('.guiaT.ve'); await espera(600); await p.keyboard.press('Escape'); await espera(400); assert.equal(await di(() => document.activeElement.dataset.guia), 'boton', 'al salir, el foco se perdió'); await di(() => { localStorage['museo:guia'] = '{"sellos":[],"no":1}' })
    await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => globalThis.jardin?.P?.listo, { timeout: 30000 }); await espera(6000); assert(await di(() => !document.querySelector('.guiaI')), 'la invitación volvió a salir')
    await di(() => { location.hash = '#guia' }); await p.waitForFunction(() => jardin.G.hoja, { timeout: 4000 }); assert.equal((await p.$$('.guiaH .gPdf a[download]')).length, 2); await p.keyboard.press('Escape'); await espera(300); assert.equal(await di(() => location.hash + jardin.G.capas), '0')
  } finally { await cierra() }
}
if (pide === 'estorba') {
  await Promise.all([estorba([[1, 'estudia:inventada'], [2, 'herbario'], [3, 'planta:jacaranda']]), estorba([[4, 'estudia:jacaranda.hoja'], [5, 'leccion:partes.1']]), estorba([[7, 'estudia:jacaranda.hoja'], [8, 'estudia:sauce.planta'], [9, 'estudia:jacaranda.flor']]), prisa(), deprisa()])
  console.log('Con otra cosa abierta el aro enseña a regresar · con prisa, al imprimir y con enlace directo OK')
} else if (pide === 'solo') { await Promise.all([...['jardin', 'tiempo', 'dentro'].map(solo), invita(), sale()]); console.log('Ningún paso se cumple solo en cinco segundos · «Ahora no», #guia y salir a medias OK') } else {
  const m = H ? [W, H] : MEDIDAS[+pide[0]]; await recorre(m); console.log(`Nueve pasos ${m[0] < 1100 ? 'con el dedo' : 'con el ratón'} en ${m.join('×')} · invitación, sello, regreso y foco OK`)
}
process.exit(0)

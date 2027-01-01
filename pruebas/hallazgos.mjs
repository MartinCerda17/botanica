// Lo que alguien encontró a ojo: cada falla que se corrigió deja aquí su prueba.
//   node pruebas/hallazgos.mjs celular|compu     FOTOS=carpeta guarda lo que se ve
import { abre, assert, espera } from './base.mjs'
const parte = process.argv[2] || 'celular', movil = parte === 'celular', { p, errores, cierra, di, haz, hasta } = await abre('', { w: movil ? 390 : 1366, h: movil ? 844 : 768, movil, q: movil ? '?nivel=0&mallas' : '?nivel=0', quieto: true })
const foto = async (n) => process.env.FOTOS && p.screenshot({ path: `${process.env.FOTOS}/${parte}-${n}.png` }), tam = (w, h) => p.setViewport({ width: w, height: h, isMobile: movil, hasTouch: movil, deviceScaleFactor: 1 })
try {
  // Al abrir una planta del invernadero, se ve la planta y no la mesa. Y la mesa no desaparece bajo las macetas.
  for (const id of await di(() => jardin.plantas.filter((x) => x.col === 'raras').map((x) => x.id))) {
    await haz('planta:' + id, 900)
    const r = await di(() => { const o = jardin.P.sel, C = jardin.P.cam.C, v = C.position.clone().set(o.x, o.y + o.alto * 0.5, o.z).project(C), f = document.getElementById('ficha').getBoundingClientRect(), m = [...jardin.P.grupos.values()].find((g) => g.id === 'invernadero'); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight, alto: f.top, ancho: innerWidth, mesa: m.ve[0] } })
    await foto('vivero-' + id)
    assert(r.y > 60 && r.y < (movil ? r.alto : 700) && r.x > 20 && r.x < r.ancho - 20, `${id} queda fuera de la pantalla: ${JSON.stringify(r)}`)
    // Si la planta anterior la había quitado, regresa poco a poco.
    if (r.mesa < 0.9 && !['welwitschia', 'titan'].includes(id)) await hasta(() => [...jardin.P.grupos.values()].find((g) => g.id === 'invernadero').ve[0] > 0.9).catch(() => assert.fail(`la mesa desapareció bajo ${id}`))
  }
  // Volver del estudio con otra planta lleva hasta ella.
  await haz('planta:saguaro', 500); await haz('estudia:saguaro.planta'); await hasta(() => jardin.E?.listo && !jardin.cambiando)
  await haz('estudia:arce.planta'); await hasta(() => jardin.E?.id === 'arce' && jardin.E.listo); await haz('vuelve', 900)
  assert(await di(() => { const c = jardin.P.cam.actual, o = jardin.P.sel; return Math.hypot(c.x - o.x, c.z - o.z) < 4 && jardin.M.ficha.id === 'arce' }), 'la ficha dice arce y la cámara está en otro lado')
  if (movil) {
    // Con una planta elegida, subir y bajar el dedo no la saca de su lugar ni manda la vista al cielo. Y la ficha se abre chica.
    await haz('planta:aguacate', 900)
    const mira = () => di(() => { const o = jardin.P.sel, C = jardin.P.cam.C, v = C.position.clone().set(o.x, o.y + o.alto * 0.5, o.z).project(C); return { y: (1 - v.y) / 2 * innerHeight, x: (v.x + 1) / 2 * innerWidth, ficha: document.getElementById('ficha').getBoundingClientRect().top, cabeza: document.getElementById('cabeza').getBoundingClientRect().bottom, alto: innerHeight } })
    const q0 = await mira(); assert(q0.ficha > q0.alto * 0.62, `la ficha tapa de más: empieza en ${q0.ficha}`); assert(Math.abs(q0.y - (q0.ficha + q0.cabeza) / 2) < 24, 'la planta no queda al centro de lo que se ve')
    for (const [a, b] of [[460, 180], [460, 180], [180, 460], [180, 460], [460, 180]]) { await p.touchscreen.touchStart(60, a); for (let i = 1; i <= 8; i++) { await p.touchscreen.touchMove(60, a + (b - a) * i / 8); await espera(16) } await p.touchscreen.touchEnd(); await espera(250); const q = await mira(); assert(Math.hypot(q.x - q0.x, q.y - q0.y) < 12, `la planta se fue de su lugar: ${JSON.stringify(q)}`) }
    // La hoja se jala hacia arriba para leer y hacia abajo para volver a ver.
    const jala = async (a, b) => { await p.touchscreen.touchStart(195, a); for (let i = 1; i <= 8; i++) { await p.touchscreen.touchMove(195, a + (b - a) * i / 8); await espera(16) } await p.touchscreen.touchEnd(); await espera(600); return di(() => [document.getElementById('ficha').classList.contains('alta'), !!jardin.M.ficha]) }
    assert.deepEqual(await jala(q0.ficha + 70, q0.ficha - 120), [true, true], 'la ficha no creció'); assert.deepEqual(await jala((await mira()).ficha + 14, q0.ficha - 10), [false, true], 'la ficha no se hizo chica')
    // Los tres botones de la ficha chica caben en un renglón en los celulares más comunes, también mientras suena la voz.
    for (const w of [360, 375, 390]) { await tam(w, 740); await haz('planta:aguacate', 400); const l = await di(() => { const b = [...document.querySelectorAll('#ficha .acciones .accion:not(.mas)')].filter((x) => x.offsetWidth > 2), alto = () => new Set(b.map((x) => Math.round(x.getBoundingClientRect().top))).size, a = alto(), v = document.querySelector('#ficha .vozT'), t = v?.textContent; if (v) v.textContent = 'Detener'; const c = alto(); if (v) v.textContent = t; return [b.length, a, c, !!v] }); assert.deepEqual(l, [3, 1, 1, true], `a ${w} px los botones de la ficha no caben en un renglón`) }
    // En el calendario se marca el mes que se toca.
    for (const w of [320, 390]) {
      await tam(w, 700); await haz('planta:jacaranda', 500); await haz('asa', 500)
      await di(() => document.querySelector('.calendario').scrollIntoView({ block: 'center' })); await espera(300)
      const L = await di(() => [...document.querySelectorAll('.calendario .cab button')].map((b) => { const q = b.getBoundingClientRect(); return [q.left + 2, q.left + q.width / 2, q.right - 2].map((x) => [...document.querySelectorAll('.calendario .cab button')].indexOf(document.elementFromPoint(x, q.top + q.height / 2)?.closest('button'))) }))
      assert.equal(L.length, 12); L.forEach((l, i) => assert.deepEqual(l, [i, i, i], `a ${w} px, el mes ${i + 1} toca ${l}`)); await foto('calendario-' + w)
    }
    // Ningún fruto se queda sin luz: una cara sin dirección sale negra y con resplandor.
    const nulas = await di(() => { const m = []; for (const g of jardin.P.grupos.values()) { if (g.E.falta) for (const _ of g.E.afina()); } for (const g of jardin.P.grupos.values()) for (const q of g.E.partes) for (const k of ['fruto', 'follaje', 'solido', 'madera', 'flor']) { const N = (q[k]?.g || q[k]?.geometry)?.attributes?.normal; if (!N) continue; let n = 0; for (let i = 0; i < N.count; i++) if (Math.hypot(N.getX(i), N.getY(i), N.getZ(i)) < 1e-3) n++; if (n) m.push(`${g.id} ${k} ${q.l}: ${n}`) } return m })
    assert.deepEqual(nulas, [], 'caras sin luz')
    // Con el celular acostado, cada perilla del laboratorio se mueve viendo el dibujo completo.
    for (const [w, h] of [[568, 320], [667, 375], [740, 360], [844, 390]]) {
      await tam(w, h)
      for (const [k, ids] of [['azucar', ['p-luz', 'p-agua', 'p-aire']], ['angulo', []]]) {
        await haz('laboratorio:' + k, 200)
        for (const id of ids) {
          const r = await di((id) => { const e = document.getElementById(id), D = document.getElementById('pagina'); e.scrollIntoView({ block: 'center', behavior: 'instant' }); const a = e.getBoundingClientRect(), c = document.getElementById('escena').getBoundingClientRect(); return { libre: document.elementFromPoint(a.left + a.width / 2, a.top + a.height / 2) === e, se: Math.min(c.bottom, innerHeight) - Math.max(c.top, D.getBoundingClientRect().top), alto: c.height } }, id)
          assert(r.libre && r.se > r.alto * 0.94, `${w}×${h} ${k} ${id}: ${JSON.stringify(r)}`)
        }
        await foto(`${k}-${w}`)
      }
    }
    // El Herbario recuerda la planta que se tocó.
    await tam(390, 844); await haz('herbario', 200)
    await di(() => document.querySelectorAll('.pliego')[70].scrollIntoView({ block: 'center', behavior: 'instant' })); await espera(300)
    const cual = await di(() => { const b = [...document.querySelectorAll('.pliego')].find((b) => { const r = b.getBoundingClientRect(); return r.top > 200 && r.bottom < innerHeight }); b.click(); return b.dataset.ir }); await espera(700)
    await haz('herbario', 500)
    assert(await di((k) => { const r = document.querySelector(`.pliego[data-ir="${k}"]`).getBoundingClientRect(); return r.top > 0 && r.bottom < innerHeight }, cual), 'el Herbario no volvió a ' + cual); await foto('herbario')
    // A 320 px no se corta nada.
    await tam(320, 568); await haz('orden:linaje', 300)
    assert.deepEqual(await di(() => [...document.querySelectorAll('.pliego b, .pliego em, .rama h2')].filter((e) => e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > innerWidth).map((e) => e.textContent)), [], 'nombres cortados'); assert(await di(() => document.getElementById('pagina').scrollWidth <= innerWidth), 'el Herbario se desborda'); await foto('parentesco')
    for (const c of ['partes', 'fruto', 'estaciones', 'comida', 'desierto', 'sinflor']) {
      await haz('leccion:' + c, 250); const n = await di(() => document.querySelectorAll('.avance i').length); assert(n > 2, 'no abre la clase ' + c); await haz(`leccion:${c}.${n - 1}`, 500)
      const mal = await di(() => [...document.querySelectorAll('#paso .mueve button')].map((b) => b.getBoundingClientRect()).filter((r) => r.width < 40 || r.right > innerWidth || r.left < 0).length); if (c === 'partes') await foto('clase-fin'); assert.equal(mal, 0, 'botones cortados en la clase ' + c); await haz('saleClase', 200)
    }
    // La primera clase pide señalar frutos: el jitomate los trae.
    await tam(390, 844); await haz('leccion:partes'); await hasta(() => jardin.E?.listo && jardin.E.id === 'jitomate'); await espera(900); await foto('clase-jitomate')
    assert(await di(() => Math.round(jardin.P.destino - 0.5) === 7), 'la clase no abre en agosto')
  } else {
    // Al elegir un árbol desde lejos, ni él ni los de su especie faltan en ningún cuadro. Cada uno usa la misma cuenta que el sombreador.
    const faltan = await di(async () => {
      const P = jardin.P, mal = [], ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a || 1e-9))); return t * t * (3 - 2 * t) }
      const peor = (g) => { let n = 0; const C = P.cam.C.position, lupa = P.lupa?.() ?? 1; for (const k of g.sale) k.esta = new Map(); for (const k of g.sale) for (let j = 0; j < k.n; j++) k.esta.set(k.ind.array[j * 4 + 2], 1)
        for (let i = 0; i < g.n; i++) { let a = -1; for (const k of g.sale) if (k.esta.has(i)) { const m = k.mallas[0].material.uniforms, t = m.tramo.value, d = Math.hypot(g.x[i] - C.x, g.y[i] - C.y, g.z[i] - C.z) * lupa / g.t[i] * (m.solo.value.x === i ? m.solo.value.y : 1); a = Math.max(a, (t.y > 0 ? ss(t.x, (t.x + t.y) / 2, d) : 1) * (k.l === 3 ? 1 : 1 - ss((t.z + t.w) / 2, t.w, d))) } if (a >= 0 && a < 0.5) n++ } return n }
      for (const id of ['jacaranda', 'pino', 'palma', 'encino']) { jardin.actua('jardin'); await new Promise((r) => setTimeout(r, 250)); P.cam.pon({ x: 0, z: 14, d: 120 }); await new Promise((r) => setTimeout(r, 250)); P.cam.quieta = false; jardin.actua('planta:' + id); const g = P.sel.g; let n = 0; for (let c = 0; c < 60; c++) { await new Promise((r) => requestAnimationFrame(r)); n = Math.max(n, peor(g)) } P.cam.quieta = true; if (n) mal.push(id + ' ' + n) }
      return mal
    })
    assert.deepEqual(faltan, [], 'al elegirla desaparecen plantas')
    // Cada letrero nombra algo que se ve: ni plantas que se apartaron ni las que tapa un tronco.
    await haz('coleccion:lago', 1200); await foto('lago')
    const sin = await di(() => [...document.querySelectorAll('.rotulo')].filter((e) => e.checkVisibility({ opacityProperty: true }) && e.getBoundingClientRect().width).map((e) => e.textContent.trim())); assert(!sin.includes('Ahuehuete') || await di(() => jardin.P.cercano('ahuehuete', jardin.P.cam.actual.x, jardin.P.cam.actual.z, 60)), 'letrero de un árbol apartado')
    // La brújula no tapa nombres.
    for (const c of ['mundo', 'lago', 'flores', 'raras']) { await haz('coleccion:' + c, 1100); assert.equal(await di(() => { const g = document.getElementById('giro').getBoundingClientRect(); return [...document.querySelectorAll('.rotulo')].filter((e) => { const r = e.getBoundingClientRect(); return +getComputedStyle(e).opacity > 0.5 && r.width && r.left < g.right && r.right > g.left && r.top < g.bottom && r.bottom > g.top }).length }), 0, 'la brújula tapa un nombre en ' + c); await foto('brujula-' + c) }
    for (const [id, l] of [['cana', 'planta'], ['drago', 'planta'], ['agave-azul', 'planta'], ['welwitschia', 'planta'], ['cirio', 'planta'], ['nepenthes', 'planta'], ['margarita', 'flor'], ['aile', 'flor'], ['pensamiento', 'flor'], ['sarracenia', 'flor'], ['biznaga-dorada', 'fruto']]) { await haz(`estudia:${id}.${l}`); await hasta((id, l) => jardin.E?.listo && jardin.E.id === id && jardin.E.lamina === l, id, l); await espera(300); await foto(`lamina-${id}`) }
    assert(await di(() => jardin.E.id === 'biznaga-dorada'))
    // Si la tarjeta de video se reinicia, la sala se vuelve a cargar en el mismo lugar.
    await haz('vuelve', 400); const carga = p.waitForNavigation({ timeout: 15000 })
    await di(() => { const x = document.getElementById('lienzo').getContext('webgl2').getExtension('WEBGL_lose_context'); x.loseContext(); setTimeout(() => x.restoreContext(), 300) }); await carga
    await hasta(() => globalThis.jardin?.M?.ficha?.id === 'biznaga-dorada')
  }
  assert.deepEqual(errores.filter((e) => !/CONTEXT_LOST|Context Lost/i.test(e)), [])
  console.log(movil ? 'Invernadero, calendario, frutos, laboratorio acostado, Herbario y clases OK' : 'Invernadero, letreros, brújula y reinicio de la tarjeta OK')
} finally { await cierra() }

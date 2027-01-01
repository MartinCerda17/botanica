// El jardín responde: elegir, buscar con el dedo, cambiar de mes y de hora, caminar y pasear.
import { abre, assert, espera } from './base.mjs'
const { p, errores, cierra, haz, toca, hasta, di } = await abre('', { w: 1280, h: 768 })
try {
  await di(() => jardin.P.termina())
  assert.equal(await di(() => jardin.plantas.length), 132)
  // Tocar el dibujo abre la ficha de lo que se ve ahí, aunque ya haya otra planta elegida.
  await haz('mes:7', 100)
  await hasta(() => Math.abs(jardin.P.mes - 7.5) < 0.05)
  await haz('planta:arce'); await hasta(() => jardin.M.ficha?.id === 'arce')
  await haz('mira:girasol', 100)
  await hasta(() => !jardin.P.cam.volando)
  const [x, y] = await di(() => { const e = jardin.P.ejemplar('girasol'), q = jardin.P.pantalla(e.x, jardin.P.altura(e.x, e.z) + e.alto * 0.6, e.z); return [q.x, q.y] })
  await p.mouse.click(x, y)
  await hasta(() => jardin.M.ficha)
  assert.equal(await di(() => jardin.M.ficha.id), 'girasol')
  assert.match(await di(() => document.getElementById('ficha').textContent), /Helianthus/)
  await hasta(() => location.hash === '#girasol')
  // Al meter otra planta se mueve la cámara; al cerrar vuelve el jardín completo.
  await haz('planta:ceiba'); await hasta(() => jardin.M.ficha?.id === 'ceiba')
  await haz('cierra'); await hasta(() => !jardin.M.ficha)
  // El calendario mueve las flores de verdad.
  const mancha = (mes) => di(async (m) => { jardin.actua('mes:' + m); for (let i = 0; i < 80 && Math.abs(jardin.P.mes - m - 0.5) > 0.05; i++) await new Promise((r) => setTimeout(r, 50)); return document.getElementById('mesAhora')?.textContent || document.getElementById('muelle').textContent }, mes)
  const enero = await mancha(0), abril = await mancha(3)
  assert.notEqual(enero, abril)
  await toca('hora:noche', 1100); assert(await di(() => document.body.classList.contains('noche')))
  // De noche se mira hacia arriba, con la luna dentro del cuadro; la rueda gira y la aguja devuelve la vista normal.
  await toca('cielo', 3600)
  const alza = await di(() => { const v = jardin.P.cam.C.matrixWorldInverse.elements, y = -jardin.P.cam.C.matrixWorld.elements[9]; return [y, v.length] })
  assert(alza[0] > -0.05, 'la cámara no mira hacia arriba: ' + alza[0].toFixed(2))
  const rumbo = () => di(() => jardin.P.cam.actual.az), r0 = await rumbo(), g = await p.evaluate(() => { const c = document.querySelector('#giro .derecha').getBoundingClientRect(); return [c.x + c.width / 2, c.y + c.height / 2] })
  await p.mouse.move(...g); await p.mouse.down(); await espera(600); await p.mouse.up(); assert(Math.abs((await rumbo()) - r0) > 0.2, 'la rueda no giró')
  await p.evaluate(() => document.querySelector('[data-norte]').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })))
  await hasta(() => Math.abs(jardin.P.cam.actual.az) < 0.02).catch(() => assert(false, 'no volvió a la vista normal'))
  await toca('girar'); assert(await di(() => jardin.P.cam.gira)); await toca('girar')
  await toca('hora:dia', 1100)
  // El maíz es semilla hasta abril y desde mayo crece de tamaño, con sus hojas: nunca una vara pelona.
  const milpa = async (mes) => { await mancha(mes); return di(async () => { await new Promise((r) => setTimeout(r, 120)); const g = jardin.P.grupos.get('maiz'); return [g.t[0] / g.adulta.t[0], g.crece[0], g.sale.reduce((s, k) => s + k.n, 0)] }) }
  await haz('mira:maiz'); await hasta(() => !jardin.P.cam.volando)
  const anio = {}; for (const m of [3, 4, 5, 7, 11]) anio[m] = await milpa(m)
  assert.deepEqual(anio[3], [0, 0, 0], 'en abril todavía es semilla: ' + anio[3])
  for (const [m, de, a] of [[4, 0.1, 0.35], [5, 0.5, 0.95], [7, 0.99, 1.01], [11, 0.95, 1.01]]) assert(anio[m][0] > de && anio[m][0] < a && anio[m][1] === 1 && anio[m][2] > 0, `maíz en el mes ${m + 1}: ${anio[m]}`)
  // El cempasúchil se seca de tamaño a fin de diciembre: no desaparece de golpe en enero.
  const seca = await di(async () => { const g = jardin.P.grupos.get('cempasuchil'), l = []; for (const t of [11.5, 11.7, 11.8, 11.9, 0.01]) { jardin.P.pon(t, true); await new Promise((r) => setTimeout(r, 120)); l.push(+(g.t[0] / g.adulta.t[0]).toFixed(2)) } return l })
  assert(seca[0] > 0.99 && seca[4] === 0 && seca.every((x, i) => !i || (x < seca[i - 1] && seca[i - 1] - x < 0.45)), 'el cempasúchil se seca así: ' + seca)
  // Al elegir una planta que todavía es semilla, los meses avanzan hasta su flor y se ve crecer.
  await milpa(3); await haz('planta:maiz', 60)
  assert.match(await di(() => document.getElementById('aviso').textContent), /^En abril es semilla/)
  await hasta(() => !jardin.M.anda && Math.abs(jardin.P.mes - 7.5) < 0.05)
  assert.equal(await di(() => document.querySelector('#ficha .estado').textContent.includes('En flor')), true)
  await haz('cierra')
  // Caminar, regresar con Escape y pasar el año completo.
  await haz('pie', 300); await hasta(() => jardin.P.cam.modo === 'pie')
  await p.keyboard.press('Escape'); await hasta(() => jardin.P.cam.modo !== 'pie')
  const antes = await di(() => jardin.P.mes); await haz('anio', 900); assert.notEqual(await di(() => jardin.P.mes), antes)
  await haz('anio', 100); assert(!(await di(() => jardin.M.anda)))
  await haz('paseo', 900); assert(await di(() => jardin.M.tour)); await hasta(() => jardin.M.ficha)
  await p.keyboard.press('Escape'); assert(!(await di(() => jardin.M.tour)))
  // El botón de regresar del navegador sale de la lámina, no de la sala.
  await haz('planta:arce', 200); await haz('estudia:arce.hoja'); await hasta(() => jardin.modo === 'estudio' && jardin.E.listo)
  // En el Estudio, el maíz a medio crecer también es chico, con todas sus hojas y ninguna bajo la tierra.
  await haz('estudia:maiz.planta'); await hasta(() => jardin.E.id === 'maiz' && jardin.E.lamina === 'planta' && jardin.E.listo)
  const [hojas, suelo] = await di(() => { const E = jardin.E; E.L.perillas.vida(0.5); for (let i = 0; i < 60; i++) E.anima(0.05); let o; E.L.G.traverse((x) => { if (x.userData.parte === 'follaje') o = x }); const y = o.geometry.attributes.position; let m = 9; for (let i = 0; i < y.count; i++) m = Math.min(m, y.getY(i)); return [o.userData.ind.getY(0), o.position.y + m * o.scale.y] })
  assert(hojas === 1 && suelo >= 0, `maíz joven en el Estudio: hojas ${hojas}, la más baja a ${suelo}`)
  await p.goBack({ waitUntil: 'domcontentloaded' }).catch(() => {}); await hasta(() => jardin.modo === 'jardin')
  // Con otra hoja encima el jardín no gasta batería.
  await haz('herbario', 200)
  const quieto = await di(async () => { const r = jardin.P.anima; let n = 0; jardin.P.anima = (d) => { n++; return r(d) }; await new Promise((q) => setTimeout(q, 400)); jardin.P.anima = r; return n })
  assert.equal(quieto, 0)
  await p.keyboard.press('Escape'); await hasta(() => !jardin.H.abierta)
  for (const c of ['lago', 'selva', 'desierto', 'huerto']) await haz('coleccion:' + c, 250)
  await espera(300)
  assert.deepEqual(errores, [])
  console.log('Elegir, tocar, meses, noche, caminar, año, paseo y regresar OK')
} finally { await cierra() }

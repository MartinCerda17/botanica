// El jardín responde: elegir, buscar con el dedo, cambiar de mes y de hora, caminar y pasear.
import { abre, assert, espera } from './base.mjs'
const { p, errores, cierra, haz, toca, hasta, di } = await abre('', { w: 1280, h: 768 })
try {
  await di(() => jardin.P.termina())
  assert.equal(await di(() => jardin.plantas.length), 58)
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
  await toca('hora:dia', 1100)
  // Caminar, regresar con Escape y pasar el año completo.
  await haz('pie', 300); await hasta(() => jardin.P.cam.modo === 'pie')
  await p.keyboard.press('Escape'); await hasta(() => jardin.P.cam.modo !== 'pie')
  const antes = await di(() => jardin.P.mes); await haz('anio', 900); assert.notEqual(await di(() => jardin.P.mes), antes)
  await haz('anio', 100); assert(!(await di(() => jardin.M.anda)))
  await haz('paseo', 900); assert(await di(() => jardin.M.tour)); await hasta(() => jardin.M.ficha)
  await p.keyboard.press('Escape'); assert(!(await di(() => jardin.M.tour)))
  // El botón de regresar del navegador sale de la lámina, no de la sala.
  await haz('planta:arce', 200); await haz('estudia:arce.hoja'); await hasta(() => jardin.modo === 'estudio' && jardin.E.listo)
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

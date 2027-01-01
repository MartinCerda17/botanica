// De 320 a 1920 px: nada se encima, nada se sale, los botones se alcanzan con el dedo y la página no se recorre de lado.
import { abre, assert, espera } from './base.mjs'
const grupos = [[[320, 568], [375, 667], [390, 844]], [[568, 320], [667, 375], [740, 360], [844, 390], [768, 1024], [1024, 768]], [[1280, 720], [1366, 768], [1920, 1080]]]
const mide = () => {
  const ve = (e) => e && e.offsetWidth && getComputedStyle(e).visibility !== 'hidden' && +getComputedStyle(e).opacity > 0.1, c = (s) => { const e = document.querySelector(s); return ve(e) ? e.getBoundingClientRect() : null }
  const choca = (a, b) => a && b && a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1
  const mal = [['#cabeza .marca', '#cabeza nav'], ['#cabeza nav', '#cabeza .ajustes'], ['#cabeza nav', '#donde'], ['#mando', '#muelle'], ['#mando', '#cabeza .ajustes'], ['#mando', '#cabeza nav'], ['#ficha', '#cabeza nav'], ['#mando', '#ficha'], ['#donde', '#ficha'], ['#donde', '#mando'], ['#aviso', '#mando'], ['#aviso', '#muelle'], ['#irA', '#mando'], ['#irA', '#muelle'], ['#irA', '#cabeza'], ['#lamina', '#cabeza nav'], ['#paso', '#cabeza nav']].filter((q) => choca(...q.map(c)))
  const w = innerWidth, h = innerHeight, b = [...document.querySelectorAll('#cabeza a,#cabeza button,#donde select,#mando button,#ficha .tope button,#lamina button,#paso button,#lupa button')].filter((x) => ve(x) && !x.closest('[inert]'))
  const fuera = b.filter((x) => { const r = x.getBoundingClientRect(), caja = x.closest('#lamina,#ficha'); return r.left < -1 || r.right > w + 1 || (!caja && (r.top < -1 || r.bottom > h + 1)) }).map((x) => x.dataset.ir || x.textContent.slice(0, 20))
  const tapados = []
  // El blanco real: se toca a 19 px del centro (11 con ratón) y debe responder el mismo botón.
  const m = matchMedia('(pointer: coarse)').matches ? 18.5 : 11, chicos = b.filter((x) => {
    const r = x.getBoundingClientRect(), X = r.left + r.width / 2, Y = r.top + r.height / 2, da = (a, c) => document.elementFromPoint(X + a, Y + c)?.closest('button,a,select') === x
    // Un botón escondido más abajo en su panel se alcanza al recorrerlo; uno tapado por otra pieza, no.
    if (!da(0, 0)) { const caja = x.closest('#lamina,#ficha')?.getBoundingClientRect(); if (Y > 0 && Y < h && X > 0 && X < w && (!caja || (Y > caja.top && Y < caja.bottom - 40))) tapados.push(x.dataset.ir || x.textContent.slice(0, 20)); return false }
    return ![[0, -m], [0, m], [-m, 0], [m, 0]].every(([a, c]) => da(a, c))
  }).map((x) => (x.dataset.ir || x.textContent.slice(0, 20)) + ' ' + Math.round(x.getBoundingClientRect().height))
  const nav = c('#cabeza nav'); if (nav) for (const x of document.querySelectorAll('#cabeza nav button')) if (x.getBoundingClientRect().right > nav.right - 1) fuera.push('menú: ' + x.textContent)
  const fila = c('#lamina .laminas'); if (fila) for (const x of document.querySelectorAll('#lamina .laminas button')) if (x.getBoundingClientRect().right > fila.right + 1) fuera.push('parte: ' + x.textContent)
  const pg = document.getElementById('pagina')
  return { mal: mal.map((x) => x.join(' con ')), fuera: [...new Set(fuera)], chicos: [...new Set(chicos)], tapados: [...new Set(tapados)], ancho: Math.max(document.documentElement.scrollWidth - w, pg.open ? pg.scrollWidth - pg.clientWidth : 0) }
}
const vistas = [['jardin', []], ['ficha', ['planta:jacaranda']], ['estudio', ['estudia:jacaranda.flor']], ['clase', ['leccion:partes.1']], ['herbario', ['saleClase', 'vuelve', 'herbario']], ['fabrica', ['laboratorio:azucar']], ['detective', ['laboratorio:hojas']]]
const quejas = []
await Promise.all(grupos.map(async (g) => {
  // Teléfonos y tabletas se tocan con el dedo; en computadora hay ratón.
  const movil = g !== grupos[2], { p, errores, cierra, haz, di, hasta } = await abre('', { w: g[0][0], h: g[0][1], movil, q: '?nivel=0', quieto: true })
  try {
    for (const [n, orden] of vistas) {
      for (const o of orden) { await haz(o); if (/^(estudia|leccion)/.test(o)) await hasta(() => !jardin.cambiando && jardin.E?.listo); await espera(120) }
      for (const [w, h] of g) {
        await p.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: movil, hasTouch: movil }); await espera(260)
        // El aviso dura unos segundos: se deja puesto, con su texto más largo, para medirlo también.
        if (n === 'jardin') { await di(() => { const a = document.getElementById('aviso'); a.textContent = 'Mueve los meses o toca una colección para entrar'; a.classList.add('ve') }); await espera(400) }
        const r = await di(mide)
        if (n === 'jardin') await di(() => document.getElementById('aviso').classList.remove('ve'))
        if (process.env.FOTOS) await p.screenshot({ path: `${process.env.FOTOS}/${n}-${w}.png` })
        if (r.mal.length || r.fuera.length || r.chicos.length || r.tapados.length || r.ancho > 0) quejas.push(`${n} ${w}×${h} ${JSON.stringify(r)}`)
      }
    }
    assert.deepEqual(errores, [])
  } finally { await cierra() }
}))
console.log(quejas.length ? quejas.join('\n') : grupos.flat().map((x) => x.join('×')).join(', ') + ' OK')
assert.equal(quejas.length, 0)

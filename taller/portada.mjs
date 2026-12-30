// Portada del jardín: docs/jardin.jpg (1200×630), para el museo y para cuando se comparte el enlace.
import { abre } from '../pruebas/base.mjs'
const vista = JSON.parse(process.argv[2] || '{"x":-14,"z":4,"d":62,"az":0.35,"inc":-0.62}'), mes = +(process.argv[3] || 2), sale = process.argv[4] || 'docs/jardin.jpg'
const s = await abre('mes/' + (mes + 1), { w: 1200, h: 630, dpr: 2, q: '?nivel=2' })
await s.di(() => jardin.P.termina())
await s.di((v) => jardin.P.cam.pon({ alza: 0, fija: 0, ...v }), vista)
await s.di(() => { document.body.classList.add('limpio'); document.getElementById('vuelve').hidden = true; document.getElementById('aviso').style.display = 'none'; jardin.M.quita?.() })
await new Promise((r) => setTimeout(r, 2500))
const png = await s.p.screenshot({ type: 'png' })
// Se reduce a la mitad en el navegador: queda más nítida que capturada a su tamaño.
const jpg = await s.di(async (b) => { const i = new Image(); i.src = 'data:image/png;base64,' + b; await i.decode(); const c = document.createElement('canvas'); c.width = 1200; c.height = 630; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, 1200, 630); return c.toDataURL('image/jpeg', 0.84).split(',')[1] }, Buffer.from(png).toString('base64'))
const fs = await import('node:fs'); fs.writeFileSync(sale, Buffer.from(jpg, 'base64'))
console.log(sale, Math.round(jpg.length * 0.75 / 1000), 'kB'); await s.cierra(); process.exit(0)

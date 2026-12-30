// Hoja de trabajo para imprimir: el dibujo con números, renglones para contestar y, aparte, las respuestas.
import { baraja, esc, museo } from './ui.js'
export function hojaDeTrabajo({ p, img, w, h, puntos, que }) {
  document.getElementById('impreso')?.remove()
  const e = document.createElement('section'), linea = '<i class="linea"></i>'
  e.id = 'impreso'
  const lamina = `<figure style="aspect-ratio:${w}/${h}"><img src="${img}" alt=""><svg viewBox="0 0 ${w} ${h}">${puntos.map((q) => `<path d="M${q.tx.toFixed(1)} ${q.ty.toFixed(1)}L${q.x.toFixed(1)} ${q.y.toFixed(1)}"/><circle class="p" cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="6"/><circle cx="${q.tx.toFixed(1)}" cy="${q.ty.toFixed(1)}" r="30"/><text x="${q.tx.toFixed(1)}" y="${(q.ty + 12).toFixed(1)}">${q.i + 1}</text>`).join('')}</svg></figure>`
  e.innerHTML = `<article><header><div><h1>Conoce ${que}</h1><p><b>${p.nombre}</b> · <i>${p.cientifico}</i></p></div><p class="datos2">Nombre: ${linea}<br>Fecha: ${linea}</p></header>
  ${lamina}<div class="dos"><div><h2>Escribe el nombre de cada parte</h2><ol>${puntos.map(() => `<li>${linea}</li>`).join('')}</ol></div><div><h2>Palabras que puedes usar</h2><p class="banco">${baraja(puntos.map((q) => q.n)).map((n) => `<span>${esc(n)}</span>`).join('')}</p><h2>Piensa</h2><p>${p.pregunta[0]}</p>${linea.repeat(2)}<h2>Dibuja otra planta que se le parezca</h2><div class="cuadro"></div></div></div><footer>Botánica · Museo de Mundos · ${museo.replace('https://', '')}botanica</footer></article>
  <article class="respuestas"><header><h1>Respuestas</h1><p>${p.nombre} · ${que}</p></header><ol>${puntos.map((q) => `<li>${esc(q.n)}</li>`).join('')}</ol><h2>${p.pregunta[0]}</h2><p>${p.pregunta[1]}</p><h2>Para platicar en clase</h2><p>${p.texto}</p><ul>${p.saber.map((s) => `<li>${s}</li>`).join('')}</ul></article>`
  document.body.append(e)
  addEventListener('afterprint', () => e.remove(), { once: true })
  const va = () => print()
  e.querySelector('img').decode().then(va, va)
}

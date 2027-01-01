// Piezas de interfaz que comparten todas las vistas de la sala.
export const $ = (id) => document.getElementById(id)
export const esc = (t) => String(t).replace(/[<>"'&]/g, (x) => '&#' + x.charCodeAt(0) + ';')
export const I = (ic, n = 18) => `<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic.map(([t, a]) => `<${t} ${Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ')}/>`).join('')}</svg>`
export const btn = (ir, html, cls = '', nombre = '', activo = null) => `<button type="button" data-ir="${ir}" class="${cls}"${nombre ? ` aria-label="${esc(nombre)}" title="${esc(nombre)}"` : ''}${activo == null ? '' : ` aria-pressed="${activo}"`}>${html}</button>`
export const icono = (ir, ic, nombre, activo = null) => btn(ir, I(ic, 19), 'redondo', nombre, activo)
const FLECHA = [['path', { d: 'M7 7h10v10' }], ['path', { d: 'M7 17 17 7' }]]
export const ext = (nombre, url) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${esc(nombre)} ${I(FLECHA, 13)}</a>`
export const local = location.protocol === 'file:', museo = 'https://martincerda17.github.io/'
export const sala = (n, h = '') => (local ? '../../' + n[0].toUpperCase() + n.slice(1) + '/docs/index.html' : museo + n + '/') + (h ? '#' + h : '')
export const portal = local ? '../../MuseoDeMundos/docs/index.html' : museo
export const calma = matchMedia('(prefers-reduced-motion: reduce)').matches
export const dedo = () => matchMedia('(pointer: coarse)').matches
// De pie o en una ventana angosta; un celular acostado tiene su propio acomodo. Es la misma regla que en estilo.css.
const DE_PIE = matchMedia('(max-width: 760px) and (min-height: 551px), (max-width: 760px) and (orientation: portrait), (max-aspect-ratio: 9/11)')
export const angosto = () => DE_PIE.matches
// Donde no caben los tres botones de la luz va uno solo, que la va cambiando.
export const unaLuz = () => angosto() || innerWidth <= 640
// Memoria del navegador. Si está bloqueada, la visita sigue igual.
export const guarda = {
  lee(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } },
  pon(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true } catch { return false } },
}
// Plantas que ya abrió quien visita: se marcan en el herbario.
export const vistas = { lista: () => guarda.lee('botanica-vistas', []), pon(id) { const l = vistas.lista(); if (!l.includes(id)) guarda.pon('botanica-vistas', [...l, id]) } }
export const baraja = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((x) => x[1])
export const foto = (p, t = 'plantas') => `<img src="${t}/${p.id}.webp" alt="" loading="lazy" decoding="async" width="240" height="200">`
// Dos plantas distintas se llaman igual: en las listas llevan también su otro nombre.
export const conOtro = (p) => p.nombre + (p.otro ? ` (${p.otro})` : '')
// «K5 C(5) A4 G(2)» dicho con palabras.
const PARTE = { K: ['cáliz', 'sépalo', 'sépalos'], C: ['corola', 'pétalo', 'pétalos'], P: ['perigonio', 'tépalo', 'tépalos'], A: ['androceo', 'estambre', 'estambres'], G: ['gineceo', 'carpelo', 'carpelos'] }
export function formula(f) {
  const sexo = { '♂': 'Flor masculina', '♀': 'Flor femenina' }
  return f.split('·').map((s) => s.trim()).map((s) => {
    const l = [], n = s.replace(/[[\]]/g, '').match(/[♂♀]|corona|[KCPAG](?:(?!corona)[^KCPAG♂♀])*/g) || []
    for (const x of n) {
      const q = x.trim()
      if (sexo[q]) { l.push({ sexo: sexo[q], t: q }); continue }
      if (q === 'corona') { l.push({ t: 'Corona', d: 'de filamentos', v: 2 }); continue }
      const [g, uno, dos] = PARTE[q[0]], r = q.slice(1).trim(), num = r.replace(/[()]/g, '').split('+').map((y) => (y === '∞' ? Infinity : +y || 0)), tot = num.reduce((a, b) => a + b, 0), un = r.includes('(')
      l.push({ t: q, g, v: { K: 1, C: 2, P: 2, A: 3, G: 4 }[q[0]], n: tot, d: !r ? dos : (tot === Infinity ? 'muchos ' + dos : tot + ' ' + (tot === 1 ? uno : dos)) + (un && tot !== 1 ? (r.includes('+') && r.indexOf('+') > r.indexOf(')') ? ', casi todos unidos' : ' unidos') : r.includes('+') ? ' en ' + num.length + ' vueltas' : '') })
    }
    return l
  })
}

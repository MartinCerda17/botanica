// Fábrica de azúcar: el corte de una hoja trabajando. Entran luz, agua y aire; salen azúcar y oxígeno.
import { PI, TAU, cos, exp, floor, hypot, limita, max, mezcla, min, pow, semilla, sin, suave } from './vivo/base.js'
import { calma } from './ui.js'

const W = 1000, H = 640, POROS = [330, 610], HAZ = [836, 372, 74]
// Cuánto deja pasar cada recurso. Los estomas abren con luz y agua; sin agua se cierran y tampoco entra aire.
export function calcula({ luz, agua, aire }) {
  const abre = suave(0.08, 0.5, agua) * (luz < 0.04 ? 0.06 : 0.3 + 0.7 * suave(0.02, 0.5, luz)), L = 1 - exp(-2.7 * luz), C = min(1, (1.42 * aire) / (aire + 0.32)) * pow(abre, 0.75), A = suave(0.02, 0.3, agua), ritmo = luz < 0.04 ? 0 : min(L, C, A)
  // Con poca agua los estomas se entrecierran: entonces lo que falta es agua, aunque lo que no entre sea CO₂.
  const freno = luz < 0.04 ? 'noche' : agua < 0.3 || (C < L && suave(0.08, 0.5, agua) < 0.85) ? 'agua' : ritmo > 0.84 ? '' : L <= C ? 'luz' : 'aire'
  return { ritmo, abre, freno }
}
export const DICE = {
  noche: ['Es de noche', 'Sin luz no hay fotosíntesis. La hoja sigue respirando, igual que de día: toma oxígeno, gasta un poco del azúcar que guardó y suelta CO₂.'],
  agua: ['Falta agua', 'Los estomas se cierran para no perder la poca que queda. Pero con la puerta cerrada tampoco entra CO₂ y la fábrica se detiene.'],
  luz: ['Falta luz', 'Hay agua y aire de sobra. La fábrica sólo espera más luz.'],
  aire: ['Falta CO₂', 'Hay luz y agua, pero entra poco CO₂ del aire. Más luz ya no la hace ir más rápido.'],
  '': ['¡A toda velocidad!', 'Luz, agua y aire alcanzan. Así trabaja una hoja sana en una mañana soleada.'],
}
export function fabrica(lienzo, avisa, { letreros = true } = {}) {
  const c = lienzo.getContext('2d'), fondo = document.createElement('canvas'), r = semilla(12), q = { luz: 0.8, agua: 0.85, aire: 0.62 }, cloros = [], celdas = [], grumos = [], P = []
  let k = 1, e = calcula(q), abre = e.abre, ritmo = e.ritmo, luz = q.luz, t = 0, hecho = 0, vapor = 0, cuenta = 0, vive = true, antes = 0, fot = 0, vap = 0, aviso = ''
  // ---------- Dónde va cada célula ----------
  for (let x = -20, i = 0; x < W + 20; i++) { const w = mezcla(40, 50, r()); celdas.push({ x: x + w / 2, w: w - 4, y: 166 + r() * 5, h: 150 + r() * 14, brilla: 0 }); x += w }
  for (const z of celdas) for (let j = 0; j < 12; j++) { const s = j % 2 ? 1 : -1; cloros.push({ x: z.x + s * (z.w / 2 - 9) + (r() - 0.5) * 3, y: z.y + 16 + (j / 12) * (z.h - 30) + r() * 6, f: r() * TAU, z }) }
  for (let n = 0; n < 900 && grumos.length < 58; n++) {
    const g = { x: r() * W, y: mezcla(338, 456, r()), a: mezcla(23, 36, r()), b: mezcla(18, 27, r()), g: (r() - 0.5) * 1.2 }
    if (hypot(g.x - HAZ[0], g.y - HAZ[1]) < HAZ[2] + 34 || POROS.some((x) => hypot((g.x - x) * 0.8, (g.y - 474) * 1) < 56) || grumos.some((o) => hypot(o.x - g.x, (o.y - g.y) * 1.25) < (o.a + g.a) * 0.86)) continue
    grumos.push(g)
    for (let j = 0; j < 5; j++) { const a = (j / 5) * TAU + r(); cloros.push({ x: g.x + cos(a) * (g.a - 9), y: g.y + sin(a) * (g.b - 8), f: r() * TAU, z: null }) }
  }
  const caja = (x, y, w, h, R) => { c0.beginPath(); c0.roundRect(x, y, w, h, R) }
  let c0
  function decora() {
    fondo.width = lienzo.width; fondo.height = lienzo.height
    c0 = fondo.getContext('2d')
    c0.scale(k, k)
    // Aire entre las células
    const a = c0.createLinearGradient(0, 118, 0, 510)
    a.addColorStop(0, '#e6efc6'); a.addColorStop(0.5, '#d9e8c4'); a.addColorStop(1, '#eaf1da')
    c0.fillStyle = a
    c0.fillRect(0, 122, W, 382)
    const celula = (x, y, w, h, R, col, borde) => { const g = c0.createLinearGradient(x, y, x + w * 0.6, y + h); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]); caja(x, y, w, h, R); c0.fillStyle = g; c0.fill(); c0.strokeStyle = borde; c0.lineWidth = 2.4; c0.stroke() }
    const s = semilla(5)
    for (let x = -12; x < W; ) { const w = mezcla(56, 84, s()); celula(x + 2, 128, w - 4, 33, 9, ['#f3f6dc', '#dbe6b4'], '#a5ba78'); x += w }
    for (const z of celdas) celula(z.x - z.w / 2, z.y, z.w, z.h, 19, ['#c9dd92', '#a4c56a'], '#7a9c48')
    for (const g of grumos) { c0.save(); c0.translate(g.x, g.y); c0.rotate(g.g); const d = c0.createRadialGradient(-g.a * 0.3, -g.b * 0.4, 2, 0, 0, g.a); d.addColorStop(0, '#cfe19c'); d.addColorStop(1, '#a9c873'); c0.beginPath(); c0.ellipse(0, 0, g.a, g.b, 0, 0, TAU); c0.fillStyle = d; c0.fill(); c0.strokeStyle = '#7fa04d'; c0.lineWidth = 2.2; c0.stroke(); c0.restore() }
    // Epidermis de abajo con lugar para los estomas
    let x = -20
    for (const p of [...POROS, W + 80]) { const fin = p - 40, n = Math.round((fin - x) / 68), w = (fin - x) / n; for (let i = 0; i < n; i++) celula(x + i * w + 2, 474, w - 4, 30, 9, ['#e6efc4', '#d2e0a6'], '#a5ba78'); x = p + 40 }
    // Haz: por arriba sube el agua, por abajo viaja el azúcar
    const [hx, hy, hr] = HAZ
    for (let i = 0; i < 18; i++) { const b = (i / 18) * TAU; c0.beginPath(); c0.ellipse(hx + cos(b) * hr, hy + sin(b) * hr, 15, 13, b, 0, TAU); c0.fillStyle = '#dbe8b3'; c0.fill(); c0.strokeStyle = '#93ad60'; c0.lineWidth = 2; c0.stroke() }
    c0.beginPath(); c0.arc(hx, hy, hr - 13, 0, TAU); c0.fillStyle = '#eef0d4'; c0.fill()
    for (const [dx, dy, R] of [[-28, -28, 15], [6, -36, 18], [36, -20, 14], [-12, -6, 12], [18, -4, 13]]) { const g = c0.createRadialGradient(hx + dx - 4, hy + dy - 5, 1, hx + dx, hy + dy, R); g.addColorStop(0, '#d9effa'); g.addColorStop(1, '#6fb0d4'); c0.beginPath(); c0.arc(hx + dx, hy + dy, R, 0, TAU); c0.fillStyle = g; c0.fill(); c0.strokeStyle = '#2f6f96'; c0.lineWidth = 3.6; c0.stroke() }
    for (let i = 0; i < 13; i++) { const b = mezcla(0.16, 0.84, (i % 7) / 6) * PI, R = i < 7 ? 45 : 29; if (i > 11) break; c0.beginPath(); c0.arc(hx + cos(b) * R, hy + sin(b) * R, 9, 0, TAU); c0.fillStyle = '#f6c565'; c0.fill(); c0.strokeStyle = '#b9781d'; c0.lineWidth = 2.2; c0.stroke() }
    // Cutícula: cera transparente
    c0.fillStyle = '#fdfbe6'; c0.fillRect(0, 117, W, 9)
    c0.strokeStyle = '#c3cd97'; c0.lineWidth = 2; c0.beginPath(); c0.moveTo(0, 117); c0.lineTo(W, 117); c0.moveTo(0, 505); c0.lineTo(W, 505); c0.stroke()
  }
  // ---------- Partículas ----------
  const lanza = (tipo, pts, v, fin) => { if (P.length < 150) P.push({ tipo, pts, t: 0, v, fin, f: r() * TAU, largo: pts.reduce((s, p, i) => (i ? s + hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0) }) }
  const donde = (p) => { let s = p.t * p.largo; for (let i = 1; i < p.pts.length; i++) { const a = p.pts[i - 1], b = p.pts[i], l = hypot(b[0] - a[0], b[1] - a[1]); if (s <= l || i === p.pts.length - 1) { const u = limita(s / (l || 1)); return [mezcla(a[0], b[0], u), mezcla(a[1], b[1], u)] } s -= l } }
  function ciclo() {
    const z = celdas[2 + floor(r() * (celdas.length - 5))], ox = POROS.reduce((a, b) => (Math.abs(b - z.x) < Math.abs(a - z.x) ? b : a)), en = [z.x + (r() - 0.5) * 12, z.y + z.h * mezcla(0.35, 0.85, r())]
    let faltan = 2
    const llega = () => {
      if (--faltan) return
      z.brilla = 1
      lanza('azucar', [en, [en[0], 326], [HAZ[0] - 30, 340 + r() * 40], [HAZ[0] + (r() - 0.5) * 40, HAZ[1] + 38]], 150, () => { hecho = min(100, hecho + 1); cuenta++ })
      lanza('o2', [en, [en[0] + (ox > en[0] ? 14 : -14), 330], [ox + (r() - 0.5) * 30, 430], [ox, 488], [ox + (r() - 0.5) * 120, 660]], 140)
    }
    lanza('co2', [[ox + (r() - 0.5) * 220, 660], [ox + (r() - 0.5) * 12, 520], [ox, 486], [ox + (en[0] - ox) * 0.4, 400], [en[0], 326], en], 165, llega)
    lanza('agua', [[HAZ[0] - 10, HAZ[1] - 26], [HAZ[0] - 70, 330], [mezcla(HAZ[0], en[0], 0.6), 322], [en[0], 322], en], 190, llega)
  }
  const bola = (x, y, R, col) => { c.beginPath(); c.arc(x, y, R, 0, TAU); c.fillStyle = col; c.fill(); c.strokeStyle = '#1c392b66'; c.lineWidth = 1; c.stroke() }
  const DIBUJA = {
    luz(p, x, y) { const [a, b] = p.pts, l = hypot(b[0] - a[0], b[1] - a[1]), dx = ((b[0] - a[0]) / l) * 17, dy = ((b[1] - a[1]) / l) * 17; c.strokeStyle = '#f2b01e'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - dx, y - dy); c.lineTo(x, y); c.stroke(); c.strokeStyle = '#fff6cf'; c.lineWidth = 1.6; c.stroke() },
    agua(p, x, y) { c.beginPath(); c.moveTo(x, y - 9); c.bezierCurveTo(x + 9, y + 2, x + 6, y + 8, x, y + 8); c.bezierCurveTo(x - 6, y + 8, x - 9, y + 2, x, y - 9); c.fillStyle = '#3d9bd1'; c.fill(); c.strokeStyle = '#1d6591'; c.lineWidth = 1.2; c.stroke() },
    co2(p, x, y) { const a = p.f + t, u = cos(a) * 7.5, v = sin(a) * 7.5; bola(x - u, y - v, 4.8, '#d9533c'); bola(x + u, y + v, 4.8, '#d9533c'); bola(x, y, 5.4, '#4d534f') },
    o2(p, x, y) { const a = p.f + t, u = cos(a) * 4.6, v = sin(a) * 4.6; bola(x - u, y - v, 5.4, '#e8614a'); bola(x + u, y + v, 5.4, '#e8614a') },
    azucar(p, x, y) { c.beginPath(); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + p.f; c.lineTo(x + cos(a) * 9, y + sin(a) * 9) } c.closePath(); c.fillStyle = '#ffd154'; c.fill(); c.strokeStyle = '#a86a0e'; c.lineWidth = 2; c.stroke() },
    vapor(p, x, y) { c.globalAlpha = 0.6 * (1 - p.t * 0.7); bola(x, y, 3.4, '#8cc6e8'); c.globalAlpha = 1 },
  }
  function estoma(x) {
    // Dos células guardianas: hinchadas se curvan y dejan un hueco; flojas, lo cierran.
    const a = mezcla(1.5, 15, abre), g = mezcla(11, 15.5, abre)
    for (const s of [-1, 1]) {
      c.beginPath()
      c.moveTo(x + s * a * 0.25, 473)
      c.bezierCurveTo(x + s * (a + 3), 480, x + s * (a + 3), 498, x + s * a * 0.25, 506)
      c.bezierCurveTo(x + s * (g + 12 + a), 511, x + s * 40, 504, x + s * 40, 489)
      c.bezierCurveTo(x + s * 40, 474, x + s * (g + 12 + a), 467, x + s * a * 0.25, 473)
      const d = c.createLinearGradient(x + s * a, 470, x + s * 40, 506)
      d.addColorStop(0, '#8fba55'); d.addColorStop(1, '#6b9a3c')
      c.fillStyle = d; c.fill(); c.strokeStyle = '#466f24'; c.lineWidth = 2.6; c.stroke()
      for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(x + s * (22 + a * 0.4 + (i % 2) * 6), 480 + i * 8.5, 4.6, 3.2, 0.4 * s, 0, TAU); c.fillStyle = '#3f7a2c'; c.fill() }
    }
  }
  function sol() {
    const y = mezcla(150, 44, suave(0, 0.5, luz)), v = suave(0.01, 0.12, luz)
    if (v > 0) {
      c.save(); c.beginPath(); c.rect(0, 0, W, 116); c.clip(); c.globalAlpha = v
      const g = c.createRadialGradient(108, y, 10, 108, y, 150); g.addColorStop(0, '#ffd75ecc'); g.addColorStop(1, '#ffd75e00'); c.fillStyle = g; c.fillRect(0, 0, 300, 200)
      c.beginPath(); c.arc(108, y, 31, 0, TAU); c.fillStyle = '#f7b924'; c.fill()
      c.strokeStyle = '#f0a81a'; c.lineWidth = 5; c.lineCap = 'round'
      for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU + t * 0.07; c.beginPath(); c.moveTo(108 + cos(a) * 41, y + sin(a) * 41); c.lineTo(108 + cos(a) * (50 + 5 * (i % 2)), y + sin(a) * (50 + 5 * (i % 2))); c.stroke() }
      c.restore()
      // Rayos que atraviesan la hoja y se van apagando
      for (let i = 0; i < 7; i++) { const x = 190 + i * 122, g2 = c.createLinearGradient(0, 40, 0, 430); g2.addColorStop(0, '#ffdf7a00'); g2.addColorStop(0.2, '#ffdf7a'); g2.addColorStop(1, '#ffdf7a00'); c.globalAlpha = luz * 0.3; c.fillStyle = g2; c.beginPath(); c.moveTo(x, 20); c.lineTo(x + 44, 20); c.lineTo(x + 104, 430); c.lineTo(x + 30, 430); c.fill() }
      c.globalAlpha = 1
    }
    if (v < 1) { c.globalAlpha = 1 - v; c.fillStyle = '#f3ead0'; c.beginPath(); c.arc(108, 52, 26, 0, TAU); c.fill(); c.strokeStyle = '#b7a77a'; c.lineWidth = 2; c.stroke(); c.globalAlpha = 1 }
  }
  function letrero(txt, x, y, px, py, lado) {
    const n = max(1, 560 / lienzo.clientWidth), z = max(14, 11500 / lienzo.clientWidth) // nunca menos de 11.5 px en pantalla
    c.font = `650 ${z}px dm-sans, system-ui, sans-serif`
    const w = c.measureText(txt).width + z * 1.1, h = z * 1.75, X = lado > 0 ? x : x - w
    c.strokeStyle = '#1c392b'; c.lineWidth = 1.6 * min(n, 1.6); c.beginPath(); c.moveTo(lado > 0 ? X : X + w, y); c.lineTo(px, py); c.stroke()
    c.beginPath(); c.arc(px, py, 3.6 * min(n, 1.6), 0, TAU); c.fillStyle = '#b93459'; c.fill()
    c.beginPath(); c.roundRect(X, y - h / 2, w, h, h / 2); c.fillStyle = '#fffdf5f2'; c.fill(); c.strokeStyle = '#1c392b33'; c.lineWidth = 1; c.stroke()
    c.fillStyle = '#1c392b'; c.textBaseline = 'middle'; c.fillText(txt, X + z * 0.55, y + z * 0.06)
  }
  function pinta() {
    c.setTransform(1, 0, 0, 1, 0, 0)
    c.clearRect(0, 0, lienzo.width, lienzo.height)
    c.drawImage(fondo, 0, 0)
    c.scale(k, k)
    for (const z of celdas) if (z.brilla > 0.02) { c.globalAlpha = z.brilla * 0.6; c.fillStyle = '#fff3a8'; c.beginPath(); c.roundRect(z.x - z.w / 2, z.y, z.w, z.h, 19); c.fill(); c.globalAlpha = 1 }
    for (const o of cloros) { const b = o.z ? o.z.brilla : ritmo * 0.2, y = o.y + sin(t * 0.9 + o.f) * 2.4 * (0.3 + ritmo); c.beginPath(); c.ellipse(o.x, y, 6.6, 4.4, 0.5 * sin(o.f), 0, TAU); c.fillStyle = b > 0.3 ? '#7fb53a' : '#4c8430'; c.fill(); c.strokeStyle = '#2f5f20'; c.lineWidth = 1; c.stroke() }
    for (const x of POROS) estoma(x)
    sol()
    for (const p of P) { const [x, y] = donde(p); DIBUJA[p.tipo](p, x, y) }
    if (!letreros) return
    if (lienzo.clientWidth > 620) letrero('Cutícula: cera que casi no deja pasar el agua', 402, 84, 372, 121, 1)
    letrero('Cloroplastos', 660, 214, 612, 236, 1)
    letrero('Estoma', 706, 556, 628, 500, 1)
    if (lienzo.clientWidth > 420) { letrero('Xilema: sube agua', 740, 424, 806, 346, -1); letrero('Floema: reparte azúcar', 740, 460, 806, 410, -1) }
  }
  // ---------- Cada cuadro ----------
  function paso(dt) {
    t += dt
    const f = 1 - exp(-dt * 3)
    e = calcula(q)
    abre += (e.abre - abre) * f; ritmo += (e.ritmo - ritmo) * f; luz += (q.luz - luz) * f
    fot += dt * ritmo * 3.2
    while (fot > 1) { fot--; ciclo() }
    vap += dt * luz * 7
    while (vap > 1) { vap--; const o = cloros[floor(r() * celdas.length * 12)], x = o.x - 60 - r() * 40; lanza('luz', [[x, 10], [o.x, o.y]], 420, () => { if (o.z && ritmo > 0.1) o.z.brilla = max(o.z.brilla, 0.3) }) }
    vapor += dt * abre * 1.7
    while (vapor > 1) { vapor--; const x = POROS[floor(r() * POROS.length)]; lanza('vapor', [[x + (r() - 0.5) * 20, 440], [x, 490], [x + (r() - 0.5) * 160, 660]], 90) }
    // De noche respira: entra oxígeno y sale CO₂.
    if (q.luz < 0.04 && r() < dt * 0.55) { const x = POROS[floor(r() * 2)], z = celdas[3 + floor(r() * 14)]; lanza('o2', [[x + 40, 660], [x, 488], [x, 420], [z.x, 330], [z.x, 270]], 130, () => { hecho = max(0, hecho - 1); lanza('co2', [[z.x, 270], [z.x, 330], [x, 420], [x, 488], [x - 60, 660]], 130) }) }
    for (const z of celdas) z.brilla *= exp(-dt * 1.7)
    for (let i = P.length; i--; ) { const p = P[i]; p.t += (dt * p.v) / p.largo; if (p.t >= 1) { P.splice(i, 1); p.fin?.() } }
    const a = `${Math.round(ritmo * 50)}|${hecho}|${e.freno}`
    if (a !== aviso) { aviso = a; avisa({ ritmo, hecho, freno: e.freno, cuenta }) }
  }
  function mide() { const w = lienzo.clientWidth, d = min(2, devicePixelRatio || 1); if (!w) return; lienzo.width = Math.round(w * d); lienzo.height = Math.round((w * H * d) / W); k = lienzo.width / W; decora(); pinta() }
  const ojo = new ResizeObserver(mide), ve = new IntersectionObserver(([x]) => (vive = x.isIntersecting))
  ojo.observe(lienzo); ve.observe(lienzo)
  mide()
  let id = requestAnimationFrame(function cuadro(ms) {
    id = requestAnimationFrame(cuadro)
    const dt = min(0.05, (ms - antes) / 1000)
    antes = ms
    if (!vive || document.hidden || !k) return
    paso(calma ? dt * 0.5 : dt)
    pinta()
  })
  return { q, pon(n, v) { q[n] = v; paso(0) }, vacia() { hecho = 0; aviso = '' }, para() { cancelAnimationFrame(id); ojo.disconnect(); ve.disconnect() }, get estado() { return { ritmo, abre, hecho, freno: e.freno, n: P.length } }, adelanta(s) { for (let i = 0; i < s * 30; i++) paso(1 / 30); pinta() } }
}

// La página que abre taller/lejanos.mjs. Compara cada árbol en su última malla y en su retrato lejano, y busca el color y el umbral que los igualan.
import * as T from 'three'
import { ESPECIES as A } from '../src/vivo/especies.js'
import { ANTIGUAS } from '../src/vivo/antiguas.js'
import { JARDIN } from '../src/vivo/jardin.js'
import '../src/nuevas/indice.js'
import { especie } from '../src/vivo/planta.js'
import { bosque } from '../src/vivo/bosque.js'
import { aire } from '../src/vivo/materia.js'
import { dia } from '../src/vivo/dia.js'
import { lente } from '../src/vivo/lente.js'
const ESPECIES = { ...A, ...ANTIGUAS, ...JARDIN }, q = new URLSearchParams(location.search), R = new T.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true })
document.body.append(R.domElement)
R.setPixelRatio(1); R.setSize(innerWidth, innerHeight); R.shadowMap.enabled = true
const S = new T.Scene(), D = dia(S, R, { neblina: [9000, 9900] }), L = lente(R)
D.pon({ hora: 10, azimut: -40 })
S.background = new T.Color(0, 0, 0)
S.children.filter((o) => o.isMesh).forEach((o) => (o.visible = false))
L.u.expo.value = 1.2
aire.tiempo.value = 3
const C = new T.PerspectiveCamera(30, innerWidth / innerHeight, 0.3, 1200), som = new T.Vector3(), gl = R.getContext(), W = R.domElement.width, H = R.domElement.height, px = new Uint8Array(W * H * 4)
const lee = () => {
  gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px)
  const s = [0, 0, 0]
  let n = 0
  for (let i = 0; i < px.length; i += 4) { const l = px[i] + px[i + 1] + px[i + 2]; if (l < 26) continue; n++; for (let c = 0; c < 3; c++) s[c] += (px[i + c] / 255) ** 2.2 }
  return { c: s.map((x) => x / n), n }
}
const sal = {}, tabla = {}, corrige = q.has('calibra')
const lu = (c) => c[0] * 0.3 + c[1] * 0.6 + c[2] * 0.1
for (const id of (q.get('sp') || Object.keys(ESPECIES).filter((k) => ESPECIES[k].alto > 1.2 && !ESPECIES[k].roca && !ESPECIES[k].leno).join(',')).split(',')) {
  const B = bosque(S, R), E = especie(R, ESPECIES[id], { variantes: 1 }), g = B.siembra(E, [{ x: 0, y: 0, z: 0, giro: 0.4, talla: 1, azar: 0.5, v: 0 }], { foto: 1 }), a = Math.max(ESPECIES[id].alto, ESPECIES[id].ancha || 0) // «ancha»: lo que mide de lado una planta más ancha que alta.
  if (!g.sale.some((k) => k.l === 3)) { B.libera(); continue }
  const cal = g.sale.find((k) => k.l === 3).mallas[0].material.uniforms.cal.value
  const vistas = [[62, 0.4], [62, 3.6], [40, 2.2], [40, 5], [12, 0.4], [12, 3.4]]
  const mira = (l, [el, az]) => {
    const d = Math.min(a * 5.6, 104), e = (el * Math.PI) / 180
    C.position.set(d * Math.cos(e) * Math.sin(az), a * 0.5 + d * Math.sin(e), d * Math.cos(e) * Math.cos(az)); C.lookAt(0, a * 0.5, 0); C.updateMatrixWorld(); aire.ojo.value.copy(C.position)
    som.set(-D.dir.x / D.dir.y, 0, -D.dir.z / D.dir.y)
    for (const k of g.sale) { const tr = k.l === l ? [0, 0.0001, 1e8, 1e9] : [1e8, 1e9, 2e9, 3e9]; k.tramo = tr; for (const x of k.mallas) for (const y of [x.material, x.customDepthMaterial]) y?.uniforms?.tramo?.value.set(...tr) }
    B.reparte(C, som); D.sigue(new T.Vector3(0, 0, 0), a * 1.6); L.pinta(S, C, { abre: 0, oclusion: 1 })
    return lee()
  }
  const ref = vistas.map((v) => mira(2, v)), prom = (f) => { let s = 0; for (const [i, v] of vistas.entries()) s += Math.log(f(mira(3, v), ref[i])); return Math.exp(s / vistas.length) }
  if (corrige) {
    // Umbral que conserva el área de la copa y ganancia que conserva su color.
    let lo = 0.07, hi = 0.6
    for (let k = 0; k < 7; k++) { cal.w = (lo + hi) / 2; prom((m, r) => m.n / r.n) > 1 ? (lo = cal.w) : (hi = cal.w) }
    for (let k = 0; k < 3; k++) { const g3 = [0, 1, 2].map((c) => prom((m, r) => Math.max(m.c[c], 0.004) / Math.max(r.c[c], 0.004))); cal.x *= g3[0] ** -0.9; cal.y *= g3[1] ** -0.9; cal.z = Math.min(2.2, Math.max(0.4, cal.z * g3[2] ** -0.9)) }
    tabla[id] = [cal.x, cal.y, cal.z, cal.w].map((x) => +x.toFixed(2))
  }
  sal[id] = vistas.map((v, i) => { const m = mira(3, v); return { el: v[0], luz: +(lu(m.c) / lu(ref[i].c)).toFixed(2), area: +(m.n / ref[i].n).toFixed(2) } })
  B.libera()
}
window.info = {}
console.log(Object.entries(sal).map(([k, o]) => k.padEnd(15) + o.map((x) => `${x.luz}/${x.area}`).join('  ')).join('\n'))
if (corrige) console.log('TABLA ' + JSON.stringify(tabla))
window.listo = true

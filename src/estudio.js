// El estudio: una planta sobre papel, abierta y con sus partes señaladas. Sólo dibuja cuando algo cambia.
import * as T from 'three'
import { CLASE, Malla, PI, RAD, TAU, abs, cos, exp, floor, hypot, limita, max, mezcla, min, pow, semilla, sin, suave } from './vivo/base.js'
import { dia } from './vivo/dia.js'
import { aire, tejido } from './vivo/materia.js'
import { clima } from './vivo/luz.js'
import { especie, repite } from './vivo/planta.js'
import { FLORES, dibujaFlor } from './vivo/flores.js'
import { dibujaFruto } from './vivo/fruto.js'
import { calidad } from './vivo/jardin.js'
import { forma } from './parque.js'
import { PLANTA, PLANTAS } from './plantas.js'
import { MESES, anual, crecido, estado, mesDe, temporadaDe } from './tiempo.js'
import { HOJA_PROPIA, TIPO_HOJA, elFruto, laFlor, laHoja } from './laminas.js'
import { RAIZ_PROPIA, TIPO_RAIZ, bloque, lapiz, raices, silueta } from './raices.js'
import { TALLO, explica, rodaja } from './tocon.js'
import { cascara } from './cascara.js'
import { hojaDeTrabajo } from './trabajo.js'
import { INVENTADA, cambia, panel, ponReto } from './invento.js'
import { $, I, angosto, btn, esc, formula, icono } from './ui.js'
import { ArrowLeft, ChevronLeft, ChevronRight, Minus, Plus, Printer, RotateCcw, Scissors, Sun, Ungroup } from 'lucide'

const PAPEL = '#f7f2e4', EXPO = 0.66, SAT = 1.08
// Luz que hace falta para que, ya revelado, el fondo quede del color exacto del papel.
function luzDe(hex) {
  const meta = [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2)
  let c = [...meta]
  const revela = (c) => {
    const k = max(...c)
    if (k >= 0.76) { const n = 1 - 0.0576 / (k - 0.52), m = 1 - 1 / (0.15 * (k - n) + 1); c = c.map((x) => mezcla((x * n) / k, n, m)) }
    const l = c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722, s = suave(0.2, 0.9, l)
    return c.map((x) => mezcla(l, x, SAT)).map((x, i) => mezcla(x, suave(0, 1, x), 0.16) * mezcla(1, [1.03, 1, 0.955][i], s))
  }
  for (let i = 0; i < 80; i++) { const r = revela(c); c = c.map((x, k) => x * (meta[k] / r[k])) }
  return c.map((x) => x / EXPO)
}
const NOMBRES = { planta: 'Planta', tallo: 'Tallo', hoja: 'Hoja', flor: 'Flor', fruto: 'Fruto' }
const nombreDe = (p, l) => (l === 'tallo' ? (p.id === 'zanahoria' ? 'Raíz' : /Árbol|Palma|Cícada/.test(p.porte) || p.id === 'helecho-arborescente' ? 'Tronco' : 'Tallo') : l === 'fruto' ? { musgos: 'Esporas', helechos: 'Esporas', cicadas: 'Cono', coniferas: 'Cono', gnetofitas: 'Cono', ginkgos: 'Semilla' }[p.linaje] || 'Fruto' : NOMBRES[l])
export const laminasDe = (p) => p.inventada ? ['flor'] : ['planta', !TALLO[p.id]?.sin && 'tallo', 'hoja', laFlor(p) && 'flor', elFruto(p) && 'fruto'].filter(Boolean)
// Las que corren por el suelo se entienden mejor con varias guías.
const JUNTAS = { calabaza: [[0, 0, 1], [0.62, -0.26, 0.9], [-0.64, -0.2, 0.95], [0.2, -0.6, 0.8]], fresa: [[0, 0, 1], [0.27, -0.12, 0.8], [-0.28, -0.1, 0.72]] }
const ETAPAS = [[0.03, ''], [0.22, 'Recién nacida'], [0.62, 'Joven'], [2, 'Adulta']]
// Los helechos empiezan de una espora; el plátano y la piña, de un brote.
const nace = (p) => (/helechos|musgos/.test(p.linaje) ? 'Espora' : ['platano', 'pina'].includes(p.id) ? 'Brote' : 'Semilla')
const perilla = (id, nombre, valor, op = '') => `<label class="perilla"><span>${nombre}<output data-de="${id}"></output></span><input type="range" data-perilla="${id}" value="${valor}" ${op}></label>`

export function estudio({ R, foto, lienzo, nivel, calma, nota, avisa }) {
  const S = new T.Scene(), D = dia(S, R, { sombra: [1024, 1536, 2048][nivel], neblina: [400, 900], reflejos: false }), C = new T.PerspectiveCamera(24, 1, 1, 200), u = foto.u
  S.traverse((o) => { if (o.isMesh) o.visible = false })
  S.fog = null
  D.sol.shadow.radius = 3.2
  // El papel claro de alrededor rebota luz por todos lados: las sombras no se cierran.
  const caja0 = new T.Scene(), pm = new T.PMREMGenerator(R)
  caja0.add(new T.Mesh(new T.SphereGeometry(10, 24, 16), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 d;void main(){float y=normalize(d).y;gl_FragColor=vec4(mix(mix(vec3(.86,.80,.68),vec3(.98,.95,.88),smoothstep(-1.,.1,y)),vec3(1.02,1.10,1.24),smoothstep(.0,.9,y)),1.);}' })))
  S.environment = pm.fromScene(caja0).texture
  pm.dispose()
  S.environmentIntensity = 0.92
  const papel = luzDe(PAPEL), blanco = [9, 9, 9.6], SALVIA = luzDe('#c9d9cc'), ARENA = luzDe('#f0dcb8')
  const fondo = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { c: { value: new T.Vector3(...papel) }, k: { value: 1 }, mancha: { value: new T.Vector4(0, 0, 1, 0) }, tinte: { value: new T.Vector3(...SALVIA) }, forma: { value: 0 } }, vertexShader: 'void main(){gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: `uniform vec3 c,tinte;uniform float k,forma;uniform vec4 mancha;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
void main(){vec2 p=gl_FragCoord.xy*k;float f=n(p*vec2(.22,.9))*.5+n(p*vec2(.8,.12)+7.)*.3+n(p*.03)*.5-.65;vec3 q=c*(1.+f*.018);
 // Mancha de acuarela detrás de lo que se estudia: orilla irregular, pigmento desigual y borde un poco más cargado.
 if(mancha.w>0.){vec2 o=(p-mancha.xy)/mancha.z;float e=length(o*vec2(1.,1.08))+(n(o*2.3+forma)-.5)*.5+(n(o*6.+forma*3.)-.5)*.14+(n(o*24.)-.5)*.02,m=1.-smoothstep(.80,.87,e);
 m*=.5+.34*n(o*1.7+forma*5.)+.16*n(o*9.+3.)+.3*smoothstep(.62,.83,e)+f*.16;q=mix(q,tinte*(1.+f*.02),clamp(m,0.,1.)*mancha.w);}
 gl_FragColor=vec4(q,1.);}` }))
  fondo.frustumCulled = false
  fondo.renderOrder = -9
  // La hoja de papel de atrás recibe la sombra de lo que se estudia.
  const pared = new T.Mesh(new T.PlaneGeometry(90, 90), new T.ShadowMaterial({ color: '#4a3413', opacity: 0.2 }))
  pared.receiveShadow = true
  const giroG = new T.Group(), cuerpo = new T.Group(), te = tejido({ brillo: 1 }), cero = new T.Vector3(), v3 = new T.Vector3(), rayo = new T.Raycaster()
  giroG.add(cuerpo)
  S.add(fondo, pared, giroG)
  let p, sp, lam = 'planta', L = null, abierto = false, sucio = 2, t = 0, ocio = 0, velo = 1, veloM = 1, turno = 0, mes = 3.5, elegido = -1, W = 1, H = 1, ppu = 1, els = [], hilos = [], numeros = false, contraluz = 0, contraM = 0
  const v = { g: 0, c: 0, vg: 0, vc: 0, z: 1, zm: 1, gm: null, cm: null }, area = { x: 0, y: 0, w: 1, h: 1 }, caja = { w: 1, h: 1, x: 0, y: 0, z: 0 }, cajaM = { ...caja }
  const luz = () => { D.pon({ hora: 9.2, azimut: mezcla(-14, 168, contraluz), agua: 0, dorado: 0, era: 1 }); aire.sueloA.value.set('#efe4c8').multiplyScalar(1.5); D.sol.intensity *= 0.74 + 0.1 * contraluz; pared.material.opacity = 0.23 * (1 - min(1, contraluz * 3)) }

  // ---------- Armar piezas ----------
  function pieza(M, { mat = te.m, vers = true } = {}) {
    const o = new T.Mesh(M.geometria({ verticilos: vers }), mat)
    o.castShadow = o.receiveShadow = true
    return o
  }
  // Caja que ocupa lo dibujado, ya girado a su postura de descanso.
  function encierra(objs, giro, cabeceo, vale) {
    const m = new T.Matrix4().makeRotationX(cabeceo).multiply(new T.Matrix4().makeRotationY(giro)), a = new T.Vector3(1e9, 1e9, 1e9), b = new T.Vector3(-1e9, -1e9, -1e9), inv = m.clone().invert()
    for (const o of objs) {
      o.updateMatrix()
      const P = o.geometry.attributes.position, V = o.geometry.attributes.verticilo, salto = max(1, floor(P.count / 9000))
      for (let i = 0; i < P.count; i += salto) { if (vale && !vale(V?.getX(i) ?? 0, P.getX(i), P.getY(i), P.getZ(i))) continue; v3.fromBufferAttribute(P, i).applyMatrix4(o.matrix).applyMatrix4(m); a.min(v3); b.max(v3) }
    }
    const c = a.clone().add(b).multiplyScalar(0.5).applyMatrix4(inv)
    return { w: b.x - a.x, h: b.y - a.y, x: c.x, y: c.y, z: c.z, f: b.z - a.z }
  }
  // Vértice que más se acerca a lo que pide «puntua».
  function busca(g, puntua) {
    const P = g.attributes.position, V = g.attributes.verticilo, Q = g.attributes.dato
    let m = -1, k = -1e9
    for (let i = 0; i < P.count; i++) { const s = puntua(P.getX(i), P.getY(i), P.getZ(i), V ? V.getX(i) : 0, Q ? Q.getX(i) : 0); if (s > k) ((k = s), (m = i)) }
    return m < 0 || k < -1e8 ? null : [P.getX(m), P.getY(m), P.getZ(m)]
  }
  const NO = -1e9
  const HACE = {
    // ---------- La planta completa, con sus raíces a la vista ----------
    planta() {
      const G = new T.Group(), alto = sp.alto, esMata = !!sp.mata, r = semilla(21), fino = calidad.fino
      calidad.fino = 1
      const E = esMata ? null : especie(R, sp, { px: [320, 448, 512][nivel], corte: nivel ? 512 : 256, niveles: [0], variantes: 1 }), vivas = [], raizG = new T.Group(), plantaG = new T.Group()
      let hierba = null, clave = '', crece = 1
      if (E) for (const o of repite(E, 1)) { o.setMatrixAt(0, new T.Matrix4()); o.userData.ind.setXYZW(0, 0.4, 1, 0, 1); o.count = 1; vivas.push(o); plantaG.add(o) }
      const deMata = (t) => { const M = new Malla(); for (const [i, [x, z, k]] of (JUNTAS[p.id] || [[0, 0, 1]]).entries()) M.con(new T.Matrix4().makeScale(alto * k, alto * k, alto * k).setPosition(x, 0, z), () => sp.mata.dibuja(M, semilla(5 + i * 8), 0, t[1] > 0.5 && !!sp.florece, t[3] > 0.5 && !!sp.fructifica)); return M }
      // Antes de ser adulta no florece ni da fruto.
      let madura = 1
      const estacion = () => {
        const t = [...temporadaDe(p, mes)]
        t[1] *= madura
        t[3] *= madura
        if (E) return E.temporada.value.set(...t)
        const c = (t[1] > 0.5) + '' + (t[3] > 0.5)
        if (c === clave) return
        clave = c
        if (hierba) { hierba.geometry.dispose(); plantaG.remove(hierba) }
        plantaG.add((hierba = pieza(deMata(t))))
      }
      estacion()
      calidad.fino = fino
      const seco = p.col === 'desierto' || p.id === 'welwitschia' || p.id === 'piedra-viva'
      const flota = p.id === 'nenufar' || !!sp.flota, aerea = p.raiz === 'aereas', humedo = flota || ['mangle', 'papiro', 'arroz', 'lirio-amarillo'].includes(p.id)
      let radio = 0, cima = 0
      for (const o of E ? vivas : [hierba]) { o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; radio = max(radio, -b.min.x, b.max.x); cima = max(cima, b.max.y) }
      radio = min(radio, alto * 1.6)
      // Las cartas del follaje guardan su base y, aparte, hasta dónde llegan: para encuadrar hace falta la suma.
      const reales = (o) => {
        const P = o.geometry.attributes.position.array, F = o.geometry.attributes.fuera?.array, k = o.geometry.userData.tam / 32767
        if (!F) return P
        const q = new Float32Array(P.length)
        for (let i = 0; i < P.length / 3; i++) for (let j = 0; j < 3; j++) q[i * 3 + j] = P[i * 3 + j] + F[i * 4 + j] * k
        return q
      }
      const chica = alto < 1.05, arbol = !!sp.tronco && alto > 2, hondo = { zanahoria: 0.72, bulbo: 0.7, papas: 0.62, tuberculos: 0.62, pivotante: arbol ? 0.3 : 0.62, nodulos: 0.6, rizoma: alto > 3 ? 0.3 : 0.5, contrafuertes: 0.16, zancos: 0.24, superficial: 0.3, aereas: 0.62 }[p.raiz] ?? (arbol ? 0.21 : 0.5),
        ancho = max(radio * (arbol ? 2.1 : 2.3), alto * (arbol ? 0.46 : 0.9)), prof = max(0.16, alto * hondo), fondoB = min(ancho * 0.62, max(radio * 1.5, ancho * 0.4)), FL = p.id === 'nenufar' ? { ancho: 1.6, prof: 0.5, fondo: 1, agua: 0.55, k: 0.7, z: -0.42, R: 0.37 } : { ancho: radio * 2, prof: max(0.14, radio * 0.4), fondo: radio * 1.84, agua: max(0.2, radio * 0.46), k: 0.88, z: -radio * 0.92, R: radio * 0.62 }, agua = flota ? FL.agua : humedo ? min(0.55, alto * 0.14) : 0, Rb = sp.tronco ? sp.tronco.radio * 1.15 : max(0.006, alto * 0.014)
      const M = new Malla(), puntos = raices(M, p.raiz, { ancho: flota ? FL.ancho : ancho, prof: flota ? FL.prof : prof, R: Rb }, r)
      if (flota && p.raiz !== 'flotantes') for (const [x, k] of [[-0.35, 0], [0.6, 1], [0.7, 2], [-0.54, 3]]) { const e = FL.R / 0.37; M.tubo([0, 0.3, 0.65, 1].map((t) => [(mezcla((k - 1.5) * 0.05, x * 0.259, t * t) + 0.03 * sin(t * 5 + k)) * e, mezcla(-0.1, 1, t) * agua, 0.03, 0.008 * Math.sqrt(e)]), 7, { col: '#8a7a52', dat: [CLASE.tallo, 0.2, 0.4, 0.5] }) }
      raizG.add(pieza(M))
      raizG.position.y = -agua
      let tierra = null
      if (!aerea) G.add((tierra = bloque({ ancho: flota ? FL.ancho : ancho, prof: flota ? FL.prof : prof, fondo: flota ? FL.fondo : fondoB, suelo: seco ? 'arena' : humedo || p.id === 'cola-de-caballo' || p.id === 'ahuehuete' ? 'lodo' : 'tierra', color: seco ? ['#b99a6a', '#cfb585'] : humedo ? ['#4a4433', '#5f5844'] : ['#4f6b33', '#7a9447'], agua, r })))
      if (humedo && !flota) plantaG.position.y = -agua
      plantaG.position.z = aerea ? 0 : flota ? FL.z : -max(Rb * 0.7, 0.002)
      if (flota) plantaG.scale.setScalar(FL.k)
      // Para comparar: una niña de 1.30 m o un lápiz de 18 cm.
      let medida
      if (chica) { const M = new Malla(); lapiz(M); medida = pieza(M); medida.position.set(-min(ancho * 0.42, radio * 1.02 + 0.03), aerea ? 0.02 : 0, -0.012) }
      else { medida = silueta(); medida.position.set(-ancho * (arbol ? 0.4 : 0.44), 0, -0.02); medida.material.color.setRGB(...luzDe('#8fa79a')) }
      G.add(plantaG, raizG, medida)
      // La semilla o la espora se dibuja más grande de lo que es: si no, no se vería. Un brote ya es una planta chica.
      const Ms = new Malla(), gs = alto * 0.014, brota = nace(p) === 'Brote'
      Ms.con(new T.Matrix4().makeTranslation(0, -agua - gs * 2.4, gs * 0.7), () => Ms.con(new T.Matrix4().makeScale(gs, gs * 1.35, gs), () => Ms.esfera(1, 16, { col: '#8a5f38', dat: [CLASE.piel, 0, 0.4, 0.5] })))
      const grano = pieza(Ms)
      grano.visible = false
      G.add(grano)
      const lista = [], giro = arbol ? 0.32 : 0.38, cabeceo = 0.2, frondas = sp.roseta && vivas.find((o) => o.userData.parte === 'follaje')
      let fo = vivas.find((o) => o.userData.parte === 'follaje')?.geometry
      if (frondas) {
        // En palmas, helechos y magueyes se señala la línea central de la hoja, no el tallo de donde sale.
        const q = reales(frondas), U = fo.attributes.uvH, c = []
        for (let i = 0; i < q.length / 3; i++) if (!U || abs(U.getX(i) - 0.5) < 0.1) c.push(q[i * 3], q[i * 3 + 1], q[i * 3 + 2])
        fo = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(c.length ? c : q, 3))
      }
      const ma = vivas.find((o) => o.userData.parte === 'madera')?.geometry, so = vivas.find((o) => o.userData.parte === 'solido')?.geometry, gm = hierba?.geometry, dy = plantaG.position.y, dz = plantaG.position.z, es = plantaG.scale.x, sala = laminasDe(p), pon = (n, q, ir) => q && sala.includes(ir) && lista.push({ n, p: [q[0] * es, q[1] * es + dy, q[2] * es + dz], ir })
      const K = (x, y, z, a, b) => x * a + (y - cima * 0.5) * b + z * 0.35
      if (gm) {
        pon(nombreDe(p, 'hoja'), busca(gm, (x, y, z, _, c) => (c === CLASE.hoja || c === CLASE.paralela || c === CLASE.aguja ? z * 0.3 - abs(x + radio * 0.5) - abs(y - cima * 0.35) : NO)), 'hoja')
        pon('Tallo', busca(gm, (x, y, z, _, c) => (c === CLASE.tallo ? z * 0.5 + x * 0.2 - abs(y - cima * 0.3) * 2 : NO)), 'tallo')
        if (p.flor) pon('Flor', busca(gm, (x, y, z, _, c) => (c === CLASE.petalo ? x + y * 0.4 + z * 0.3 : NO)), 'flor')
      } else {
        const hj = fo || so
        if (hj) pon(TIPO_HOJA[laHoja(p, sp).t][0].startsWith('Espinas') ? 'Espinas' : 'Hoja', busca(hj, (x, y, z, v) => (v > 99 ? NO : fo ? K(x, y, z, -1, 0.25) : z * 0.1 - abs(x + radio * 0.55) - abs(y - cima * 0.5) * 0.6)), 'hoja')
        if (ma || so) pon(nombreDe(p, 'tallo'), busca(ma || so, (x, y, z, v, c) => (v > 99 || c === CLASE.hoja || c === CLASE.paralela ? NO : z + x * 0.4 - abs(y - cima * (fo ? 0.13 : 0.35)) * 3)), 'tallo')
        // En las rosetas la flor y el fruto nacen del centro; en los árboles, entre las hojas.
        const centro = frondas && ((so && busca(so, (x, y, z, _, c) => (c === CLASE.piel || c === CLASE.petalo ? x + z * 0.4 : NO))) || [0.02 * alto, Math.max(0, cima - 0.03 * alto), 0.03 * alto])
        // Si no hay mes en que se le vea, no se señala un lugar vacío.
        const sale = (k) => !p.meses[k] || p.meses[k].length || (so && busca(so, (x, y, z, _, c) => (c === CLASE[k === 'flor' ? 'petalo' : 'piel'] ? y : NO)))
        if (laFlor(p) && hj && sale('flor')) { const f = !fo && busca(so, (x, y, z, v) => (v > 99 && v < 180 ? K(x, y, z, 0.75, 0.75) : NO)); pon('Flor', centro || f || busca(hj, (x, y, z, v) => (v > 99 ? NO : K(x, y, z, 0.75, 0.75))), 'flor'); if (f && !centro) lista.at(-1).ve = () => E.temporada.value.y > 0.5 }
        if (elFruto(p) && hj && fo && sale('fruto')) pon(nombreDe(p, 'fruto'), centro || busca(hj, (x, y, z) => x + z * 0.35 - abs(y - cima * 0.6) * 0.6), 'fruto')
      }
      for (const q of puntos) lista.push({ n: RAIZ_PROPIA[p.id]?.[2]?.[q.n] || q.n, p: [q.p[0], q.p[1] - agua, q.p[2]], raiz: 1 })
      // Todo lo que debe caber en la lámina, visto en su postura de descanso.
      const ve = new T.Matrix4().makeRotationX(cabeceo).multiply(new T.Matrix4().makeRotationY(giro)).elements, lim = [1e9, -1e9, 1e9, -1e9]
      const mete = (x, y, z) => { const X = ve[0] * x + ve[4] * y + ve[8] * z, Y = ve[1] * x + ve[5] * y + ve[9] * z; lim[0] = min(lim[0], X); lim[1] = max(lim[1], X); lim[2] = min(lim[2], Y); lim[3] = max(lim[3], Y) }
      for (const o of E ? vivas : [hierba]) { const q = reales(o), s = 3 * max(1, floor(q.length / 30000)); for (let i = 0; i < q.length; i += s) mete(q[i] * es, q[i + 1] * es + dy, q[i + 2] * es + dz) }
      if (!aerea) for (const x of [-0.5, 0.5]) for (const y of [agua ? 0.02 : 0, -agua - (flota ? FL.prof : prof)]) for (const z of [0, -(flota ? FL.fondo : fondoB)]) mete(x * (flota ? FL.ancho : ancho), y, z)
      else mete(0, -prof, 0)
      if (!chica) mete(medida.position.x - 0.2, 1.32, 0)
      const w = 2 * max(-lim[0], lim[1]), h = lim[3] - lim[2]
      let g = 1, gM = 1
      // Una planta joven no es un tronco pelón, es una planta chica con sus hojas. El árbol empieza con pocas ramas,
      // y la palma abre primero la corona y después sube el tronco. El maíz lleva hojas en todo el tallo: crece parejo.
      const deHojas = vivas.find((o) => o.userData.parte === 'follaje'), pareja = anual(p.modelo), palma = !!(sp.roseta && sp.tronco && deHojas && !pareja), tam0 = deHojas?.material.uniforms?.tam.value
      let desde = 1
      const pie = [0, 0, 0]
      if (deHojas) {
        const V = deHojas.geometry.attributes.vida, P = deHojas.geometry.attributes.position, l = []
        for (let i = 0; i < V.count; i += 6) l.push(V.getX(i))
        l.sort((a, b) => a - b)
        if (!palma && !pareja) desde = limita(((l[floor(l.length * 0.36)] / 255) * 0.92 + 0.13) / 1.07, 0.4, 0.97)
        for (let i = 0; i < P.count; i++) { pie[0] += P.getX(i) / P.count; pie[1] += P.getY(i) / P.count; pie[2] += P.getZ(i) / P.count }
      }
      const ajusta = () => {
        const f = mezcla(0.03, 1, pow(g, 1.35)), brotes = brota || g > 0.035, adulta = p.id === 'maguey' ? suave(0.88, 0.97, g) : suave(0.5, 0.7, g), e = palma ? 1 : deHojas ? mezcla(desde, 1, g) : max(0.1, g), S = palma ? 1 : f / e
        if (madura !== adulta) { madura = adulta; estacion() }
        plantaG.scale.setScalar(es * S)
        if (palma) {
          const sube = mezcla(0.012, 1, pow(max(0, (g - 0.12) / 0.88), 1.25)), gordo = mezcla(0.16, 1, suave(0, 0.75, g)), hojas = mezcla(0.05, 1, suave(-0.08, 0.6, g))
          for (const o of vivas) {
            if (o.userData.parte === 'madera') o.scale.set(gordo, sube, gordo)
            else { o.scale.setScalar(hojas); o.position.set(pie[0] * (gordo - hojas), pie[1] * (sube - hojas), pie[2] * (gordo - hojas)) }
          }
        } else if (tam0) deHojas.material.uniforms.tam.value = tam0 * pow(S, sp.copa ? -0.3 : 0)
        plantaG.visible = brotes
        grano.visible = !brota && g < 0.14
        grano.scale.setScalar(1)
        for (const o of vivas) { o.userData.ind.setY(0, e); o.userData.ind.needsUpdate = true }
        raizG.scale.setScalar(aerea ? 1 : flota ? 1 : max(0.0001, mezcla(0, 1, pow(g, 0.8))))
        raizG.visible = g > 0.02
      }
      return {
        G, giro, cabeceo, tope: [1.15, -0.05, 0.75], caja: { w, h, x: 0, y: (lim[2] + lim[3]) / 2 / cos(cabeceo), z: 0, f: w }, real: 1, puntos: lista, sinPared: true, vivo: true, ancho: 0.78,
        partes: () => (gM > 0.9 ? lista.filter((q) => !q.ve || q.ve()) : gM > 0.3 ? lista.filter((q) => q.raiz) : []),
        perillas: {
          vida(x) { gM = x; return ETAPAS.find((q) => x < q[0])[1] || nace(p) },
          mes(x) { mes = x - 0.5; estacion(); return `${MESES[x - 1]} · ${estado(p, mes)[1].toLowerCase()}` },
        },
        paso(dt) { if (abs(gM - g) < 0.001) return false; g = calma ? gM : mezcla(g, gM, 1 - exp(-dt * 6)); if (abs(gM - g) < 0.002) g = gM; ajusta(); return true },
        libera() { E?.libera(); tierra?.userData.libera(); medida.material?.map?.dispose() },
      }
    },
    // ---------- El tallo cortado a lo ancho ----------
    tallo() {
      const G = new T.Group(), q = rodaja(p.id, sp.corteza?.col, nivel ? 1024 : 640), piel = cascara(p, sp, q), alto = piel.alto, tex = new T.CanvasTexture(q.canvas)
      tex.colorSpace = T.SRGBColorSpace
      tex.anisotropy = 8
      const M = new Malla(), mt = new T.MeshLambertMaterial({ map: tex })
      // La madera es casi redonda; sólo la corteza se quiebra.
      const orilla = (a, w) => (w <= q.B ? piel.contorno(a) * w : mezcla(piel.contorno(a) * q.B, piel.radio(a, 1), (w - q.B) / (1 - q.B)))
      M.parche(nivel ? 300 : 180, 30, (u, w) => { const a = u * TAU, R = orilla(a, w); return [cos(a) * R, alto / 2, sin(a) * R] }, { cierra: true, uv: (u, w) => [0.5 + 0.5 * w * cos(u * TAU), 0.5 - 0.5 * w * sin(u * TAU)] })
      const tapa = pieza(M, { mat: mt }), Mc = new Malla()
      piel.dibuja(Mc)
      const lado = pieza(Mc)
      G.add(tapa, lado)
      const en = (r, a) => { const R = orilla(a, r); return [cos(a) * R, alto / 2 + 0.004, sin(a) * R] }
      // Anillo que se elige con la perilla.
      let aro = null
      const marca = (i) => {
        if (aro) { G.remove(aro); aro.geometry.dispose() }
        const M = new Malla(), z = q.radios[i], g = max(0.004, (z - (q.radios[i - 1] || 0)) * 0.34)
        M.parche(200, 1, (u, w) => { const a = u * TAU, R = q.donde(z, a) * piel.contorno(a) + (w - 0.5) * 2 * g; return [cos(a) * R, alto / 2 + 0.006, sin(a) * R] }, { cierra: true })
        G.add((aro = new T.Mesh(M.geometria(), marcaM)))
      }
      return {
        G, giro: 0.12, cabeceo: (alto > 1 ? 40 : 57) * RAD, caja: encierra([tapa, lado], 0.12, (alto > 1 ? 40 : 57) * RAD), ancho: 0.62,
        puntos: q.partes.map((x) => ({ n: x.n, p: en(x.r, x.a) })),
        perillas: q.radios.length && q.secos.length ? { edad(x) { marca(x - 1); const seco = q.secos.some((s) => x - 1 === s || x - 1 === s + 1); return `${x} ${x == 1 ? 'año' : 'años'}${seco ? ' · año difícil' : ''}` } } : {},
        anillos: q.secos.length ? q.radios.length : 0, libera: () => { tex.dispose(); mt.dispose() },
      }
    },
    // ---------- La hoja ----------
    hoja() {
      const q = laHoja(p, sp), M = new Malla(), G = new T.Group()
      q.dibuja(M, semilla(11))
      const o = pieza(M)
      G.add(o)
      const c = encierra([o], 0.16, 0), cerca = (x, y) => busca(o.geometry, (a, b, z) => -hypot(a - x, b - y) + z * 0.02)
      return { G, giro: 0.16, cabeceo: 0.06, caja: c, real: q.real / c.h, ancho: 0.6, puntos: q.puntos.map(([n, x, y, z]) => ({ n, p: z == null ? cerca(x, y) : [x, y, z] })), t: q.t }
    },
    // ---------- La flor: abre, cierra y se desarma ----------
    flor() {
      const q = laFlor(p), G = new T.Group(), f = typeof q.modelo === 'string' ? FLORES[q.modelo] : q.modelo, z = q.eje === 'z', fijo = f.especial && !z, eje = z ? 2 : 1, hay = new Set()
      let ab = 1, abM = 1, ex = 0, exM = 0, fino = [1.3, 2, 2.6][nivel]
      const arma = (a) => { const M = new Malla(); dibujaFlor(M, q.modelo, semilla(9), { abre: a, fino }); return M }
      let M = arma(1)
      // Las flores con cientos de piezas se dibujan con menos caras: a esa talla se ven igual.
      for (const tope = [45000, 90000, 130000][nivel]; M.n > tope && fino > 0.62; ) { fino = max(0.62, fino * max(0.55, Math.sqrt(tope / M.n) * 0.96)); M = arma(1) }
      const o = pieza(M), g = o.geometry, V = g.attributes.verticilo
      let base = Float32Array.from(M.pos)
      for (let i = 0; i < V.count; i++) hay.add(V.getX(i))
      G.add(o)
      const orden = [...hay].filter((k) => q.partes[k]).sort(), giro = z ? 0.42 : 0.35, cabeceo = q.mira * RAD
      // Cuánto se separa cada verticilo para que quede completo uno encima del otro.
      const lejos = [0, 0, 0, 0, 0]
      const mideCapas = () => {
        let techo = null
        for (const k of [0, 1, 2, 3, 4]) {
          let a = 1e9, b = -1e9
          for (let i = 0; i < V.count; i++) if (V.getX(i) === k) { const y = base[i * 3 + eje]; a = min(a, y); b = max(b, y) }
          if (a > b) continue
          if (k === 0) { lejos[0] = 0; techo = max(-0.02, min(b, 0.1)); continue }
          lejos[k] = techo == null ? 0 : max(0, techo + 0.1 - a)
          techo = max(techo ?? -9, b + lejos[k])
        }
      }
      mideCapas()
      const vuelca = () => { const P = g.attributes.position.array; for (let i = 0; i < V.count; i++) { const j = i * 3; P[j] = base[j]; P[j + 1] = base[j + 1]; P[j + 2] = base[j + 2]; P[j + eje] += lejos[V.getX(i)] * ex } g.attributes.position.needsUpdate = true; g.boundingSphere = null }
      const vale = (k, x, y, w) => k > 0 || (z ? w : y) > -0.34, cajaDe = () => encierra([o], giroD(), cabD(), vale), giroD = () => (exM && z ? 1.05 : giro), cabD = () => (exM ? (z ? 8 : 14) * RAD : cabeceo)
      const lado = { 0: [-0.2, -1], 1: [-0.9, -0.35], 2: [0.95, 0.35], 3: [-0.75, 0.6], 4: [0.35, 0.85] }
      // El punto de cada parte se busca del lado que queda a la vista. Una rejilla guarda lo más cercano al ojo en cada cuadrito.
      let pose = [giro, cabeceo], rej = null
      const REJ = 34
      const mira = (gi, ca) => {
        pose = [gi, ca]
        const e = new T.Matrix4().makeRotationX(ca).multiply(new T.Matrix4().makeRotationY(gi)).elements, P = g.attributes.position.array
        rej = { e, z: new Float32Array(REJ * REJ).fill(-9), en: (X, Y) => limita(floor((X / 2.4 + 0.5) * REJ), 0, REJ - 1) + REJ * limita(floor((Y / 2.4 + 0.5) * REJ), 0, REJ - 1) }
        for (let i = 0; i < P.length; i += 3) { const x = P[i], y = P[i + 1], w = P[i + 2], c = rej.en(e[0] * x + e[4] * y + e[8] * w, e[1] * x + e[5] * y + e[9] * w - centro), Z = e[2] * x + e[6] * y + e[10] * w; if (Z > rej.z[c]) rej.z[c] = Z }
      }
      let centro = 0
      // Un rayo desde la cámara dice si otra pieza queda delante del punto.
      const tapado = (a, k) => { if (!G.parent) return false; G.updateWorldMatrix(true, true); v3.set(...a).applyMatrix4(o.matrixWorld); const l = v3.distanceTo(C.position); rayo.set(C.position, v3.sub(C.position).normalize()); const h = rayo.intersectObject(o)[0]; return !!h && h.distance < l - 0.01 * cuerpo.scale.x && V.getX(h.face.a) !== k }
      const punto = (k, no = []) => {
        const m = rej.e, [ax, ay] = lado[k]
        const q0 = busca(g, (x, y, w, c, cl) => { if (c !== k || no.some((n) => hypot(n[0] - x, n[1] - y, n[2] - w) < 0.06)) return NO; if (k === 0 && (z ? w : y) < -1) return NO; if (k === 3 && f.estambres && cl !== CLASE.polen) return NO + 1e6; if (k === 1 && !z && f.receptaculo?.v === 1 && hypot(x, w) < f.receptaculo.r * 1.06) return NO; const X = m[0] * x + m[4] * y + m[8] * w, Y = m[1] * x + m[5] * y + m[9] * w, Z = m[2] * x + m[6] * y + m[10] * w, tapa = rej.z[rej.en(X, Y - centro)] - Z > 0.07 ? 40 : 0; return (k === 0 ? Z * 0.5 - abs((z ? w : y) + 0.31) * 4 : X * ax * 0.8 + Y * ay * 0.8 + Z * 0.55) - tapa })
        if (!q0) return null
        const X = m[0] * q0[0] + m[4] * q0[1] + m[8] * q0[2], Y = m[1] * q0[0] + m[5] * q0[1] + m[9] * q0[2], Z = m[2] * q0[0] + m[6] * q0[1] + m[10] * q0[2]
        return rej.z[rej.en(X, Y - centro)] - Z > 0.07 ? null : !tapado(q0, k) ? q0 : no.length < 8 ? punto(k, [...no, q0]) : null
      }
      const puntosDe = () => orden.map((k) => ({ n: q.partes[k][0], p: punto(k), v: k })).filter((x) => x.p)
      // De cerca, el estambre y el pistilo también tienen partes con nombre.
      const detalle = (k) => {
        const l = [], sube = (n, a) => a && l.push({ n, p: a, v: k })
        if (k === 3 && f.estambres && !f.especial && !['alcatraz', 'girasol', 'nochebuena', 'bugambilia', 'cempasuchil', 'dalia'].includes(q.modelo)) {
          const an = punto(3), fl = an && busca(g, (x, y, w, c, cl) => (c === 3 && cl !== CLASE.polen ? -hypot(x - an[0] * 0.55, y - an[1] * 0.5, w - an[2] * 0.55) : NO))
          sube('Antera: guarda el polen', an); sube('Filamento', fl)
        } else if (k === 4 && f.pistilo && !f.especial) {
          let a = 1e9, b = -1e9
          for (let i = 0; i < V.count; i++) if (V.getX(i) === 4) { const y = g.attributes.position.array[i * 3 + eje]; a = min(a, y); b = max(b, y) }
          const al = (t) => busca(g, (x, y, w, c) => (c === 4 ? -abs((z ? w : y) - mezcla(a, b, t)) * 3 + (z ? y : w) * 0.4 : NO))
          sube('Estigma: atrapa el polen', al(0.99)); if (b - a > 0.16) sube('Estilo', al(0.62)); sube('Ovario: será el fruto', al(0.1))
        }
        return l
      }
      mira(giro, cabeceo)
      let puntos = puntosDe()
      const r = {
        mira(gi, ca) { mira(gi, ca); r.elige(te.uniforms.resalta.value) },
        G, giro, cabeceo, caja: null, real: q.ancho, ancho: 0.62, get puntos() { return puntos }, orden, textos: q.partes, puede: !fijo && orden.filter((k) => k > 0).length > 1, abre: !f.especial || z, z,
        elige(k) { te.uniforms.resalta.value = k; const d = k < 0 ? [] : detalle(k); puntos = k < 0 ? puntosDe() : d.length ? d : puntosDe().filter((x) => x.v === k) },
        desarma() { exM = exM ? 0 : 1; if (exM) { abM = max(abM, 0.85) } return exM },
        get abierta() { return exM },
        perillas: { abre(x) { abM = +x; return x < 0.08 ? 'Botón' : x < 0.55 ? 'Abriendo' : x < 0.97 ? 'Casi abierta' : 'Abierta' } },
        paso(dt) {
          let c = false
          if (abs(ab - abM) > 0.002) {
            ab = calma ? abM : mezcla(ab, abM, 1 - exp(-dt * 7)); if (abs(ab - abM) < 0.004) ab = abM
            M = arma(ab)
            if (M.n !== V.count) return false
            base = Float32Array.from(M.pos)
            const N = g.attributes.normal.array; for (let i = 0, j = 0; i < M.nor.length; i += 3, j += 4) { N[j] = M.nor[i] * 127; N[j + 1] = M.nor[i + 1] * 127; N[j + 2] = M.nor[i + 2] * 127 }
            g.attributes.normal.needsUpdate = true
            mideCapas(); c = true
          }
          if (abs(ex - exM) > 0.001) { ex = calma ? exM : mezcla(ex, exM, 1 - exp(-dt * 4.5)); if (abs(ex - exM) < 0.003) ex = exM; c = true }
          if (c) { vuelca(); if (ex === exM && ab === abM) { mira(giroD(), cabD()); r.elige(te.uniforms.resalta.value); r.asienta?.() } }
          return c
        },
        // Al desarmarse hace falta más espacio y otro punto de vista.
        postura() { const e0 = ex; ex = exM; vuelca(); const c = cajaDe(); ex = e0; vuelca(); return { caja: c, giro: giroD(), cabeceo: cabD() } },
        toca(cual) { return V.getX(cual) },
      }
      r.caja = cajaDe()
      return r
    },
    // ---------- El fruto: entero o partido en dos ----------
    fruto() {
      const q = elFruto(p), G = new T.Group(), fino = nivel ? 1.35 : 1, Me = new Malla(), pe = dibujaFruto(Me, q.modelo, semilla(4), { fino }), entero = pieza(Me)
      G.add(entero)
      let s = 0, sM = 0, A, B, pa = [], cajaA
      if (q.abre) {
        const Mc = new Malla()
        pa = dibujaFruto(Mc, q.modelo, semilla(4), { fino, corte: true })
        A = pieza(Mc)
        B = new T.Mesh(A.geometry, te.m)
        B.castShadow = B.receiveShadow = true
        A.visible = B.visible = false
        G.add(A, B)
      }
      const caj = encierra([entero], 0.3, 0.1), ancho = q.ancho, cabA = 58 * RAD
      const coloca = () => {
        if (!A) return
        const k = s * s * (3 - 2 * s), on = s > 0.001, sep = max(caj.w, ancho ? caj.w : 0.4) * 0.6
        entero.visible = !on; A.visible = B.visible = on
        if (ancho) { A.position.set(sep * k, 0, 0); B.rotation.set(PI - 0.5 * k, 0, 0.25 * k); B.position.set(-sep * k, 0.1 * k, 0) }
        else { A.position.set(sep * k, 0, -0.05 * k); A.rotation.y = -0.12 * k; B.rotation.set(0, PI + 0.55 * k, 0); B.position.set(-sep * k, 0, 0.12 * k) }
      }
      const r = {
        G, giro: 0.3, cabeceo: ancho ? 0.3 : 0.1, caja: caj, real: (q.f.talla || 0.05) / max(0.2, caj.h > 1.4 ? 1 : caj.h), ancho: 0.6, puede: q.abre,
        get puntos() { return sM && A ? pa.map((x) => ({ n: x.n, p: x.p, de: A })) : q.abre ? [] : pe.map((x) => ({ n: x.n, p: x.p })) },
        parte() { sM = sM ? 0 : 1; return sM },
        get partido() { return sM },
        perillas: {},
        paso(dt) { if (s === sM) return false; s = calma ? sM : sM ? min(1, s + dt * 1.15) : max(0, s - dt * 1.6); coloca(); if (s === sM) r.asienta?.(); return true },
        postura() { const s0 = s; s = sM; coloca(); const gi = sM ? 0 : 0.3, ca = sM ? (ancho ? cabA : 0.12) : ancho ? 0.3 : 0.1; const c = sM ? encierra([A, B], gi, ca) : caj; s = s0; coloca(); return { caja: c, giro: gi, cabeceo: ca } },
      }
      return r
    },
  }
  const marcaM = new T.MeshBasicMaterial({ color: '#e0466f', side: T.DoubleSide })

  // ---------- Panel ----------
  const titulo = () => p.inventada ? `<div class="tope">${btn('laboratorio', I(ArrowLeft, 17) + 'Volver al laboratorio', 'liso')}</div><h1>${p.nombre}</h1><p class="cientifico"><i>${p.cientifico}</i></p><div id="estudia"></div>` : `<div class="tope">${btn('vuelve', I(ArrowLeft, 17) + 'Volver al jardín', 'liso')}<span class="otras">${icono('otraPlanta:-1', ChevronLeft, 'Planta anterior')}${icono('otraPlanta:1', ChevronRight, 'Planta siguiente')}</span></div>
  <h1>${p.nombre}</h1><p class="cientifico"><i>${p.cientifico}</i> · ${p.familia}</p>
  <div class="laminas" role="group" aria-label="Qué parte quieres estudiar">${laminasDe(p).map((l) => btn('lamina:' + l, nombreDe(p, l), '', '', l === lam)).join('')}</div><div id="estudia"></div>`
  function texto() {
    const q = L, x = $('estudia'), h = (t) => `<h2>${t}</h2>`, P = (t) => (t ? `<p>${t}</p>` : ''), bot = (ir, ic, t, on) => btn(ir, I(ic, 17) + `<span>${t}</span>`, 'accion', '', on), pie = `<div class="acciones">${bot('trabajo', Printer, 'Hoja de trabajo')}</div>`
    let s = ''
    if (lam === 'planta') {
      const [t, d] = RAIZ_PROPIA[p.id] || TIPO_RAIZ[p.raiz]
      s = P(`Mide: ${p.altura.charAt(0).toLowerCase() + p.altura.slice(1)}. Vive: ${p.vida.charAt(0).toLowerCase() + p.vida.slice(1)}.`) + perilla('vida', `De ${nace(p).toLowerCase()} a adulta`, 1, 'min="0" max="1" step="any"') + perilla('mes', 'Mes', mesDe(mes) + 1, 'min="1" max="12" step="1"') + h(t) + P(d)
    } else if (lam === 'tallo') {
      const [t, d] = explica(p.id)
      s = h(t) + P(d) + (q.anillos ? perilla('edad', 'Cuenta los anillos', floor(q.anillos * 0.42) + 1, `min="1" max="${q.anillos}" step="1"`) + `<p class="chico">Este corte es un ejemplo: cada ${TALLO[p.id].quien || 'árbol'} guarda su propia historia.</p>` : '')
    } else if (lam === 'hoja') {
      const [t, d] = HOJA_PROPIA[p.id] || TIPO_HOJA[q.t]
      s = h(t) + P(p.hoja) + P(d) + (/espina|escama|penca|vaina/.test(laHoja(p, sp).t) ? '' : `<div class="acciones">${bot('contraluz', Sun, 'Ver a contraluz', !!contraM)}</div>`)
    } else if (lam === 'flor') {
      s = (p.inventada ? panel() : h(p.flor.nombre || 'La flor') + P(p.flor.texto)) + `<div class="formula">${formula(p.flor.formula).map((l) => l.map((y) => (y.sexo ? `<span>${y.sexo}</span>` : `<span><b>${y.t}</b>${y.d}</span>`)).join('')).join('')}</div>` + (q.abre ? perilla('abre', 'Del botón a la flor', 1, 'min="0" max="1" step="any"') : '') + (q.puede ? `<div class="acciones">${bot('desarma', Ungroup, q.abierta ? 'Volver a armar' : 'Desarmar la flor', !!q.abierta)}</div>` : '') + `<div class="verticilos">${q.orden.map((k) => btn('verticilo:' + k, `<b>${q.textos[k][0]}</b><span>${q.textos[k][1]}</span>`, 'v' + k, '', elegido === k)).join('')}</div>`
    } else s = h(p.fruto.tipo) + P(p.fruto.texto) + (q.puede ? `<div class="acciones">${bot('parte', Scissors, q.partido ? 'Volver a juntar' : 'Partir a la mitad', !!q.partido)}</div>` : '')
    x.innerHTML = s + `<ol class="leyenda"></ol>` + pie
    for (const e of x.querySelectorAll('[data-perilla]')) mueve(e, true)
    if (p.inventada) document.querySelector('#lamina .cientifico i').textContent = p.cientifico
  }
  function mueve(e, callado) {
    const k = e.dataset.perilla, o = $('estudia').querySelector(`output[data-de="${k}"]`), s = L.perillas[k]?.(+e.value)
    if (o && s) o.textContent = s
    e.setAttribute('aria-valuetext', s || '')
    e.style.setProperty('--v', (e.value - e.min) / (e.max - e.min))
    sucio = 2
    if (!callado && (k === 'vida' || k === 'mes')) etiqueta()
  }
  // ---------- Letreros con su línea ----------
  let puntos = [], holgura = 0.8
  function etiqueta() {
    puntos = (L.partes ? L.partes() : L.puntos).filter((q) => q.p)
    numeros = angosto() || area.w < 620
    $('estudio').classList.toggle('numeros', numeros)
    $('piezas').innerHTML = puntos.map((q, i) => btn(q.ir ? 'lamina:' + q.ir : 'senala:' + i, `<b>${i + 1}</b><span>${esc(q.n)}${q.ir ? I(ChevronRight, 14) : ''}</span>`, q.ir ? 'pieza lleva' : 'pieza', numeros ? q.n : '')).join('')
    $('hilos').innerHTML = puntos.map(() => '<path/><circle r="3.4"/>').join('')
    // En pantallas angostas la lista de partes lleva los mismos números que el dibujo.
    for (const b of document.querySelectorAll('.verticilos button')) { const i = numeros ? puntos.findIndex((q) => q.v != null && b.classList.contains('v' + q.v)) : -1; b.dataset.n = i < 0 || elegido >= 0 ? '' : i + 1 }
    const l = document.querySelector('#estudia .leyenda')
    if (l) l.innerHTML = numeros && !(lam === 'flor' && elegido < 0) ? puntos.map((q, i) => `<li>${btn(q.ir ? 'lamina:' + q.ir : 'senala:' + i, `<b>${i + 1}</b>${esc(q.n)}`)}</li>`).join('') : ''
    els = [...$('piezas').children]
    hilos = [...$('hilos').children]
    let ancho = 0
    for (const [i, q] of puntos.entries()) { q.alto = els[i].offsetHeight; q.ancho = els[i].offsetWidth; q.y = null; ancho = max(ancho, q.ancho) }
    // El modelo deja libre el lugar que piden los letreros más largos.
    holgura = numeros || !puntos.length ? 0.84 : max(0.4, (area.w - 2 * (ancho + 50)) / area.w)
    lados = true
    sucio = max(sucio, 1)
  }
  let lados = true
  function acomoda(dt) {
    const cx = area.x + area.w / 2, cy = area.y + area.h / 2, mw = (caja.w * cuerpo.scale.x * ppu) / v.z / 2
    for (const q of puntos) { v3.set(...q.p); if (q.de) q.de.localToWorld(v3); else cuerpo.localToWorld(v3); q.zz = v3.z; v3.project(C); q.px = (v3.x * 0.5 + 0.5) * W; q.py = (0.5 - v3.y * 0.5) * H }
    let quieto = true
    if (numeros) {
      // Pantalla angosta: números junto a cada parte y sus nombres abajo.
      for (const q of puntos) { const dx = q.px - cx, dy = q.py - cy, l = hypot(dx, dy) || 1; q.tx = q.px + (dx / l) * 24; q.ty = q.py + (dy / l) * 24 }
      for (let k = 0; k < 6; k++) for (let i = 0; i < puntos.length; i++) for (let j = i + 1; j < puntos.length; j++) { const a = puntos[i], b = puntos[j], dx = b.tx - a.tx, dy = b.ty - a.ty || 0.1, l = hypot(dx, dy) || 1; if (l < 34) { const s = (34 - l) / 2 / l; a.tx -= dx * s; a.ty -= dy * s; b.tx += dx * s; b.ty += dy * s } }
      for (const [i, q] of puntos.entries()) { q.tx = limita(q.tx, area.x + 18, area.x + area.w - 18); q.ty = limita(q.ty, area.y + 18, area.y + area.h - 16); els[i].style.transform = `translate(${q.tx - 22}px,${q.ty - 22}px)`; traza(i, q.tx, q.ty, q) }
      return true
    }
    if (lados) {
      // Reparte los letreros a los dos lados, cada uno cerca de lo que señala.
      const l = puntos.filter((q) => !q.de).sort((a, b) => a.px - b.px), n = l.length
      for (const q of puntos) if (q.de) q.der = true
      l.forEach((q, i) => { const d = q.px - cx; q.der = abs(d) > mw * 0.12 ? d > 0 : i >= n / 2 })
      for (const s of [true, false]) { const de = l.filter((q) => q.der === s); if (de.length > n * 0.7 && n > 2) (s ? de : de.reverse()).slice(0, de.length - Math.ceil(n * 0.6)).forEach((q) => (q.der = !s)) }
      lados = false
    }
    for (const s of [true, false]) {
      const l = puntos.filter((q) => q.der === s).sort((a, b) => a.py - b.py)
      let y = area.y + 8
      for (const q of l) { q.ty = max(y + q.alto / 2, limita(q.py + (q.py - cy) * 0.12, area.y, area.y + area.h)); y = q.ty + q.alto / 2 + 12 }
      let b = area.y + area.h - 8
      for (const q of [...l].reverse()) { q.ty = min(q.ty, b - q.alto / 2); b = q.ty - q.alto / 2 - 12 }
      for (const q of l) q.tx = s ? min(area.x + area.w - q.ancho - 4, cx + max(mw + 46, 60)) : max(area.x + q.ancho + 4, cx - max(mw + 46, 60))
    }
    for (const [i, q] of puntos.entries()) {
      if (q.y == null || calma) q.y = q.ty
      else { q.y += (q.ty - q.y) * (1 - exp(-dt * 12)); if (abs(q.ty - q.y) > 0.4) quieto = false }
      els[i].style.transform = `translate(${q.der ? q.tx : q.tx - q.ancho}px,${q.y - q.alto / 2}px)`
      if (q.lado !== q.der) els[i].classList.toggle('izq', !(q.lado = q.der))
      traza(i, q.tx, q.y, q)
    }
    return quieto
  }
  function traza(i, x, y, q) {
    const fuera = q.px < area.x - 6 || q.px > area.x + area.w + 6 || q.py < area.y - 30 || q.py > area.y + area.h + 30, atras = q.zz < -0.6 && !L.sinPared && !L.mira, s = numeros ? 0 : q.der ? -14 : 14
    hilos[i * 2].setAttribute('d', `M${x} ${y}l${s} 0L${q.px} ${q.py}`)
    hilos[i * 2 + 1].setAttribute('cx', q.px)
    hilos[i * 2 + 1].setAttribute('cy', q.py)
    const op = fuera ? 0 : atras ? 0.3 : 1
    if (q.op !== op) { q.op = op; hilos[i * 2].style.opacity = hilos[i * 2 + 1].style.opacity = op; els[i].style.opacity = op ? max(0.55, op) : 0; els[i].style.visibility = op ? '' : 'hidden' }
  }
  const PASOS = [0.0005, 0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20]
  function regla() {
    const e = $('regla'), k = L.real ? (ppu * cuerpo.scale.x) / L.real : 0, m = k && PASOS.find((x) => x * k > 52)
    e.hidden = !m
    if (!m) return
    e.style.setProperty('--w', (m * k).toFixed(1) + 'px')
    const s = m < 0.001 ? 'medio milímetro' : m < 0.01 ? m * 1000 + ' mm' : m < 1 ? Math.round(m * 100) + ' cm' : m + ' m'
    if (e.dataset.s !== s) { e.dataset.s = s; e.lastElementChild.textContent = s }
  }
  // ---------- Cámara ----------
  function mide() {
    W = lienzo.clientWidth || 1
    H = lienzo.clientHeight || 1
    if (!abierto) return
    R.setPixelRatio(min(devicePixelRatio || 1, [1.5, 1.6, 2][nivel]))
    R.setSize(W, H, false)
    // En una clase la barra de la lección ocupa el pie, y en el celular también el lugar de los textos.
    const b = $('lamina').getBoundingClientRect(), c = $('cabeza').getBoundingClientRect(), barra = $('paso')?.getBoundingClientRect(), pie = barra?.height ? barra.top : H, abajo = b.top > H * 0.25
    if (!b.width) Object.assign(area, { x: 6, y: c.bottom + 4, w: W - 12, h: pie - c.bottom - 16 })
    else if (abajo) Object.assign(area, { x: 6, y: c.bottom + 4, w: W - 12, h: b.top - c.bottom - 16 })
    else Object.assign(area, { x: b.right + 12, y: c.bottom + 6, w: W - b.right - 84, h: min(H - c.bottom - 44, pie - c.bottom - 18) })
    fondo.material.uniforms.k.value = 1 / R.getPixelRatio()
    if (L) etiqueta()
    sucio = 2
  }
  function camara(a = area, w = W, h = H) {
    const k = cuerpo.scale.x, sitio = a !== area ? 0.86 : numeros ? 0.84 : min(L?.ancho ?? 0.62, holgura)
    ppu = min((a.w * sitio) / (caja.w * k), (a.h * 0.87) / (caja.h * k)) * v.z
    const d = h / (2 * Math.tan(12 * RAD) * ppu)
    C.aspect = w / h
    C.near = max(0.5, d - 24)
    C.far = d + 60
    C.setViewOffset(w, h, w / 2 - (a.x + a.w / 2), h / 2 - (a.y + a.h / 2), w, h)
    C.position.set(0, 0, d)
    C.updateMatrixWorld()
    aire.ojo.value.copy(C.position)
    const f = fondo.material.uniforms, m = f.mancha.value
    m.set(a.x + a.w / 2, h - (a.y + a.h * 0.5), max(min(a.w * 0.6, a.h * 0.62), 10), a === area ? 0.8 : 0)
    giroG.rotation.set(v.c, v.g, 0)
    cuerpo.position.set(-caja.x * k, -caja.y * k, -caja.z * k)
    pared.position.z = -(L?.hondo ?? 3)
    giroG.updateMatrixWorld(true)
  }
  function pinta() {
    camara()
    D.sigue(cero, 7.4)
    revela()
    foto.pinta(S, C, { abre: 0, oclusion: nivel ? 1 : 0 })
    regla()
  }
  function revela() {
    u.papel.value = 1; u.expo.value = EXPO; u.sat.value = SAT; u.frio.value = 0; u.noche.value = 0; u.onda.value.w = 0; u.foco.value = C.position.z; u.t.value = t % 7
    u.velo.value = velo
    u.veloC.value.set(PAPEL)
    foto.mAO.uniforms.radio.value = L?.sinPared ? 0.22 : 0.34
    clima.copaP.value.z = 0
    clima.humedad.value = 0
  }
  function anima(dt) {
    if (!abierto || !L) return
    const h = min(dt, 0.05), e = 1 - exp(-h * 9)
    ocio += dt
    let vive = false
    if (L.paso?.(h)) { vive = true; sucio = 2 }
    if (abs(velo - veloM) > 0.002) { velo += (veloM - velo) * (1 - exp(-dt * (veloM ? 16 : 6))); if (abs(velo - veloM) < 0.004) velo = veloM; sucio = 2 }
    if (abs(contraluz - contraM) > 0.001) { contraluz = calma ? contraM : mezcla(contraluz, contraM, 1 - exp(-h * 4)); if (abs(contraluz - contraM) < 0.004) contraluz = contraM; luz(); sucio = 2 }
    if (v.gm != null) { v.g = mezcla(v.g, v.gm, e * 0.7); v.c = mezcla(v.c, v.cm, e * 0.7); sucio = 2; if (abs(v.g - v.gm) + abs(v.c - v.cm) < 0.002) { v.g = v.gm; v.c = v.cm; v.gm = null; lados = true } }
    else if (!dedos.size && abs(v.vg) + abs(v.vc) > 0.002) { v.g += v.vg * h; v.c += v.vc * h; v.vg *= exp(-h * 3.2); v.vc *= exp(-h * 3.2); topes(); sucio = 2; if (abs(v.vg) + abs(v.vc) <= 0.002) reacomoda() }
    if (abs(v.z - v.zm) > 0.001) { v.z = calma ? v.zm : mezcla(v.z, v.zm, e); sucio = 2 }
    let falta = 0
    for (const k in caja) { const d = cajaM[k] - caja[k]; falta += abs(d); caja[k] = abs(d) < 1e-4 || calma ? cajaM[k] : caja[k] + d * e * 0.6 }
    if (falta > 0.001) sucio = 2
    // La planta completa se mece con el viento; lo demás espera quieto.
    const sigue = L.vivo && !calma && ocio < 45
    if (!sucio && !sigue && quietas) return
    t += h
    aire.tiempo.value = t
    if (sucio === 2 || sigue) pinta()
    quietas = acomoda(h)
    sucio = vive ? 2 : 0
  }
  let quietas = false
  const reacomoda = () => { lados = true; if (L?.mira) { L.mira(v.g, v.c); etiqueta() } }
  const topes = () => { const l = L?.tope; if (l) { v.g = limita(v.g, -l[0], l[0]); v.c = limita(v.c, l[1], l[2]) } else v.c = limita(v.c, -1.5, 1.75) }
  function posa(q, ya) {
    Object.assign(cajaM, { w: q.caja.w, h: q.caja.h, x: q.caja.x, y: q.caja.y, z: q.caja.z })
    if (ya) { Object.assign(caja, cajaM); v.g = q.giro; v.c = q.cabeceo; v.gm = null } else { v.g = ((v.g + PI) % TAU + TAU) % TAU - PI; v.gm = q.giro; v.cm = q.cabeceo }
    v.vg = v.vc = 0
    v.zm = 1
    lados = true
    sucio = 2
  }
  // ---------- Cambiar de lámina ----------
  const espera = (ms) => new Promise((r) => setTimeout(r, calma ? 0 : ms))
  function quita() {
    if (!L) return
    cuerpo.remove(L.G)
    L.G.traverse((o) => { o.geometry?.dispose() })
    L.libera?.()
    te.uniforms.resalta.value = -1
    L = null
  }
  async function pon(l, primera) {
    if (!laminasDe(p).includes(l)) l = 'planta'
    const yo = ++turno
    lam = l
    elegido = -1
    contraM = 0
    for (const b of document.querySelectorAll('#lamina .laminas button')) b.setAttribute('aria-pressed', b.dataset.ir === 'lamina:' + l)
    if (L && !primera) { veloM = 1; $('estudio').classList.add('cambia'); await espera(190); if (yo !== turno) return }
    quita()
    contraluz = 0
    luz()
    L = HACE[l]()
    cuerpo.add(L.G)
    // Todo mide lo mismo frente a la cámara: así la luz, la sombra y el relieve siempre alcanzan.
    cuerpo.scale.setScalar(7 / max(L.caja.w, L.caja.h, (L.caja.f || 0) * 0.8))
    L.hondo = L.hondo ?? min(4.5, ((L.caja.f || 1) * cuerpo.scale.x) / 2 + 0.5)
    pared.visible = !L.sinPared
    fondo.material.uniforms.tinte.value.set(...(l === 'flor' ? SALVIA : ARENA))
    fondo.material.uniforms.forma.value = PLANTAS.indexOf(p) * 1.7 + laminasDe(p).indexOf(l) * 3.1
    L.asienta = () => etiqueta()
    velo = 1
    v.z = v.zm = 1
    posa(L, true)
    camara()
    L.mira?.(v.g, v.c)
    texto()
    etiqueta()
    aire.viento.value = 0.7
    camara()
    await R.compileAsync(S, C)
    if (yo !== turno || !abierto) return
    $('estudio').classList.remove('cambia')
    veloM = 0
    ocio = 0
    sucio = 2
    avisa('lamina', l)
  }
  // Cambia la flor inventada sin salir de la lámina ni perder el giro.
  function rehace() {
    const g = v.g, c = v.c
    quita()
    L = HACE.flor()
    cuerpo.add(L.G)
    cuerpo.scale.setScalar(7 / max(L.caja.w, L.caja.h, (L.caja.f || 0) * 0.8))
    L.hondo = min(4.5, ((L.caja.f || 1) * cuerpo.scale.x) / 2 + 0.5)
    L.asienta = () => etiqueta()
    elegido = -1
    posa(L, true)
    Object.assign(v, { g, c })
    L.mira(g, c)
  }
  function marca(k) {
    elegido = elegido === k ? -1 : k
    L.elige(elegido)
    for (const b of document.querySelectorAll('.verticilos button')) b.setAttribute('aria-pressed', b.classList.contains('v' + elegido))
    // Quien toca la flor en un celular no ve la lista: se sube hasta lo que hace esa pieza.
    document.querySelector('.verticilos [aria-pressed="true"]')?.scrollIntoView({ block: angosto() ? 'start' : 'nearest', behavior: calma ? 'auto' : 'smooth' })
    etiqueta()
    sucio = 2
  }
  // ---------- Girar, acercar y tocar ----------
  const dedos = new Map()
  let movio = 0, pellizco = 0, antes = 0
  lienzo.addEventListener('pointerdown', (e) => { if (!abierto) return; try { lienzo.setPointerCapture(e.pointerId) } catch {} dedos.set(e.pointerId, [e.clientX, e.clientY]); if (dedos.size === 1) movio = 0; v.vg = v.vc = 0; v.gm = null; antes = performance.now(); pellizco = 0; ocio = 0 })
  lienzo.addEventListener('pointermove', (e) => {
    const a = dedos.get(e.pointerId)
    if (!abierto || !a) return
    const dx = e.clientX - a[0], dy = e.clientY - a[1], ya = performance.now(), dt = max(0.008, (ya - antes) / 1000)
    a[0] = e.clientX; a[1] = e.clientY; antes = ya
    movio += abs(dx) + abs(dy)
    ocio = 0
    if (dedos.size === 2) { const [p1, p2] = [...dedos.values()], l = hypot(p1[0] - p2[0], p1[1] - p2[1]); if (pellizco) v.zm = v.z = limita((v.z * l) / pellizco, 0.6, 4); pellizco = l; sucio = 2; return }
    v.g += dx * 0.0085; v.c += dy * 0.0085
    v.vg = limita((dx * 0.0085) / dt, -7, 7); v.vc = limita((dy * 0.0085) / dt, -7, 7)
    topes(); sucio = 2
  })
  const suelta = (e) => {
    if (!dedos.delete(e.pointerId) || !abierto) return
    pellizco = 0
    if (performance.now() - antes > 90) v.vg = v.vc = 0
    if (dedos.size) return
    if (movio >= 8 && !v.vg && !v.vc) reacomoda()
    if (movio < 8 && e.type === 'pointerup') toca(e.clientX, e.clientY)
    lados = true; sucio = 2
  }
  lienzo.addEventListener('pointerup', suelta)
  lienzo.addEventListener('pointercancel', suelta)
  lienzo.addEventListener('wheel', (e) => { if (!abierto) return; e.preventDefault(); v.zm = limita(v.zm * exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0014)), 0.6, 4); ocio = 0; sucio = 2 }, { passive: false })
  function toca(x, y) {
    if (!L?.toca) return
    rayo.setFromCamera(v3.set((x / W) * 2 - 1, 1 - (y / H) * 2, 0), C)
    const g = rayo.intersectObject(L.G, true)[0], k = g ? L.toca(g.face.a) : -1
    if (g && L.textos[k]) marca(k); else if (elegido >= 0) marca(elegido)
  }
  addEventListener('keydown', (e) => {
    if (!abierto || e.target.closest?.('input,dialog') || e.ctrlKey || e.metaKey || e.altKey) return
    const d = { ArrowLeft: [-0.22, 0], ArrowRight: [0.22, 0], ArrowUp: [0, -0.18], ArrowDown: [0, 0.18] }[e.key]
    if (d) { if (e.target.closest?.('.laminas,#lupa,#estudia') && d[1]) return; e.preventDefault(); v.gm = null; v.g += d[0]; v.c += d[1]; topes(); lados = true; ocio = 0; sucio = 2 } else if (e.key === '+' || e.key === '-') { v.zm = limita(v.zm * (e.key === '+' ? 1.25 : 0.8), 0.6, 4); sucio = 2 }
  })
  $('estudio').addEventListener('input', (e) => { if (e.target.dataset.perilla) mueve(e.target) })
  // ---------- Hoja de trabajo ----------
  function trabajo() {
    const w = 1500, h = 1120, pr = R.getPixelRatio(), z = v.z, c0 = { ...caja }, ve = velo
    if (lam === 'flor' && elegido >= 0) marca(elegido)
    // En papel siempre va la planta adulta, con todas sus partes. Después, la pantalla queda como estaba.
    const edad = lam === 'planta' && +$('estudia').querySelector('[data-perilla=vida]').value, joven = edad !== false && edad < 1, crece = (x) => { L.perillas.vida(x); L.paso(9); etiqueta() }
    if (joven) crece(1)
    if (lam === 'fruto' && L.puede && !L.partido) { ORDEN.parte(); L.paso(9); const q = L.postura(); posa(q, true); etiqueta() }
    velo = 0
    Object.assign(caja, cajaM)
    R.setPixelRatio(1)
    R.setSize(w, h, false)
    fondo.material.uniforms.c.value.set(...blanco)
    const a = { x: 60, y: 20, w: w - 120, h: h - 40 }, anc = L.ancho
    L.ancho = 0.86
    camara(a, w, h)
    D.sigue(cero, 7.4)
    revela()
    foto.pinta(S, C, { abre: 0, oclusion: 1 })
    const img = lienzo.toDataURL('image/jpeg', 0.9), cx = w / 2, cy = h / 2
    const l = puntos.map((q, i) => { v3.set(...q.p); if (q.de) q.de.localToWorld(v3); else cuerpo.localToWorld(v3); v3.project(C); const x = (v3.x * 0.5 + 0.5) * w, y = (0.5 - v3.y * 0.5) * h, d = hypot(x - cx, y - cy) || 1; return { i, n: q.n.split(':')[0], x, y, tx: x + ((x - cx) / d) * 74, ty: y + ((y - cy) / d) * 74 } })
    for (let k = 0; k < 8; k++) for (const a of l) for (const b of l) if (a.i < b.i) { const dx = b.tx - a.tx, dy = b.ty - a.ty || 1, d = hypot(dx, dy) || 1; if (d < 78) { const s = (78 - d) / 2 / d; a.tx -= dx * s; a.ty -= dy * s; b.tx += dx * s; b.ty += dy * s } }
    L.ancho = anc
    if (joven) crece(edad)
    fondo.material.uniforms.c.value.set(...papel)
    R.setPixelRatio(pr)
    v.z = z; velo = ve
    mide()
    pinta()
    hojaDeTrabajo({ p, img, w, h, puntos: l.map((q) => ({ ...q, tx: limita(q.tx, 34, w - 34), ty: limita(q.ty, 34, h - 34) })), que: lam === 'planta' ? 'la planta' : { tallo: 'el ' + nombreDe(p, 'tallo').toLowerCase(), hoja: 'la hoja', flor: 'la flor', fruto: { Cono: 'el cono', Semilla: 'la semilla', Esporas: 'sus esporas' }[nombreDe(p, 'fruto')] || 'el fruto' }[lam].replace('el raíz', 'la raíz') })
  }
  // Al volver a escribir el panel se conservan el lugar y el botón que se acaba de tocar.
  const repasa = (k) => { const e = $('lamina'), y = e.scrollTop; texto(); etiqueta(); e.scrollTop = y; e.querySelector(`[data-ir="${k}"]`)?.focus({ preventScroll: true }) }
  const ORDEN = {
    inv(k) { const r = cambia(k); if (r === null) return; if (r || k === 'azar') rehace(); repasa('inv:' + k) },
    reto() { ponReto(); repasa('reto') },
    lamina: (l) => { if (l !== lam) pon(l) },
    verticilo: (k) => marca(+k),
    senala(i) { const q = puntos[i]; if (q && numeros && !$('lamina').offsetWidth) nota(q.n, 2600); if (q?.v != null && lam === 'flor') return marca(q.v); els.forEach((e, k) => e.classList.toggle('viva', k == i && !e.classList.contains('viva'))); hilos.forEach((e, k) => e.classList.toggle('viva', els[k >> 1].classList.contains('viva'))) },
    desarma() { L.desarma(); posa(L.postura()); boton('desarma', L.abierta, L.abierta ? 'Volver a armar' : 'Desarmar la flor'); const e = $('estudia').querySelector('[data-perilla=abre]'); if (e && L.abierta && +e.value < 0.85) { e.value = 1; mueve(e) } $('piezas').innerHTML = $('hilos').innerHTML = ''; puntos = []; els = []; hilos = [] },
    parte() { L.parte(); posa(L.postura()); boton('parte', L.partido, L.partido ? 'Volver a juntar' : 'Partir a la mitad'); $('piezas').innerHTML = $('hilos').innerHTML = ''; puntos = []; els = []; hilos = [] },
    contraluz() { contraM = contraM ? 0 : 1; boton('contraluz', contraM, contraM ? 'Quitar contraluz' : 'Ver a contraluz') },
    otraPlanta(k) { const i = PLANTAS.indexOf(p), q = PLANTAS[(i + +k + PLANTAS.length) % PLANTAS.length]; abre(q.id, { lamina: lam }) },
    trabajo, acerca: (k) => { v.zm = limita(v.zm * +k, 0.6, 4); sucio = 2 }, endereza: () => posa(L.postura?.() || L),
  }
  const boton = (ir, on, t) => { const b = $('estudia').querySelector(`[data-ir="${ir}"]`); b?.setAttribute('aria-pressed', !!on); if (b) b.querySelector('span').textContent = t; sucio = 2 }
  async function abre(id, { lamina = 'planta', mes: m } = {}) {
    p = id === 'inventada' ? INVENTADA : PLANTA[id]
    sp = p.inventada ? {} : forma(p.modelo)
    if (p.inventada) lamina = 'flor'
    if (m != null) mes = m
    // Las hierbas de temporada se muestran en su mejor mes si hoy todavía no nacen.
    if (anual(p.modelo) && crecido(p.modelo, mes) < 0.9) mes = (p.meses.flor?.[0] ?? 7) - 0.5
    abierto = true
    const primera = $('estudio').hidden
    $('estudio').hidden = false
    if (primera || !$('lamina')) $('estudio').innerHTML = `<section id="lamina" aria-label="Lámina de estudio"></section><svg id="hilos" aria-hidden="true"></svg><div id="piezas" role="group" aria-label="Partes señaladas"></div><div id="regla" title="Tamaño real"><i></i><span></span></div><div id="lupa" role="group" aria-label="Acercar y girar">${icono('acerca:1.35', Plus, 'Acercar')}${icono('acerca:0.74', Minus, 'Alejar')}${icono('endereza', RotateCcw, 'Regresar a la vista inicial')}</div>`
    if (!primera) { veloM = 1; $('estudio').classList.add('cambia'); await espera(190) }
    $('lamina').innerHTML = titulo()
    $('lamina').style.setProperty('--c', '')
    velo = primera ? 1 : velo
    await new Promise((r) => requestAnimationFrame(r))
    mide()
    await pon(lamina, true)
    avisa('planta', id)
  }
  return {
    abre, anima, mide, pon, laminasDe,
    cierra() { ++turno; abierto = false; quita(); dedos.clear(); u.papel.value = 0; aire.viento.value = 1; $('estudio').hidden = true },
    actua(op, k) { if (!Object.hasOwn(ORDEN, op)) return false; ORDEN[op](k); ocio = 0; return true },
    get id() { return p?.id }, get lamina() { return lam }, get abierto() { return abierto }, get L() { return L }, get C() { return C }, get listo() { return !!L && velo < 0.02 }, get tri() { return R.info.render.triangles },
  }
}

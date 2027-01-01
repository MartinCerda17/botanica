// El invernadero de las plantas raras: hierro pintado, vidrio y mesas de ladrillo, como los de los jardines botánicos.
import { BufferAttribute, BufferGeometry, DoubleSide, Mesh, ShaderMaterial } from 'three'
import { clima } from './vivo/luz.js'
import { CLASE, PI, abs, coloca, cos, floor, limita, mezcla, pow, rampa, sin } from './vivo/base.js'
export const LARGO = 14, ANCHO = 7, MURO = 0.62, ALERO = 2.5, CUMBRE = 5, MESA = 0.66
// Un giro de costado a costado: muro derecho y bóveda. t va de 0 a 1.
const arco = (t, k = 1) => { const a = PI * t; return [-cos(a) * (ANCHO / 2) * k, ALERO + pow(sin(a), 0.86) * (CUMBRE - ALERO) * k] }
const hierro = (r) => [CLASE.piel, 0, 0.55, r]
export const INVERNADERO = {
  // «alto» es menor que el real para que no se abra como la copa de un árbol cuando estorba.
  alto: 4.1, semilla: 7, rigidez: 0, hoja: {}, aire: 9,
  cuerpo(M, r, lod) {
    const L = LARGO / 2, W = ANCHO / 2, lados = [6, 5, 4][lod], n = [14, 14, 7][lod], blanco = (u, v) => rampa(['#c9d2c6', '#e9ede4'], limita(0.5 + 0.5 * sin(v * 31 + u * 9))), fierro = { col: blanco, dat: hierro(0.5) },
      caja = (x, y, z, a, b, c, op) => { for (const [d, g, p, q, h] of [[[0, 1, 0], 0, a, c, b], [[1, 0, 0], 1, c, b, a], [[-1, 0, 0], 1, c, b, a], [[0, 0, 1], 2, a, b, c], [[0, 0, -1], 2, a, b, c]]) M.parche(op.nu || 1, op.nv || 1, (u, v) => { const s = (u - 0.5) * p, t = (v - 0.5) * q, e = h / 2; return g === 0 ? [x + s, y + e, z + t * -d[1]] : g === 1 ? [x + d[0] * e, y + t, z + s * -d[0]] : [x + s * d[2], y + t, z + d[2] * e] }, { ...op, col: typeof op.col === 'function' ? (u, v) => op.col((u - 0.5) * p + (g === 1 ? 7 : 0), g ? (v - 0.5) * q : (v - 0.5) * q + 31) : op.col }) },
      // Ladrillo pintado en los vértices: hiladas alternadas con su junta.
      ladrillo = (s, t) => { const f = floor(t / 0.11), c = floor(s / 0.34 + (f % 2) * 0.5), k = abs(sin(f * 12.9 + c * 78.2) * 43758.5) % 1; return rampa(['#7a4a38', '#9c6248', '#b07a5c'], k) },
      muro = { col: ladrillo, dat: [CLASE.tallo, 0, 0.1, 0.5] }
    // Piso de losas y muros bajos; en los extremos queda la puerta.
    M.parche([42, 20, 8][lod], [20, 10, 4][lod], (u, v) => [(u - 0.5) * (LARGO - 0.1), 0.09, (0.5 - v) * (ANCHO - 0.1)], { col: (u, v) => { const a = floor(u * 21), b = floor(v * 10), k = abs(sin(a * 12.9 + b * 78.2) * 43758.5) % 1; return rampa(['#8f8672', '#aca38c', '#bdb49c'], k) }, dat: [CLASE.tallo, 0, 0.1, 0.5] })
    const q = { nu: [46, 20, 6][lod], nv: [7, 4, 1][lod], ...muro }
    for (const s of [-1, 1]) {
      caja(0, MURO / 2, s * W, LARGO, MURO, 0.24, q)
      for (const t of [-1, 1]) caja(s * L, MURO / 2, t * (W + 0.9) / 2, 0.24, MURO, W - 0.9, { ...q, nu: [14, 7, 2][lod] })
      // Mesas con tierra a los dos lados del pasillo.
      caja(0, MESA / 2, s * (W - 1.12), LARGO - 1.6, MESA, 1.5, q)
      M.parche([40, 18, 5][lod], [6, 3, 1][lod], (u, v) => [(u - 0.5) * (LARGO - 1.85), MESA + 0.035 + 0.018 * sin(u * 41 + v * 9) * sin(v * 17 + 2), s * (W - 1.12) + (0.5 - v) * 1.28], { col: (u, v) => rampa(['#33442a', '#4d5a30', '#5d4a34'], limita(0.5 + 0.5 * sin(u * 37 + sin(v * 9) * 2) * sin(v * 11 + u * 5))), dat: [CLASE.tallo, 0, 0.05, 0.5] })
    }
    // Costillas de hierro, alero y cumbrera.
    const m = [18, 12, 8][lod]
    for (let i = 0; i <= n; i++) {
      const x = mezcla(-L, L, i / n), g = i % 2 && n === 14 ? 0.022 : 0.042
      for (const s of [-1, 1]) if (i > 0 && i < n) M.tubo([[x, MURO, s * W, g], [x, ALERO, s * W, g]], lados, fierro)
      M.tubo(Array.from({ length: m + 1 }, (_, j) => { const [z, y] = arco(j / m); return [x, y, z, g] }), lados, fierro)
    }
    for (const t of [0, 0.16, 0.33, 0.5, 0.67, 0.84, 1]) { const [z, y] = arco(t), g = t === 0.5 ? 0.07 : t % 1 ? 0.02 : 0.055; M.tubo([[-L, y, z, g], [L, y, z, g]], lados, fierro) }
    // Frentes: montantes, puerta abierta y crestería.
    for (const s of [-1, 1]) {
      for (const z of [-W, -2.2, -0.9, 0.9, 2.2, W]) { const t = 1 - Math.acos(limita(z / W, -1, 1)) / PI, y = abs(z) >= W ? ALERO : arco(1 - t)[1]; M.tubo([[s * L, abs(z) < 1 ? 0.05 : MURO, z, abs(z) < 1 ? 0.05 : 0.03], [s * L, y, z, 0.03]], lados, fierro) }
      M.tubo([[s * L, ALERO, -W, 0.04], [s * L, ALERO, W, 0.04]], lados, fierro)
      if (lod < 2) for (const z of [-0.9, 0.9]) { const o = [s * L, 0, z], e = [s * (L + 0.78), 0, z * 1.42]; for (const y of [0.12, 1.1, 2.38]) M.tubo([[o[0], y, o[2], 0.022], [e[0], y, e[2], 0.022]], 5, fierro); M.tubo([[e[0], 0.12, e[2], 0.026], [e[0], 2.38, e[2], 0.026]], 5, fierro) }
      if (!lod) for (let i = 0; i < 9; i++) { const a = (i / 8) * PI, x = s * L; M.tubo([[x, ALERO, 0, 0.012], [x, ALERO + sin(a) * 1.1, -cos(a) * 1.1, 0.012]], 4, fierro) }
      if (lod < 2) M.tubo(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * PI; return [s * L, ALERO + sin(a) * 1.1, -cos(a) * 1.1, 0.02] }), 5, fierro)
      M.con(coloca([s * L, CUMBRE, 0], [0, 1, 0]), () => { M.tubo([[0, 0, 0, 0.05], [0, 0.35, 0, 0.03], [0, 0.75, 0, 0.004]], 6, fierro); M.con(coloca([0, 0.36, 0], [0, 1, 0], 0, 0.085), () => M.esfera(1, 8, fierro)) })
    }
    if (!lod) for (let i = 0; i < 46; i++) { const x = mezcla(-L, L, (i + 0.5) / 46); M.tubo([[x - 0.12, CUMBRE, 0, 0.011], [x, CUMBRE + 0.2, 0, 0.011], [x + 0.12, CUMBRE, 0, 0.011]], 4, fierro) }
  },
}
// Los vidrios van aparte: se ven por su reflejo y por su orilla, no por su color.
export function vidrios(sol) {
  const pos = [], nor = [], idx = [], L = LARGO / 2, W = ANCHO / 2, m = 20,
    mete = (a, b, c, d, n) => { const k = pos.length / 3; for (const p of [a, b, c, d]) { pos.push(...p); nor.push(...n) } idx.push(k, k + 1, k + 2, k, k + 2, k + 3) }
  for (const s of [-1, 1]) {
    mete([-L, MURO, s * W], [L, MURO, s * W], [L, ALERO, s * W], [-L, ALERO, s * W], [0, 0, s])
    for (const [a, b] of [[-W, -0.9], [0.9, W]]) mete([s * L, MURO, a], [s * L, MURO, b], [s * L, ALERO, b], [s * L, ALERO, a], [s, 0, 0])
    for (let i = 0; i < m; i++) { const [z0, y0] = arco(i / m), [z1, y1] = arco((i + 1) / m); mete([s * L, ALERO, z0], [s * L, ALERO, z1], [s * L, y1, z1], [s * L, y0, z0], [s, 0, 0]) }
  }
  for (let i = 0; i < m; i++) { const [z0, y0] = arco(i / m, 1), [z1, y1] = arco((i + 1) / m, 1), a = PI * ((i + 0.5) / m); mete([-L, y0, z0], [L, y0, z0], [L, y1, z1], [-L, y1, z1], [0, sin(a), -cos(a)]) }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(Float32Array.from(pos), 3)); g.setAttribute('normal', new BufferAttribute(Float32Array.from(nor), 3)); g.setIndex(idx)
  // De frente casi no se ve; de canto refleja el cielo, y donde pega el sol lanza un destello quieto.
  const mat = new ShaderMaterial({
    uniforms: { noche: clima.noche, sol },
    transparent: true, depthWrite: false, side: DoubleSide,
    vertexShader: 'varying vec3 vP,vN;void main(){vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `uniform float noche;uniform vec3 sol;varying vec3 vP,vN;
void main(){vec3 v=normalize(vP-cameraPosition),n=normalize(vN);if(dot(n,v)>0.)n=-n;
 // Cada vidrio quedó un poco chueco: por eso el reflejo se parte de una hoja a otra.
 vec2 q=floor(vec2(vP.x*.9+vP.z*.5,vP.y*1.2+vP.z*.3));vec3 t=fract(sin(vec3(dot(q,vec2(12.9,78.2)),dot(q,vec2(39.3,11.1)),dot(q,vec2(73.1,52.2))))*43758.5)-.5;n=normalize(n+t*.05);
 float f=.05+.95*pow(1.-max(0.,-dot(n,v)),4.);vec3 r=reflect(v,n);vec3 c=mix(vec3(.80,.86,.88),vec3(.36,.56,.82),smoothstep(-.05,.75,r.y))*mix(1.,.10,noche);c=mix(vec3(.30,.42,.30)*mix(1.,.08,noche),c,smoothstep(-.10,.06,r.y));
 float b=pow(max(0.,dot(r,normalize(sol))),420.)*(1.-noche);gl_FragColor=vec4(c+b*vec3(3.,2.7,2.2),min(.85,.06+f*.62+b));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`,
  })
  const o = new Mesh(g, mat)
  o.renderOrder = 5
  o.raycast = () => {}
  return o
}

// Los datos cuadran: cada planta con sus fuentes, meses válidos, parientes que existen y textos medidos.
import fs from 'node:fs'
import { assert } from './base.mjs'
import { COLECCIONES, LINAJES, PLANTA, PLANTAS, VISITAS } from '../src/plantas.js'
import { FUENTES } from '../src/fuentes.js'
import { CLASES } from '../src/clases.js'
import { CLAVE, JUEGAN } from '../src/clave.js'
import { PARIENTES } from '../src/parientes.js'
import { anual, crecido } from '../src/tiempo.js'
import { Malla, semilla } from '../src/vivo/base.js'
const cols = new Set(COLECCIONES.map((c) => c.id)), hay = (f) => fs.existsSync('docs/' + f)
assert.equal(new Set(PLANTAS.map((p) => p.id)).size, PLANTAS.length, 'ids repetidos')
for (const p of PLANTAS) {
  const di = (q) => `${p.id}: ${q}`
  assert(cols.has(p.col), di('colección ' + p.col)); assert(LINAJES[p.linaje], di('linaje ' + p.linaje))
  for (const k of ['nombre', 'cientifico', 'familia', 'altura', 'vida', 'origen']) assert(p[k]?.length > 1, di('falta ' + k))
  for (const [k, l] of Object.entries(p.meses || {})) if (Array.isArray(l)) for (const m of l) assert(Number.isInteger(m) && m >= 1 && m <= 12, di('mes ' + m + ' en ' + k))
  for (const v of p.visita || p.visitas || []) assert(VISITAS[v], di('visita ' + v))
  const F = FUENTES[p.id]; assert(F?.[0] && /^https:\/\//.test(F[1]), di('sin fuente'))
  for (const d of ['plantas', 'tira']) assert(hay(`${d}/${p.id}.webp`), di('falta su miniatura en ' + d))
  // Una planta de temporada se seca poco a poco: no desaparece de golpe al pasar de diciembre a enero.
  if (anual(p.modelo)) { const a = crecido(p.modelo, 11.999), b = crecido(p.modelo, 0.001); assert(Math.abs(a - b) < 0.02, di(`salta de ${a.toFixed(2)} a ${b.toFixed(2)} en año nuevo`)) }
}
// En las listas no hay dos plantas con el mismo nombre, y la fórmula de la flor nunca cuenta «0 pétalos» por no saber leerla.
Object.assign(globalThis, { location: { protocol: 'https:' }, matchMedia: () => ({ matches: false }) })
const { conOtro, formula } = await import('../src/ui.js')
assert.equal(new Set(PLANTAS.map(conOtro)).size, PLANTAS.length, 'dos plantas se llaman igual en las listas')
for (const p of PLANTAS) if (p.flor?.formula) for (const x of formula(p.flor.formula).flat()) assert(x.sexo || !/^0 |undefined|NaN/.test(x.d), `${p.id}: ${p.flor.formula} se lee «${x.t} ${x.d}»`)
// Las clases sólo mandan a lugares que existen.
for (const c of CLASES) for (const x of c.pasos) for (const o of x.ir) {
  const [op, k = ''] = o.split(':'), id = k.split('.')[0]
  if (['estudia', 'planta', 'mira'].includes(op)) assert(PLANTA[id] || id === 'inventada', `${c.id}: ${o}`)
  if (op === 'coleccion') assert(cols.has(k), `${c.id}: ${o}`)
  if (op === 'mes') assert(+k >= 0 && +k <= 12, `${c.id}: ${o}`)
}
for (const id of JUEGAN) assert(PLANTA[id] || CLAVE[id], 'detective ' + id)
for (const id of Object.keys(PARIENTES)) assert(PLANTA[id], 'pariente ' + id)
// Enlaces con el Mesozoico, si esa sala está en la carpeta de al lado.
let cruces = 0
if (fs.existsSync('../Mesozoico/src/flora.js')) {
  const { FLORA } = await import('../../Mesozoico/src/flora.js')
  for (const f of Object.values(FLORA)) for (const h of [].concat(f.hoy?.id ?? f.hoy ?? [])) { const id = typeof h === 'string' ? h : h.id; if (id && /^[a-z-]+$/.test(id)) { assert(PLANTA[id], 'el Mesozoico enlaza a ' + id); cruces++ } }
}
// Las hojas y flores son cartas: sus esquinas nacen, abren y caen juntas. Si una decidiera distinto, la carta se estiraría por todo el cielo.
await import('../src/nuevas/indice.js')
const [{ ANTIGUAS }, { ESPECIES }, { JARDIN }, { esqueleto, follaje }] = await Promise.all(['antiguas', 'especies', 'jardin', 'arbol'].map((n) => import(`../src/vivo/${n}.js`)))
let cartas = 0
for (const [id, sp] of Object.entries({ ...ESPECIES, ...ANTIGUAS, ...JARDIN })) {
  if (sp.roca) continue
  const E = esqueleto(sp, 1)
  for (const l of [0, 1, 2]) {
    const g = follaje(E, sp, l, 1, 1, 0); if (!g) continue
    const { uvH, vida, fuera } = g.attributes, I = g.index.array
    for (let i = 0; i < I.length; i += 3) for (const k of [1, 2]) {
      const a = I[i], b = I[i + k]
      assert(uvH.array[a * 4 + 3] === uvH.array[b * 4 + 3] && [0, 1, 3].every((c) => vida.array[a * 4 + c] === vida.array[b * 4 + c]), `${id}: una hoja se parte en la distancia ${l}`)
    }
    assert(fuera.count === uvH.count); cartas += I.length / 3; g.dispose()
  }
}
// De lejos ninguna planta se borra: hasta la más chica conserva dos cartas en cada distancia, o su cuerpo macizo si no usa cartas.
for (const [id, sp] of Object.entries({ ...ESPECIES, ...ANTIGUAS, ...JARDIN })) if (sp.mata) for (let v = 1; v <= 4; v++) for (const l of [1, 2]) {
  const g = follaje(esqueleto(sp, v), sp, l, 1, 1, 0), n = g ? g.index.count / (l > 1 ? 6 : 12) : 0
  if (sp.mata.desde > 2) { const M = new Malla(); sp.cuerpo(M, semilla((sp.semilla || 1) * 53 + v * 7), l, esqueleto(sp, v)); assert(M.idx.length > 120, `${id}, variante ${v}: sin cuerpo en la distancia ${l}`) }
  else assert(n >= 2, `${id}, variante ${v}: solo ${n} cartas en la distancia ${l}`)
  g?.dispose()
}
// La decisión de qué carta se ve tampoco puede usar vida.z, que es distinto en cada esquina y solo sirve para mecerla.
const decide = { materia: ['vec3 hojaPunto(', 'return talla<.002?vec3(1e5):position+fuera.xyz*tam*talla;}\n`'], lejano: ['void main(){float cual=floor(vida.y', 'vec3 p=position'] }
for (const [f, [de, a]] of Object.entries(decide)) {
  const s = fs.readFileSync(`src/vivo/${f}.js`, 'utf8'), i = s.indexOf(de), j = s.indexOf(a, i)
  assert(i >= 0 && j > i, f + ': cambió el sombreador de las hojas; actualiza esta prueba')
  assert(!s.slice(i, j).includes('vida.z'), f + ': cada esquina de una hoja decide por su cuenta si se ve')
}
console.log(`${cartas.toLocaleString('es-MX')} triángulos de follaje enteros OK`)
console.log(`${PLANTAS.length} plantas en ${cols.size} colecciones, ${Object.keys(FUENTES).length} fuentes, ${CLASES.length} clases y ${cruces} enlaces con el Mesozoico OK`)

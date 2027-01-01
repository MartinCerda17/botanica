// Fichas de las plantas que llegaron después, un archivo por grupo. Sin dibujos: solo lo que se lee.
import lago from './lago-datos.js'
import bosque from './bosque-datos.js'
import selva from './selva-datos.js'
import flor from './flor-datos.js'
import mundo from './mundo-datos.js'
import desierto from './desierto-datos.js'
import flores from './flores-datos.js'
import raras from './raras-datos.js'
import huerto from './huerto-datos.js'
export const DATOS = [lago, bosque, selva, flor, mundo, desierto, flores, raras, huerto]
// Junta una tabla de todos los grupos: fuentes, clave, ciclo, parientes.
export const junta = (k) => Object.assign({}, ...DATOS.map((d) => d[k] || {}))
export const nuevas = DATOS.flatMap((d) => d.plantas)

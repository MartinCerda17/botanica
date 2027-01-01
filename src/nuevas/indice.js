// Dibujos de las plantas que llegaron después. Cada grupo es un archivo y aquí se suman a las tablas del jardín.
import { JARDIN } from '../vivo/jardin.js'
import { ESPECIAL as FLOR_RARA, FLORES } from '../vivo/flores.js'
import { ESPECIAL as FRUTO_RARO, FRUTOS } from '../vivo/fruto.js'
import { LEJOS } from '../vivo/lejos.js'
import { ANCHO, DEL_MOTOR, DE_FRENTE, FRUTO, HOJAS, HOJA_PROPIA, MIRA, PROPIOS } from '../laminas.js'
import { RAIZ_PROPIA } from '../raices.js'
import { TALLO } from '../tocon.js'
import { FLOR, HOJA } from '../tonos.js'
import { GRUPOS } from './grupos.js'
const suma = (tabla, k) => { for (const g of GRUPOS) for (const [id, v] of Object.entries(g[k] || {})) { if (tabla[id]) throw Error(`${id} ya existe en ${k}`); tabla[id] = v } }
suma(JARDIN, 'formas'); suma(FLORES, 'flores'); suma(FLOR_RARA, 'florRara'); suma(FRUTOS, 'frutos'); suma(FRUTO_RARO, 'frutoRaro')
suma(HOJAS, 'hojas'); suma(DEL_MOTOR, 'hojaDelMotor'); suma(ANCHO, 'anchoFlor'); suma(PROPIOS, 'partesFlor'); suma(MIRA, 'mira'); suma(FRUTO, 'frutoDe'); suma(TALLO, 'tallos')
suma(HOJA_PROPIA, 'diceHoja'); suma(RAIZ_PROPIA, 'diceRaiz')
suma(HOJA, 'tonoHoja'); suma(FLOR, 'tonoFlor')
for (const g of GRUPOS) DE_FRENTE.push(...(g.deFrente || []))
for (const k in LEJOS) if (JARDIN[k]) JARDIN[k].lejos = LEJOS[k]

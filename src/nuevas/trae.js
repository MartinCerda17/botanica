// Los dibujos de las plantas nuevas viven en docs/nuevas.js: bajan a la par de la página y no la hacen esperar.
// Aquí se les prestan las piezas del jardín y se espera a que lleguen. compilar.mjs arma ese archivo con indice.js.
import { Matrix4 } from 'three'
import * as base from '../vivo/base.js'
import * as flor from '../vivo/flor.js'
import * as flores from '../vivo/flores.js'
import * as fruto from '../vivo/fruto.js'
import * as hoja from '../vivo/hoja.js'
import * as jardin from '../vivo/jardin.js'
import * as lejos from '../vivo/lejos.js'
import * as piezas from '../vivo/piezas.js'
import * as laminas from '../laminas.js'
import * as raices from '../raices.js'
import * as tocon from '../tocon.js'
import * as tonos from '../tonos.js'
const PRESTA = { three: { Matrix4 }, 'vivo/base': base, 'vivo/flor': flor, 'vivo/flores': flores, 'vivo/fruto': fruto, 'vivo/hoja': hoja, 'vivo/jardin': jardin, 'vivo/lejos': lejos, 'vivo/piezas': piezas, laminas, raices, tocon, tonos }
// Una falla de red se reintenta una vez; a la segunda, la sala avisa que no pudo abrir.
const llega = (s) => new Promise((si, no) => { if (globalThis.siembraNuevas) return si(); if (s.mal) return no(Error('nuevas.js')); s.addEventListener('load', si); s.addEventListener('error', () => no(Error('nuevas.js'))) })
let listo = null
export const trae = () => (listo ??= (async () => {
  const s = document.getElementById('nuevas')
  try { await llega(s) } catch { const o = document.createElement('script'); o.src = s.src + '&otra'; document.head.append(o); await llega(o) }
  globalThis.siembraNuevas(PRESTA)
})())

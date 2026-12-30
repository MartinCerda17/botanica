import { ACESFilmicToneMapping, PCFShadowMap, SRGBColorSpace, WebGLRenderer } from 'three'
import { lente } from './vivo/lente.js'
// Un solo pintor para toda la sala: el jardín y el estudio comparten lienzo, memoria y texturas.
export function pintor(lienzo) {
  const R = new WebGLRenderer({ canvas: lienzo, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false })
  R.outputColorSpace = SRGBColorSpace
  R.toneMapping = ACESFilmicToneMapping
  R.shadowMap.enabled = true
  R.shadowMap.type = PCFShadowMap
  R.info.autoReset = false
  return { R, foto: lente(R) }
}

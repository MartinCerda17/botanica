// El sonido del jardín: música tranquila, pájaros de día, grillos de noche y la voz que cuenta las historias.
import { Volume2, VolumeX } from 'lucide'
import { sonido as museo } from './comun/sonido.js'
import { VOCES } from './voces.js'
import { icono } from './ui.js'
const AFUERA = { jardin: { brisa: 1, aves: 1, agua: 0.35 }, noche: { brisa: 0.7, grillos: 1, agua: 0.3 }, estudio: {} }
export function sonido({ alCambiar, nota }) {
  const S = museo({ tema: 'jardin', lista: VOCES, clase: 'accion', cambia: alCambiar, falla: () => nota('No se pudo abrir la grabación') })
  let cual = 'jardin', lago = 0
  const suena = () => { S.tema(cual); S.afuera({ ...AFUERA[cual], ...(cual !== 'estudio' && lago ? { agua: 1 } : {}) }) }
  suena()
  return {
    botones: () => icono('sonido', S.on ? Volume2 : VolumeX, S.on ? 'Quitar la música' : 'Poner música', S.on),
    boton: S.boton, saluda: S.saluda, calla: S.calla, corta: S.corta, cuenta: S.cuenta, toca: S.toca, get reloj() { return S.reloj }, get habla() { return S.habla }, prueba: S.prueba,
    actua(op, k) { if (op === 'sonido') S.alterna(); else if (op === 'voz') S.alterna_voz(k); else return false; return true },
    escena(x) { if (x !== cual) { cual = x; suena() } },
    zona(id) { const n = id === 'lago'; if (n !== !!lago) { lago = n; suena() } },
  }
}

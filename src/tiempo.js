// El año del jardín. t va de 0 a 12: 0.5 es la mitad de enero y 11.5 la de diciembre.
import { junta } from './nuevas/datos.js'
import { suave } from './vivo/base.js'
export const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
export const vuelta = (t) => ((t % 12) + 12) % 12
export const mesDe = (t) => Math.floor(vuelta(t))
// Qué tanto está un momento dentro de una lista de meses, con entradas y salidas suaves.
export function enMes(l, t) {
  if (!l?.length) return 0
  const u = vuelta(t - 0.5), i = Math.floor(u), a = l.includes(i + 1) ? 1 : 0, b = l.includes(((i + 1) % 12) + 1) ? 1 : 0
  return a === b ? a : a + (b - a) * suave(0.12, 0.88, u - i)
}
// Hierbas que cada año nacen y se secan: cuándo brotan, cuándo están completas y cuándo empiezan a secarse.
// Tardan medio mes en secarse: después de 11.5 no alcanzarían y desaparecerían de golpe en enero.
const CICLO = { ...junta('ciclo'), maiz: [4, 6.4, 11.5], frijol: [5, 6.5, 10.7], calabaza: [5, 6.5, 11], chile: [2.8, 4.4, 11], jitomate: [2, 3.5, 10.9], papa: [4, 5.4, 9.8], girasol: [3.4, 5.4, 10.3], cempasuchil: [4.8, 8, 11.5], amapola: [1, 3.2, 8], tulipan: [1, 2.3, 6.8], lirio: [2.4, 6, 11.2], dalia: [3.4, 5.2, 11.2], mirasol: [5.4, 7.4, 11.5], tigridia: [4.8, 6.5, 10], amaranto: [4.8, 7.3, 11.5] }
export const anual = (modelo) => !!CICLO[modelo]
export function crecido(modelo, t) {
  const c = CICLO[modelo]
  if (!c) return 1
  const u = vuelta(t)
  return u < c[0] || u > c[2] + 0.5 ? 0 : Math.min(0.1 + 0.9 * suave(c[0], c[1], u), 1 - suave(c[2], c[2] + 0.5, u))
}
// Valor que usan los materiales: hoja, flor, otoño y fruto.
export function temporadaDe(p, t) {
  const m = p.meses, anu = anual(p.modelo)
  return [anu ? 1 : 1 - enMes(m.sinHoja, t), enMes(m.flor, t), enMes(m.otono, t), enMes(m.fruto, t)]
}
// Lo que se cuenta de una planta en un mes dado.
export function estado(p, t) {
  const m = mesDe(t) + 1, h = (k) => p.meses[k]?.includes(m)
  if (anual(p.modelo) && crecido(p.modelo, t) < 0.06) return ['descansa', p.vida.startsWith('El ') || /bulbo|tuberculos|rizoma|cormo/.test(p.raiz) ? 'Descansa bajo la tierra' : 'Es semilla']
  if (h('flor') && p.flor) return ['flor', 'En flor']
  if (h('fruto')) return ['fruto', { musgos: 'Con esporas', helechos: 'Con esporas', cicadas: 'Con conos', coniferas: 'Con conos', gnetofitas: 'Con conos', ginkgos: 'Con semillas' }[p.linaje] || 'Con fruto']
  if (h('flor')) return ['polen', 'Soltando polen']
  if (h('otono')) return ['otono', 'Cambia de color']
  if (h('sinHoja')) return ['desnuda', 'Sin hojas']
  if (p.porte === 'Cactus') return ['hoja', 'Verde todo el año']
  return anual(p.modelo) && crecido(p.modelo, t) < 0.95 ? ['crece', 'Creciendo'] : ['hoja', 'Con hojas']
}

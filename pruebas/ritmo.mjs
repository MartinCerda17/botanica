// El ajuste automático, con equipos inventados: cuánto tarda en acomodarse y qué sacrifica.
import { strict as assert } from 'node:assert'
import { ritmo, techoDe } from '../src/vivo/ritmo.js'
// Un equipo: tiempo fijo por cuadro (cálculo y geometría) más lo que cuestan los pixeles. La pantalla va a 60.
function corre({ fijo, pixel, pr = 1.5, pantalla = 1 / 60, segundos = 40, tirones = () => 0 }) {
  const r = ritmo(pr, () => { cambios++; ultimo = t })
  let t = 0, cambios = 0, ultimo = 0, dt = pantalla
  for (let i = 0; t < segundos; i++) {
    const cuesta = fijo * (r.ligero ? 0.55 : 1) + pixel * r.pr * r.pr * (r.ligero ? 0.8 : 1)
    // La pantalla solo enseña cuadros completos: el tiempo se redondea hacia arriba.
    dt = Math.ceil(cuesta / pantalla - 0.02) * pantalla + tirones(i)
    r.cuadro(dt); t += dt
  }
  return { pr: +r.pr.toFixed(2), ligero: r.ligero, dt, cambios, ultimo }
}
const bueno = corre({ fijo: 0.002, pixel: 0.004 })
assert.deepEqual([bueno.pr, bueno.ligero, bueno.cambios], [1.5, false, 0], 'un equipo bueno no debe cambiar')
const tiron = corre({ fijo: 0.002, pixel: 0.004, tirones: (i) => (i % 400 === 399 ? 0.25 : 0) })
assert.equal(tiron.cambios, 0, 'un tirón suelto no debe bajar la calidad')
const ahorro = corre({ fijo: 0.002, pixel: 0.004, pantalla: 1 / 30 })
assert.deepEqual([ahorro.pr, ahorro.ligero], [1.5, false], 'a treinta cuadros por ahorro de batería se conserva la nitidez')
// Justo en la orilla: necesita dos pasos y el primero no se nota, porque la pantalla redondea.
const orilla = corre({ fijo: 0.003, pixel: 0.012 })
assert(orilla.dt < 0.0245 && !orilla.ligero && orilla.pr > 0.8, 'en la orilla: ' + JSON.stringify(orilla))
const modesto = corre({ fijo: 0.005, pixel: 0.016 })
assert(modesto.dt < 0.0245 && modesto.pr >= 0.75 && !modesto.ligero && modesto.ultimo < 6, 'equipo modesto: ' + JSON.stringify(modesto))
const flojo = corre({ fijo: 0.012, pixel: 0.08 })
assert(flojo.dt < 0.05 && flojo.ultimo < 15, 'equipo flojo: ' + JSON.stringify(flojo))
const lentisimo = corre({ fijo: 0.09, pixel: 0.12 })
assert(lentisimo.ligero && lentisimo.pr <= 0.6 && lentisimo.ultimo < 14, 'equipo lentísimo: ' + JSON.stringify(lentisimo))
for (const [g, n] of [['ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11 vs_5_0 ps_5_0, D3D11)', 0], ['ANGLE (Intel, Intel(R) HD Graphics 4000)', 0], ['ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)', 0], ['Microsoft Basic Render Driver', 0],
  ['ANGLE (Intel, Intel(R) Iris(R) Xe Graphics Direct3D11)', 1], ['Intel(R) Iris(TM) Plus Graphics 655', 1], ['ANGLE (AMD, AMD Radeon(TM) Graphics Direct3D11)', 1], ['AMD Radeon(TM) 780M', 1], ['Adreno (TM) 740', 1], ['ANGLE (Intel, Intel(R) Graphics)', 1],
  ['ANGLE (Apple, ANGLE Metal Renderer: Apple M4 Pro, Unspecified Version)', 2], ['Apple GPU', 2], ['ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11)', 2], ['AMD Radeon RX 580', 2], ['AMD Radeon Pro 5500M OpenGL Engine', 2], ['ANGLE (Intel, Intel(R) Arc(TM) A770 Graphics)', 2], ['', 2]]) assert.equal(techoDe(g), n, g)
console.log(`Equipo bueno: nada cambia · ahorro de batería: nada cambia\nModesto: ${modesto.pr} de resolución en ${modesto.ultimo.toFixed(1)} s · flojo: ${flojo.pr}${flojo.ligero ? ' y bosque ligero' : ''} en ${flojo.ultimo.toFixed(1)} s · lentísimo: ${lentisimo.pr} y bosque ligero en ${lentisimo.ultimo.toFixed(1)} s`)

// Lo que comparten las salas vive aquí: src/vivo (plantas y paisajes) y src/comun (música y voz).
// Los dinosaurios que caminan por la portada y sus rugidos salen de la sala Mesozoico.
// Las otras salas llevan una copia exacta para poder compilarse solas.
// node motor.mjs         copia a las salas vecinas
// node motor.mjs revisa  solo compara
import fs from 'node:fs'
import path from 'node:path'
const aqui = path.dirname(new URL(import.meta.url).pathname), revisa = process.argv[2] === 'revisa'
const REPARTO = { 'src/vivo': ['Mesozoico', 'MuseoDeMundos'], 'src/comun': ['Mesozoico', 'Meridiano', 'MuseoDeMundos', 'Espacio'] }
let mal = 0
for (const [carpeta, salas] of Object.entries(REPARTO)) for (const sala of salas) {
  const de = path.join(aqui, carpeta), a = path.join(aqui, '..', sala, carpeta)
  if (!fs.existsSync(path.join(aqui, '..', sala, 'src'))) continue
  const antes = mal, suyos = fs.existsSync(a) ? fs.readdirSync(a) : []
  if (!revisa) fs.mkdirSync(a, { recursive: true })
  for (const f of fs.readdirSync(de)) {
    const b = fs.readFileSync(path.join(de, f)), q = path.join(a, f), igual = fs.existsSync(q) && fs.readFileSync(q).equals(b)
    if (igual) continue
    if (revisa) { mal++; console.log('distinto', sala, f) } else fs.writeFileSync(q, b)
  }
  for (const f of suyos) if (!fs.existsSync(path.join(de, f))) { mal++; console.log('sobra', sala, f) }
  console.log(sala, carpeta, revisa ? (mal > antes ? 'con diferencias' : 'igual') : 'al día')
}
for (const f of ['animal.js', 'manada.js', 'sonido.js']) {
  const de = path.join(aqui, '../Mesozoico/src', f), q = path.join(aqui, '../MuseoDeMundos/src', f)
  if (!fs.existsSync(de) || !fs.existsSync(path.dirname(q))) continue
  const b = fs.readFileSync(de)
  if (fs.existsSync(q) && fs.readFileSync(q).equals(b)) continue
  if (revisa) { mal++; console.log('distinto MuseoDeMundos', f) } else fs.writeFileSync(q, b)
}
if (mal && revisa) process.exit(1)

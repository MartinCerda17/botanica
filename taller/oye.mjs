// Escribe a WAV lo que compone el museo, para medir su volumen y mirar su espectro.
// node taller/oye.mjs carpeta [segundos] [tema,tema]
import esbuild from 'esbuild'
import fs from 'node:fs'
import { execFileSync } from 'node:child_process'
import puppeteer from 'puppeteer-core'
const [sale = '/tmp', seg = '64', cuales] = process.argv.slice(2), S = +seg
const js = (await esbuild.build({ stdin: { contents: "import * as m from './src/comun/musica.js'; import * as n from './src/comun/naturaleza.js'; globalThis.X={...m,...n}", resolveDir: '.' }, bundle: true, write: false, format: 'iife' })).outputFiles[0].text
const b = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' })
const temas = cuales ? cuales.split(',') : ['museo', 'jardin', 'noche', 'estudio', 'valle', 'mundo', '+dia', '+noche']
await Promise.all(temas.map(async (t) => {
  const p = await b.newPage(); await p.goto('about:blank'); await p.evaluate(js)
  const r = await p.evaluate(async (t, S) => {
    const o = new OfflineAudioContext(2, 32000 * S, 32000), t0 = performance.now(); X.taller(o).sala.connect(o.destination)
    if (t[0] === '+') { const n = X.naturaleza(o, o.destination); n.pon(t === '+dia' ? { brisa: 1, aves: 1, agua: 0.6 } : { brisa: 0.7, grillos: 1 }); n.escribe(S) } else X.musica(o, o.destination, t).escribe(S - 6)
    const t1 = performance.now(), a = await o.startRendering(), t2 = performance.now(), L = a.getChannelData(0), D = a.getChannelData(1), w = new Int16Array(L.length * 2)
    for (let i = 0; i < L.length; i++) { w[2 * i] = Math.max(-1, Math.min(1, L[i])) * 32767; w[2 * i + 1] = Math.max(-1, Math.min(1, D[i])) * 32767 }
    const u = new Uint8Array(w.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return [btoa(s), t1 - t0, t2 - t1]
  }, t, S)
  const pcm = Buffer.from(r[0], 'base64'), h = Buffer.alloc(44); h.write('RIFF'); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(32000, 24); h.writeUInt32LE(128000, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40)
  const f = `${sale}/${t.replace('+', 'fuera-')}.wav`; fs.writeFileSync(f, Buffer.concat([h, pcm]))
  const e = execFileSync('bash', ['-c', `ffmpeg -hide_banner -nostats -i '${f}' -af ebur128=peak=true -f null - 2>&1 | tail -14`]).toString(), n = (k) => (e.match(new RegExp(k + ':\\s+(-?[\\d.]+)')) || [])[1]
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', f, '-lavfi', 'showspectrumpic=s=1100x360:legend=0:scale=log:fscale=log:stop=12000:drange=95:color=magma', f.replace('.wav', '.png')])
  console.log(t.padEnd(9), 'volumen', n('I'), 'LUFS · rango', n('LRA'), 'LU · pico', n('Peak'), `dBFS · componer ${r[1].toFixed(0)} ms · ${(r[2] / S / 10).toFixed(1)} % de un núcleo`)
}))
await b.close(); process.exit(0)

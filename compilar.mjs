// Junta todo en una sola página que se abre con doble clic, sin servidor.
import { build } from 'esbuild'
import fs from 'node:fs'
import { gzipSync } from 'node:zlib'
const lee = (p) => fs.readFileSync(p, 'utf8')
const letras = ['fraunces', 'dm-sans']
const licencias = ['three', 'lucide', ...letras.map((f) => '@fontsource-variable/' + f)].map((n) => n + '\n' + lee('node_modules/' + n + '/LICENSE')).join('\n\n')
const css = letras.map((f) => `@font-face{font-family:${f};font-weight:100 900;font-display:swap;src:url(data:font/woff2;base64,${fs.readFileSync(`node_modules/@fontsource-variable/${f}/files/${f}-latin-wght-normal.woff2`).toString('base64')})}`).join('') + (await build({ stdin: { contents: ['src/estilo.css', 'src/paginas.css', 'src/comun/sonido.css', 'src/comun/guia.css'].map(lee).join(''), loader: 'css' }, minify: true, write: false })).outputFiles[0].text
const js = (await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, write: false, target: 'es2022', legalComments: 'none' })).outputFiles[0].text
const html = lee('src/index.html').replace('/*CSS*/', () => css).replace('/*APP*/', () => js.replaceAll('</script', '<\\/script'))
fs.mkdirSync('docs', { recursive: true })
fs.writeFileSync('docs/index.html', html)
fs.writeFileSync('docs/licencias.txt', licencias)
console.log('Botánica', Math.round(html.length / 1000), 'kB ·', Math.round(gzipSync(html).length / 1000), 'kB comprimida')

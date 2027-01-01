// Junta todo en una sola página que se abre con doble clic, sin servidor.
import { build } from 'esbuild'
import fs from 'node:fs'
import { createHash } from 'node:crypto'
import { gzipSync } from 'node:zlib'
const lee = (p) => fs.readFileSync(p, 'utf8')
const letras = ['fraunces', 'dm-sans']
const licencias = ['three', 'lucide', ...letras.map((f) => '@fontsource-variable/' + f)].map((n) => n + '\n' + lee('node_modules/' + n + '/LICENSE')).join('\n\n')
const css = letras.map((f) => `@font-face{font-family:${f};font-weight:100 900;font-display:swap;src:url(data:font/woff2;base64,${fs.readFileSync(`node_modules/@fontsource-variable/${f}/files/${f}-latin-wght-normal.woff2`).toString('base64')})}`).join('') + (await build({ stdin: { contents: ['src/estilo.css', 'src/paginas.css', 'src/comun/sonido.css', 'src/comun/guia.css'].map(lee).join(''), loader: 'css' }, minify: true, write: false })).outputFiles[0].text
const js = (await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, write: false, target: 'es2022', legalComments: 'none' })).outputFiles[0].text
// Las plantas nuevas van aparte. Lo que toman del jardín no se repite: se lo presta src/nuevas/trae.js al llegar.
const presta = { name: 'presta', setup(b) {
  b.onResolve({ filter: /^(three|\.\.\/.+)$/ }, ({ path: p, importer }) => (/src\/nuevas\//.test(importer) ? { path: p.replace(/^\.\.\/|\.js$/g, ''), namespace: 'presta' } : null))
  b.onLoad({ filter: /.*/, namespace: 'presta' }, async ({ path: k }) => {
    const n = k === 'three' ? ['Matrix4'] : Object.values((await build({ entryPoints: [`src/${k}.js`], bundle: true, write: false, metafile: true, format: 'esm', outdir: 'docs' })).metafile.outputs)[0].exports
    return { contents: `const m = presta[${JSON.stringify(k)}]\nexport const ${n.map((x) => `${x} = /* @__PURE__ */ (() => m.${x})()`).join(', ')}` }
  })
} }
const nuevas = (await build({ entryPoints: ['src/nuevas/indice.js'], bundle: true, minify: true, write: false, target: 'es2022', format: 'iife', legalComments: 'none', plugins: [presta], banner: { js: 'globalThis.siembraNuevas=(presta)=>{' }, footer: { js: '}' } })).outputFiles[0].text
const html = lee('src/index.html').replace('/*NUEVAS*/', createHash('sha1').update(nuevas).digest('hex').slice(0, 8)).replace('/*CSS*/', () => css).replace('/*APP*/', () => js.replaceAll('</script', '<\\/script'))
fs.mkdirSync('docs', { recursive: true })
fs.writeFileSync('docs/index.html', html)
fs.writeFileSync('docs/nuevas.js', nuevas)
fs.writeFileSync('docs/licencias.txt', licencias)
console.log('Botánica', Math.round(html.length / 1000), 'kB ·', Math.round(gzipSync(html).length / 1000), 'kB comprimida · nuevas.js', Math.round(gzipSync(nuevas).length / 1000), 'kB comprimido')

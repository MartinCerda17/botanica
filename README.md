# Botánica

**[Entrar al jardín](https://martincerda17.github.io/botanica/)** · [Estudiar una flor por dentro](https://martincerda17.github.io/botanica/#jacaranda/flor) · [Herbario](https://martincerda17.github.io/botanica/#herbario) · [Laboratorio](https://martincerda17.github.io/botanica/#laboratorio) · [Para la clase](https://martincerda17.github.io/botanica/#clase) · [Museo de Mundos](https://martincerda17.github.io/)

Un jardín vivo con 132 plantas: árboles, flores, frutas y verduras. Cambia con los meses: mueve el calendario y verás qué florece, qué da fruto y quién se queda sin hojas. Siempre abre en abril, con las jacarandas en flor. Todo se dibuja con código en tu equipo: no hay fotos ni modelos descargados.

![El jardín de Botánica junto al lago](docs/jardin.jpg)

## Qué se puede hacer

- **Pasear por el jardín.** Nueve colecciones alrededor de un lago, con un invernadero de plantas raras. Se mira desde arriba, se gira con la rueda de flechas o se camina entre los árboles, de día, de tarde o de noche. El telescopio lleva a la orilla del lago, a ver la luna.
- **Mover los meses.** Se ve qué florece, qué da fruto y quién pierde sus hojas. «Ver pasar el año» recorre los doce.
- **Estudiar por dentro.** Cada planta tiene hasta cinco láminas en 3D: planta, tronco, hoja, flor y fruto. La planta crece desde la semilla, la flor se desarma por piezas y el tronco muestra sus anillos.
- **Herbario.** Las 132 plantas ordenadas por colección, por parentesco o de la A a la Z.
- **Laboratorio.** Una hoja que fabrica azúcar, el ángulo de oro, una clave para identificar hojas, qué parte de la planta te comes y una flor que inventas para tu visitante.
- **Clase.** Diez lecciones paso a paso, con preguntas para el grupo y guía para imprimir.
- **Aprender a usarla.** El botón «Guía» te lleva por la sala en nueve pasos: mueves el jardín, traes la noche y desarmas una flor. También dice cómo se maneja con ratón, dedo y teclado.
- **Escuchar.** Música tranquila que cambia de día y de noche. La sala te saluda una vez por visita, y la mayoría de las plantas cuenta su historia en voz alta mientras el texto se va marcando. El botón de la bocina lo apaga todo y el navegador lo recuerda.

Los enlaces se pueden compartir: `#jacaranda`, `#girasol/fruto`, `#coleccion/desierto`, `#mes/3`, `#clase/visitantes`.

## Criterios y fuentes

Cada planta tiene una fuente principal que se abre desde su ficha. La lista completa está en [Fuentes](https://martincerda17.github.io/botanica/#fuentes). Los meses son los habituales en el lugar que indica cada ficha; el clima los mueve. Las formas siguen descripciones botánicas, pero son ideales: cada planta real es distinta. Los cortes de tronco son ejemplos. La fábrica de azúcar y el juego de los polinizadores son modelos simplificados para entender la idea.

Para proponer una corrección, incluye el nombre de la planta, el cambio y un enlace a la fuente que lo respalda.

## Desarrollo

`docs/index.html` se abre con doble clic en un navegador con WebGL 2, sin conexión. Si llevas la sala a otra computadora, copia `docs` completa. Con Node.js 22 y Chrome instalados: `npm ci`, `npm run build` y `npm test`. Si Chrome está en otra ruta, define `CHROME_PATH`.

| Orden | Para qué |
| --- | --- |
| `npm run build` | Compila `src` en `docs/index.html` |
| `npm test` | Datos, peso, ritmo, jardín, gestos, páginas, clases, láminas, sonido, botón «atrás», tamaños de pantalla, recorrido de la guía y fluidez. Tarda alrededor de tres minutos |
| `npm run miniaturas` | Vuelve a dibujar plantas, hojas, flores, frutos y raíces en `docs` |
| `npm run lejanos` | Iguala el color de los árboles lejanos con el que tienen de cerca. Hace falta al agregar una especie |
| `npm run motor` | Reparte a las otras salas lo que comparten: `src/vivo`, `src/comun` y los dinosaurios de la portada |
| `node motor.mjs revisa` | Solo compara: avisa si alguna copia quedó distinta |

- `src/plantas.js` y `src/fuentes.js` son las fichas y sus fuentes. `src/clases.js` son las lecciones.
- `src/vivo` es el motor compartido: árboles con sus ramas y hojas, flores, frutos, terreno, agua, luz y cámara. Vive aquí; Mesozoico y la portada llevan una copia exacta.
- `src/guia.js` son los pasos del recorrido.
- `src/comun` es la música, la voz, el botón «atrás» y la guía de todas las salas. La música se compone en el navegador, así que no pesa nada.
- `src/vivo/jardin.js`, `especies.js` y `antiguas.js` describen cada especie con números: altura, corteza, forma de la hoja, copa y calendario.
- `src/nuevas` son las 58 plantas que llegaron después: cada grupo trae sus fichas (`-datos.js`) y sus dibujos. Los dibujos viajan aparte, en `docs/nuevas.js`, para que la página entre ligera.
- `src/plano.js` dice dónde va cada planta. `src/parque.js` siembra el jardín, `src/mirador.js` es su interfaz y `src/estudio.js` prepara las láminas.
- `taller` tiene los programas que dibujan las miniaturas y la portada.

El [estándar de desarrollo](https://github.com/MartinCerda17/MartinCerda17.github.io/blob/main/ESTANDAR.md) explica cómo se construyen las salas.

Los topes que cuidan las pruebas: la página pesa menos de 560 kB comprimida, cada vista del jardín se dibuja muy por debajo de los 16 ms de un cuadro y las láminas en reposo no gastan nada.

Licencias de three.js, Lucide, Fraunces y DM Sans en [docs/licencias.txt](docs/licencias.txt).

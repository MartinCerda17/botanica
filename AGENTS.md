# Botánica: guía para agentes

Un jardín con 132 plantas que cambia con los meses y se estudia por dentro. Lee primero el [estándar de desarrollo](https://github.com/MartinCerda17/MartinCerda17.github.io/blob/main/ESTANDAR.md). Si las salas están juntas en tu computadora, es `../MuseoDeMundos/ESTANDAR.md`.

## Reglas que no cambian

- Trabaja en esta carpeta. No hagas copias, versiones paralelas ni respaldos.
- No hagas commit, no publiques y no gastes créditos sin permiso de quien mantiene el museo, cada vez.
- Edita `src`, nunca `docs/index.html`. Después: `npm run build`, `npm test` y mirar capturas en computadora y celular.
- Si cambió algo que se ve, se cuenta o se maneja, pon al día la Guía y el Cuaderno: `npm run guias`, en `../MuseoDeMundos`. Ahí mismo, `GUIAS.md` dice qué corregir a mano.
- Ocupa poco y gasta poco: genera con código antes que agregar archivos, carga lo pesado cuando se pida y no dibujes si nada cambia.
- Cada dato lleva una fuente que se pueda abrir. Lo imaginado se aclara en pantalla.
- Textos en español de México, de tú y con frases cortas.

## Lo propio de esta sala

- Aquí vive lo que comparten todas las salas: `src/vivo` (plantas y paisaje) y `src/comun` (música, voz, botón «atrás» y guía). Después de cambiarlo: `npm run motor`, compilar las salas vecinas y correr sus pruebas.
- Al agregar una especie o cambiar su follaje: `npm run lejanos -- id`, para que de lejos tenga el mismo color.
- `src/plantas.js` son las fichas, `src/fuentes.js` sus fuentes y `src/vivo/{jardin,especies,antiguas}.js` la forma de cada especie, en números.
- `src/nuevas` guarda las 58 plantas que llegaron después, en nueve grupos: `<grupo>-datos.js` son sus fichas y fuentes, y `<grupo>.js`, sus dibujos. `indice.js` los suma a las tablas del jardín. `compilar.mjs` arma con ellos `docs/nuevas.js`, que baja junto con la página, y `trae.js` lo espera. Para una planta nueva, sigue este camino.
- Si una planta es distinta de lo que dice su tipo, trae su propio texto: `dice` y `rot` en `tallos`, `diceRaiz` y `diceHoja`. Revisa los textos generales antes de darla por buena: no todas las «monocotiledóneas» ni todos los anillos se portan igual.
- Las fotos del Herbario están en `docs/plantas` y las de la tira del jardín, más chicas, en `docs/tira`. Las dos salen de `npm run miniaturas`.
- `src/plano.js` siembra. En el pétalo de flores, los bulbos van entre las camas de verano para que abril no se vea en pura tierra.
- La temporada de una planta son cuatro valores: hoja, flor, otoño y fruto. Cada hoja decide completa si se ve; si sus esquinas decidieran por separado, se estiraría por todo el cielo. `pruebas/datos.mjs` lo vigila.
- Muchas plantas nacen y se secan cada año: sus fechas están en `CICLO`, en `src/tiempo.js`, y las de las nuevas, en `ciclo`, dentro de sus fichas. Las que se ven bien de lejos crecen de tamaño, con todas sus hojas; las demás, por partes (`crece` y `adulta`, en `src/parque.js`). Si eliges una que todavía es semilla, los meses avanzan hasta su flor (`nace`, en `src/mirador.js`).
- `src/vivo/giro.js` es la rueda para girar la vista y `src/vivo/noche.js`, la neblina y las luciérnagas; Mesozoico también las usa. Aquí las luciérnagas solo salen de junio a agosto, con las lluvias.
- **La cámara** (`src/vivo/camara.js`): al acercarse baja sola hasta quedar entre las plantas, y nunca mira como plano. Con algo elegido, arrastrar hacia arriba o abajo gira alrededor de eso y no lo suelta. Mirar al cielo es aparte (`cie`) y solo pasa con el telescopio o si no hay nada elegido. De lejos no baja de las copas ni deja ver detrás de los cerros: lo fijan `copas` y `orilla`, que cada sala le da a `paseo`. Si alguien la toca mientras vuela hacia algo elegido, llega de todos modos. Para encuadrar usa `cam.aNivel(distancia, ángulo)` y `cam.haciaArriba(alto)`, no un `inc` escrito a mano.
- **La memoria**: cada especie se hornea ligera y su versión de muy cerca se arma entre cuadro y cuadro, solo si alguien se acerca (`luego`, `cuida`, `afina` y `olvida`, en `src/vivo/{planta,bosque}.js`). Solo la planta elegida se ve con más detalle a la distancia (`solo`, en los materiales), no toda su especie. `cuida` va antes de `reparte`, y mientras la imagen se mueve no hace los pasos pesados de las vecinas. Las mallas sueltan su copia en cuanto las tiene la tarjeta de video. Un grupo prestado (`presta`) lleva su propio material (`gemelo`), porque su distancia de detalle es otra. Si una prueba necesita leer vértices, abre con `?mallas`.
- Un material admite 16 texturas: por eso los suelos van juntos en una sola, por capas (`capas` y `manchas`, en `horno.js`). Lo que va a aparecer se prepara antes con `foto.prepara`, para que no haya tirones.
- En celular de pie, la ficha se abre chica: nombre, botones y una frase. Se jala o se toca para leerla. La planta se acomoda en lo que queda libre (`mideHoja` y `encuadra`, en `src/mirador.js`).
- `npm test -- hallazgos` guarda lo que alguien encontró a ojo: macetas a la vista, letreros en su pieza, calendario derecho. Una falla nueva se agrega ahí, y con `FOTOS=carpeta` deja capturas.
- `src/vivo/ritmo.js` decide la calidad según el equipo y la baja si no alcanza. Lo prueba `pruebas/ritmo.mjs`, sin navegador.
- Lo que se abre encima del jardín se cuenta en `capas` y se cierra en `cierra`, en `src/main.js`. De ahí sale lo que hace «atrás».
- Los pasos del recorrido están en `src/guia.js` y lo que cada uno necesita de la sala, en `src/main.js`. Cada paso se cumple haciéndolo, nunca solo: `pruebas/guia.mjs` los hace todos con ratón y dedo, y con `FOTOS=carpeta` toma una foto de cada uno.
- El aro de la guía solo señala lo que se puede tocar en ese momento, y si algo lo tapa señala cómo regresar: en `src/guia.js`, usa `aqui` para el jardín y `enLamina` para el estudio. Lo prueba `node pruebas/guia.mjs estorba`.
- La regla que distingue un celular de pie de uno acostado está en `src/estilo.css` y en `angosto`, en `src/ui.js`. Si cambia una, cambia la otra.
- Los meses son los habituales en el lugar que dice cada ficha. No los cambies sin una fuente.
- Topes: 2.5 MB la primera visita, 90 MB el sitio, 7 ms por cuadro desde arriba y nada de dibujo con una lámina en reposo.
- En la consola, `jardin` da acceso al jardín, el estudio y el sonido.

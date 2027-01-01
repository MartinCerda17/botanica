// Lecciones guiadas. Cada paso mueve el jardín o el estudio, dice qué mirar y deja una pregunta con su respuesta.
// ir: órdenes que se dan en fila · t: título · d: qué mirar · p, r: pregunta y respuesta para platicar.
const paso = (ir, t, d, p, r) => ({ ir: [].concat(ir), t, d, p, r })
export const CLASES = [
  {
    id: 'partes', nombre: 'Las partes de una planta', para: '1.º a 3.º de primaria', min: 25, foto: 'plantas/jitomate', idea: 'Raíz, tallo, hoja, flor y fruto: cada parte tiene un trabajo.',
    pasos: [
      paso(['mes:7', 'estudia:jitomate.planta'], 'Una planta completa', 'Este corte deja ver lo que hay bajo la tierra. Pidan a alguien que señale raíz, tallo, hojas y frutos.', '¿Qué parte no vemos cuando caminamos por un jardín?', 'La raíz. Sostiene a la planta y bebe agua con minerales.'),
      paso('estudia:jitomate.tallo', 'El tallo por dentro', 'Cada punto del anillo es un manojo de tubos: unos suben el agua y otros reparten el azúcar.', '¿Qué pasaría si se aplasta el tallo?', 'El agua ya no sube y las hojas se marchitan.'),
      paso('estudia:jitomate.hoja', 'La hoja', 'Con luz, agua y aire fabrica azúcar. Busquen el nervio central de cada hojita.', '¿Por qué casi todas las hojas son verdes?', 'Por la clorofila, el pigmento que atrapa la luz.'),
      paso('estudia:jitomate.flor', 'La flor', 'Cuenten los pétalos y busquen el cono amarillo: ahí está el polen.', '¿Para qué le sirve a la planta que la visite un abejorro?', 'Su zumbido sacude la flor y suelta el polen. El jitomate puede polinizarse solo, pero necesita que el abejorro o el viento lo sacudan.'),
      paso(['estudia:jitomate.fruto', 'listo', 'parte'], 'El fruto', 'Lo partimos a la mitad. Busquen las semillas y las cámaras con gel.', '¿El jitomate es fruta o verdura?', 'Para la botánica es un fruto: nace de la flor y guarda semillas. En la cocina lo usamos como verdura.'),
    ],
    casa: ['Germinador', 'Pongan un frijol entre papel húmedo y la pared de un frasco. Dibujen cada día qué sale primero: la raíz o el tallo.'], cierre: ['laboratorio:comer', 'Jugar: ¿Qué parte te comes?'],
  },
  {
    id: 'fruto', nombre: 'De la flor al fruto', para: '4.º a 6.º de primaria', min: 30, foto: 'frutos/naranja-corte', idea: 'Cómo una flor de azahar se convierte en naranja.',
    pasos: [
      paso(['mes:2', 'mira:naranjo'], 'Marzo: el naranjo florece', 'Sus flores blancas se llaman azahares y huelen muy fuerte.', '¿Para qué gasta tanta energía en oler rico?', 'Para llamar a las abejas, que llevan el polen.'),
      paso('estudia:naranjo.flor', 'El azahar de cerca', 'Tiene cinco pétalos gruesos. Al centro está el pistilo y alrededor los estambres.', '¿Dónde está el polen?', 'En las anteras: las puntas amarillas de los estambres.'),
      paso(['estudia:naranjo.flor', 'listo', 'desarma'], 'La flor desarmada', 'De abajo hacia arriba: cáliz, corola, estambres y pistilo. Cada vuelta se llama verticilo.', '¿Cuál de estas partes se quedará en la planta?', 'El ovario, que es la base del pistilo. Pétalos y estambres caen. El cáliz también se queda: es la estrellita verde de la naranja.'),
      paso(['estudia:naranjo.fruto', 'listo', 'parte'], 'El ovario creció', 'La base del pistilo se hinchó hasta volverse naranja. Cuenten los gajos.', '¿Qué fue cada gajo antes?', 'Un carpelo: una cámara del ovario de la flor.'),
      paso(['estudia:calabaza.flor'], 'Hay flores que son de un solo tipo', 'En la calabaza unas flores son masculinas y otras femeninas. Esta es masculina.', '¿Cuál puede volverse calabaza?', 'La femenina: debajo de sus pétalos ya trae una calabacita.'),
    ],
    casa: ['Disección', 'Abran una flor grande, como azucena o hibisco. Peguen cada parte en una hoja y escriban su nombre. Ojo: las azucenas son venenosas para los gatos.'], cierre: ['estudia:cerezo.flor', 'Estudiar la flor del cerezo'],
  },
  {
    id: 'estaciones', nombre: 'Las plantas y las estaciones', para: '1.º a 4.º de primaria', min: 25, foto: 'plantas/arce', idea: 'Un mismo árbol en primavera, verano, otoño e invierno.',
    pasos: [
      paso(['mes:3', 'mira:cerezo'], 'Primavera', 'El cerezo florece antes de sacar hojas. En Japón la gente se reúne a verlo.', '¿Por qué le conviene florecer antes de llenarse de hojas?', 'Se cree que así los insectos ven las flores desde lejos.'),
      paso(['mes:6', 'mira:arce'], 'Verano', 'Días largos y hojas verdes: es cuando el arce fabrica más azúcar.', '¿Para qué guarda azúcar?', 'Para pasar el invierno y tener con qué brotar en primavera.'),
      paso(['mes:9', 'mira:arce'], 'Otoño', 'La clorofila se va y aparecen otros colores. Después la hoja se suelta.', '¿De dónde salen el amarillo y el naranja?', 'Ya estaban en la hoja, tapados por el verde. El rojo, en cambio, se fabrica en otoño.'),
      paso(['mes:0', 'mira:arce'], 'Invierno', 'Sin hojas pierde menos agua y la nieve se junta menos en sus ramas.', '¿Está muerto?', 'No, descansa. En sus yemas ya están guardadas las hojas de la próxima primavera.'),
      paso(['mes:0', 'mira:oyamel'], 'El que no se desviste', 'El oyamel sigue verde todo el año.', '¿Qué tienen sus hojas que las del arce no?', 'Son delgadas y con cera: pierden muy poca agua.'),
      paso(['mes:2', 'mira:jacaranda'], 'En gran parte de México', 'Aquí se notan más la temporada seca y la de lluvias. La jacaranda pinta las calles en plena sequía.', '¿Qué árbol florece cerca de tu escuela y en qué mes?', 'Háganle un calendario: anoten cuándo tiene flores, frutos y hojas nuevas.'),
    ],
    casa: ['Diario de un árbol', 'Escojan un árbol de la escuela y tómenle una foto el día primero de cada mes. Al final del año tendrán su película.'], cierre: ['anio', 'Ver pasar el año completo'],
  },
  {
    id: 'comida', nombre: '¿Cómo comen las plantas?', para: '4.º de primaria a secundaria', min: 35, foto: 'hojas/girasol', idea: 'La fotosíntesis, de la hoja a la papa.',
    pasos: [
      paso('estudia:girasol.planta', 'Beben por la raíz', 'La raíz toma agua y minerales, no comida.', '¿Entonces la tierra es su alimento?', 'No. La planta fabrica su propio alimento con luz, agua y aire.'),
      paso('estudia:girasol.hoja', 'La hoja es la fábrica', 'Es ancha y delgada para atrapar mucha luz. Del pecíolo salen los nervios que la abastecen.', '¿Por dónde entra el aire?', 'Por los estomas, poros diminutos. El girasol los tiene en las dos caras de la hoja, con más en la de abajo.'),
      paso(['estudia:girasol.hoja', 'listo', 'contraluz'], 'Las tuberías, a contraluz', 'Los nervios llevan agua hasta cada rincón y se llevan el azúcar que se fabricó.', '¿En qué se parecen a nuestras venas?', 'Llevan lo que cada célula necesita y recogen lo que produjo.'),
      paso('estudia:arce.tallo', 'El azúcar viaja', 'El azúcar baja por la corteza interna. Al final del invierno el arce la sube por la madera, y esa savia dulce se hierve para hacer jarabe.', '¿Qué le pasa a un árbol si le quitan un anillo completo de corteza?', 'El azúcar ya no llega a la raíz y el árbol muere poco a poco.'),
      paso('estudia:papa.planta', 'Y se guarda', 'La papa convierte el azúcar en almidón y lo guarda en tallos subterráneos.', '¿Para qué lo guarda?', 'Para volver a brotar el siguiente año. Nosotros nos adelantamos.'),
    ],
    casa: ['Burbujas de oxígeno', 'Metan una hoja verde recién cortada en un vaso con agua, al sol, y otra igual en lo oscuro. En una o dos horas comparen las burbujas: las de la hoja con luz llevan oxígeno.'], cierre: ['laboratorio:azucar', 'Manejar la fábrica de azúcar'],
  },
  {
    id: 'visitantes', nombre: '¿Quién visita a las flores?', para: '3.º de primaria a secundaria', min: 30, foto: 'flores/hibisco', idea: 'El color, el aroma y la forma son un mensaje para alguien.',
    pasos: [
      paso('estudia:girasol.flor', 'Para abejas', 'Amarillo, abierto y con una pista de aterrizaje. En realidad son cientos de flores juntas.', '¿Qué gana la abeja?', 'Néctar y polen para alimentar a sus crías.'),
      paso('estudia:hibisco.flor', 'Para colibríes', 'Rojo o rosa intenso y con mucho néctar. Los estambres salen lejos para empolvarle la frente.', '¿Por qué casi no huele?', 'Los colibríes buscan con los ojos, no con el olfato.'),
      paso(['mes:5', 'hora:noche', 'mira:maguey'], 'Para murciélagos', 'De noche, el quiote del maguey se llena de néctar. Los murciélagos llegan a beberlo volando.', '¿Qué pasaría con los magueyes sin murciélagos?', 'Darían muchas menos semillas y casi todos serían hijuelos, copias de su planta madre.'),
      paso(['hora:dia', 'estudia:magnolia.flor'], 'Para escarabajos', 'Tépalos gruesos y aroma dulce, como a limón. Su familia ya existía en tiempos de los dinosaurios.', '¿Por qué tan gruesos?', 'Los escarabajos caminan por la flor y muerden. Una flor delicada no aguantaría.'),
      paso('estudia:maiz.flor', 'Para el viento', 'Sin pétalos, sin aroma y con muchísimo polen. La espiga suelta y el cabello del elote atrapa.', '¿Por qué no gasta en colores?', 'Porque el viento no ve ni huele.'),
    ],
    casa: ['Un cuarto de hora de detectives', 'Siéntense frente a una planta en flor durante quince minutos y anoten cada visita: quién llegó, a qué hora y cuánto se quedó.'], cierre: ['estudia:inventada', 'Inventar una flor'],
  },
  {
    id: 'milpa', nombre: 'La milpa: un equipo de plantas', para: '3.º a 6.º de primaria', min: 30, foto: 'plantas/maiz', idea: 'Maíz, frijol, calabaza y chile se ayudan desde hace miles de años.',
    pasos: [
      paso(['hora:dia', 'mes:7', 'mira:maiz'], 'Agosto en la milpa', 'Aquí crecen juntos maíz, frijol, calabaza y chile.', '¿Qué ventaja tiene sembrar varias plantas y no una sola?', 'Cada una aprovecha el sol, el suelo y el agua de distinta manera, y si una falla quedan las otras.'),
      paso('estudia:maiz.tallo', 'El maíz da soporte', 'Su tallo es firme y flexible: tiene los haces repartidos por todos lados.', '¿Quién lo usa como escalera?', 'El frijol, que se enreda en él para alcanzar la luz.'),
      paso('estudia:frijol.planta', 'El frijol abona', 'Busquen las bolitas de la raíz: son nódulos con bacterias que toman nitrógeno del aire.', '¿A quién le sirve ese nitrógeno?', 'Al frijol y, cuando sus restos quedan en el suelo, a las siguientes siembras.'),
      paso('estudia:calabaza.hoja', 'La calabaza da sombra', 'Sus hojas enormes tapan el suelo: guardan la humedad y no dejan crecer otras hierbas.', '¿Qué más nos da la calabaza?', 'Flor, fruto, guías tiernas y pepitas.'),
      paso(['estudia:chile.fruto', 'listo', 'parte'], 'El chile se defiende', 'La sustancia que pica se llama capsaicina y está sobre todo en las venas, no en las semillas.', '¿A quién espanta y a quién no?', 'A muchos mamíferos les arde. Las aves no lo sienten y reparten las semillas.'),
    ],
    casa: ['Milpa en maceta', 'En una maceta grande siembren un maíz, dos frijoles y una calabaza. Anoten cuál sale primero y quién trepa a quién.'], cierre: ['coleccion:huerto', 'Recorrer el huerto'],
  },
  {
    id: 'mexico', nombre: 'Árboles de México', para: '4.º de primaria a secundaria', min: 35, foto: 'plantas/ahuehuete', idea: 'Del ahuehuete al colorín: seis árboles con historia.',
    pasos: [
      paso(['hora:dia', 'mira:ahuehuete'], 'Ahuehuete', 'Es el árbol nacional. Su nombre quiere decir viejo del agua.', '¿Dónde hay que buscarlo?', 'A la orilla de ríos, lagos y manantiales.'),
      paso('estudia:encino.fruto', 'Encino', 'Su fruto es la bellota: una nuez con sombrero. México es el país con más especies de encinos.', '¿Quién siembra encinos sin querer?', 'Las ardillas y unas aves, las charas, que esconden bellotas y olvidan algunas.'),
      paso('estudia:pino.fruto', 'Pino', 'La piña no es un fruto: es un cono. Entre sus escamas hay semillas con un ala.', '¿Por qué se abre cuando hace seco?', 'Porque con aire seco las semillas vuelan más lejos.'),
      paso(['mes:11', 'mira:oyamel'], 'Oyamel', 'Forma bosques fríos en lo alto de las montañas. En los de Michoacán y el Estado de México pasa el invierno la mariposa monarca.', '¿Cómo la protege?', 'Los árboles juntos detienen el viento y guardan el calor, como una cobija.'),
      paso(['mes:4', 'mira:ceiba'], 'Ceiba', 'Para los mayas unía el cielo, la tierra y el inframundo. Fíjense en sus raíces en forma de pared.', '¿Para qué sirven esas raíces?', 'La capa fértil del suelo es delgada y las raíces bajan poco: esas paredes sostienen al gigante.'),
      paso('estudia:colorin.flor', 'Colorín', 'Se llena de flores rojas al final del invierno. En varios estados se comen en tortitas.', '¿Qué parte nunca se come?', 'Las semillas: son venenosas.'),
    ],
    casa: ['Mapa de árboles', 'Averigüen el nombre de los árboles de su cuadra. Hagan un mapa y marquen cuáles son nativos de México.'], cierre: ['coleccion:bosque', 'Entrar al bosque'],
  },
  {
    id: 'desierto', nombre: 'Vivir con poca agua', para: '3.º a 6.º de primaria', min: 25, foto: 'plantas/saguaro', idea: 'Los inventos de los cactus y los magueyes.',
    pasos: [
      paso(['hora:dia', 'mira:saguaro'], 'El gigante del desierto', 'Un saguaro grande guarda más de mil litros de agua. Sus costillas se abren como acordeón cuando llueve.', '¿Dónde guarda el agua?', 'En el tallo, que casi todo es tejido esponjoso.'),
      paso('estudia:saguaro.hoja', 'Hojas que pinchan', 'Sus hojas se volvieron espinas: pierden muy poca agua y además la defienden.', 'Sin hojas verdes, ¿quién fabrica el azúcar?', 'El tallo. Por eso es verde.'),
      paso('estudia:nopal.planta', 'Raíces a flor de tierra', 'Se extienden cerca de la superficie, listas para atrapar cualquier lluvia.', '¿Por qué no bajan mucho?', 'Porque en el desierto llueve poco y el agua casi nunca llega hondo.'),
      paso('estudia:maguey.hoja', 'La penca del maguey', 'Gruesa, con cera por fuera y agua por dentro. Su forma lleva la lluvia hacia el centro.', '¿Qué hacían antes con la punta y la fibra?', 'Aguja e hilo, unidos de fábrica.'),
      paso(['mes:5', 'hora:noche', 'mira:maguey'], 'Abrir los poros de noche', 'Cactus y magueyes abren sus poros en la noche, guardan el CO₂ y lo usan de día con la luz.', '¿Qué ganan con eso?', 'De noche hace fresco: pierden mucha menos agua al abrir los poros.'),
    ],
    casa: ['Papel encerado', 'Mojen dos servilletas. Dejen una al aire y envuelvan la otra en papel encerado. ¿Cuál se seca primero? Eso hace la cera de la penca.'], cierre: ['coleccion:desierto', 'Recorrer el desierto'],
  },
  {
    id: 'familias', nombre: 'Dos grandes grupos de flores', para: 'Secundaria', min: 40, foto: 'flores/lirio', idea: 'Monocotiledóneas y eudicotiledóneas: cómo distinguirlas en tres pistas.',
    pasos: [
      paso('estudia:maiz.hoja', 'Pista 1: nervios paralelos', 'El maíz es una monocotiledónea. Sus nervios corren uno junto al otro.', '¿Qué otras hojas de tu cocina son así?', 'Las de la cebolla, el ajo y la caña.'),
      paso('estudia:frijol.hoja', 'Pista 1: nervios en red', 'El frijol es una eudicotiledónea. De un nervio central salen ramas que forman una red.', '¿Cuántas hojitas nacen dentro de un frijol?', 'Dos cotiledones: las dos mitades del frijol.'),
      paso('estudia:azucena.flor', 'Pista 2: de tres en tres', 'La azucena tiene seis tépalos en dos vueltas de tres, seis estambres y tres cámaras en el ovario.', '¿Qué otras flores cuentan de tres en tres?', 'El tulipán, el maguey y la orquídea.'),
      paso('estudia:hibisco.flor', 'Pista 2: de cinco en cinco', 'El hibisco tiene cinco sépalos, cinco pétalos y cinco estigmas.', '¿A cuál de los dos grupos pertenece?', 'A las eudicotiledóneas, que casi siempre cuentan de cuatro o de cinco.'),
      paso('estudia:palma.tallo', 'Pista 3: tubos por todos lados', 'La palma no engorda cada año ni hace anillos: sus haces están repartidos.', '¿Se puede saber su edad contando anillos?', 'No. Habría que estimarla por su altura y sus cicatrices.'),
      paso('estudia:encino.tallo', 'Pista 3: anillos', 'El encino añade una capa de madera cada año.', '¿Todas las eudicotiledóneas hacen madera?', 'No. El frijol y el girasol tienen los haces en anillo, pero casi no forman madera.'),
    ],
    casa: ['Clasificar el mercado', 'Lleven cinco hojas de verduras y sepárenlas por sus nervios: paralelos o en red. Después comprueben con la flor.'], cierre: ['laboratorio:hojas', 'Detective de hojas'],
  },
  {
    id: 'sinflor', nombre: 'Plantas sin flores', para: '5.º de primaria a secundaria', min: 30, foto: 'plantas/helecho-arborescente', idea: 'Helechos, conos y semillas desnudas: las que ya estaban antes que los dinosaurios.',
    pasos: [
      paso(['hora:dia', 'mira:helecho-arborescente'], 'Helechos', 'No tienen flores ni semillas. Sus hojas nuevas nacen enrolladas como un caracol.', '¿Cómo se reproducen?', 'Con esporas, que el viento reparte.'),
      paso('estudia:helecho.fruto', 'Esporas', 'Los racimos color canela sueltan miles de esporas.', '¿Qué necesita una espora para dar una planta nueva?', 'Humedad. La espora se vuelve una laminita verde, y ahí la célula masculina nada en una gota de agua hasta la femenina.'),
      paso('estudia:cola-de-caballo.tallo', 'Una familia de gigantes', 'Sus parientes de hace trescientos millones de años eran del tamaño de un edificio. Hoy muchos son carbón.', '¿Quién hace aquí la fotosíntesis?', 'El tallo: sus hojas son dientes diminutos.'),
      paso(['estudia:pino.fruto', 'listo', 'parte'], 'Semillas en un cono', 'Entre las escamas están las semillas, sin fruto que las guarde.', '¿Quién lleva el polen del pino?', 'El viento. En primavera el piso se pinta de amarillo.'),
      paso('estudia:ginkgo.hoja', 'El último de su grupo', 'Miren los nervios: se parten en dos una y otra vez. Hay hojas fósiles casi iguales.', '¿Cuántas especies de ginkgo quedan?', 'Una sola.'),
    ],
    casa: ['Cono que se mueve', 'Pongan una piña de pino abierta en agua una hora. Se cierra. Déjenla secar y se vuelve a abrir.'], cierre: ['mesozoico', 'Verlas entre dinosaurios'],
  },
]

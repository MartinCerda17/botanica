import { junta } from './nuevas/datos.js'
// Clave para reconocer hojas. Cada rasgo se comprueba a simple vista en la hoja dibujada.
export const RASGOS = {
  forma: ['¿Cómo es la hoja?', { aguja: 'Delgada: aguja o escama', lamina: 'Una sola pieza ancha', dedos: 'Tres hojitas, o varias como dedos', pluma: 'Muchas hojitas en fila, como pluma' }],
  nervios: ['¿Cómo corren sus nervios?', { red: 'Uno al centro, con ramitas a los lados', mano: 'Varios salen del mismo punto', paralelos: 'Muchos, uno junto al otro' }],
  borde: ['¿Cómo es el borde?', { liso: 'Liso', dientes: 'Con dientitos' }],
  ancho: ['¿Qué tan larga es?', { angosta: 'Mucho más larga que ancha', ovalada: 'Más o menos el doble de larga que de ancha', redonda: 'Casi igual de larga que de ancha' }],
  cuantas: ['Cuenta las hojitas. ¿Cuántas son?', { tres: 'Tres', muchas: 'Cinco o más' }],
  veces: ['Mira una de las hojitas. ¿Cómo es?', { entera: 'De una sola pieza', dividida: 'También está dividida en hojitas' }],
}
const lam = (nervios, borde, ancho) => ({ forma: 'lamina', nervios, borde, ancho }), dedos = (cuantas, borde) => ({ forma: 'dedos', cuantas, borde }), pluma = (veces, borde) => ({ forma: 'pluma', veces, borde })
// juega: si puede salir como hoja misteriosa. Las demás sólo se retratan para otras secciones.
export const CLAVE = {
  ...junta('clave'),
  pino: { forma: 'aguja' }, oyamel: { forma: 'aguja' }, secuoya: { forma: 'aguja' }, ahuehuete: null,
  encino: lam('red', 'dientes', 'ovalada'), abedul: lam('red', 'dientes', 'redonda'), cerezo: lam('red', 'dientes', 'ovalada'), manzano: lam('red', 'dientes', 'ovalada'), hibisco: lam('red', 'dientes', 'ovalada'),
  magnolia: lam('red', 'liso', 'ovalada'), aguacate: lam('red', 'liso', 'ovalada'), naranjo: lam('red', 'liso', 'ovalada'), mangle: lam('red', 'liso', 'ovalada'), mango: lam('red', 'liso', 'angosta'), sauce: null, cacao: null, bugambilia: lam('red', 'liso', 'redonda'),
  tejocote: lam('red', 'dientes', 'ovalada'), camelia: lam('red', 'dientes', 'ovalada'), cafe: lam('red', 'liso', 'ovalada'), madrono: lam('red', 'liso', 'ovalada'), plumeria: lam('red', 'liso', 'angosta'), cazahuate: lam('red', 'liso', 'angosta'), liquidambar: lam('mano'),
  ginkgo: lam('mano'), arce: lam('mano'), maracuya: lam('mano'), calabaza: lam('mano'), girasol: lam('mano'), nenufar: lam('mano'), alcatraz: null,
  maiz: lam('paralelos'), tulipan: lam('paralelos'), azucena: lam('paralelos'), platano: null,
  ceiba: dedos('muchas'), baobab: dedos('muchas'), colorin: dedos('tres', 'liso'), frijol: dedos('tres', 'liso'), fresa: dedos('tres', 'dientes'),
  jacaranda: pluma('dividida'), framboyan: pluma('dividida'), helecho: pluma('dividida'), 'helecho-arborescente': null, zanahoria: pluma('dividida'), rosa: pluma('entera'), palma: pluma('entera'), cempasuchil: pluma('entera'), papa: pluma('entera'), jitomate: pluma('entera'),
}
export const JUEGAN = Object.keys(CLAVE).filter((k) => CLAVE[k])

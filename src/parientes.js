import { junta } from './nuevas/datos.js'
// Plantas de la sala Mesozoico emparentadas con las de este jardín: [ruta, nombre].
export const PARIENTES = {
  ...junta('parientes'),
  'helecho-arborescente': [['rexoxilon','Árbol de Dicroidium (Triásico)'],['dicksonia','Helecho arborescente (Jurásico)'],['weichselia','Weichselia (Cretácico)'],['tempskya','Tempskya (Cretácico)']],
  'ahuehuete': [['protojuniperoxylon','Pariente antiguo del ciprés (Triásico)'],['braquifilum','Brachyphyllum (Jurásico)'],['pseudofrenelopsis','Pseudofrenelopsis (Cretácico)'],['conifera-c','Conífera de Cloverly (Cretácico)'],['taxodioxylon','Pariente del ahuehuete (Cretácico)']],
  'cicada': [['michelilloa','Cícada de Ischigualasto (Triásico)'],['zamites','Zamites (Triásico)'],['cicadeoidea','Cycadeoidea (Jurásico)'],['ptilofilum','Ptilophyllum (Jurásico)'],['nilsonia','Nilssonia (Jurásico)'],['nilssoniocladus','Nilssoniocladus (Cretácico)'],['cicada-k','Cícada (Cretácico)']],
  'helecho': [['cladophlebis','Helecho Cladophlebis (Triásico)'],['flebopteris','Helecho de mano abierta (Triásico)'],['coniopteris','Helecho Coniopteris (Jurásico)'],['onychiopsis','Helecho Onychiopsis (Cretácico)'],['helechos-k','Helechos del suelo (Cretácico)']],
  'cola-de-caballo': [['neocalamites','Cola de caballo gigante (Triásico)'],['equisetum-j','Cola de caballo (Jurásico)'],['cola-k','Cola de caballo (Cretácico)']],
  'araucaria': [['agatoxilon','Árbol del Bosque Petrificado (Triásico)'],['agatoxilon-i','Araucariácea de Ischigualasto (Triásico)'],['araucaria','Araucaria gigante (Jurásico)'],['araucaria-k','Conífera de Kem Kem (Cretácico)']],
  'ginkgo': [['baiera','Baiera (Triásico)'],['ginkgo-j','Ginkgo (Jurásico)'],['ginkgo-k','Ginkgo (Cretácico)']],
  'magnolia': [['laurofila','Árbol de hoja de laurel (Cretácico)']],
  'nenufar': [['arqueofruto','Archaefructus (Cretácico)'],['loto','Pariente del loto (Cretácico)']],
  'alcatraz': [['cobbania','Cobbania (Cretácico)']],
  'secuoya': [['metasequoia','Metasecuoya (Cretácico)']],
  'encino': [['driofilum','Dryophyllum (Cretácico)']],
  'arce': [['platano-dp','Sicomoro antiguo (Cretácico)'],['erlingdorfia','Pariente del sicomoro (Cretácico)']],
  'aguacate': [['marmarthia','Marmarthia (Cretácico)']],
  'palma': [['palma-k','Palma de Hell Creek (Cretácico)']],
}

/**
 * Créditos de fotos y vídeos. Las fotos proceden de Wikimedia Commons con licencias Creative Commons
 * que exigen atribución: se listan en /creditos y se enlazan desde el pie de página.
 * Si sustituyes una foto por otra propia, elimina su entrada aquí.
 */
import { videos, type VideoSlot } from './media';

export interface PhotoCredit {
  subject: string;
  usedIn: string;
  author: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
  /** Foto de respaldo de un hueco de vídeo: solo se publica (y se acredita) si ese hueco no
   *  tiene vídeo con póster. */
  fallbackFor?: VideoSlot;
}

const allPhotoCredits: PhotoCredit[] = [
  {
    subject: 'Reine junto a Gravdalsbukta, Lofoten (Noruega)',
    usedIn: 'Imagen al compartir la web',
    author: 'Ximonic (Simo Räsänen)',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Houses_of_Reine_by_Gravdalsbukta,_Moskenes,_Nordland,_Norway,_2022_June.jpg',
  },
  {
    subject: "Sombras largas en la Val d'Orcia (Italia)",
    usedIn: 'Banda «Europa no se recorre, se saborea»',
    fallbackFor: 'band',
    author: 'Albarubescens',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Il_momento_delle_ombre_lunghe_in_Val_d%27Orcia.jpg',
  },
  {
    subject: 'Paso del Stelvio desde Bormio (Italia)',
    usedIn: 'Alquiler por carretera',
    fallbackFor: 'road',
    author: 'kallerna',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Stelvio_Pass_Bormio_side_2.jpg',
  },
  {
    subject: 'Yates en el puerto de Hvar (Croacia)',
    usedIn: 'Alquiler por mar',
    fallbackFor: 'sea',
    author: 'Schorle',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Hvar_yachten.JPG',
  },
  {
    subject: 'Barcos rabelo frente a la Ribeira de Oporto (Portugal)',
    usedIn: 'Sección de contacto',
    fallbackFor: 'closing',
    author: 'Jakub Hałun',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Rabelo_boats_and_Ribeira_seen_from_Cais_de_Gaia,_20250605_1623_9879.jpg',
  },
  {
    // No hay vídeo libre verificable de San Andrés: la tarjeta usa esta foto real, recortada y
    // con un acercamiento lento hecho con ffmpeg (ver README → «Vídeos de las tarjetas»).
    subject: 'Johnny Cay, San Andrés (Colombia)',
    usedIn: 'San Andrés y el mar de los siete colores (recortada y con movimiento de cámara)',
    author: 'Mario Carvajal',
    license: 'CC BY 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Johny_Cay.jpg',
  },
];

/** Créditos de las fotos que se publican de verdad: las de respaldo, solo si su hueco no tiene vídeo. */
export const photoCredits = allPhotoCredits.filter((p) => !p.fallbackFor || !videos[p.fallbackFor]?.poster);

/**
 * Vídeos reales de Pexels (licencia de Pexels: uso comercial gratuito, sin atribución obligatoria,
 * se pueden editar; no se puede dar a entender que las personas que aparecen recomiendan la
 * agencia). Se listan igualmente en /creditos, por transparencia.
 */
export interface VideoCredit {
  subject: string;
  usedIn: string;
  sourceUrl: string;
}

export const videoLicense = { name: 'Licencia de Pexels', url: 'https://www.pexels.com/license/' };

const pexels = (slug: string) => `https://www.pexels.com/video/${slug}/`;

export const videoCredits: VideoCredit[] = [
  { subject: 'Vista aérea de Positano y la costa de Amalfi', usedIn: 'Portada (ordenador)', sourceUrl: pexels('aerial-view-of-amalfi-coastline-and-village-30448942') },
  { subject: 'El Sena al atardecer con la Torre Eiffel', usedIn: 'Portada (ordenador)', sourceUrl: pexels('ferry-boats-in-the-river-seine-at-sunset-12308438') },
  { subject: 'Vista aérea del centro histórico de Cartagena de Indias', usedIn: 'Portada (ordenador)', sourceUrl: pexels('aerial-view-of-cartagena-s-historic-skyline-30391239') },
  { subject: 'Pareja paseando por una playa al atardecer', usedIn: 'Portada (ordenador)', sourceUrl: pexels('romantic-walk-along-a-serene-evening-beach-32885106') },
  { subject: 'Los Faraglioni de Capri desde la costa', usedIn: 'Portada (móvil)', sourceUrl: pexels('breathtaking-amalfi-coastline-with-azure-sea-31744145') },
  { subject: 'Barco por el Sena junto a la Torre Eiffel', usedIn: 'Portada (móvil)', sourceUrl: pexels('scenic-seine-river-cruise-by-eiffel-tower-29909619') },
  { subject: 'Calle colonial del centro de Cartagena', usedIn: 'Portada (móvil)', sourceUrl: pexels('charming-colonial-architecture-in-bustling-street-31902359') },
  { subject: 'Vista aérea de las islas Whitsunday', usedIn: 'Portada (móvil)', sourceUrl: pexels('stunning-aerial-view-of-turquoise-ocean-channel-29175571') },
  { subject: 'Plaza de España de Sevilla', usedIn: 'Andalucía: Sevilla, Córdoba y Granada', sourceUrl: pexels('plaza-de-espana-bustling-with-tourists-in-seville-40556570') },
  { subject: 'Pareja en un campo de lavanda', usedIn: 'Provenza y la Costa Azul', sourceUrl: pexels('man-hugging-a-woman-5102858') },
  { subject: 'Tranvía histórico de Lisboa', usedIn: 'Portugal: Lisboa, Oporto y el valle del Duero', sourceUrl: pexels('historic-lisbon-tram-ride-on-a-sunny-day-34155132') },
  { subject: 'Vespas en un camino de cipreses de la Toscana', usedIn: "Toscana lenta: Val d'Orcia y Siena", sourceUrl: pexels('tuscany-landscape-with-scooters-on-tree-lined-road-31569996') },
  { subject: 'Piscina sobre la caldera de Santorini', usedIn: 'Cícladas a tu ritmo', sourceUrl: pexels('stunning-santorini-cliffside-luxury-pool-view-32131895') },
  { subject: 'Tren del Gornergrat con el Matterhorn', usedIn: 'Alpes suizos en tren panorámico', sourceUrl: pexels('scenic-train-journey-at-matterhorn-mountain-33841183') },
  { subject: 'Cabaña en las islas Lofoten', usedIn: 'Lofoten y el sol de medianoche', sourceUrl: pexels('scenic-norwegian-cabin-in-lush-lofoten-34434951') },
  { subject: 'Icebergs en la laguna de Jökulsárlón', usedIn: 'Islandia: costa sur y laguna glaciar', sourceUrl: pexels('stunning-icebergs-in-iceland-s-jokulsarlon-lagoon-28859274') },
  { subject: 'Pareja en una calle del barrio de San Diego, Cartagena', usedIn: 'Cartagena de Indias y las islas del Rosario', sourceUrl: pexels('calles-de-cartagena-barrio-san-diego-27600235') },
  { subject: 'Palmas de cera del Valle del Cocora', usedIn: 'Eje Cafetero', sourceUrl: pexels('drone-video-of-giant-palm-trees-in-the-cocora-valley-colombia-16263006') },
  { subject: 'Santuario de Monserrate, Bogotá', usedIn: 'Bogotá: La Candelaria y Monserrate', sourceUrl: pexels('scenic-view-from-monserrate-hill-in-bogota-37195976') },
  { subject: 'Piedra del Peñol, Guatapé', usedIn: 'Medellín y Guatapé', sourceUrl: pexels('piedra-del-penol-28051628') },
  { subject: 'Cabo San Juan, Parque Tayrona', usedIn: 'Santa Marta y el Parque Tayrona', sourceUrl: pexels('drone-footage-of-cape-san-juan-in-tayrona-national-park-colombia-13820395') },
  { subject: 'Arrecife de coral', usedIn: 'Australia: Sídney, la Gran Barrera y Uluru', sourceUrl: pexels('vibrant-coral-reef-underwater-scene-32954420') },
  { subject: 'Paseo en kimono por una calle de Kioto', usedIn: 'Japón esencial: Tokio, Hakone y Kioto', sourceUrl: pexels('woman-in-kimono-strolling-kyoto-street-31385443') },
];

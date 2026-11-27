/**
 * Créditos fotográficos. Las fotos proceden de Wikimedia Commons con licencias Creative Commons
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
];

/** Créditos de las fotos que se publican de verdad: las de respaldo, solo si su hueco no tiene vídeo. */
export const photoCredits = allPhotoCredits.filter((p) => !p.fallbackFor || !videos[p.fallbackFor]?.poster);

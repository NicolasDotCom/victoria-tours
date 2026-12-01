/**
 * src/config/media.ts — Vídeos de fondo de la portada.
 *
 * Los archivos van en public/video/ y se generan con `npm run video` (ver README → «Vídeos»).
 * Cada vídeo se carga DESPUÉS de la página (la foto fija es lo primero que se ve), se pausa al
 * salir de pantalla y no se carga con «reducir movimiento» ni con ahorro de datos.
 *
 * Si un hueco vale `null`, se muestra solo la fotografía.
 *
 * Para activar uno (después de `npm run video -- hero …`):
 *   import heroPoster from '../assets/video/hero-poster.jpg';
 *   hero: { base: 'hero', portrait: true, poster: { src: heroPoster, alt: '…' }, caption: 'Lisboa · Portugal', ai: true },
 * Con clips verticales propios (--v=…), añade también srcPortrait: heroPosterV (<base>-poster-v.jpg).
 */
import type { ImageMetadata } from 'astro';
import bandPosterV from '../assets/video/band-poster-v.jpg';
import bandPoster from '../assets/video/band-poster.jpg';
import closingPosterV from '../assets/video/closing-poster-v.jpg';
import closingPoster from '../assets/video/closing-poster.jpg';
import heroPosterV from '../assets/video/hero-poster-v.jpg';
import heroPoster from '../assets/video/hero-poster.jpg';
import roadPoster from '../assets/video/road-poster.jpg';
import seaPoster from '../assets/video/sea-poster.jpg';

export interface AmbientVideo {
  /** Nombre base en public/video/: se esperan <base>-h.mp4 y <base>-h.av1.mp4 (horizontal)
   *  y, si portrait = true, <base>-v.mp4 y <base>-v.av1.mp4 (vertical, para móvil). */
  base: string;
  portrait: boolean;
  /** Primer fotograma (src/assets/video/<base>-poster.jpg) y su texto alternativo: sustituye a la
   *  foto del hueco para que el paso de la imagen fija al vídeo no se note. `srcPortrait` es el
   *  primer fotograma del vídeo vertical (<base>-poster-v.jpg), si se generó con clips propios. */
  poster?: { src: ImageMetadata; srcPortrait?: ImageMetadata; alt: string };
  /** Lugar que se ve (se muestra como pie discreto). */
  caption?: string;
  /** Generado con IA: obliga a mostrar el aviso «Imágenes generadas con IA»
   *  (Reglamento (UE) 2024/1689 de IA, art. 50.4, contenido que imita lugares reales). */
  ai: boolean;
}

export type VideoSlot = 'hero' | 'band' | 'road' | 'sea' | 'closing';

// La cabecera es material real (Pexels, ver src/config/photos.ts → videoCredits). El resto se
// generó con Higgsfield el 2026-11-27 (fotogramas con Cinema Studio Image 2.5 y animación con
// Kling 4.0): los fijos (banda, cierre, mar) empiezan y terminan en el mismo fotograma, bucle sin
// salto. Los verticales son clips propios, con el sujeto arriba (en el móvil el texto tapa la
// mitad de abajo).
export const videos: Record<VideoSlot, AmbientVideo | null> = {
  // Montaje de cuatro planos reales: Positano (costa de Amalfi), el Sena con la Torre Eiffel, Cartagena y una
  // playa de Australia al atardecer; en móvil, los Faraglioni de Capri, la Torre Eiffel, una calle de Cartagena y Whitehaven.
  hero: {
    base: 'hero',
    portrait: true,
    poster: {
      src: heroPoster,
      srcPortrait: heroPosterV,
      alt: 'Vista aérea de Positano, con sus casas escalonadas sobre el acantilado y el mar con barcas, en la costa de Amalfi',
    },
    caption: 'Amalfi · París · Cartagena · Australia',
    ai: false,
  },
  band: {
    base: 'band',
    portrait: true,
    poster: {
      src: bandPoster,
      srcPortrait: bandPosterV,
      alt: 'Un grupo de amigos cena al atardecer en una mesa larga con velas, pan y vino tinto, entre cipreses y colinas de la Toscana',
    },
    caption: "Val d'Orcia · Toscana",
    ai: true,
  },
  road: {
    base: 'road',
    portrait: false,
    poster: {
      src: roadPoster,
      alt: 'Un descapotable color crema sube por las curvas de un puerto de montaña en los Alpes italianos, al atardecer',
    },
    caption: 'Alpes italianos',
    ai: true,
  },
  sea: {
    base: 'sea',
    portrait: false,
    poster: {
      src: seaPoster,
      alt: 'Un velero fondeado en solitario en una cala turquesa entre rocas y pinos, con dos personas nadando junto al barco',
    },
    caption: 'Islas de Croacia',
    ai: true,
  },
  closing: {
    base: 'closing',
    portrait: true,
    poster: {
      src: closingPoster,
      srcPortrait: closingPosterV,
      alt: 'Una pareja brinda con vino de Oporto en una terraza frente a la Ribeira iluminada y el puente Don Luis I, a la hora azul',
    },
    caption: 'Oporto · Portugal',
    ai: true,
  },
};

export interface Backdrop {
  src: ImageMetadata;
  /** Versión vertical para móviles, si existe (si no, se recorta `src`). */
  portrait?: ImageMetadata;
  alt: string;
  /** Encuadre (object-position). Solo para la foto: el póster ya viene encuadrado. */
  position?: string;
}

/** Imagen fija de un hueco: el póster de su vídeo, si lo tiene, o la foto de respaldo. */
export function backdrop(slot: VideoSlot, image: ImageMetadata, alt: string, position?: string): Backdrop {
  const poster = videos[slot]?.poster;
  return poster ? { src: poster.src, portrait: poster.srcPortrait, alt: poster.alt } : { src: image, alt, position };
}

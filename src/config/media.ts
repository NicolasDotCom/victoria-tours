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
 */
import type { ImageMetadata } from 'astro';
import heroPoster from '../assets/video/hero-poster.jpg';

export interface AmbientVideo {
  /** Nombre base en public/video/: se esperan <base>-h.mp4 y <base>-h.av1.mp4 (horizontal)
   *  y, si portrait = true, <base>-v.mp4 y <base>-v.av1.mp4 (vertical, para móvil). */
  base: string;
  portrait: boolean;
  /** Primer fotograma (src/assets/video/<base>-poster.jpg) y su texto alternativo: sustituye a la
   *  foto del hueco para que el paso de la imagen fija al vídeo no se note. */
  poster?: { src: ImageMetadata; alt: string };
  /** Lugar que se ve (se muestra como pie discreto). */
  caption?: string;
  /** Generado con IA: obliga a mostrar el aviso «Imágenes generadas con IA»
   *  (Reglamento (UE) 2024/1689 de IA, art. 50.4, contenido que imita lugares reales). */
  ai: boolean;
}

export type VideoSlot = 'hero' | 'band' | 'road' | 'sea' | 'closing';

export const videos: Record<VideoSlot, AmbientVideo | null> = {
  // Generado con Higgsfield (Kling 3.0 Pro) el 2026-11-19.
  hero: {
    base: 'hero',
    portrait: true,
    poster: {
      src: heroPoster,
      alt: 'Una pareja de espaldas contempla el Mediterráneo desde una terraza con buganvillas en la costa de Amalfi, al atardecer',
    },
    caption: 'Costa de Amalfi · Italia',
    ai: true,
  },
  band: null,
  road: null,
  sea: null,
  closing: null,
};

export interface Backdrop {
  src: ImageMetadata;
  alt: string;
  /** Encuadre (object-position). Solo para la foto: el póster ya viene encuadrado. */
  position?: string;
}

/** Imagen fija de un hueco: el póster de su vídeo, si lo tiene, o la foto de respaldo. */
export function backdrop(slot: VideoSlot, image: ImageMetadata, alt: string, position?: string): Backdrop {
  const poster = videos[slot]?.poster;
  return poster ? { src: poster.src, alt: poster.alt } : { src: image, alt, position };
}

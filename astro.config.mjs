// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// Salida 100 % estática, servida por nginx (Coolify, en una VPS de Oracle).
// - build.format "file" + trailingSlash "never": genera aviso-legal.html y nginx la sirve como
//   /aviso-legal, la URL limpia que usan las canónicas y el sitemap.
// - inlineStylesheets "always": cero hojas de estilo bloqueantes (el CSS va en el HTML).
// - Fuentes autoalojadas (RGPD: ninguna petición a Google Fonts) con fallbacks métricos
//   generados por Astro para evitar saltos de maquetación (CLS) al cargar la tipografía.
export default defineConfig({
  // Dominio público: canónicas, sitemap, robots.txt, Open Graph y datos estructurados salen de aquí.
  site: 'https://victoriatours.travel',
  output: 'static',
  trailingSlash: 'never',
  // La compresión de Astro elimina los espacios con salto de línea antes de enlaces en línea
  // («conforme a los<a>términos»). nginx ya sirve el HTML comprimido.
  compressHTML: false,
  build: {
    format: 'file',
    inlineStylesheets: 'always',
  },
  fonts: [
    {
      // Cormorant Garamond: la misma familia del logotipo. Peso 500 estático recortado a latín
      // (~20 KB) + cursiva 500 (~21 KB).
      provider: fontProviders.local(),
      name: 'Cormorant Garamond',
      cssVariable: '--font-cormorant',
      fallbacks: ['Georgia', 'serif'],
      options: {
        variants: [
          { src: ['./src/assets/fonts/cormorant-garamond-500.woff2'], weight: '500', style: 'normal' },
          { src: ['./src/assets/fonts/cormorant-garamond-italic-500.woff2'], weight: '500', style: 'italic' },
        ],
      },
    },
    {
      // Albert Sans variable recortada a los pesos usados (400–600) y a latín: ~22 KB.
      provider: fontProviders.local(),
      name: 'Albert Sans',
      cssVariable: '--font-albert',
      fallbacks: ['Arial', 'sans-serif'],
      options: {
        variants: [
          { src: ['./src/assets/fonts/albert-sans-400-600.woff2'], weight: '400 600', style: 'normal' },
        ],
      },
    },
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});

import type { APIRoute } from 'astro';
import { site } from '../config/site';

// Todas las páginas de src/pages salvo la 404: una página nueva entra sola en el sitemap.
const paths = Object.keys(import.meta.glob('./*.astro'))
  .map((file) => file.slice(1, -'.astro'.length)) // './aviso-legal.astro' → '/aviso-legal'
  .filter((path) => path !== '/404')
  .map((path) => (path === '/index' ? '/' : path))
  .sort();

export const GET: APIRoute = () => {
  const urls = paths.map((path) => `  <url><loc>${new URL(path, site.domain).href}</loc></url>`).join('\n');
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};

import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const PAGES = ['/', '/aviso-legal', '/privacidad', '/terminos-y-condiciones', '/politica-de-reembolsos', '/creditos'];

test.describe('Rendimiento y arquitectura', () => {
  test('0 KB de JS de frameworks: sin scripts externos ni islas', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('script[src]')).toHaveCount(0);
    await expect(page.locator('astro-island')).toHaveCount(0);
    const inlineBytes = await page
      .locator('script:not([type="application/ld+json"])')
      .evaluateAll((els) => els.reduce((n, s) => n + (s.textContent ?? '').length, 0));
    // Cookies + menú + cabecera sobre el hero + vídeos de fondo y de tarjetas: ~4,7 KB sin
    // comprimir (~1,7 KB con gzip).
    expect(inlineBytes).toBeLessThan(5000);
  });

  test('sin hojas de estilo bloqueantes ni peticiones a terceros', async ({ page }) => {
    const external: string[] = [];
    page.on('request', (req) => {
      const url = new URL(req.url());
      if (!['127.0.0.1', 'localhost'].includes(url.hostname) && url.protocol.startsWith('http')) external.push(req.url());
    });
    await page.goto('/', { waitUntil: 'networkidle' });
    await expect(page.locator('link[rel="stylesheet"]')).toHaveCount(0);
    expect(external, `Peticiones a terceros: ${external.join(', ')}`).toEqual([]);
  });

  test('hero prioritario y resto de imágenes diferidas', async ({ page }) => {
    await page.goto('/');
    const hero = page.locator('section[aria-labelledby="hero-title"] img');
    await expect(hero).toHaveAttribute('fetchpriority', 'high');
    await expect(hero).toHaveAttribute('loading', 'eager');
    const others = page.locator('main img:not([fetchpriority="high"])');
    expect(await others.count()).toBeGreaterThanOrEqual(7);
    for (const img of await others.all()) {
      await expect(img).toHaveAttribute('loading', 'lazy');
      await expect(img).toHaveAttribute('decoding', 'async');
    }
    // AVIF + WebP responsive
    expect(await page.locator('picture source[type="image/avif"]').count()).toBeGreaterThanOrEqual(8);
  });

  test('sin errores de consola', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await page.goto('/', { waitUntil: 'networkidle' });
    expect(errors).toEqual([]);
  });
});

test.describe('Semántica y accesibilidad', () => {
  for (const path of PAGES) {
    test(`${path}: un único h1, jerarquía sin saltos y sin violaciones WCAG 2.1 AA`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('h1')).toHaveCount(1);

      const levels = await page.locator('h1, h2, h3, h4, h5, h6').evaluateAll((els) => els.map((h) => Number(h.tagName[1])));
      for (let i = 1; i < levels.length; i++) {
        expect(levels[i]! - levels[i - 1]!, `salto de h${levels[i - 1]} a h${levels[i]}`).toBeLessThanOrEqual(1);
      }

      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      const summary = results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`);
      expect(summary).toEqual([]);
    });
  }

  test('todas las imágenes tienen texto alternativo', async ({ page }) => {
    await page.goto('/');
    const missing = await page.locator('img').evaluateAll((els) => els.filter((i) => !i.getAttribute('alt')?.trim()).length);
    expect(missing).toBe(0);
  });

  test('los anclajes de navegación apuntan a secciones existentes', async ({ page }) => {
    await page.goto('/');
    const targets = await page
      .locator('a[href^="#"]:not([href="#top"])')
      .evaluateAll((els) => [...new Set(els.map((a) => a.getAttribute('href')!.slice(1)))]);
    expect(targets.length).toBeGreaterThanOrEqual(4);
    for (const id of targets) await expect(page.locator(`[id="${id}"]`)).toHaveCount(1);
  });

  test('la FAQ se abre y se cierra sin JS', async ({ page }) => {
    await page.goto('/');
    const first = page.locator('#faq details').first();
    await first.locator('summary').click();
    await expect(first).toHaveAttribute('open', '');
    await expect(first.locator('.faq-answer')).toBeVisible();
    await first.locator('summary').click();
    await expect(first).not.toHaveAttribute('open', '');
  });
});

test.describe('Vídeos de las tarjetas', () => {
  test('cada tarjeta lleva su vídeo diferido; la marca de IA, solo las generadas con IA', async ({ page }) => {
    await page.goto('/');
    const videos = page.locator('#como-viajas video[data-card-video], #destinos video[data-card-video]');
    await expect(videos).toHaveCount(15); // 5 tipos de viajero + 10 destinos
    for (const v of await videos.all()) {
      await expect(v).toHaveAttribute('preload', 'none');
      await expect(v).toHaveAttribute('aria-hidden', 'true');
      expect(await v.getAttribute('src')).toBeNull(); // nada se descarga al cargar la página
      expect(await v.getAttribute('data-av1')).toMatch(/^\/video\/cards\/[\w-]+\.av1\.mp4$/);
    }
    // «¿Con quién viajas?»: escenas generadas con IA (marca en cada tarjeta y aviso en la sección).
    await expect(page.locator('#como-viajas .ai-chip')).toHaveCount(5);
    await expect(page.locator('#como-viajas')).toContainText('generados con IA');
    // «Destinos»: grabaciones reales (Pexels), sin marca de IA.
    await expect(page.locator('#destinos .ai-chip')).toHaveCount(0);
    await expect(page.locator('#destinos')).not.toContainText('generados con IA');
  });

  test('en ordenador, la tarjeta se anima al pasar el ratón y se detiene al salir', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'Solo con ratón');
    await page.goto('/');
    await page.getByRole('button', { name: 'Aceptar todas' }).click();
    const card = page.locator('#destinos article[data-experience="lofoten"]');
    const video = card.locator('video[data-card-video]');
    await card.scrollIntoViewIfNeeded();
    await card.hover();
    await expect(video).toHaveClass(/is-playing/);
    await page.mouse.move(0, 0);
    await expect(video).not.toHaveClass(/is-playing/);
  });
});

test.describe('SEO', () => {
  const SITE = 'https://victoriatours.travel';

  test('robots.txt anuncia el sitemap del dominio público', async ({ request }) => {
    expect(await (await request.get('/robots.txt')).text()).toContain(`Sitemap: ${SITE}/sitemap.xml`);
  });

  test('las URL canónicas son limpias (sin .html), del dominio público y coinciden con el sitemap', async ({ page, request }) => {
    const sitemap = await (await request.get('/sitemap.xml')).text();
    const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(listed).toHaveLength(PAGES.length);

    for (const path of PAGES) {
      await page.goto(path);
      const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
      expect(canonical, path).not.toMatch(/\.html$/);
      expect(new URL(canonical!).origin, path).toBe(SITE);
      expect(new URL(canonical!).pathname, path).toBe(path);
      expect(listed, path).toContain(canonical);
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', canonical!);
    }
  });

  test('la página 404 no se indexa ni declara URL canónica', async ({ page }) => {
    await page.goto('/404');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  });
});

test.describe('Marca y cabecera', () => {
  test('el logotipo es vectorial, accesible y sale del sprite', async ({ page }) => {
    await page.goto('/');
    const logo = page.locator('header svg.logo').first();
    await expect(logo).toHaveAttribute('role', 'img');
    await expect(logo).toHaveAttribute('aria-label', 'Victoria Tours');
    await expect(logo.locator('use')).toHaveAttribute('href', '#vt-logo');
    await expect(page.locator('symbol#vt-logo')).toHaveCount(1);
    await expect(page.locator('symbol#vt-mark')).toHaveCount(1);
  });

  test('la cabecera es transparente sobre el hero y sólida al bajar', async ({ page }) => {
    await page.goto('/');
    const header = page.locator('[data-header]');
    await expect(header).toHaveClass(/is-over/);
    await page.locator('#latinoamerica').scrollIntoViewIfNeeded();
    await expect(header).not.toHaveClass(/is-over/);
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(header).toHaveClass(/is-over/);
  });

  test('las páginas legales tienen la cabecera sólida', async ({ page }) => {
    await page.goto('/privacidad');
    await expect(page.locator('[data-header]')).not.toHaveClass(/is-over/);
  });
});

test.describe('Opiniones', () => {
  test('se muestran con valoración, nombre, ciudad y viaje, sin datos estructurados de reseñas', async ({ page }) => {
    await page.goto('/');
    const cards = page.locator('#opiniones figure');
    expect(await cards.count()).toBeGreaterThanOrEqual(5);
    for (const card of await cards.all()) {
      await expect(card.locator('svg[role="img"]')).toHaveAttribute('aria-label', /^Valoración: [1-5] de 5$/);
      expect((await card.locator('blockquote').innerText()).trim().length).toBeGreaterThan(60);
      expect((await card.locator('figcaption').innerText()).trim()).toMatch(/·/);
    }
    // Google penaliza las reseñas propias marcadas con schema: no se publican como datos estructurados.
    const ld = await page.locator('script[type="application/ld+json"]').allInnerTexts();
    expect(ld.join('')).not.toMatch(/"(Review|AggregateRating)"/);
  });
});

test.describe('Menú móvil', () => {
  test('abre, navega y se cierra', async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile', 'Solo en móvil');
    await page.goto('/');
    await page.getByRole('button', { name: 'Aceptar todas' }).click();
    const menu = page.locator('#menu-movil');
    await expect(menu).toBeHidden();
    await page.getByRole('button', { name: 'Abrir menú' }).click();
    await expect(menu).toBeVisible();
    await menu.getByRole('link', { name: 'Cómo funciona' }).click();
    await expect(menu).toBeHidden();
    await expect(page).toHaveURL(/#como-funciona$/);
  });
});

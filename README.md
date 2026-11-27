# Victoria Tours

Landing estática de viajes a medida por Europa, Australia y Asia, viajes a Europa desde
Latinoamérica (Brasil, Colombia, Argentina, Chile y Perú, con vuelo incluido) y alquiler de
vehículos (coches, campers, veleros, yates…). Conversión 100 % por WhatsApp y cobro con enlaces
de pago de Stripe en euros (tarjeta, Apple Pay, Google Pay y Klarna).

- **Diseño:** cabecera a pantalla completa con vídeo, bloques oscuros con acentos en oro y la
  paleta del logo (crema, negro tinta, oro y turquesa). Animaciones solo con CSS (aparición al
  hacer scroll, zoom lento de la foto de cabecera) y desactivadas con «reducir movimiento».
- **Stack:** Astro 7 (salida estática) + Tailwind CSS 4. 0 KB de JS de frameworks: un único
  script en línea de ~2,5 KB (aviso de cookies, cierre del menú móvil, cabecera transparente
  sobre el hero y carga diferida de los vídeos).
- **Rendimiento (Lighthouse 13.5, build local, con el vídeo de cabecera):** escritorio
  100 · 100 · 100 · 100; móvil 99 · 100 · 100 · 100 (LCP 1,8 s en 4G simulado, CLS 0, TBT 0).
  Los vídeos no cuentan para la carga inicial: entran después de la imagen fija.
- **Fuentes autoalojadas** (sin Google Fonts, sin peticiones a terceros): Cormorant Garamond
  500 y cursiva (la familia del logotipo, 41 KB) para titulares y Albert Sans (22 KB) para texto.
- **Imágenes:** AVIF con respaldo WebP, responsive, generadas por Astro en el build.

## Comandos

```bash
npm install
npm run dev        # desarrollo en http://localhost:4321
npm run build      # genera dist/
npm run preview    # sirve dist/
npm run check      # comprobación de tipos (TypeScript y componentes .astro)
npm test           # build + preview + Playwright (escritorio 1440×900 y móvil 390×844)
npm run video -- hero clip1.mp4 clip2.mp4 --vertical   # prepara un vídeo de fondo (ver «Vídeos»)
```

Las pruebas usan el Chrome instalado en el sistema (`channel: 'chrome'`) y el puerto 4329.

## Dónde se edita cada cosa

| Qué | Archivo |
| --- | --- |
| Dominio (canónicas, sitemap, Open Graph y datos estructurados lo toman de aquí) | `astro.config.mjs` → `site` |
| WhatsApp, correo, teléfono, horario, datos fiscales y legales | `src/config/site.ts` → `site` |
| Mensajes prellenados de WhatsApp por botón | `src/config/site.ts` → `whatsappMessages` |
| Catálogo de 10 experiencias (8 en Europa y 2 fuera de Europa, en tarjetas panorámicas) | `src/config/site.ts` → `experiences` (`group`) |
| «¿Con quién viajas?» (pareja, luna de miel, familia, amigos, solo) | `src/config/site.ts` → `travelerTypes` |
| Vídeos de fondo (cabecera, banda, alquiler, cierre) | `src/config/media.ts` y `public/video/` |
| Viajes desde Latinoamérica (ciudades de salida, ruta, vuelo) | `src/config/site.ts` → `latamTrips` y `latamPerks` |
| Alquiler de vehículos (tierra y mar) | `src/config/site.ts` → `rentalCategories` y `rentalPerks` |
| Opiniones de clientes | `src/config/site.ts` → `testimonials` |
| Preguntas frecuentes | `src/config/site.ts` → `faqs` |
| Créditos de las fotos | `src/config/photos.ts` |
| Colores y tipografía | `src/styles/global.css` (`@theme`) y `astro.config.mjs` (`fonts`) |
| Logotipo en la web | `src/components/BrandSprite.astro` (dibujo) y `src/components/Logo.astro` (uso) |
| Textos legales | `src/pages/*.astro` |

La web no publica precios: el asesor envía el presupuesto por WhatsApp. Los mensajes se generan
solos a partir de los datos, para que el asesor sepa qué te interesa:

- Experiencia: «Hola, estoy en Europa y quiero consultar disponibilidad y tarifa para la experiencia: [Título]».
- Salida desde Latinoamérica: «Hola, escribo desde [País] y quiero viajar a Europa: [Ruta], [Días], con vuelo incluido. Fechas y número de viajeros:».
- Alquiler: «Hola, quiero consultar disponibilidad y tarifa para alquilar: [Vehículo]. Destino y fechas:».
- Tipo de viajero: «Hola, viajamos en pareja y queremos organizar un viaje a medida con Victoria Tours. Te cuento lo que tenemos en mente:» (y equivalentes).

## Vídeos

Los huecos de vídeo (cabecera, banda «Europa no se recorre, se saborea», paneles de alquiler y
cierre) muestran una foto mientras no tengan vídeo. Para añadir uno:

1. Reúne 3–6 clips horizontales (mejor 1080p o más, 6–10 s, sin texto ni logos).
2. `npm run video -- hero clips/a.mp4 clips/b.mp4 clips/c.mp4 --vertical` monta los clips con
   fundidos, unifica el color y genera en `public/video/` las versiones H.264 y AV1 (horizontal
   y, con `--vertical`, 9:16 para móvil), más el primer fotograma en `src/assets/video/`.
   Necesita ffmpeg con libx264 y libsvtav1.
3. Activa el hueco en `src/config/media.ts` (instrucciones dentro del archivo).

Cada vídeo se descarga después de la página, se pausa fuera de pantalla, tiene botón de pausa
(WCAG 2.2.2) y no se carga con «reducir movimiento» ni con ahorro de datos. Si el vídeo está
generado con IA, pon `ai: true`: la web muestra «Imágenes generadas con IA» junto al botón,
como exige el Reglamento europeo de IA (art. 50) para imágenes que imitan lugares reales.
Un fondo de 20 s ocupa unos 2–5 MB.

Vídeos actuales: la cabecera (costa de Amalfi, generado con IA en Higgsfield, Kling 3.0 Pro;
bucle de 4 s, 0,4 MB en AV1). Los demás huecos muestran todavía la foto.

## Logotipo y archivos de marca

El logo es el del cliente (`brand/original-cliente.jpg`: corona, globo, «V» dorada con estela
turquesa y avión, VICTORIA y TOURS con estrella), redibujado en vector y en plano para que se vea
nítido a cualquier tamaño y sobre fondos claros u oscuros. VICTORIA usa Cormorant Garamond 700 y
TOURS Montserrat 500 (ambas de licencia libre OFL), convertidas en trazos: no necesitan fuentes.
La carpeta `brand/` (no se publica en la web) tiene los archivos para usarlo fuera:

| Archivo | Para qué |
| --- | --- |
| `victoria-tours-logo.svg` / `.png` | Logo completo (vertical) en color, fondo transparente |
| `victoria-tours-logo-oscuro.svg` / `.png` | Logo completo para fondos oscuros |
| `victoria-tours-horizontal.svg` / `.png` (y `-oscuro`) | Versión horizontal (la de la cabecera de la web) |
| `victoria-tours-simbolo.svg` / `.png` (y `-oscuro.svg`) | Solo el símbolo |
| `victoria-tours-perfil-640.png` | Foto de perfil de WhatsApp Business y redes (se recorta en círculo sin perder el símbolo) |
| `victoria-tours-icono-512.png` | Icono de marca en Stripe (Configuración → Marca) |
| `original-cliente.jpg` | El original en 3D tal y como lo entregó el cliente (para redes o impresión con relieve) |

El favicon (corona, «V» y estela sobre fondo oscuro) y el icono de iOS están en `public/`.

## ⚠️ Antes de publicar

1. Busca `⚠️ RELLENAR` en `src/config/site.ts` y sustituye: número de WhatsApp, teléfono,
   correo (ahora `hola@victoriatours.travel`: comprueba que el buzón existe), razón social,
   NIF/CIF, domicilio, datos registrales, **código de agencia de viajes** y **garantía de
   insolvencia** (ambos obligatorios en España para vender viajes combinados).
2. Revisa las ventajas de `rentalPerks` (seguro, recogida, fianza), la tabla de cancelación de
   alquileres en `src/pages/politica-de-reembolsos.astro` y, cada temporada, las rutas aéreas de
   `latamTrips` (las aerolíneas cambian frecuencias).
3. **Opiniones:** las 8 actuales son de EJEMPLO (`example: true`) y el build lo avisa en cada
   ejecución. Publicar reseñas inventadas como reales está prohibido en la UE (Directiva Ómnibus,
   incorporada a la ley española) y se sanciona. Sustitúyelas por opiniones reales, pon
   `example: false` y asegúrate de cumplir lo que dice el texto de la sección («pedimos la opinión
   por correo… solo publicamos las de clientes con reserva confirmada») o cámbialo.
4. Haz revisar los textos legales por un abogado. Son una base sólida y actualizada (LSSI-CE,
   RGPD/LOPDGDD, TRLGDCU y Directiva (UE) 2015/2302), pero dependen de tu situación concreta.
5. La razón social y el dominio deben coincidir con los de tu cuenta de Stripe.
6. Si cambias alguna foto, actualiza `src/config/photos.ts` (las actuales son de Wikimedia
   Commons con licencias CC que exigen atribución, publicada en `/creditos`).
7. Las fotos de «¿Con quién viajas?» son paisajes provisionales: lo ideal son fotos con personas
   (parejas, familias, amigos) que transmitan cada tipo de viaje.

## Despliegue (Coolify en una VPS de Oracle)

La web está publicada en **https://victoriatours.travel**. Coolify construye el proyecto con
`npm run build` y sirve la carpeta `dist/` (sitio estático) con nginx.

- **Dominio:** se define en `astro.config.mjs` → `site`. Las canónicas, el sitemap, `robots.txt`,
  Open Graph y los datos estructurados lo toman de ahí. Si algún día cambia, cámbialo allí y en
  el dominio de la aplicación en Coolify.
- **Cabeceras y caché:** las cabeceras de seguridad, la caché inmutable de `/_astro/*` y la
  redirección de `/pagina.html` a `/pagina` están en la configuración de nginx de Coolify, no en
  este repositorio.
- **URLs:** sin barra final (`/aviso-legal`). Las canónicas y el sitemap usan esas mismas URLs
  limpias; una página nueva en `src/pages/` entra sola en el sitemap.

## Notas

- El aviso de cookies guarda la elección en `localStorage` (`vt-cookie-consent`) y emite el
  evento `vt:consent`. Si algún día añades analítica, cárgala solo cuando el valor sea `all`.

# Victoria Tours

Landing estática de viajes a medida por Europa, Colombia, Australia y Asia, viajes a Europa desde
Latinoamérica (Brasil, Colombia, Argentina, Chile y Perú, con vuelo incluido) y alquiler de
vehículos (coches, campers, veleros, yates…). Conversión 100 % por WhatsApp y cobro con enlaces
de pago de Stripe en euros (tarjeta, Apple Pay, Google Pay y Klarna).

- **Diseño:** cabecera a pantalla completa con vídeo, bloques oscuros con acentos en oro y la
  paleta del logo (crema, negro tinta, oro y turquesa). Animaciones solo con CSS (aparición al
  hacer scroll, zoom lento de la foto de cabecera) y desactivadas con «reducir movimiento».
- **Stack:** Astro 7 (salida estática) + Tailwind CSS 4. 0 KB de JS de frameworks: un único
  script en línea de ~4,7 KB, 1,7 KB con gzip (aviso de cookies, cierre del menú móvil, cabecera
  transparente sobre el hero, carga diferida de los vídeos de fondo y vídeos de las tarjetas).
- **Rendimiento (Lighthouse 13.5, build local, antes de los vídeos de noviembre de 2026):**
  escritorio 100 · 100 · 100 · 100; móvil 99 · 100 · 100 · 100 (LCP 1,8 s en 4G simulado, CLS 0,
  TBT 0). Ningún vídeo cuenta para la carga inicial: entran después de la imagen fija.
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
npm run video -- hero clip1.mp4 --v=clip1-v.mp4   # prepara un vídeo de fondo (ver «Vídeos»)
npm run video:card -- lofoten clip.mp4             # prepara el vídeo de una tarjeta
```

Las pruebas usan el Chrome instalado en el sistema (`channel: 'chrome'`) y el puerto 4329.

## Dónde se edita cada cosa

| Qué | Archivo |
| --- | --- |
| Dominio (canónicas, sitemap, Open Graph y datos estructurados lo toman de aquí) | `astro.config.mjs` → `site` |
| WhatsApp, correo, teléfono, horario, datos fiscales y legales | `src/config/site.ts` → `site` |
| Mensajes prellenados de WhatsApp por botón | `src/config/site.ts` → `whatsappMessages` |
| Catálogo de 16 experiencias (8 en Europa, 6 en Colombia y 2 fuera de Europa, en tarjetas panorámicas) | `src/config/site.ts` → `experiences` (`group`) |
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

- Experiencia: «Hola, quiero consultar disponibilidad y tarifa para la experiencia: [Título]» (neutro: escriben desde Europa y desde Latinoamérica).
- Salida desde Latinoamérica: «Hola, escribo desde [País] y quiero viajar a Europa: [Ruta], [Días], con vuelo incluido. Fechas y número de viajeros:».
- Alquiler: «Hola, quiero consultar disponibilidad y tarifa para alquilar: [Vehículo]. Destino y fechas:».
- Tipo de viajero: «Hola, viajamos en pareja y queremos organizar un viaje a medida con Victoria Tours. Te cuento lo que tenemos en mente:» (y equivalentes).

## Vídeos

Los huecos de vídeo (cabecera, banda «Europa no se recorre, se saborea», paneles de alquiler y
cierre) muestran una foto mientras no tengan vídeo. Para añadir uno:

1. Reúne los clips horizontales (mejor 1080p o más, 6–10 s, sin texto ni logos) y, si el hueco
   ocupa la pantalla del móvil (cabecera, banda, cierre), sus versiones verticales 9:16 con el
   sujeto en el tercio superior: en el móvil el texto tapa los dos tercios de abajo.
2. `npm run video -- hero clips/a.mp4 clips/b.mp4 --v=clips/a-v.mp4,clips/b-v.mp4` monta los
   clips con fundidos, unifica el color y genera en `public/video/` las versiones H.264 y AV1
   (horizontal y vertical), más los primeros fotogramas en `src/assets/video/`. Sin clips
   verticales, `--vertical` recorta el centro del horizontal. Si el clip ya es un bucle perfecto
   (mismo fotograma al principio y al final), añade `--bucle=0 --seg=10`. Para los paneles de
   alquiler, que nunca ocupan toda la pantalla, añade `--ancho=1280` (pesa la mitad).
   Necesita ffmpeg con libx264 y libsvtav1.
3. Activa el hueco en `src/config/media.ts` (instrucciones dentro del archivo).

Cada vídeo se descarga después de la página, se pausa fuera de pantalla, tiene botón de pausa
(WCAG 2.2.2) y no se carga con «reducir movimiento» ni con ahorro de datos. Si el vídeo está
generado con IA, pon `ai: true`: la web muestra «Imágenes generadas con IA» junto al botón,
como exige el Reglamento europeo de IA (art. 50) para imágenes que imitan lugares reales.
Un fondo de 20 s ocupa unos 2–5 MB.

Vídeos actuales, con versión vertical propia donde el hueco ocupa la pantalla del móvil. A
petición del cliente, lo más visible (cabecera y tarjetas de destinos) es **material real**; el
resto está generado con IA en Higgsfield (fotogramas con Cinema Studio Image 2.5 y animación con
Kling 4.0) y lleva el aviso «Imágenes generadas con IA»:

| Hueco | Qué se ve | Origen | Peso (AV1, escritorio / móvil) |
| --- | --- | --- | --- |
| Cabecera | Montaje de 16 s: Positano, el Sena con la Torre Eiffel, Cartagena de Indias y una playa de Australia al atardecer | Real (Pexels) | 2,91 MB / 1,63 MB |
| Banda | Cena entre cipreses en la Toscana (bucle sin salto) | IA | 0,42 MB / 0,20 MB |
| Alquiler por carretera | Descapotable en un puerto de los Alpes italianos | IA | 0,60 MB |
| Alquiler por mar | Velero fondeado en una cala de Croacia (bucle sin salto) | IA | 0,52 MB |
| Cierre | Oporto a la hora azul, frente a la Ribeira (bucle sin salto) | IA | 0,62 MB / 0,19 MB |

Los vídeos reales son de **Pexels**: su licencia permite el uso comercial gratuito en una web,
sin atribución obligatoria, y editarlos; no permite dar a entender que las personas que aparecen
recomiendan la agencia ni mostrarlas de forma ofensiva. Aun así se acreditan en `/creditos`
(`videoCredits` en `src/config/photos.ts`, con el enlace a cada vídeo).

Con vídeo, las fotos de respaldo de Oporto, el Stelvio, Hvar y la Toscana no se publican y
`/creditos` deja de acreditarlas solo (`fallbackFor` en `src/config/photos.ts`); la página explica
además qué partes están generadas con IA.

### Vídeos de las tarjetas

Las 21 tarjetas tienen imagen fija + vídeo de 5 s:

- **«Destinos» (16): imágenes reales, sin marca de IA**. 15 son grabaciones de Pexels. Europa:
  Sevilla, lavanda en Provenza, tranvía de Lisboa, Vespas entre cipreses, Santorini, tren del
  Gornergrat, Lofoten y Jökulsárlón. Colombia: una pareja paseando por Cartagena, las palmas de
  cera del Cocora, Monserrate, la Piedra del Peñol y el Cabo San Juan del Tayrona. Más allá de
  Europa: arrecife de coral y Kioto. Van recortadas a la tarjeta y con un fundido entre el final y
  el principio para que el bucle no salte. La de **San Andrés** es una foto real de Johnny Cay
  (Wikimedia Commons, CC BY 3.0, acreditada en /creditos) con un acercamiento lento de ida y
  vuelta. No hay vídeo libre de la isla cuyo origen se pueda comprobar, y los clips «del Caribe»
  de Pexels son de otros sitios.
- **«¿Con quién viajas?» (5): escenas generadas con IA** (Higgsfield, Kling 4.0 a 720p, con el
  mismo fotograma al principio y al final). Llevan la marca «IA» y la sección el aviso «Imágenes
  y vídeos generados con IA».

En ordenador, el vídeo se reproduce en bucle mientras el ratón está encima de la tarjeta o tiene
el foco; en móvil, una sola vez al quedar la tarjeta a la vista (así no hace falta botón de
pausa). Nunca con «reducir movimiento» ni con ahorro de datos. Pesan 100–440 KB en AV1 y solo se
descargan al reproducirse.

Para cambiar una: `npm run video:card -- <id> clip.mp4 --desde=0 --dur=5 --aspecto=4:5 --bucle=0.8
--poster` prepara el vídeo y guarda su primer fotograma como imagen fija en
`src/assets/photos/cards/<id>.jpg` (`--x`/`--y` sitúan el recorte; en las panorámicas de Australia
y Japón, sin `--aspecto` y con `--ancho=960`). Luego pon `video: { base: '<id>', ai: false }` en la
tarjeta de `src/config/site.ts` (`ai: true` si es un vídeo generado con IA).

Si un destino solo tiene foto (como San Andrés), el movimiento de cámara se hace antes con
ffmpeg y luego se pasa por el mismo script. El acercamiento va y vuelve (coseno), así que el bucle
cierra solo, sin `--bucle`:

```sh
ffmpeg -i foto.jpg -vf "crop=<4:5 de la foto>,scale=2*iw:2*ih:flags=lanczos,zoompan=z='1+0.07*(1-cos(2*PI*on/150))/2':x='iw/2-(iw/zoom/2)':y='ih*0.47-(ih/zoom*0.47)':d=150:s=720x900:fps=30,format=yuv420p" -frames:v 150 -crf 10 clip.mp4
npm run video:card -- <id> clip.mp4 --aspecto=4:5 --poster
```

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
7. La cabecera y las tarjetas de destinos son vídeos reales de Pexels; la banda, el alquiler, el
   cierre y «¿Con quién viajas?» están generados con IA y van marcados como tales. Cuando haya
   fotos o vídeos de viajes de clientes reales (con su permiso por escrito), conviene ir
   sustituyendo unos y otros: transmiten aún más confianza.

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

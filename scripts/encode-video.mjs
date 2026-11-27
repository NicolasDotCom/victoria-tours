#!/usr/bin/env node
/**
 * Prepara un vídeo de fondo para la web a partir de uno o varios clips.
 *
 *   npm run video -- <nombre> <clip1> [clip2 …] [--v=vclip1,vclip2] [--vertical]
 *                    [--seg=6] [--fundido=1] [--bucle=1] [--ancho=1920]
 *
 * Ejemplos:
 *   npm run video -- hero clips/amalfi-h.mp4 --v=clips/amalfi-v.mp4 --seg=10 --bucle=0
 *   npm run video -- band clips/toscana.mp4 clips/lisboa.mp4 --vertical
 *
 * Genera en public/video/:
 *   <nombre>-h.mp4 (H.264, todos los navegadores) y <nombre>-h.av1.mp4 (AV1, ~40 % más ligero)
 *   y la versión vertical 9:16 para móviles, <nombre>-v.mp4 y <nombre>-v.av1.mp4:
 *     · con --v=…: a partir de clips verticales propios (mejor: encuadre pensado para el móvil);
 *     · con --vertical: recortando el centro del montaje horizontal.
 * y en src/assets/video/: <nombre>-poster.jpg (primer fotograma horizontal) y, con --v,
 * <nombre>-poster-v.jpg (primer fotograma vertical). Se muestran mientras carga el vídeo
 * (y siempre con «reducir movimiento» o ahorro de datos).
 *
 * Cada clip se recorta a --seg segundos (6 por defecto) y se encadena con un fundido de
 * --fundido segundos. Al final, el último segundo (--bucle) se funde con el principio para que
 * el bucle no tenga salto. Si el clip ya es un bucle perfecto (generado con el mismo fotograma al
 * principio y al final), usa --bucle=0 y un --seg mayor que su duración. Sin sonido.
 * Necesita ffmpeg con libx264 y libsvtav1 (variable FFMPEG para indicar otra ruta).
 * Después, activa el hueco en src/config/media.ts.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const args = process.argv.slice(2);
const flags = Object.fromEntries(args.filter((a) => a.startsWith('--')).map((a) => a.slice(2).split('=')).map(([k, v]) => [k, v ?? true]));
const [name, ...clips] = args.filter((a) => !a.startsWith('--'));
const vClips = typeof flags.v === 'string' ? flags.v.split(',').filter(Boolean) : [];
if (!name || clips.length === 0) {
  console.error('Uso: npm run video -- <nombre> <clip1> [clip2 …] [--v=vclip1,vclip2] [--vertical] [--seg=6] [--fundido=1] [--bucle=1]');
  process.exit(1);
}
for (const c of [...clips, ...vClips]) if (!fs.existsSync(c)) throw new Error(`No existe el clip: ${c}`);

const SEG = Number(flags.seg ?? 6);
const LOOP = Number(flags.bucle ?? 1);
const outDir = path.resolve('public/video');
const posterDir = path.resolve('src/assets/video');
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(posterDir, { recursive: true });

function probeDuration(file) {
  const r = spawnSync(FFMPEG.replace(/ffmpeg(\.exe)?$/i, 'ffprobe$1'), ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' });
  const d = Number.parseFloat(r.stdout);
  if (!Number.isFinite(d)) throw new Error(`No se pudo leer la duración de ${file} (¿está ffprobe instalado?)`);
  return d;
}

function run(argv) {
  console.log(`\n$ ffmpeg ${argv.join(' ')}`);
  const r = spawnSync(FFMPEG, ['-hide_banner', '-loglevel', 'error', '-y', ...argv], { stdio: 'inherit', env: { ...process.env, SVT_LOG: '1' } });
  if (r.status !== 0) throw new Error('ffmpeg ha fallado');
}

/**
 * Montaje maestro a W×H y 25 fps (recorte «cover», sin audio) con fundidos encadenados, una
 * ligera unificación de color y, si --bucle > 0, el final fundido con el principio.
 */
function buildMaster(inputs, W, H, tag) {
  const master = path.join(outDir, `.${name}-${tag}-master.mp4`);
  const fade = inputs.length > 1 ? Number(flags.fundido ?? 1) : 0;
  // Cada clip dura lo que dé de sí, hasta SEG (se resta un fotograma de margen).
  const segs = inputs.map((c) => Math.min(SEG, Math.floor((probeDuration(c) - 0.05) * 100) / 100));
  const ffInputs = inputs.flatMap((c, i) => ['-t', String(segs[i]), '-i', c]);
  const norm = inputs
    .map((_, i) => `[${i}:v]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},fps=25,setsar=1,format=yuv420p,trim=duration=${segs[i]},setpts=PTS-STARTPTS[v${i}]`)
    .join(';');
  let chain = '';
  let last = 'v0';
  let elapsed = segs[0];
  for (let i = 1; i < inputs.length; i++) {
    const offset = elapsed - fade;
    chain += `;[${last}][v${i}]xfade=transition=fade:duration=${fade}:offset=${offset.toFixed(2)}[x${i}]`;
    elapsed = offset + segs[i];
    last = `x${i}`;
  }
  // Un pelo menos de saturación y más contraste, para que los clips parezcan de la misma película.
  const grade = `;[${last}]eq=contrast=1.04:saturation=0.94[out]`;
  run([...ffInputs, '-filter_complex', norm + chain + grade, '-map', '[out]', '-an', '-c:v', 'libx264', '-crf', '14', '-preset', 'slow', master]);

  // Bucle sin salto: el tramo final se funde con el arranque (el vídeo empieza en LOOP s).
  if (LOOP > 0) {
    const looped = path.join(outDir, `.${name}-${tag}-loop.mp4`);
    const offset = (elapsed - 2 * LOOP).toFixed(2);
    run(['-i', master, '-filter_complex', `[0:v]split[a][b];[a]trim=start=${LOOP},setpts=PTS-STARTPTS[a1];[b]trim=end=${LOOP},setpts=PTS-STARTPTS[b1];[a1][b1]xfade=transition=fade:duration=${LOOP}:offset=${offset}[out]`, '-map', '[out]', '-an', '-c:v', 'libx264', '-crf', '14', '-preset', 'slow', looped]);
    fs.renameSync(looped, master);
  }
  return master;
}

const hMaster = buildMaster(clips, 1920, 1080, 'h');
const vMaster = vClips.length ? buildMaster(vClips, 1080, 1920, 'v') : null;

// Versiones para la web. --ancho=1280 reduce la horizontal para huecos que nunca ocupan toda la
// pantalla (los paneles de alquiler miden como mucho ~620 px de ancho).
const HW = Number(flags.ancho ?? 1920);
const HH = Math.round((HW * 9) / 16 / 2) * 2;
const small = HW < 1920;
const vertical = { h264: ['-crf', '28', '-maxrate', '1.4M', '-bufsize', '2.8M'], av1: ['-crf', '42', '-svtav1-params', 'mbr=900k'] };
const targets = [
  {
    suffix: 'h',
    src: hMaster,
    vf: `scale=${HW}:${HH}`,
    h264: small ? ['-crf', '28', '-maxrate', '1.2M', '-bufsize', '2.4M'] : ['-crf', '27', '-maxrate', '2.4M', '-bufsize', '4.8M'],
    av1: small ? ['-crf', '42', '-svtav1-params', 'mbr=800k'] : ['-crf', '40', '-svtav1-params', 'mbr=1500k'],
  },
];
if (vMaster) targets.push({ suffix: 'v', src: vMaster, vf: 'scale=720:1280', ...vertical });
else if (flags.vertical) targets.push({ suffix: 'v', src: hMaster, vf: 'crop=ih*9/16:ih,scale=720:1280', ...vertical });

for (const t of targets) {
  const base = path.join(outDir, `${name}-${t.suffix}`);
  run(['-i', t.src, '-vf', t.vf, '-an', '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-preset', 'slow', ...t.h264, '-movflags', '+faststart', `${base}.mp4`]);
  run(['-i', t.src, '-vf', t.vf, '-an', '-c:v', 'libsvtav1', '-preset', '5', '-pix_fmt', 'yuv420p', ...t.av1, '-movflags', '+faststart', `${base}.av1.mp4`]);
}

// Pósteres: primer fotograma en calidad alta (Astro los convierte a AVIF/WebP).
run(['-i', hMaster, '-frames:v', '1', '-q:v', '2', path.join(posterDir, `${name}-poster.jpg`)]);
if (vMaster) run(['-i', vMaster, '-frames:v', '1', '-q:v', '2', path.join(posterDir, `${name}-poster-v.jpg`)]);
for (const m of [hMaster, vMaster]) if (m) fs.rmSync(m);

for (const f of fs.readdirSync(outDir).filter((f) => f.startsWith(`${name}-`))) {
  console.log(`${f.padEnd(28)} ${(fs.statSync(path.join(outDir, f)).size / 1024 / 1024).toFixed(2)} MB`);
}
console.log(
  `\nListo. Activa el hueco «${name}» en src/config/media.ts (base: '${name}', portrait: ${Boolean(vMaster || flags.vertical)}` +
    `${vMaster ? `, poster: { src, srcPortrait: <${name}-poster-v.jpg>, alt }` : ''}).`,
);

#!/usr/bin/env node
/**
 * Prepara un vídeo de fondo para la web a partir de uno o varios clips.
 *
 *   npm run video -- <nombre> <clip1> [clip2 …] [--vertical] [--seg=6] [--fundido=1] [--bucle=1]
 *
 * Ejemplo: npm run video -- hero clips/lisboa.mp4 clips/toscana.mp4 clips/santorini.mp4 --vertical
 *
 * Genera en public/video/:
 *   <nombre>-h.mp4 (H.264, todos los navegadores) y <nombre>-h.av1.mp4 (AV1, ~40 % más ligero)
 *   con --vertical, además <nombre>-v.mp4 y <nombre>-v.av1.mp4 (9:16, para móviles en vertical)
 * y en src/assets/video/<nombre>-poster.jpg: el primer fotograma, que se muestra mientras carga
 * (y siempre con «reducir movimiento» o ahorro de datos).
 *
 * Cada clip se recorta a --seg segundos (6 por defecto) y se encadena con un fundido de
 * --fundido segundos. Al final, el último segundo (--bucle) se funde con el principio para que
 * el bucle no tenga salto (--bucle=0 lo desactiva). Sin sonido. Necesita ffmpeg con libx264 y libsvtav1 (variable FFMPEG
 * para indicar otra ruta). Después, activa el hueco en src/config/media.ts.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const args = process.argv.slice(2);
const flags = Object.fromEntries(args.filter((a) => a.startsWith('--')).map((a) => a.slice(2).split('=')).map(([k, v]) => [k, v ?? true]));
const [name, ...clips] = args.filter((a) => !a.startsWith('--'));
if (!name || clips.length === 0) {
  console.error('Uso: npm run video -- <nombre> <clip1> [clip2 …] [--vertical] [--seg=6] [--fundido=1]');
  process.exit(1);
}
for (const c of clips) if (!fs.existsSync(c)) throw new Error(`No existe el clip: ${c}`);

const SEG = Number(flags.seg ?? 6);
const FADE = clips.length > 1 ? Number(flags.fundido ?? 1) : 0;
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

// 1) Montaje maestro 1920×1080 a 25 fps (recorte «cover», sin audio) con fundidos encadenados.
const master = path.join(outDir, `.${name}-master.mp4`);
// Cada clip dura lo que dé de sí, hasta SEG (se resta un fotograma de margen).
const segs = clips.map((c) => Math.min(SEG, Math.floor((probeDuration(c) - 0.05) * 100) / 100));
const inputs = clips.flatMap((c, i) => ['-t', String(segs[i]), '-i', c]);
const norm = clips
  .map((_, i) => `[${i}:v]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,fps=25,setsar=1,format=yuv420p,trim=duration=${segs[i]},setpts=PTS-STARTPTS[v${i}]`)
  .join(';');
let chain = '';
let last = 'v0';
let elapsed = segs[0];
for (let i = 1; i < clips.length; i++) {
  const offset = elapsed - FADE;
  chain += `;[${last}][v${i}]xfade=transition=fade:duration=${FADE}:offset=${offset.toFixed(2)}[x${i}]`;
  elapsed = offset + segs[i];
  last = `x${i}`;
}
// Ligera unificación de color: un pelo menos de saturación y más contraste, para que los clips
// parezcan de la misma película.
const grade = `;[${last}]eq=contrast=1.04:saturation=0.94[out]`;
run([...inputs, '-filter_complex', norm + chain + grade, '-map', '[out]', '-an', '-c:v', 'libx264', '-crf', '14', '-preset', 'slow', master]);

// Bucle sin salto: el tramo final se funde con el arranque (el vídeo empieza en LOOP s).
const LOOP = Number(flags.bucle ?? 1);
if (LOOP > 0) {
  const looped = path.join(outDir, `.${name}-loop.mp4`);
  const offset = (elapsed - 2 * LOOP).toFixed(2);
  run(['-i', master, '-filter_complex', `[0:v]split[a][b];[a]trim=start=${LOOP},setpts=PTS-STARTPTS[a1];[b]trim=end=${LOOP},setpts=PTS-STARTPTS[b1];[a1][b1]xfade=transition=fade:duration=${LOOP}:offset=${offset}[out]`, '-map', '[out]', '-an', '-c:v', 'libx264', '-crf', '14', '-preset', 'slow', looped]);
  fs.renameSync(looped, master);
}

// 2) Versiones para la web.
const targets = [{ suffix: 'h', vf: 'scale=1920:1080', h264: ['-crf', '27', '-maxrate', '2.4M', '-bufsize', '4.8M'], av1: ['-crf', '40', '-svtav1-params', 'mbr=1500k'] }];
if (flags.vertical) {
  targets.push({ suffix: 'v', vf: 'crop=ih*9/16:ih,scale=720:1280', h264: ['-crf', '28', '-maxrate', '1.4M', '-bufsize', '2.8M'], av1: ['-crf', '42', '-svtav1-params', 'mbr=900k'] });
}
for (const t of targets) {
  const base = path.join(outDir, `${name}-${t.suffix}`);
  run(['-i', master, '-vf', t.vf, '-an', '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-preset', 'slow', ...t.h264, '-movflags', '+faststart', `${base}.mp4`]);
  run(['-i', master, '-vf', t.vf, '-an', '-c:v', 'libsvtav1', '-preset', '5', '-pix_fmt', 'yuv420p', ...t.av1, '-movflags', '+faststart', `${base}.av1.mp4`]);
}

// 3) Póster: primer fotograma en calidad alta (Astro lo convierte a AVIF/WebP).
run(['-i', master, '-frames:v', '1', '-q:v', '2', path.join(posterDir, `${name}-poster.jpg`)]);
fs.rmSync(master);

for (const f of fs.readdirSync(outDir).filter((f) => f.startsWith(`${name}-`))) {
  console.log(`${f.padEnd(28)} ${(fs.statSync(path.join(outDir, f)).size / 1024 / 1024).toFixed(2)} MB`);
}
console.log(`\nListo. Activa el hueco «${name}» en src/config/media.ts (base: '${name}', portrait: ${Boolean(flags.vertical)}).`);

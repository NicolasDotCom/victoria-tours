#!/usr/bin/env node
/**
 * Prepara el vídeo corto de una tarjeta (destino o tipo de viajero) y su imagen fija.
 *
 *   npm run video:card -- <id> <clip> [--desde=0] [--dur=5] [--aspecto=4:5] [--x=0.5] [--y=0.5]
 *                         [--bucle=0] [--ancho=720] [--poster]
 *
 * Genera public/video/cards/<id>.mp4 (H.264) y <id>.av1.mp4 (AV1), sin sonido, con la misma
 * ligera corrección de color que los fondos.
 *   --desde / --dur   tramo del clip (segundos).
 *   --aspecto         recorta a esa proporción (4:5 en las tarjetas de Europa, 3:4 en las de tipo
 *                     de viajero); --x / --y sitúan el recorte (0 = izquierda/arriba, 1 = derecha/abajo).
 *   --bucle=0.8       funde el final con el principio para que el bucle no tenga salto (clips
 *                     reales). Con un clip generado con el mismo fotograma al principio y al
 *                     final no hace falta.
 *   --ancho=960       para las panorámicas (Australia y Japón).
 *   --poster          guarda el primer fotograma del vídeo como imagen fija de la tarjeta en
 *                     src/assets/photos/cards/<id>.jpg (así el paso de la imagen al vídeo no salta).
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const args = process.argv.slice(2);
const flags = Object.fromEntries(args.filter((a) => a.startsWith('--')).map((a) => a.slice(2).split('=')).map(([k, v]) => [k, v ?? true]));
const [id, clip] = args.filter((a) => !a.startsWith('--'));
if (!id || !clip) {
  console.error('Uso: npm run video:card -- <id> <clip> [--desde=0] [--dur=5] [--aspecto=4:5] [--x=0.5] [--y=0.5] [--bucle=0] [--ancho=720] [--poster]');
  process.exit(1);
}
if (!fs.existsSync(clip)) throw new Error(`No existe el clip: ${clip}`);

const W = Number(flags.ancho ?? 720);
const FROM = Number(flags.desde ?? 0);
const DUR = flags.dur ? Number(flags.dur) : null;
const LOOP = Number(flags.bucle ?? 0);
const X = Number(flags.x ?? 0.5);
const Y = Number(flags.y ?? 0.5);
const outDir = path.resolve('public/video/cards');
fs.mkdirSync(outDir, { recursive: true });

function run(argv) {
  const r = spawnSync(FFMPEG, ['-hide_banner', '-loglevel', 'error', '-y', ...argv], { stdio: 'inherit', env: { ...process.env, SVT_LOG: '1' } });
  if (r.status !== 0) throw new Error('ffmpeg ha fallado');
}

// 1) Máster: tramo, recorte a la proporción pedida, 30 fps y corrección de color.
let crop = '';
if (typeof flags.aspecto === 'string') {
  const [n, d] = flags.aspecto.split(':').map(Number);
  const a = `${n}/${d}`;
  crop =
    `crop='min(iw,ih*${a})':'min(ih,iw/(${a}))':` +
    `'max(0,min(iw-ow,iw*${X}-ow/2))':'max(0,min(ih-oh,ih*${Y}-oh/2))',`;
}
const master = path.join(outDir, `.${id}-master.mp4`);
const take = DUR ? ['-t', String(DUR + LOOP)] : [];
run(['-ss', String(FROM), ...take, '-i', clip, '-vf', `${crop}fps=30,setsar=1,eq=contrast=1.04:saturation=0.94,format=yuv420p`, '-an', '-c:v', 'libx264', '-crf', '12', '-preset', 'slow', master]);

// 2) Bucle sin salto: el final se funde con el principio (el vídeo empieza en LOOP s).
if (LOOP > 0) {
  const total = Number(spawnSync(FFMPEG.replace(/ffmpeg(\.exe)?$/i, 'ffprobe$1'), ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', master], { encoding: 'utf8' }).stdout);
  const looped = path.join(outDir, `.${id}-loop.mp4`);
  run(['-i', master, '-filter_complex', `[0:v]split[a][b];[a]trim=start=${LOOP},setpts=PTS-STARTPTS[a1];[b]trim=end=${LOOP},setpts=PTS-STARTPTS[b1];[a1][b1]xfade=transition=fade:duration=${LOOP}:offset=${(total - 2 * LOOP).toFixed(2)}[out]`, '-map', '[out]', '-an', '-c:v', 'libx264', '-crf', '12', '-preset', 'slow', looped]);
  fs.renameSync(looped, master);
}

// 3) Versiones para la web.
const base = path.join(outDir, id);
const vf = `scale=${W}:-2,format=yuv420p`;
run(['-i', master, '-vf', vf, '-an', '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', '28', '-maxrate', '1M', '-bufsize', '2M', '-movflags', '+faststart', `${base}.mp4`]);
run(['-i', master, '-vf', vf, '-an', '-c:v', 'libsvtav1', '-preset', '5', '-crf', '42', '-svtav1-params', 'mbr=600k', '-movflags', '+faststart', `${base}.av1.mp4`]);

// 4) Imagen fija: el primer fotograma, a la resolución del máster (hasta 1200 px de ancho).
if (flags.poster) {
  const poster = path.resolve('src/assets/photos/cards', `${id}.jpg`);
  fs.mkdirSync(path.dirname(poster), { recursive: true });
  run(['-i', master, '-frames:v', '1', '-vf', "scale='min(1200,iw)':-2", '-q:v', '3', poster]);
}
fs.rmSync(master);

for (const ext of ['.mp4', '.av1.mp4']) {
  console.log(`${(id + ext).padEnd(28)} ${(fs.statSync(base + ext).size / 1024).toFixed(0)} KB`);
}

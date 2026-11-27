#!/usr/bin/env node
/**
 * Prepara el vídeo corto de una tarjeta (destino o tipo de viajero).
 *
 *   npm run video:card -- <id> <clip> [--ancho=720]
 *
 * Genera public/video/cards/<id>.mp4 (H.264) y <id>.av1.mp4 (AV1), sin sonido, con la misma
 * ligera corrección de color que los fondos y la proporción del clip (3:4, 4:5 o 16:9). El clip
 * debe ser un bucle perfecto (mismo fotograma al principio y al final), y ese fotograma es la
 * imagen fija de la tarjeta (src/assets/photos/cards/<id>.jpg). --ancho=960 para las panorámicas.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const args = process.argv.slice(2);
const flags = Object.fromEntries(args.filter((a) => a.startsWith('--')).map((a) => a.slice(2).split('=')).map(([k, v]) => [k, v ?? true]));
const [id, clip] = args.filter((a) => !a.startsWith('--'));
if (!id || !clip) {
  console.error('Uso: npm run video:card -- <id> <clip> [--ancho=720]');
  process.exit(1);
}
if (!fs.existsSync(clip)) throw new Error(`No existe el clip: ${clip}`);

const W = Number(flags.ancho ?? 720);
const outDir = path.resolve('public/video/cards');
fs.mkdirSync(outDir, { recursive: true });
const vf = `scale=${W}:-2,setsar=1,eq=contrast=1.04:saturation=0.94,format=yuv420p`;

function run(argv) {
  const r = spawnSync(FFMPEG, ['-hide_banner', '-loglevel', 'error', '-y', '-i', clip, '-vf', vf, '-an', ...argv], { stdio: 'inherit', env: { ...process.env, SVT_LOG: '1' } });
  if (r.status !== 0) throw new Error('ffmpeg ha fallado');
}

const base = path.join(outDir, id);
run(['-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', '28', '-maxrate', '1M', '-bufsize', '2M', '-movflags', '+faststart', `${base}.mp4`]);
run(['-c:v', 'libsvtav1', '-preset', '5', '-crf', '42', '-svtav1-params', 'mbr=600k', '-movflags', '+faststart', `${base}.av1.mp4`]);
for (const ext of ['.mp4', '.av1.mp4']) {
  console.log(`${(id + ext).padEnd(28)} ${(fs.statSync(base + ext).size / 1024).toFixed(0)} KB`);
}

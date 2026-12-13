#!/usr/bin/env node
/**
 * Optimiza las imágenes de assets/img/ para la web (ver CLAUDE.md › Arquitectura).
 *
 * Para cada imagen original (.jpg .jpeg .jfif .png) crea, en su misma carpeta:
 *   aaaa-mm-dd-slug.webp     ancho máximo 1600 px, 200 KB como máximo, sin EXIF
 *   aaaa-mm-dd-slug-og.webp  1200x630 para Open Graph (vista previa de WhatsApp)
 * Los originales no se borran ni se mueven.
 *
 * Uso:
 *   node scripts/optimizar-imagenes.mjs                      todas, con la fecha de hoy
 *   node scripts/optimizar-imagenes.mjs --fecha 2026-12-06   fecha de la edición
 *   node scripts/optimizar-imagenes.mjs --solo noticias      solo rutas que contengan "noticias"
 *   node scripts/optimizar-imagenes.mjs --forzar             rehace las que ya existen
 *   node scripts/optimizar-imagenes.mjs --og-formato jpg     OG en .jpg en lugar de .webp
 *
 * Encuadre de la versión OG: por defecto, sharp busca la zona más llamativa
 * (strategy.attention), que suele ser la cara. Si no acierta, añade el slug a
 * scripts/encuadres-og.json con la altura de la cara en tanto por uno
 * (0 = arriba, 1 = abajo), por ejemplo: { "kmus-lider": 0.32 }.
 */
import { readdir, stat, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CARPETA = path.join(RAIZ, 'assets', 'img');
const ENCUADRES = path.join(RAIZ, 'scripts', 'encuadres-og.json');

const ANCHO_MAX = 1600;
const PESO_MAX = 200 * 1024;
const OG = { ancho: 1200, alto: 630 };
const ORIGINALES = new Set(['.jpg', '.jpeg', '.jfif', '.png']);

// ---------- argumentos ----------
const args = process.argv.slice(2);
const valor = (nombre) => {
  const i = args.indexOf(nombre);
  return i >= 0 ? args[i + 1] : undefined;
};
const hoy = new Date();
const fecha =
  valor('--fecha') ??
  `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;
const solo = valor('--solo');
const forzar = args.includes('--forzar');
const ogFormato = valor('--og-formato') === 'jpg' ? 'jpg' : 'webp';

if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
  console.error(`Fecha no válida: "${fecha}". Usa aaaa-mm-dd.`);
  process.exit(1);
}

// ---------- utilidades ----------
/** "FOTO 001_Kmus lider" -> "kmus-lider"; "PORTADA 001_El comienzo…" -> "portada-001-el-comienzo…" */
export function slug(nombre) {
  return nombre
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/^foto-\d+-/, '');
}

const kb = (bytes) => `${Math.round(bytes / 1024)} KB`;

async function* recorrer(carpeta) {
  for (const entrada of await readdir(carpeta, { withFileTypes: true })) {
    const ruta = path.join(carpeta, entrada.name);
    if (entrada.isDirectory()) yield* recorrer(ruta);
    else yield ruta;
  }
}

async function existe(ruta) {
  try {
    await stat(ruta);
    return true;
  } catch {
    return false;
  }
}

/** Codifica bajando calidad (y, si hace falta, ancho) hasta quedar por debajo de PESO_MAX. */
async function codificar(crear, formato, anchoInicial) {
  let ancho = anchoInicial;
  for (let intento = 0; intento < 6; intento++) {
    for (let calidad = 82; calidad >= 50; calidad -= 4) {
      const img = crear(ancho);
      const buffer =
        formato === 'jpg'
          ? await img.jpeg({ quality: calidad, mozjpeg: true }).toBuffer()
          : await img.webp({ quality: calidad, effort: 6 }).toBuffer();
      if (buffer.length <= PESO_MAX) return { buffer, calidad, ancho };
    }
    if (!ancho) break; // tamaño fijo (OG): no se puede reducir más
    ancho = Math.round(ancho * 0.85);
  }
  throw new Error('no baja de 200 KB ni con calidad 50');
}

// ---------- proceso ----------
const encuadres = (await existe(ENCUADRES)) ? JSON.parse(await readFile(ENCUADRES, 'utf8')) : {};
const filas = [];

for await (const original of recorrer(CARPETA)) {
  const ext = path.extname(original).toLowerCase();
  if (!ORIGINALES.has(ext)) continue;
  const relativa = path.relative(RAIZ, original).split(path.sep).join('/');
  if (solo && !relativa.includes(solo)) continue;

  const base = slug(path.basename(original, path.extname(original)));
  const nombre = /^\d{4}-\d{2}-\d{2}-/.test(base) ? base : `${fecha}-${base}`;
  const dir = path.dirname(original);
  const destino = path.join(dir, `${nombre}.webp`);
  const destinoOg = path.join(dir, `${nombre}-og.${ogFormato}`);

  if (!forzar && (await existe(destino)) && (await existe(destinoOg))) {
    console.log(`= ${relativa} (ya existe; usa --forzar para rehacerla)`);
    continue;
  }

  const fuente = await readFile(original);
  const meta = await sharp(fuente).metadata();
  const pesoAntes = (await stat(original)).size;

  // 1) Versión web: ancho máximo 1600 px, sin ampliar, sin metadatos.
  const web = await codificar(
    (ancho) => sharp(fuente).rotate().resize({ width: ancho, withoutEnlargement: true }),
    'webp',
    Math.min(meta.width, ANCHO_MAX),
  );
  await sharp(web.buffer).toFile(destino);

  // 2) Versión Open Graph 1200x630 con el encuadre en la cara.
  const y = encuadres[base];
  const og = await codificar(
    () => {
      const img = sharp(fuente).rotate();
      if (typeof y !== 'number') {
        return img.resize(OG.ancho, OG.alto, { fit: 'cover', position: sharp.strategy.attention });
      }
      const ancho = meta.width;
      const alto = Math.round((ancho * OG.alto) / OG.ancho);
      const top = Math.max(0, Math.min(meta.height - alto, Math.round(y * meta.height - alto / 2)));
      return img.extract({ left: 0, top, width: ancho, height: alto }).resize(OG.ancho, OG.alto);
    },
    ogFormato,
    null,
  );
  await sharp(og.buffer).toFile(destinoOg);

  filas.push({
    original: relativa,
    nuevo: path.relative(RAIZ, destino).split(path.sep).join('/'),
    og: path.relative(RAIZ, destinoOg).split(path.sep).join('/'),
    antes: pesoAntes,
    despues: web.buffer.length,
    pesoOg: og.buffer.length,
    calidad: web.calidad,
    medidas: `${meta.width}x${meta.height}`,
    encuadre: typeof y === 'number' ? `manual y=${y}` : 'automático',
  });
  console.log(
    `✓ ${relativa}\n    → ${path.basename(destino)} ${kb(pesoAntes)} → ${kb(web.buffer.length)} (calidad ${web.calidad})` +
      `\n    → ${path.basename(destinoOg)} ${kb(og.buffer.length)} (encuadre ${typeof y === 'number' ? `manual y=${y}` : 'automático'})`,
  );
}

if (filas.length) {
  const antes = filas.reduce((s, f) => s + f.antes, 0);
  const despues = filas.reduce((s, f) => s + f.despues, 0);
  console.log(`\n${filas.length} imágenes: ${kb(antes)} → ${kb(despues)} (sin contar las OG).`);
  console.log(JSON.stringify(filas, null, 2));
}

#!/usr/bin/env node
/**
 * Carga una edición preparada en el chat: añade sus noticias a data/noticias.json y la edición a data/ediciones.json.
 * Las que ya existen (mismo id o mismo número) se sustituyen, así que se puede repetir tras corregir un texto.
 *
 * Uso: node scripts/cargar-edicion.mjs <carpeta>
 *   <carpeta>/noticias.json   lista de noticias (contrato en docs/proyecto/05)
 *   <carpeta>/edicion.json    una edición
 * Después: npm run generar
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const carpeta = process.argv[2];
if (!carpeta) throw new Error('Uso: node scripts/cargar-edicion.mjs <carpeta>');
const leer = (p) => JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
const guardar = (p, datos) => fs.writeFileSync(p, JSON.stringify(datos, null, 2) + '\n');

const nuevas = leer(path.join(carpeta, 'noticias.json'));
const edicion = leer(path.join(carpeta, 'edicion.json'));
const rutaNoticias = path.join(RAIZ, 'data', 'noticias.json');
const rutaEdiciones = path.join(RAIZ, 'data', 'ediciones.json');
const noticias = leer(rutaNoticias);
const ediciones = leer(rutaEdiciones);

for (const n of nuevas) {
  const i = noticias.findIndex((x) => x.id === n.id);
  if (i >= 0) noticias[i] = n;
  else noticias.push(n);
}
const ids = [edicion.portada, edicion.ultima_hora, ...edicion.orden_del_dia, ...edicion.actualidad].filter(Boolean);
const errores = ids.filter((id) => !noticias.some((n) => n.id === id)).map((id) => `la edición cita «${id}», que no está en las noticias`);
const imagenes = [edicion.imagen_portada, ...nuevas.flatMap((n) => (n.imagen ? [n.imagen.src, n.imagen.og] : []))].filter(Boolean);
for (const src of new Set(imagenes)) if (!fs.existsSync(path.join(RAIZ, src))) errores.push(`falta la imagen ${src}`);
if (errores.length) {
  console.error(`No se ha cargado nada:\n- ${errores.join('\n- ')}`);
  process.exit(1);
}
const j = ediciones.findIndex((e) => e.numero === edicion.numero);
if (j >= 0) ediciones[j] = edicion;
else ediciones.push(edicion);
guardar(rutaNoticias, noticias);
guardar(rutaEdiciones, ediciones);
console.log(`Edición Nº ${edicion.numero}: ${nuevas.length} noticias cargadas. Ahora: npm run generar`);

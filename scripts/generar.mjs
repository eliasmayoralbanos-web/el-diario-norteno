#!/usr/bin/env node
/**
 * Genera las partes de la web que salen de data/ (ver CLAUDE.md y docs/proyecto/05).
 *
 * 1. Cabecera común (información de la edición, logo, menú y carrusel de clubes)
 *    entre <!-- CABECERA:inicio --> y <!-- CABECERA:fin --> en index.html,
 *    clubes/*.html, MUSEO/index.html y hemeroteca/index.html.
 * 2. Secciones de la portada en index.html, cada una entre sus marcadores:
 *    PORTADA, ULTIMA-HORA, CLASIFICACION, ORDEN-DEL-DIA y ACTUALIDAD.
 * 3. hemeroteca/index.html (página completa) y data/indice-busqueda.json.
 *
 * Lo que está fuera de los marcadores no se toca. Lo de dentro no se edita a mano:
 * se cambian los datos o este script y se vuelve a ejecutar.
 *
 * Uso: npm run generar   (o node scripts/generar.mjs)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TEMPORADA = '2026/2027';
const TEMPORADA_CORTA = '2026/27';
const ZONA = 'Europe/Madrid';

// ---------- datos ----------
const leer = (f, siFalta) => {
  const p = path.join(RAIZ, 'data', f);
  if (!fs.existsSync(p)) {
    if (siFalta !== undefined) return siFalta;
    throw new Error(`Falta data/${f}`);
  }
  const texto = fs.readFileSync(p, 'utf8').replace(/^﻿/, ''); // tolera el BOM de algunos editores de Windows
  try {
    return JSON.parse(texto);
  } catch (e) {
    throw new Error(`data/${f} no es un JSON válido: ${e.message}`);
  }
};
const noticias = leer('noticias.json');
const ediciones = leer('ediciones.json');
const clasificacion = leer('clasificacion.json');
const jornadas = leer('jornadas.json', []);
const clubes = leer('clubes.json');
const reales = leer('noticias-reales.json', { items: [] });

const porId = new Map(noticias.map((n) => [n.id, n]));
const clubPorId = new Map(clubes.map((c) => [c.id, c]));
const noticia = (id, donde) => {
  const n = porId.get(id);
  if (!n) throw new Error(`${donde}: la noticia "${id}" no está en data/noticias.json`);
  return n;
};
const club = (id, donde) => {
  const c = clubPorId.get(id);
  if (!c) throw new Error(`${donde}: el club "${id}" no está en data/clubes.json`);
  return c;
};

const edicion = [...ediciones].sort((a, b) => b.numero - a.numero)[0];
if (!edicion) throw new Error('data/ediciones.json está vacío');

// ---------- utilidades ----------
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escAttr = (s) => esc(s).replace(/"/g, '&quot;');
const medidas = new Map();
async function medir(src) {
  if (!medidas.has(src)) {
    const m = await sharp(path.join(RAIZ, src)).metadata();
    medidas.set(src, { ancho: m.width, alto: m.height });
  }
  return medidas.get(src);
}
const fechaLarga = (iso) =>
  new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: ZONA }).format(new Date(`${iso}T12:00:00Z`));
const fechaHoraJornada = (iso) => {
  const d = new Date(iso);
  const dia = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long', timeZone: ZONA }).format(d);
  const hora = new Intl.DateTimeFormat('es-ES', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: ZONA }).format(d);
  return `${dia}, ${hora}`;
};
const NOMBRE_SECCION = { portada: 'Portada', 'ultima-hora': 'Última hora', 'orden-del-dia': 'En el orden del día', actualidad: 'Actualidad', cronica: 'Crónica' };

// Sangra cada línea de un bloque (las plantillas se escriben sin sangría base)
const sangrar = (txt, n) => txt.split('\n').map((l) => (l ? ' '.repeat(n) + l : l)).join('\n');

function completa(cuerpo, base) {
  if (!cuerpo || !cuerpo.length) return '';
  return sangrar(
    `<details class="completa">
    <summary>LEER NOTICIA COMPLETA</summary>
    <div class="completa__texto">
${cuerpo.map((p) => `        <p>${esc(p)}</p>`).join('\n')}
    </div>
</details>`,
    base
  );
}

// ---------- cabecera común ----------
function proximaJornada() {
  const ahora = Date.now();
  const j = [...jornadas].sort((a, b) => new Date(a.inicio) - new Date(b.inicio)).find((x) => new Date(x.inicio) > ahora);
  if (!j) return '';
  return `\n                <span class="proxima-jornada">Jornada ${j.numero}: <time datetime="${escAttr(j.inicio)}">${esc(fechaHoraJornada(j.inicio))}</time></span>`;
}

// nivel: 'raiz' (index.html), 'sub' (clubes/ y hemeroteca/) o 'museo' (MUSEO/index.html)
function cabecera(nivel) {
  const p = nivel === 'raiz' ? '' : '../';
  const ancla = (a) => (nivel === 'raiz' ? `#${a}` : `${p}index.html#${a}`);
  const inicio = nivel === 'raiz' ? '<a href="index.html" aria-current="page">INICIO</a>' : `<a href="${p}index.html">INICIO</a>`;
  const opciones = clubes.map((c) => `<li><a href="${p}clubes/${c.id}.html">${esc(c.nombre)}</a></li>`).join('');
  const carrusel = clubes
    .map(
      (c) => `                    <li class="clubes-carrusel__item">
                        <figure class="clubes-carrusel__club">
                            <a class="clubes-carrusel__enlace" href="${p}clubes/${c.id}.html"><img src="${p}${c.escudo}" alt="Escudo de ${escAttr(c.nombre)}" width="520" height="520" loading="lazy" decoding="async"></a>
                        </figure>
                    </li>`
    )
    .join('\n');
  return `    <!-- CABECERA DEL PERIODICO -->
    <header class="cabecera-diario">
        <div class="container">

            <div class="informacion-edicion">
                <span>Edición digital</span>
                <span>Nº ${edicion.numero}</span>
                <span>Jornada ${edicion.jornada}</span>
                <span>Temporada ${TEMPORADA}</span>${proximaJornada()}
            </div>

            <div class="cabecera">
                <h1>EL DIARIO NORTEÑO</h1>
                <p>EL PERIÓDICO OFICIAL DE LA LIGA</p>
            </div>

        </div>
    </header>


    <!-- MENU DE NAVEGACION -->
    <nav class="menu" aria-label="Secciones">
        <ul class="container">
            <li>${inicio}</li>
            <li><a href="${ancla('actualidad')}">ACTUALIDAD</a></li>
            <li><a href="${ancla('clasificacion')}">CLASIFICACIÓN</a></li>
        <li class="menu__clubes"><details class="menu__desplegable"><summary>CLUBES <span aria-hidden="true">▾</span></summary><ul class="menu__opciones">${opciones}</ul></details></li>
        <li>${nivel === 'museo' ? '<a href="index.html" aria-current="page">MUSEO</a>' : `<a href="${p}MUSEO/index.html">MUSEO</a>`}</li>
        </ul>
    </nav>


    <!-- ESCUDOS OFICIALES DE LOS DIEZ CLUBES -->
    <section id="clubes" class="clubes-carrusel" aria-label="Clubes de la Liga Norteña">
        <div class="container">
            <ul id="clubes-carrusel-lista" class="clubes-carrusel__lista" aria-label="Los diez clubes de la Liga Norteña" tabindex="0">
${carrusel}
            </ul>
        </div>
    </section>`;
}

// ---------- secciones de portada ----------
async function seccionPortada() {
  const n = noticia(edicion.portada, 'Portada');
  const src = edicion.imagen_portada || n.imagen.src;
  const { ancho, alto } = await medir(src);
  return `        <!-- NOTICIA PRINCIPAL -->
        <section id="noticia-principal" class="portada" aria-labelledby="titulo-destacada">
            <div class="container portada__rejilla">

                <div class="portada__titular">
                    <h2 id="titulo-destacada" class="visually-hidden">NOTICIA DESTACADA</h2>
                    <h3 class="titular-principal">${esc(n.titular)}</h3>
                </div>

                <figure class="portada__foto">
                    <img
                        src="${escAttr(src)}"
                        alt="${escAttr(n.imagen.alt)}"
                        width="${ancho}" height="${alto}" fetchpriority="high"
                    >
                </figure>

                <div class="portada__texto">
                    <p class="lead">${esc(n.entradilla)}</p>
${completa(n.cuerpo, 20)}
                </div>

            </div>
        </section>`;
}

function seccionUltimaHora() {
  if (!edicion.ultima_hora) return '';
  const n = noticia(edicion.ultima_hora, 'Última hora');
  return `        <!-- ULTIMA HORA -->
        <section id="ultima-hora" class="ultima-hora">
            <div class="container ultima-hora__rejilla">

                <h2>ÚLTIMA HORA: ${esc(n.titular)}</h2>

                <p class="lead">
                    ${esc(n.entradilla)}
                </p>

            </div>
        </section>`;
}

function seccionClasificacion() {
  const equipos = [...clasificacion.equipos].sort((a, b) => a.pos - b.pos);
  const ultimo = equipos[equipos.length - 1];
  const clase = (e) => (e.pos === 1 ? ' class="es-lider"' : e === ultimo ? ' class="es-farolillo"' : e.pos === 3 ? ' class="cierra-podio"' : '');
  const filas = equipos
    .map((e) => {
      const c = club(e.club, 'Clasificación');
      return `                            <tr${clase(e)}>
                                <td>${e.pos}</td>
                                <th scope="row"><span class="tabla-clasificacion__equipo"><img src="${c.escudo}" alt="" width="34" height="34" loading="lazy" decoding="async"><span>${esc(c.nombre)}</span></span></th>
                                <td>${e.puntos}</td>
                            </tr>`;
    })
    .join('\n');
  return `        <!-- CLASIFICACION -->
        <section id="clasificacion" class="marcador" aria-labelledby="titulo-clasificacion">
            <div class="container marcador__rejilla">

                <div class="marcador__cabeza">
                    <h2 id="titulo-clasificacion">CLASIFICACIÓN DE LA LIGA</h2>
                    <p class="marcador__jornada">JORNADA <strong>${clasificacion.jornada}</strong></p>
                    <div class="marcador__liga">
                        <h3>LA LIGA NORTEÑA</h3>
                        <p>CLASIFICACIÓN GENERAL<br>TEMPORADA ${TEMPORADA_CORTA}</p>
                    </div>
                </div>

                <div class="marcador__tabla">
                    <table class="tabla-clasificacion">
                        <caption class="visually-hidden">Clasificación general de la Liga Norteña tras la jornada ${clasificacion.jornada}</caption>
                        <thead>
                            <tr>
                                <th scope="col">POS.</th>
                                <th scope="col">EQUIPO</th>
                                <th scope="col">PUNTOS</th>
                            </tr>
                        </thead>

                        <tbody>
${filas}
                        </tbody>
                    </table>

                    <div class="clasificacion-pie">
                        <p class="clasificacion-pie__lider">LÍDER: ${esc(club(equipos[0].club, 'Clasificación').nombre)}</p>
                        <p class="clasificacion-pie__farolillo">FAROLILLO ROJO: ${esc(club(ultimo.club, 'Clasificación').nombre)}</p>
                    </div>
                </div>

            </div>
        </section>`;
}

async function seccionOrdenDelDia() {
  const piezas = [];
  for (const [i, id] of (edicion.orden_del_dia || []).entries()) {
    const n = noticia(id, 'En el orden del día');
    const { ancho, alto } = await medir(n.imagen.src);
    piezas.push(`                    <article class="pieza${i === 0 ? ' pieza--lider' : ''}">
                        <img
                            src="${escAttr(n.imagen.src)}"
                            alt="${escAttr(n.imagen.alt)}"
                            width="${ancho}" height="${alto}" loading="lazy"
                        >
                        <h3>${esc(n.titular)}</h3>
                        <p class="entradilla">${esc(n.entradilla)}</p>
${completa(n.cuerpo, 24)}
                    </article>`);
  }
  return `        <!-- NOTICIAS SECUNDARIAS -->
        <section id="noticias-secundarias" class="orden-dia">
            <div class="container">

                <h2>EN EL ORDEN DEL DÍA</h2>

                <div class="orden-dia__rejilla">

${piezas.join('\n\n')}

                </div>

            </div>
        </section>`;
}

async function fila(n, base) {
  const img = n.imagen;
  let imgHtml = '';
  if (img) {
    const { ancho, alto } = await medir(img.src);
    imgHtml = `\n    <img src="${escAttr(img.src)}"\n        alt="${escAttr(img.alt)}"\n        width="${ancho}" height="${alto}" loading="lazy">`;
  }
  return sangrar(
    `<article class="fila">
    <h3>${esc(n.titular)}</h3>
    <div class="fila__texto">
        <p class="entradilla">${esc(n.entradilla)}</p>
${completa(n.cuerpo, 8)}
    </div>${imgHtml}
</article>`,
    base
  );
}

async function seccionActualidad() {
  const filas = [];
  for (const id of edicion.actualidad || []) filas.push(await fila(noticia(id, 'Actualidad'), 20));
  return `        <!-- ACTUALIDAD -->
        <section id="actualidad" class="actualidad">
            <div class="container">

                <h2>ACTUALIDAD</h2>

                <div class="actualidad__filas">

${filas.join('\n\n')}

                </div>

            </div>
        </section>`;
}

// ---------- hemeroteca ----------
const ordenHemeroteca = [...noticias].sort((a, b) => (a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : a.importancia - b.importancia));

async function paginaHemeroteca() {
  const piezas = [];
  for (const n of ordenHemeroteca) {
    const img = n.imagen
      ? `\n    <img src="../${escAttr(n.imagen.src)}"\n        alt="${escAttr(n.imagen.alt)}"\n        width="${(await medir(n.imagen.src)).ancho}" height="${(await medir(n.imagen.src)).alto}" loading="lazy" decoding="async">`
      : '';
    piezas.push(
      sangrar(
        `<article class="fila" id="${escAttr(n.id)}" data-seccion="${escAttr(n.seccion)}" data-clubes="${escAttr((n.clubes || []).join(' '))}" data-importancia="${n.importancia}">
    <h3>${esc(n.titular)}</h3>
    <div class="fila__texto">
        <p><time datetime="${escAttr(n.fecha)}">${esc(fechaLarga(n.fecha))}</time>, ${esc(NOMBRE_SECCION[n.seccion] || n.seccion)}</p>
        <p class="entradilla">${esc(n.entradilla)}</p>
${completa(n.cuerpo, 8)}
    </div>${img}
</article>`,
        20
      )
    );
  }
  return `<!DOCTYPE html>
<html lang="es">

<head>
    <link rel="icon" type="image/svg+xml" href="../assets/img/identidad/escudo-liga-nortena.svg">
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="robots" content="noindex, nofollow">

    <title>Hemeroteca | El Diario Norteño</title>

    <meta name="description" content="Todas las noticias publicadas en El Diario Norteño.">

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Saira+Condensed:wght@800&family=Albert+Sans:wght@400;500&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="../css/style.css">
</head>

<body>
    <!-- Página generada por scripts/generar.mjs: no se edita a mano. -->
    <a class="liga-flotante" href="#" aria-label="Volver al inicio de la página" title="Volver arriba"><img src="../assets/img/identidad/escudo-liga-nortena.svg" alt="" width="104" height="104" decoding="async"></a>

<!-- CABECERA:inicio -->
${cabecera('sub')}
<!-- CABECERA:fin -->

    <main>
        <section id="hemeroteca" class="actualidad">
            <div class="container">

                <h2>HEMEROTECA</h2>

                <div class="actualidad__filas">

${piezas.join('\n\n')}

                </div>

            </div>
        </section>
    </main>


    <!-- PIE DE PAGINA -->
    <footer class="pie">
        <div class="container pie__rejilla">

            <h2>EL DIARIO NORTEÑO</h2>

            <div class="pie__texto">
                <p>El periódico oficial de la liga.</p>
                <p>Diario satírico entre amigos. Las imágenes están generadas con IA.</p>
                <p>© 2026 EL DIARIO NORTEÑO</p>
            </div>

        </div>
    </footer>

</body>

</html>
`;
}

function indiceBusqueda() {
  const nortenas = ordenHemeroteca.map((n) => ({
    id: n.id,
    origen: 'Liga Norteña',
    titulo: n.titular,
    entradilla: n.entradilla,
    texto: (n.cuerpo || []).join(' '),
    fecha: n.fecha,
    seccion: n.seccion,
    clubes: n.clubes || [],
    personas: n.personas || [],
    url: `hemeroteca/index.html#${n.id}`,
  }));
  const deFuera = (reales.items || []).map((r) => ({
    origen: 'Fútbol real',
    titulo: r.titulo,
    medio: r.medio,
    fecha: r.fecha,
    tipo: r.tipo,
    url: r.url,
  }));
  return [...nortenas, ...deFuera];
}

// ---------- escritura ----------
function inyectar(rel, bloques) {
  const p = path.join(RAIZ, rel);
  const original = fs.readFileSync(p, 'utf8');
  const crlf = original.includes('\r\n');
  let t = original.replace(/\r\n/g, '\n');
  for (const [marca, contenido] of Object.entries(bloques)) {
    const ini = `<!-- ${marca}:inicio -->`;
    const fin = `<!-- ${marca}:fin -->`;
    const a = t.indexOf(ini);
    const b = t.indexOf(fin);
    if (a < 0 || b < a) throw new Error(`${rel}: faltan los marcadores ${ini} y ${fin}`);
    if (t.indexOf(ini, a + 1) >= 0) throw new Error(`${rel}: el marcador ${ini} está repetido`);
    t = t.slice(0, a + ini.length) + '\n' + contenido + (contenido ? '\n' : '') + t.slice(b);
  }
  if (crlf) t = t.replace(/\n/g, '\r\n');
  if (t !== original) fs.writeFileSync(p, t);
  return t !== original;
}

function escribir(rel, contenido) {
  const p = path.join(RAIZ, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  const previo = fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null;
  if (previo && previo.includes('\r\n')) contenido = contenido.replace(/\r?\n/g, '\r\n'); // respeta el final de línea de la copia local (core.autocrlf)
  if (previo !== contenido) fs.writeFileSync(p, contenido);
  return previo !== contenido;
}

const informe = [];
const anotar = (rel, cambiado) => informe.push(`${cambiado ? 'actualizado' : 'sin cambios'}  ${rel}`);

anotar(
  'index.html',
  inyectar('index.html', {
    CABECERA: cabecera('raiz'),
    PORTADA: await seccionPortada(),
    'ULTIMA-HORA': seccionUltimaHora(),
    CLASIFICACION: seccionClasificacion(),
    'ORDEN-DEL-DIA': await seccionOrdenDelDia(),
    ACTUALIDAD: await seccionActualidad(),
  })
);
for (const c of clubes) anotar(`clubes/${c.id}.html`, inyectar(`clubes/${c.id}.html`, { CABECERA: cabecera('sub') }));
anotar('MUSEO/index.html', inyectar('MUSEO/index.html', { CABECERA: cabecera('museo') }));
anotar('hemeroteca/index.html', escribir('hemeroteca/index.html', await paginaHemeroteca()));
anotar('data/indice-busqueda.json', escribir('data/indice-busqueda.json', JSON.stringify(indiceBusqueda(), null, 2) + '\n'));

console.log(informe.join('\n'));
console.log(`Edición Nº ${edicion.numero}, jornada ${edicion.jornada}. ${noticias.length} noticias, ${(reales.items || []).length} reales.`);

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
import { createHash } from 'node:crypto';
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

// Logo oficial (portada Nº1), versiones completa y compacta. Medidas = viewBox del SVG.
const LOGO = { src: 'assets/img/identidad/logo-diario-norteno.svg', ancho: 3926, alto: 702 };
const LOGO_COMPACTO = { src: 'assets/img/identidad/logo-diario-norteno-compacto.svg', ancho: 3836, alto: 566 };

// nivel: 'raiz' (index.html), 'sub' (clubes/ y hemeroteca/) o 'museo' (MUSEO/index.html)
// actual: id del club de la página, para marcarlo en el desplegable
function cabecera(nivel, actual = null) {
  const p = nivel === 'raiz' ? '' : '../';
  const ancla = (a) => (nivel === 'raiz' ? `#${a}` : `${p}index.html#${a}`);
  const inicio = nivel === 'raiz' ? '<a href="index.html" aria-current="page">INICIO</a>' : `<a href="${p}index.html">INICIO</a>`;
  const museo = nivel === 'museo' ? '<a href="index.html" aria-current="page">MUSEO</a>' : `<a href="${p}MUSEO/index.html">MUSEO</a>`;
  const opciones = clubes
    .map((c) => `<li><a href="${p}clubes/${c.id}.html"${c.id === actual ? ' aria-current="page"' : ''}>${esc(c.nombre)}</a></li>`)
    .join('');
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

            <h1 class="cabecera">
                <a class="cabecera__enlace" href="${p}index.html">
                    <picture>
                        <source media="(max-width: 40rem)" srcset="${p}${LOGO_COMPACTO.src}" width="${LOGO_COMPACTO.ancho}" height="${LOGO_COMPACTO.alto}">
                        <img class="cabecera__logo" src="${p}${LOGO.src}" alt="El Diario Norteño. El periódico oficial de la liga" width="${LOGO.ancho}" height="${LOGO.alto}" fetchpriority="high">
                    </picture>
                </a>
            </h1>
            <p class="cabecera__eslogan" aria-hidden="true">EL PERIÓDICO OFICIAL DE LA LIGA</p>

        </div>
    </header>


    <!-- MENU DE NAVEGACION: fijo arriba; al dejar atrás la mancheta muestra el logo compacto (js/cabecera.js) -->
    <nav class="menu" aria-label="Secciones" data-menu>
        <div class="container menu__barra">
            <a class="menu__marca" href="${p}index.html"><img src="${p}${LOGO_COMPACTO.src}" alt="El Diario Norteño, portada" width="${LOGO_COMPACTO.ancho}" height="${LOGO_COMPACTO.alto}"></a>
            <ul class="menu__lista">
                <li>${inicio}</li>
                <li><a href="${ancla('clasificacion')}">CLASIFICACIÓN</a></li>
                <li><a href="${ancla('actualidad')}">ACTUALIDAD</a></li>
                <li class="menu__clubes"><details class="menu__desplegable"><summary>CLUBES <span class="menu__flecha" aria-hidden="true">▾</span></summary><ul class="menu__opciones">${opciones}</ul></details></li>
                <li>${museo}</li>
            </ul>
        </div>
    </nav>


    <!-- ESCUDOS OFICIALES DE LOS DIEZ CLUBES -->
    <section id="clubes" class="clubes-carrusel" aria-label="Clubes de la Liga Norteña">
        <div class="container">
            <ul id="clubes-carrusel-lista" class="clubes-carrusel__lista" aria-label="Los diez clubes de la Liga Norteña" tabindex="0">
${carrusel}
            </ul>
        </div>
    </section>
    <script defer src="${p}js/cabecera.js"></script>`;
}

// ---------- Open Graph (vista previa de WhatsApp) ----------
// WhatsApp necesita URL absolutas: la web se publica en GitHub Pages (docs/proyecto/02).
const URL_WEB = 'https://eliasmayoralbanos-web.github.io/el-diario-norteno/';
const OG_IMAGEN = 'assets/img/identidad/og-diario-norteno.jpg';
function og(titulo, descripcion, ruta) {
  return `    <meta property="og:type" content="website">
    <meta property="og:site_name" content="El Diario Norteño">
    <meta property="og:locale" content="es_ES">
    <meta property="og:title" content="${escAttr(titulo)}">
    <meta property="og:description" content="${escAttr(descripcion)}">
    <meta property="og:url" content="${URL_WEB}${ruta}">
    <meta property="og:image" content="${URL_WEB}${OG_IMAGEN}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="El Diario Norteño, el periódico oficial de la liga">`;
}
// Toma el título y la descripción que ya tiene la página
function ogDe(rel, ruta) {
  const t = fs.readFileSync(path.join(RAIZ, rel), 'utf8');
  const titulo = (t.match(/<title>([^<]*)<\/title>/) || [])[1] || 'El Diario Norteño';
  const descripcion = (t.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
  return og(titulo.replace(/&amp;/g, '&'), descripcion.replace(/&amp;/g, '&'), ruta);
}

// ---------- pie común ----------
function pie(nivel) {
  const p = nivel === 'raiz' ? '' : '../';
  return `    <!-- PIE DE PAGINA -->
    <footer class="pie">
        <div class="container pie__rejilla">

            <h2 class="pie__marca"><img src="${p}${LOGO_COMPACTO.src}" alt="El Diario Norteño" width="${LOGO_COMPACTO.ancho}" height="${LOGO_COMPACTO.alto}" loading="lazy" decoding="async"></h2>

            <div class="pie__texto">
                <p>El periódico oficial de la liga.</p>
                <p>Diario satírico entre amigos. Las imágenes están generadas con IA.</p>
                <p>© 2026 EL DIARIO NORTEÑO</p>
            </div>

        </div>
    </footer>`;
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
${verMas('orden-del-dia', 'En el orden del día', '')}

            </div>
        </section>`;
}

// «Ver más…»: lleva a la hemeroteca con el filtro de la sección (sin JavaScript, al listado completo)
const verMas = (seccion, nombre, p) =>
  `                <p class="ver-mas"><a href="${p}hemeroteca/index.html?seccion=${seccion}">Ver más<span class="visually-hidden"> noticias de ${esc(nombre)}</span>…</a></p>`;

// Noticia en lista ligera (ACTUALIDAD y hemeroteca): foto pequeña, titular, entradilla y texto completo plegado
async function noticiaLista(n, { base, p = '', h = 'h3', meta = '', atributos = '' }) {
  let foto = '';
  if (n.imagen) {
    const { ancho, alto } = await medir(n.imagen.src);
    foto = `\n    <img class="noticia-lista__foto" src="${p}${escAttr(n.imagen.src)}" alt="${escAttr(n.imagen.alt)}" width="${ancho}" height="${alto}" loading="lazy" decoding="async">`;
  }
  return sangrar(
    `<article class="noticia-lista${n.importancia === 1 ? ' noticia-lista--destacada' : ''}"${atributos}>${foto}
    <div class="noticia-lista__texto">${meta ? `\n        ${meta}` : ''}
        <${h} class="noticia-lista__titular">${esc(n.titular)}</${h}>
        <p class="entradilla">${esc(n.entradilla)}</p>
${completa(n.cuerpo, 8)}
    </div>
</article>`,
    base
  );
}

async function seccionActualidad() {
  const filas = [];
  for (const id of edicion.actualidad || []) filas.push(await noticiaLista(noticia(id, 'Actualidad'), { base: 20 }));
  return `        <!-- ACTUALIDAD -->
        <section id="actualidad" class="actualidad">
            <div class="container">

                <h2>ACTUALIDAD</h2>

                <div class="actualidad__lista">

${filas.join('\n\n')}

                </div>
${verMas('actualidad', 'Actualidad', '')}

            </div>
        </section>`;
}

// ---------- hemeroteca ----------
const ordenHemeroteca = [...noticias].sort((a, b) => (a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : a.importancia - b.importancia));

async function paginaHemeroteca() {
  // Días, del más reciente al más antiguo; dentro de cada día, por importancia
  const dias = [];
  for (const n of ordenHemeroteca) {
    if (!dias.length || dias[dias.length - 1].fecha !== n.fecha) dias.push({ fecha: n.fecha, noticias: [] });
    dias[dias.length - 1].noticias.push(n);
  }
  const bloques = [];
  for (const d of dias) {
    const piezas = [];
    for (const n of d.noticias) {
      const meta = `<p class="noticia-lista__meta"><span>${esc(NOMBRE_SECCION[n.seccion] || n.seccion)}</span><span class="noticia-lista__origen">Liga Norteña</span></p>`;
      const atributos = ` id="${escAttr(n.id)}" data-seccion="${escAttr(n.seccion)}" data-clubes="${escAttr((n.clubes || []).join(' '))}"`;
      piezas.push(await noticiaLista(n, { base: 20, p: '../', h: 'h4', meta, atributos }));
    }
    bloques.push(`                <section class="hemeroteca__dia" aria-labelledby="dia-${d.fecha}">
                    <h3 class="hemeroteca__fecha" id="dia-${d.fecha}"><time datetime="${d.fecha}">${esc(fechaLarga(d.fecha))}</time></h3>
${piezas.join('\n\n')}
                </section>`);
  }
  const seccionesUsadas = [...new Set(noticias.map((n) => n.seccion))];
  const opcionesSeccion = seccionesUsadas.map((s) => `<option value="${escAttr(s)}">${esc(NOMBRE_SECCION[s] || s)}</option>`).join('');
  const opcionesClub = clubes.map((c) => `<option value="${escAttr(c.id)}">${esc(c.nombre)}</option>`).join('');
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
<!-- OG:inicio -->
${og('Hemeroteca | El Diario Norteño', 'Todas las noticias publicadas en El Diario Norteño.', 'hemeroteca/')}
<!-- OG:fin -->
</head>

<body>
    <!-- Página generada por scripts/generar.mjs: no se edita a mano. -->
    <a class="liga-flotante" href="#" aria-label="Volver al inicio de la página" title="Volver arriba"><img src="../assets/img/identidad/escudo-liga-nortena.svg" alt="" width="104" height="104" decoding="async"></a>

<!-- CABECERA:inicio -->
${cabecera('sub')}
<!-- CABECERA:fin -->

    <main>
        <section id="hemeroteca" class="hemeroteca" aria-labelledby="titulo-hemeroteca">
            <div class="container">

                <div class="hemeroteca__cabeza">
                    <h2 id="titulo-hemeroteca">HEMEROTECA</h2>
                    <p class="lead">Todo lo publicado en El Diario Norteño, de lo más reciente a lo más antiguo.</p>
                </div>

                <form class="hemeroteca__filtros" role="search" data-filtros hidden>
                    <div class="campo campo--buscar">
                        <label for="buscar">Buscar noticias</label>
                        <input id="buscar" name="q" type="search" autocomplete="off" placeholder="Un club, un presidente, un jugador">
                    </div>
                    <div class="campo">
                        <label for="filtro-seccion">Sección</label>
                        <select id="filtro-seccion" name="seccion"><option value="">Todas</option>${opcionesSeccion}</select>
                    </div>
                    <div class="campo">
                        <label for="filtro-club">Club</label>
                        <select id="filtro-club" name="club"><option value="">Todos</option>${opcionesClub}</select>
                    </div>
                </form>
                <p class="hemeroteca__resumen" data-resumen aria-live="polite">${noticias.length} noticias publicadas.</p>

                <div class="hemeroteca__archivo" data-archivo data-indice="../data/indice-busqueda.json?v=${versionIndice}">
${bloques.join('\n\n')}
                </div>

                <section class="hemeroteca__reales" data-reales aria-labelledby="titulo-reales" hidden>
                    <h3 class="hemeroteca__fecha" id="titulo-reales">Fútbol real</h3>
                    <ul class="hemeroteca__reales-lista" data-reales-lista></ul>
                </section>

            </div>
        </section>
    </main>


${pie('sub')}

    <script defer src="../js/hemeroteca.js"></script>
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
    OG: ogDe('index.html', ''),
    CABECERA: cabecera('raiz'),
    PORTADA: await seccionPortada(),
    'ULTIMA-HORA': seccionUltimaHora(),
    CLASIFICACION: seccionClasificacion(),
    'ORDEN-DEL-DIA': await seccionOrdenDelDia(),
    ACTUALIDAD: await seccionActualidad(),
    PIE: pie('raiz'),
  })
);
for (const c of clubes) {
  const rel = `clubes/${c.id}.html`;
  anotar(rel, inyectar(rel, { OG: ogDe(rel, rel), CABECERA: cabecera('sub', c.id), PIE: pie('sub') }));
}
anotar('MUSEO/index.html', inyectar('MUSEO/index.html', { OG: ogDe('MUSEO/index.html', 'MUSEO/'), CABECERA: cabecera('museo'), PIE: pie('sub') }));
// El índice se pide con una huella de su contenido: tras publicar una edición nadie ve el índice viejo de la caché
const indiceTexto = JSON.stringify(indiceBusqueda(), null, 2) + '\n';
const versionIndice = createHash('sha1').update(indiceTexto).digest('hex').slice(0, 8);
anotar('hemeroteca/index.html', escribir('hemeroteca/index.html', await paginaHemeroteca()));
anotar('data/indice-busqueda.json', escribir('data/indice-busqueda.json', indiceTexto));

console.log(informe.join('\n'));
console.log(`Edición Nº ${edicion.numero}, jornada ${edicion.jornada}. ${noticias.length} noticias, ${(reales.items || []).length} reales.`);

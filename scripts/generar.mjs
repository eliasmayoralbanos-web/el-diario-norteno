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
const partidos = leer('partidos.json', { jornadas: [] });
const resultadosFantasy = leer('resultados-fantasy.json', {});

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

// Texto completo plegado: párrafos de «cuerpo» y, si la noticia es una entrevista, sus preguntas y respuestas
// («entrevista»: [{ "p": "pregunta", "r": "respuesta" }]). Una respuesta vacía o [PENDIENTE] detiene la generación.
// Con «respuestas»: "pendientes", una pregunta con "r": null se publica como enviada y sin respuesta
// (nunca se inventa una respuesta). Cualquier otro hueco sigue deteniendo la generación.
const ICONO_MICRO = '<svg class="icono" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zm-7 9h2a5 5 0 0 0 10 0h2a7 7 0 0 1-6 6.92V21h-2v-2.08A7 7 0 0 1 5 12z"/></svg>';
// Rótulos de sección: encabezado real con icono (SVG propio, sin emojis)
const ICONOS_ROTULO = {
  orden: '<path d="M4 4h16v3H4zm0 6.5h16v3H4zM4 17h10v3H4z"/>',
  actualidad: '<path d="M13 2 4 14h6l-1 8 9-12h-6z"/>',
  reales: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="m12 7.5 4.3 3.1-1.6 5h-5.4l-1.6-5z"/>',
  cronicas: '<path d="M4 18.5V21h2.5L17.9 9.6l-2.5-2.5zM20.7 6.8a1 1 0 0 0 0-1.4l-2.1-2.1a1 1 0 0 0-1.4 0l-1.7 1.7 3.5 3.5z"/>',
};
const rotulo = (icono, texto, attrs = '') =>
  `<h2 class="rotulo"${attrs}><span class="rotulo__icono" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false">${ICONOS_ROTULO[icono]}</svg></span><span>${texto}</span></h2>`;
// Actualización de una noticia ya publicada («actualizacion»: { fecha, texto: [párrafos] }).
// Va visible bajo la entradilla, con su etiqueta, sin tocar el texto original
const ICONO_ACTUALIZACION = '<svg class="icono" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 4a8 8 0 0 1 7.7 5.9h-2.1A6 6 0 1 0 18 13h2a8 8 0 1 1-8-9zm7-1v6h-6z"/></svg>';
function actualizacion(n, base) {
  const a = n.actualizacion;
  if (!a) return '';
  const texto = [].concat(a.texto || []);
  if (!texto.length || texto.some((x) => !x.trim() || /PENDIENTE/i.test(x))) throw new Error(`${n.id}: la actualización está vacía o tiene [PENDIENTE]`);
  const fecha = a.fecha ? ` <time datetime="${escAttr(a.fecha)}">${esc(fechaLarga(a.fecha))}</time>` : '';
  return '\n' + sangrar(`<div class="actualizacion">
    <p class="actualizacion__etiqueta">${ICONO_ACTUALIZACION}<strong>ACTUALIZACIÓN</strong>${fecha}</p>
${texto.map((x) => `    <p>${esc(x)}</p>`).join('\n')}
</div>`, base);
}
const esEntrevista = (n) => n.formato === 'entrevista' || Boolean(n.entrevista?.length);
function completa(n, base, p = '') {
  const cuerpo = n.cuerpo || [];
  const entrevista = n.entrevista || [];
  if (!cuerpo.length && !entrevista.length) return '';
  for (const { p: q, r } of entrevista) {
    const sinRespuestaPermitida = r === null && n.respuestas === 'pendientes';
    const texto = [].concat(r ?? []).join(' ');
    if (!q || (!texto.trim() && !sinRespuestaPermitida) || /PENDIENTE/i.test(texto))
      throw new Error(`${n.id}: la entrevista tiene una pregunta sin respuesta («${(q || '?').slice(0, 50)}…»). Si se publica sin respuestas, la noticia necesita "respuestas": "pendientes" y "r": null`);
  }
  if (!esEntrevista(n)) {
    return sangrar(
      `<details class="completa">
    <summary>LEER NOTICIA COMPLETA</summary>
    <div class="completa__texto">
${cuerpo.map((x) => `        <p>${esc(x)}</p>`).join('\n')}
    </div>
</details>`,
      base
    );
  }
  const foto = n.imagen_entrevista
    ? `\n        <figure class="entrevista__foto"><img src="${p}${escAttr(n.imagen_entrevista.src)}" alt="${escAttr(n.imagen_entrevista.alt)}" width="1200" height="800" loading="lazy" decoding="async"></figure>`
    : '';
  const sinResp = entrevista.filter((x) => !x.r).length;
  const estado = sinResp
    ? `\n        <p class="entrevista__estado">${sinResp === entrevista.length ? `${entrevista.length} preguntas enviadas. Ninguna respuesta al cierre de esta edición.` : `${entrevista.length - sinResp} de ${entrevista.length} preguntas respondidas al cierre de esta edición.`}</p>`
    : '';
  // Una respuesta puede ser un texto o una lista de párrafos; las acotaciones entre paréntesis, como «(Sonríe).», van aparte
  const respuesta = (r) =>
    [].concat(r)
      .map((x) => (/^\(.*\)\.?$/.test(x.trim()) ? `                <p class="entrevista__acotacion">${esc(x)}</p>` : `                <p class="entrevista__respuesta">${esc(x)}</p>`))
      .join('\n');
  const destacado = n.destacado ? `\n        <blockquote class="entrevista__destacado"><p>«${esc(n.destacado)}»</p></blockquote>` : '';
  const firma = n.firma ? `\n        <p class="entrevista__firma"><strong>${esc(n.firma.nombre)}</strong> ${esc(n.firma.cargo)}</p>` : '';
  const qa = entrevista
    .map(
      ({ p: q, r }, i) => `            <li class="entrevista__par">
                <p class="entrevista__pregunta"><span class="entrevista__num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><span class="visually-hidden">Pregunta ${i + 1}: </span>${esc(q)}</p>
${r ? respuesta(r) : '                <p class="entrevista__respuesta entrevista__respuesta--sin">Sin respuesta al cierre de esta edición.</p>'}
            </li>`
    )
    .join('\n');
  return sangrar(
    `<details class="completa completa--entrevista">
    <summary>${ICONO_MICRO}<span>LEER LA ENTREVISTA</span></summary>
    <div class="completa__texto entrevista">${foto}
${cuerpo.map((x) => `        <p class="entrevista__intro">${esc(x)}</p>`).join('\n')}${destacado}${estado}
        <ol class="entrevista__lista">
${qa}
        </ol>${firma}
    </div>
</details>`,
    base
  );
}

// ---------- contadores de jornada (js/cuenta-atras.js) ----------
// Cierre de alineaciones = inicio de la jornada (primer partido). Cierre de clausulazos = inicio - 24 h (regla de la liga).
// Una jornada se da por «en juego» durante EN_JUEGO_H horas desde su inicio (de viernes o sábado a lunes caben en 72 h);
// pasado ese plazo, los contadores pasan a la siguiente jornada de data/jornadas.json. Mismo valor en js/cuenta-atras.js.
const EN_JUEGO_H = 72;
// Distintivo LIVE: js/cuenta-atras.js lo muestra u oculta según la jornada esté en juego en ese momento
const LIVE = (numero, visible) => `<span class="live" data-live data-jornada="${numero}"${visible ? '' : ' hidden'}><span class="live__punto" aria-hidden="true"></span>LIVE<span class="visually-hidden">: jornada ${numero} en juego</span></span>`;
const HORA = 3600 * 1000;
const isoMadrid = (ms) => {
  // ISO con el desfase de Madrid de ese instante (+01:00 en invierno, +02:00 en verano)
  const partes = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', { timeZone: ZONA, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date(ms))
      .map((x) => [x.type, x.value])
  );
  const local = Date.UTC(+partes.year, partes.month - 1, +partes.day, +partes.hour, +partes.minute, +partes.second);
  const min = Math.round((local - ms) / 60000);
  const desfase = `${min < 0 ? '-' : '+'}${String(Math.floor(Math.abs(min) / 60)).padStart(2, '0')}:${String(Math.abs(min) % 60).padStart(2, '0')}`;
  return `${partes.year}-${partes.month}-${partes.day}T${partes.hour}:${partes.minute}:${partes.second}${desfase}`;
};
// "cerrada": true saca la jornada de los contadores, la cinta y LIVE aunque no hayan pasado las EN_JUEGO_H horas
const jornadasOrdenadas = [...jornadas].filter((j) => !j.cerrada).sort((a, b) => new Date(a.inicio) - new Date(b.inicio));
for (const j of jornadasOrdenadas) {
  if (!Number.isInteger(j.numero) || Number.isNaN(Date.parse(j.inicio)) || !/[+-]\d\d:\d\d$/.test(j.inicio))
    throw new Error(`data/jornadas.json: la jornada ${j.numero} necesita número entero e inicio ISO con zona horaria (+01:00)`);
}

// Enlace normal a Biwenger: iOS y Android lo abren en la app si está instalada; si no, en la web
const ICONO_BIWENGER = 'assets/img/identidad/biwenger.webp';
const botonBiwenger = () =>
  `<a class="boton-biwenger" href="https://biwenger.as.com/" rel="noopener">${fs.existsSync(path.join(RAIZ, ICONO_BIWENGER)) ? `<img src="{{P}}${ICONO_BIWENGER}" alt="" width="32" height="32" decoding="async">` : ''}<span>Abrir Biwenger</span></a>`;

function cuentaAtras() {
  const ahora = Date.now();
  const j = jornadasOrdenadas.find((x) => Date.parse(x.inicio) + EN_JUEGO_H * HORA > ahora);
  if (!j) return '';
  const inicio = Date.parse(j.inicio);
  const clausulas = isoMadrid(inicio - 24 * HORA);
  const enJuego = inicio <= ahora;
  const cerradas = inicio - 24 * HORA <= ahora;
  // Las jornadas viajan en la página: al terminar una, el script pasa a la siguiente sin volver a generar
  const datos = escAttr(JSON.stringify(jornadasOrdenadas.map(({ numero, inicio: i }) => ({ numero, inicio: i }))));
  return `

    <!-- CONTADORES DE JORNADA: la fecha y la hora en texto; js/cuenta-atras.js añade la cuenta atrás -->
    <section class="cuenta-atras" aria-labelledby="cuenta-atras-titulo" data-cuenta-atras data-jornadas="${datos}" data-en-juego-h="${EN_JUEGO_H}">
        <div class="container cuenta-atras__rejilla">
            <h2 id="cuenta-atras-titulo" class="visually-hidden">Próxima jornada</h2>
            <div class="cuenta-atras__item" data-hito="inicio">
                <p class="cuenta-atras__etiqueta">Cierre de alineaciones, inicio de la jornada <span data-numero>${j.numero}</span></p>
                <p class="cuenta-atras__reloj" role="timer" data-reloj${enJuego ? '' : ' hidden'}>${enJuego ? `${LIVE(j.numero, true)}<span data-reloj-texto>Jornada en juego</span>` : ''}</p>
                <p class="cuenta-atras__fecha"><time datetime="${escAttr(j.inicio)}" data-fecha>${esc(fechaHoraJornada(j.inicio))}</time></p>
            </div>
            <div class="cuenta-atras__item" data-hito="clausulazos">
                <p class="cuenta-atras__etiqueta">Cierre de clausulazos</p>
                <p class="cuenta-atras__reloj" role="timer" data-reloj${cerradas ? '' : ' hidden'}>${cerradas ? 'Clausulazos cerrados' : ''}</p>
                <p class="cuenta-atras__fecha"><time datetime="${escAttr(clausulas)}" data-fecha>${esc(fechaHoraJornada(clausulas))}</time></p>
            </div>
            <p class="cuenta-atras__partidos"><a href="{{P}}jornadas/jornada-${j.numero}.html" data-enlace-jornada data-base="{{P}}">Partidos de la jornada <span data-numero>${j.numero}</span></a>${botonBiwenger()}</p>
        </div>
    </section>
    <script defer src="{{P}}js/cuenta-atras.js"></script>`;
}

// ---------- banda ÚLTIMA HORA (solo en la portada, bajo el menú) ----------
// Sale si la noticia de edicion.ultima_hora trae "banda" (resumen). Titular fijo y resumen en desplazamiento continuo;
// js/banda.js ajusta la velocidad (unos 40 px/s) y muestra el botón de pausa. Sin JavaScript se lee igual.
const ICONO_ALERTA = '<svg viewBox="0 0 24 24" focusable="false"><circle class="banda__alerta-fondo" cx="12" cy="12" r="12"/><path class="banda__alerta-triangulo" d="M12 4.5 20 18.5H4z"/><path class="banda__alerta-signo" d="M11 9h2v5h-2zm0 6.2h2v2h-2z"/></svg>';
function bandaUltimaHora() {
  if (!edicion.ultima_hora) return '';
  const n = noticia(edicion.ultima_hora, 'Banda de última hora');
  if (!n.banda) return '';
  const texto = esc(n.banda);
  return `


    <!-- BANDA ULTIMA HORA: titular fijo y resumen en movimiento (js/banda.js) -->
    <section class="banda" aria-labelledby="banda-rotulo" data-banda>
        <div class="container banda__barra">
            <h2 class="banda__rotulo" id="banda-rotulo">ÚLTIMA HORA</h2>
            <span class="banda__alerta" aria-hidden="true">${ICONO_ALERTA}</span>
            <a class="banda__titular" href="#ultima-hora">${esc(n.titular)}</a>
            <div class="banda__cinta">
                <div class="banda__pista" data-banda-pista>
                    <p class="banda__texto">${texto}</p>
                    <p class="banda__texto banda__texto--copia" aria-hidden="true">${texto}</p>
                </div>
            </div>
            <button type="button" class="banda__pausa" data-banda-pausa aria-pressed="false" hidden><svg class="banda__pausa-icono" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path class="banda__icono-pausa" d="M7 5h3.5v14H7zm6.5 0H17v14h-3.5z"/><path class="banda__icono-seguir" d="M8 5v14l11-7z"/></svg><span data-banda-etiqueta>Pausar</span></button>
        </div>
    </section>
    <script defer src="js/banda.js"></script>`;
}

// ---------- cabecera común ----------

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
  const jornadasMenu = nivel === 'jornadas' ? '<a href="index.html" aria-current="page">JORNADAS</a>' : `<a href="${p}jornadas/index.html">JORNADAS</a>`;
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
                <span>Jornada ${Math.max(edicion.jornada, clasificacion.jornada || 0)}</span>
                <span>Temporada ${TEMPORADA}</span>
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
                <li><a href="${ancla('actualidad')}">ACTUALIDAD</a></li>
                <li><a href="${ancla('clasificacion')}">CLASIFICACIÓN</a></li>
                <li>${jornadasMenu}</li>
                <li class="menu__clubes"><details class="menu__desplegable"><summary>CLUBES <span class="menu__flecha" aria-hidden="true">▾</span></summary><ul class="menu__opciones">${opciones}</ul></details></li>
                <li>${museo}</li>
            </ul>
        </div>
    </nav>${nivel === 'raiz' ? bandaUltimaHora() : ''}${cuentaAtras().replaceAll('{{P}}', p)}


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
  // Sumario: el resto de la edición a un clic, con titulares más pequeños que el principal
  const resto = [
    ...(edicion.ultima_hora ? [{ n: noticia(edicion.ultima_hora, 'Última hora'), seccion: 'Última hora', ancla: 'ultima-hora' }] : []),
    ...(edicion.orden_del_dia || []).map((id) => ({ n: noticia(id, 'En el orden del día'), seccion: 'En el orden del día' })),
    ...(edicion.actualidad || []).map((id) => ({ n: noticia(id, 'Actualidad'), seccion: 'Actualidad' })),
  ];
  const sumario = resto
    .map(({ n: x, seccion, ancla }) => {
      const etiqueta = esEntrevista(x) ? 'Entrevista' : seccion;
      const miniatura = x.imagen
        ? `<img class="sumario__foto" src="${escAttr(x.imagen.src)}" alt="" width="64" height="64" loading="lazy" decoding="async"${x.imagen.encuadre ? ` style="object-position: ${escAttr(x.imagen.encuadre)}"` : ''}>`
        : '';
      return `                        <li class="sumario__item${miniatura ? '' : ' sumario__item--sin-foto'}">
                            <a class="sumario__enlace" href="#${escAttr(ancla || x.id)}">${miniatura}<span class="sumario__texto"><span class="sumario__seccion">${esc(etiqueta)}</span><span class="sumario__titular">${esc(x.titular)}</span></span></a>
                        </li>`;
    })
    .join('\n');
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
${completa(n, 20)}
                </div>

                <nav class="portada__sumario sumario" aria-labelledby="titulo-sumario">
                    <h3 id="titulo-sumario" class="sumario__titulo">TAMBIÉN EN ESTA EDICIÓN</h3>
                    <ul class="sumario__lista">
${sumario}
                    </ul>
                </nav>

            </div>
        </section>`;
}

async function seccionUltimaHora() {
  if (!edicion.ultima_hora) return '';
  const n = noticia(edicion.ultima_hora, 'Última hora');
  // Con foto y cuerpo: foto, titular, entradilla y «LEER NOTICIA COMPLETA». Sin ellos, solo titular y entradilla
  if (!n.imagen && !(n.cuerpo || []).length) {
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
  let foto = '';
  if (n.imagen) {
    const { ancho, alto } = await medir(n.imagen.src);
    foto = `
                <figure class="ultima-hora__foto">
                    <img src="${escAttr(n.imagen.src)}" alt="${escAttr(n.imagen.alt)}" width="${ancho}" height="${alto}" loading="lazy" decoding="async"${n.imagen.encuadre ? ` style="object-position: ${escAttr(n.imagen.encuadre)}"` : ''}>
                </figure>
`;
  }
  return `        <!-- ULTIMA HORA -->
        <section id="ultima-hora" class="ultima-hora${foto ? ' ultima-hora--con-foto' : ''}">
            <div class="container ultima-hora__rejilla">
${foto}
                <div class="ultima-hora__texto">
                    <h2>ÚLTIMA HORA: ${esc(n.titular)}</h2>
                    <p class="lead">${esc(n.entradilla)}</p>
${completa(n, 20)}
                </div>

            </div>
        </section>`;
}

function seccionClasificacion() {
  const equipos = [...clasificacion.equipos].sort((a, b) => a.pos - b.pos);
  const ultimo = equipos[equipos.length - 1];
  const lider = equipos[0];
  const clase = (e) => (e.pos === 1 ? ' class="es-lider"' : e === ultimo ? ' class="es-farolillo"' : e.pos === 3 ? ' class="cierra-podio"' : '');
  // Clasificación en directo: "estado": "provisional", "nota" y los puntos de la jornada de cada club ("jornada_puntos")
  const provisional = clasificacion.estado === 'provisional';
  const conJornada = equipos.some((e) => Number.isInteger(e.jornada_puntos));
  if (provisional && !clasificacion.nota) throw new Error('data/clasificacion.json: una clasificación provisional necesita "nota" (a falta de qué partidos)');
  // Subidas y bajadas respecto a la clasificación anterior ("pos_anterior"), como en Biwenger
  const movimiento = (e) => {
    if (!Number.isInteger(e.pos_anterior) || e.pos_anterior === e.pos) return '';
    const n = Math.abs(e.pos_anterior - e.pos);
    const sube = e.pos_anterior > e.pos;
    const flecha = sube ? '<path d="M6 1 11 8H1z"/>' : '<path d="M6 11 1 4h10z"/>';
    return `<span class="mov mov--${sube ? 'sube' : 'baja'}"><svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">${flecha}</svg>${n}<span class="visually-hidden"> ${sube ? 'sube' : 'baja'} ${n} ${n === 1 ? 'puesto' : 'puestos'}</span></span>`;
  };
  // Medallas de los tres primeros y farolillo rojo del último
  const MEDALLA = { 1: 'oro', 2: 'plata', 3: 'bronce' };
  const distintivo = (e) => {
    if (MEDALLA[e.pos]) {
      const m = MEDALLA[e.pos];
      return `<svg class="distintivo distintivo--${m}" viewBox="0 0 24 24" role="img" aria-label="Medalla de ${m}" focusable="false"><path class="distintivo__cinta" d="M7 2h4l2 6H9zm6 0h4l-2 6h-4z"/><circle cx="12" cy="15" r="6.5"/><text x="12" y="18" text-anchor="middle">${e.pos}</text></svg>`;
    }
    if (e === ultimo)
      return '<svg class="distintivo distintivo--farolillo" viewBox="0 0 24 24" role="img" aria-label="Farolillo rojo" focusable="false"><path d="M10 2h4v2h-4z"/><path d="M8 5h8l1.5 3v8L16 19H8l-1.5-3V8z"/><path d="M9 20h6v2H9z"/><path class="distintivo__luz" d="M12 9c1.6 1.6 1.9 3 1.9 3.9a1.9 1.9 0 0 1-3.8 0c0-.9.3-2.3 1.9-3.9z"/></svg>';
    return '';
  };
  const filas = equipos
    .map((e) => {
      const c = club(e.club, 'Clasificación');
      const dif = e === lider ? '' : `−${lider.puntos - e.puntos}`;
      const jp = Number.isInteger(e.jornada_puntos) ? e.jornada_puntos : '';
      return `                            <tr${clase(e)} data-pos="${e.pos}" data-puntos="${e.puntos}" data-jornada="${jp}">
                                <td class="tabla-clasificacion__pos"><span class="tabla-clasificacion__num">${e.pos}</span>${movimiento(e)}</td>
                                <th scope="row"><a class="tabla-clasificacion__equipo" href="clubes/${escAttr(e.club)}.html"><img src="${c.escudo}" alt="" width="34" height="34" loading="lazy" decoding="async"><span>${esc(c.nombre)}</span>${distintivo(e)}</a></th>${conJornada ? `\n                                <td class="tabla-clasificacion__jornada">${jp === '' ? '–' : jp}</td>` : ''}
                                <td class="tabla-clasificacion__puntos">${e.puntos}</td>
                                <td class="tabla-clasificacion__dif">${dif}</td>
                            </tr>`;
    })
    .join('\n');
  const ordenar = (clave, texto, titulo) =>
    `<button type="button" class="ordenar" data-ordenar="${clave}" title="Ordenar por ${titulo}"><abbr title="${titulo}">${texto}</abbr><svg class="ordenar__icono" viewBox="0 0 12 16" aria-hidden="true" focusable="false"><path class="ordenar__arriba" d="M6 1 10 6H2z"/><path class="ordenar__abajo" d="M6 15 2 10h8z"/></svg></button>`;
  // Enlaces a JORNADAS: la jornada de la tabla y la próxima, si tienen página
  const hay = (n) => jornadasDatos.some((j) => j.numero === n);
  const enlaces = [];
  if (hay(clasificacion.jornada)) enlaces.push(`<a class="marcador__enlace" href="jornadas/jornada-${clasificacion.jornada}.html">Partidos de la jornada ${clasificacion.jornada}</a>`);
  if (proximaNumero && proximaNumero !== clasificacion.jornada && hay(proximaNumero)) enlaces.push(`<a class="marcador__enlace" href="jornadas/jornada-${proximaNumero}.html">Próxima: jornada ${proximaNumero}</a>`);
  if (jornadasDatos.length) enlaces.push('<a class="marcador__enlace" href="jornadas/index.html">Todas las jornadas</a>');
  enlaces.push('<a class="marcador__enlace" href="MUSEO/index.html#historico">Histórico del Museo</a>');
  return `        <!-- CLASIFICACION -->
        <section id="clasificacion" class="marcador" aria-labelledby="titulo-clasificacion">
            <div class="container marcador__rejilla">

                <div class="marcador__cabeza">
                    <h2 id="titulo-clasificacion">${provisional ? 'CLASIFICACIÓN EN DIRECTO' : 'CLASIFICACIÓN DE LA LIGA'}</h2>
                    <p class="marcador__jornada">JORNADA <strong>${clasificacion.jornada}</strong>${provisional ? ` ${LIVE(clasificacion.jornada, true)}` : ''}</p>
                    <p class="marcador__temporada">Liga Norteña, clasificación general de la temporada ${TEMPORADA_CORTA}${provisional ? `. <strong class="marcador__provisional">Provisional: ${esc(clasificacion.nota)}</strong>` : ''}</p>
                    <nav class="marcador__enlaces" aria-label="Jornadas y archivo">
                        <ul>
${enlaces.map((a) => `                            <li>${a}</li>`).join('\n')}
                        </ul>
                    </nav>
                </div>

                <div class="marcador__tabla">
                    <table class="tabla-clasificacion" data-ordenable data-orden="puntos" data-sentido="desc">
                        <caption class="visually-hidden">Clasificación general de la Liga Norteña ${provisional ? `durante la jornada ${clasificacion.jornada}, provisional` : `tras la jornada ${clasificacion.jornada}`}</caption>
                        <thead>
                            <tr>
                                <th scope="col" class="tabla-clasificacion__pos">POS.</th>
                                <th scope="col">EQUIPO</th>${conJornada ? `\n                                <th scope="col" class="tabla-clasificacion__jornada" aria-sort="none">${ordenar('jornada', `J${clasificacion.jornada}`, `Puntos en la jornada ${clasificacion.jornada}`)}</th>` : ''}
                                <th scope="col" class="tabla-clasificacion__puntos" aria-sort="descending">${ordenar('puntos', 'PUNTOS', 'Puntos totales')}</th>
                                <th scope="col" class="tabla-clasificacion__dif"><abbr title="Puntos de diferencia con el líder">DIF.</abbr></th>
                            </tr>
                        </thead>

                        <tbody>
${filas}
                        </tbody>
                    </table>

                    <p class="tabla-clasificacion__ayuda">Pulsa ${conJornada ? `J${clasificacion.jornada} o ` : ''}PUNTOS para ordenar; otra vez, para invertir el orden.</p>

                    <div class="clasificacion-pie">
                        <p class="clasificacion-pie__lider">LÍDER: ${esc(club(lider.club, 'Clasificación').nombre)}</p>
                        <p class="clasificacion-pie__farolillo">FAROLILLO ROJO: ${esc(club(ultimo.club, 'Clasificación').nombre)}</p>
                    </div>
                </div>

            </div>
            <script defer src="js/clasificacion.js"></script>
        </section>`;
}

// Cinta de la jornada: ocupa el sitio que tenía la clasificación (que pasa al final de la portada)
function seccionCinta() {
  const ahora = Date.now();
  const j = jornadasOrdenadas.find((x) => Date.parse(x.inicio) + EN_JUEGO_H * HORA > ahora);
  const enJuego = Boolean(j && Date.parse(j.inicio) <= ahora);
  const actual = enJuego ? j.numero : clasificacion.jornada;
  const sig = enJuego ? jornadasOrdenadas.find((x) => x.numero > j.numero)?.numero : j?.numero;
  const pagina = (n) => (jornadasDatos.some((x) => x.numero === n) ? `jornadas/jornada-${n}.html` : 'jornadas/index.html');
  const enlaces = [
    `<a class="cinta__enlace" href="#clasificacion">${clasificacion.estado === 'provisional' ? 'Clasificación en directo' : 'Clasificación'}</a>`,
    `<a class="cinta__enlace" href="${pagina(actual)}">Partidos jornada ${actual}</a>`,
    ...(sig ? [`<a class="cinta__enlace" href="${pagina(sig)}">Próxima jornada ${sig}</a>`] : []),
  ];
  return `        <!-- CINTA DE LA JORNADA -->
        <nav class="cinta" aria-label="Jornada ${actual}">
            <div class="container cinta__barra">
                <p class="cinta__jornada">JORNADA ${actual} ${LIVE(actual, enJuego)}</p>
                <ul class="cinta__enlaces">
${enlaces.map((a) => `                    <li>${a}</li>`).join('\n')}
                </ul>
            </div>
        </nav>`;
}

async function seccionOrdenDelDia() {
  const piezas = [];
  for (const [i, id] of (edicion.orden_del_dia || []).entries()) {
    const n = noticia(id, 'En el orden del día');
    const { ancho, alto } = await medir(n.imagen.src);
    const entrevistaPieza = esEntrevista(n);
    piezas.push(`                    <article id="${escAttr(n.id)}" class="pieza${i === 0 ? ' pieza--lider' : ''}${entrevistaPieza ? ' pieza--entrevista' : ''}">
                        <div class="pieza__foto">
                            <img
                                src="${escAttr(n.imagen.src)}"
                                alt="${escAttr(n.imagen.alt)}"
                                width="${ancho}" height="${alto}" loading="lazy"${n.imagen.encuadre ? ` style="object-position: ${escAttr(n.imagen.encuadre)}"` : ''}
                            >${entrevistaPieza ? `\n                            <p class="sello-entrevista">${ICONO_MICRO}<span>ENTREVISTA</span></p>` : ''}
                        </div>
                        <h3>${esc(n.titular)}</h3>${n.subtitulo ? `\n                        <p class="subtitulo">${esc(n.subtitulo)}</p>` : ''}
                        <p class="entradilla">${esc(n.entradilla)}</p>${actualizacion(n, 24)}
${completa(n, 24)}
                    </article>`);
  }
  return `        <!-- NOTICIAS SECUNDARIAS -->
        <section id="noticias-secundarias" class="orden-dia">
            <div class="container">

                ${rotulo('orden', 'EN EL ORDEN DEL DÍA')}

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
    `<article class="noticia-lista${n.importancia === 1 ? ' noticia-lista--destacada' : ''}${foto ? '' : ' noticia-lista--sin-foto'}"${atributos}>${foto}
    <div class="noticia-lista__texto">
        <${h} class="noticia-lista__titular">${esc(n.titular)}</${h}>${n.subtitulo ? `\n        <p class="subtitulo">${esc(n.subtitulo)}</p>` : ''}${meta ? `\n        ${meta}` : ''}
        <p class="entradilla">${esc(n.entradilla)}</p>${actualizacion(n, 8)}
${completa(n, 8, p)}
    </div>
</article>`,
    base
  );
}

async function seccionActualidad() {
  const lista = (edicion.actualidad || []).map((id) => noticia(id, 'Actualidad'));
  // ACTUALIDAD lleva siempre al menos una foto (las noticias con foto generada la muestran)
  if (lista.length && !lista.some((n) => n.imagen)) throw new Error('ACTUALIDAD: al menos una noticia de la edición tiene que llevar foto (imagen)');
  const filas = [];
  for (const n of lista) filas.push(await noticiaLista(n, { base: 20, atributos: ` id="${escAttr(n.id)}"` }));
  return `        <!-- ACTUALIDAD -->
        <section id="actualidad" class="actualidad">
            <div class="container">

                ${rotulo('actualidad', 'ACTUALIDAD')}

                <div class="actualidad__lista">

${filas.join('\n\n')}

                </div>
${verMas('actualidad', 'Actualidad', '')}

            </div>
        </section>`;
}

// ---------- hemeroteca ----------
// Solo entra lo retirado de portada: la edición vigente pasa aquí cuando la sustituye la siguiente
const vigentes = new Set([edicion.portada, edicion.ultima_hora, ...(edicion.orden_del_dia || []), ...(edicion.actualidad || [])].filter(Boolean));
const archivadas = noticias.filter((n) => !vigentes.has(n.id));
// Edición en la que se publicó cada noticia (la primera que la incluye)
const edicionDe = new Map();
for (const e of [...ediciones].sort((a, b) => a.numero - b.numero))
  for (const id of [e.portada, e.ultima_hora, ...(e.orden_del_dia || []), ...(e.actualidad || []), ...(e.retiradas || [])]) if (id && !edicionDe.has(id)) edicionDe.set(id, e.numero);
const ordenHemeroteca = [...archivadas].sort((a, b) => (a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : a.importancia - b.importancia));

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
    const numeros = [...new Set(d.noticias.map((n) => edicionDe.get(n.id)).filter(Boolean))];
    const rotulo = numeros.length === 1 ? `Edición Nº ${numeros[0]} — ` : '';
    for (const n of d.noticias) {
      const meta = `<p class="noticia-lista__meta"><span>${esc(NOMBRE_SECCION[n.seccion] || n.seccion)}</span><span class="noticia-lista__origen">Liga Norteña</span></p>`;
      const atributos = ` id="${escAttr(n.id)}" data-seccion="${escAttr(n.seccion)}" data-clubes="${escAttr((n.clubes || []).join(' '))}"`;
      piezas.push(await noticiaLista(n, { base: 20, p: '../', h: 'h4', meta, atributos }));
    }
    bloques.push(`                <section class="hemeroteca__dia" aria-labelledby="dia-${d.fecha}">
                    <h3 class="hemeroteca__fecha" id="dia-${d.fecha}">${rotulo}<time datetime="${d.fecha}">${esc(fechaLarga(d.fecha))}</time></h3>
${piezas.join('\n\n')}
                </section>`);
  }
  const seccionesUsadas = [...new Set(archivadas.map((n) => n.seccion))];
  const opcionesSeccion = seccionesUsadas.map((s) => `<option value="${escAttr(s)}">${esc(NOMBRE_SECCION[s] || s)}</option>`).join('');
  const opcionesClub = clubes.map((c) => `<option value="${escAttr(c.id)}">${esc(c.nombre)}</option>`).join('');
  return `<!DOCTYPE html>
<html lang="es">

<head>
    <link rel="icon" type="image/png" sizes="16x16" href="../assets/img/identidad/favicon-dn-16.png">
    <link rel="icon" type="image/png" sizes="32x32" href="../assets/img/identidad/favicon-dn-32.png">
    <link rel="icon" type="image/png" sizes="48x48" href="../assets/img/identidad/favicon-dn-48.png">
    <link rel="apple-touch-icon" href="../assets/img/identidad/favicon-dn-180.png">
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
    <a class="liga-flotante" href="#" aria-label="Volver al inicio de la página" title="Volver arriba"><img src="../assets/img/identidad/escudo-liga-nortena-208.webp" alt="" width="104" height="104" decoding="async"></a>

<!-- CABECERA:inicio -->
${cabecera('sub')}
<!-- CABECERA:fin -->

    <main>
        <section id="hemeroteca" class="hemeroteca" aria-labelledby="titulo-hemeroteca">
            <div class="container">

                <div class="hemeroteca__cabeza">
                    <h2 id="titulo-hemeroteca">HEMEROTECA</h2>
                    <p class="lead">Las ediciones anteriores de El Diario Norteño, de lo más reciente a lo más antiguo.</p>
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
                <p class="hemeroteca__resumen" data-resumen aria-live="polite">${archivadas.length} noticias publicadas.</p>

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
    texto: [...[].concat(n.actualizacion?.texto || []), ...(n.cuerpo || []), ...(n.entrevista || []).flatMap(({ p, r }) => [p, ...[].concat(r ?? [])]), n.destacado || ''].join(' '),
    fecha: n.fecha,
    seccion: n.seccion,
    clubes: n.clubes || [],
    personas: n.personas || [],
    url: `hemeroteca/index.html#${n.id}`,
  }));
  return nortenas;
}

// ---------- banner de noticias reales (data/noticias-reales.json) ----------
// "equipo": nombre del club de LaLiga tal como figura en data/partidos.json. Su escudo, en assets/img/laliga/<slug>.webp
const slugEquipo = (nombre) => nombre.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
function escudoLaliga(equipo) {
  if (!equipo) return '';
  const ruta = `assets/img/laliga/${slugEquipo(equipo)}.webp`;
  if (!fs.existsSync(path.join(RAIZ, ruta))) throw new Error(`data/noticias-reales.json: falta el escudo de «${equipo}» en ${ruta}`);
  return `                        <img class="reales__escudo" src="${ruta}" alt="${escAttr(equipo)}" width="64" height="83" loading="lazy" decoding="async">\n`;
}
// Cinta que se desliza a mano (sin animación automática). Si el archivo está vacío, no aparece.
const TIPO_REAL = { lesion: 'Lesión', sancion: 'Sanción', convocatoria: 'Convocatoria', general: 'General' };
const fechaCorta = (iso) => new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', timeZone: ZONA }).format(new Date(`${iso}T12:00:00Z`));
function seccionReales() {
  const items = [...(reales.items || [])].sort((a, b) => (a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : 0)).slice(0, 8);
  if (!items.length) return '';
  for (const r of items) {
    if (!r.titulo || !r.medio || !/^\d{4}-\d\d-\d\d$/.test(r.fecha || '') || !/^https:\/\//.test(r.url || ''))
      throw new Error(`data/noticias-reales.json: cada noticia necesita titulo, medio, fecha (aaaa-mm-dd) y url https (falla «${r.titulo || '?'}»)`);
    if (r.tipo && !TIPO_REAL[r.tipo]) throw new Error(`data/noticias-reales.json: tipo «${r.tipo}» no válido (${Object.keys(TIPO_REAL).join(', ')})`);
  }
  const actualizado = reales.actualizado ? `, actualizadas el ${fechaCorta(reales.actualizado.slice(0, 10))}` : '';
  const filas = items
    .map(
      (r) => `                    <li class="reales__item${r.tipo ? ` reales__item--${r.tipo}` : ''}">
${escudoLaliga(r.equipo)}                        <a class="reales__enlace" href="${escAttr(r.url)}" target="_blank" rel="noopener">${esc(r.titulo)}<span class="visually-hidden"> (${esc(r.medio)}, se abre en otra pestaña)</span></a>
                        <p class="reales__meta">${r.tipo ? `<span class="reales__tipo">${TIPO_REAL[r.tipo]}</span>` : ''}<span>${esc(r.medio)}</span><time datetime="${r.fecha}">${esc(fechaCorta(r.fecha))}</time></p>
                    </li>`
    )
    .join('\n');
  return `        <!-- NOTICIAS REALES PARA ALINEAR -->
        <section id="futbol-real" class="reales" aria-labelledby="titulo-reales">
            <div class="container">
                <div class="reales__cabeza">
                    ${rotulo('reales', 'NOTICIAS DE LA LIGA EA SPORTS', ' id="titulo-reales"')}
                    <p class="reales__nota">Lesiones, sanciones y convocatorias de LaLiga contadas por otros medios${actualizado}.</p>
                </div>
                <ul class="reales__lista" tabindex="0" aria-label="Noticias de LaLiga EA Sports. Desliza para ver más">
${filas}
                </ul>
            </div>
        </section>`;
}

// ---------- jornadas y partidos (data/partidos.json) ----------
// Una página por jornada (jornadas/jornada-N.html) y un índice. Los datos vienen de laliga.com; el resto son enlaces:
// la ficha del partido en LaLiga (alineaciones oficiales y crónica) y las previas de FútbolFantasy y Jornada Perfecta.
// Esas dos webs no tienen API pública y no se rastrean (CLAUDE.md): solo se enlazan.
const EXTERNOS = {
  ffOnces: { url: 'https://www.futbolfantasy.com/laliga/posibles-alineaciones', texto: 'Alineaciones probables en FútbolFantasy' },
  jpOnces: { url: 'https://www.jornadaperfecta.com/onces-posibles/', texto: 'Onces posibles en Jornada Perfecta' },
  jpPuntos: { url: 'https://www.jornadaperfecta.com/puntos/', texto: 'Puntos fantasy en Jornada Perfecta' },
};
const LALIGA_PARTIDO = 'https://www.laliga.com/partido/';
const laligaJornada = (n) => `https://www.laliga.com/laliga-easports/resultados/2026-27/jornada-${n}`;
const jornadasDatos = [...(partidos.jornadas || [])].sort((a, b) => a.numero - b.numero);
for (const j of jornadasDatos) {
  for (const x of j.partidos) {
    if (!x.local || !x.visitante || !(x.inicio || x.dia) || (x.inicio && !/[+-]\d\d:\d\d$/.test(x.inicio)))
      throw new Error(`data/partidos.json: jornada ${j.numero}, cada partido necesita local, visitante e inicio ISO con zona (o dia aaaa-mm-dd si no hay hora)`);
    if (x.resultado && !/^\d+-\d+$/.test(x.resultado)) throw new Error(`data/partidos.json: resultado «${x.resultado}» no válido (formato 2-1)`);
  }
}
const fmt = (o) => new Intl.DateTimeFormat('es-ES', { timeZone: ZONA, ...o });
const diaDe = (x) => (x.inicio ? new Date(x.inicio) : new Date(`${x.dia}T12:00:00Z`));
const cuandoPartido = (x) =>
  x.inicio ? fmt({ weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(x.inicio)).replace(/,? /, ' ').replace(' a las ', ', ') : `${fmt({ weekday: 'short', day: 'numeric', month: 'short' }).format(diaDe(x))}, hora por confirmar`;
function rangoJornada(j) {
  const dias = j.partidos.map(diaDe).sort((a, b) => a - b);
  const d = (f) => fmt({ weekday: 'long', day: 'numeric', month: 'long' }).format(f);
  const a = d(dias[0]), b = d(dias[dias.length - 1]);
  return a === b ? `El ${a}` : `Del ${a} al ${b}`;
}
const jugados = (j) => j.partidos.filter((x) => x.resultado).length;
const estadoJornada = (j) => (jugados(j) === j.partidos.length ? 'Jugada' : jugados(j) ? 'En juego' : 'Por jugar');
// La «próxima» es la de los contadores (primer partido aún por llegar o en juego); si no está en jornadas.json, la primera sin terminar
const proximaNumero = (() => {
  const ahora = Date.now();
  const c = jornadasOrdenadas.find((x) => Date.parse(x.inicio) + EN_JUEGO_H * HORA > ahora);
  return c ? c.numero : jornadasDatos.find((j) => estadoJornada(j) !== 'Jugada')?.numero;
})();
const actualizadoPartidos = partidos.actualizado
  ? `${fmt({ day: 'numeric', month: 'long' }).format(new Date(partidos.actualizado))} a las ${fmt({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(partidos.actualizado))}`
  : '';
const enlaceFuera = (e, extra = '') => `<a href="${escAttr(e.url)}" target="_blank" rel="noopener">${esc(e.texto)}${extra}<span class="visually-hidden"> (se abre en otra pestaña)</span></a>`;

function paginaBase({ titulo, descripcion, ruta, contenido }) {
  return `<!DOCTYPE html>
<html lang="es">

<head>
    <link rel="icon" type="image/png" sizes="16x16" href="../assets/img/identidad/favicon-dn-16.png">
    <link rel="icon" type="image/png" sizes="32x32" href="../assets/img/identidad/favicon-dn-32.png">
    <link rel="icon" type="image/png" sizes="48x48" href="../assets/img/identidad/favicon-dn-48.png">
    <link rel="apple-touch-icon" href="../assets/img/identidad/favicon-dn-180.png">
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="robots" content="noindex, nofollow">

    <title>${esc(titulo)}</title>

    <meta name="description" content="${escAttr(descripcion)}">

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Saira+Condensed:wght@800&family=Albert+Sans:wght@400;500&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="../css/style.css">
<!-- OG:inicio -->
${og(titulo, descripcion, ruta)}
<!-- OG:fin -->
</head>

<body>
    <!-- Página generada por scripts/generar.mjs: no se edita a mano. -->
    <a class="liga-flotante" href="#" aria-label="Volver al inicio de la página" title="Volver arriba"><img src="../assets/img/identidad/escudo-liga-nortena-208.webp" alt="" width="104" height="104" decoding="async"></a>

<!-- CABECERA:inicio -->
${cabecera('jornadas')}
<!-- CABECERA:fin -->

    <main>
${contenido}
    </main>


${pie('sub')}
</body>

</html>
`;
}

function tablaFantasy(n) {
  const datos = resultadosFantasy[n];
  if (!datos?.length) return '';
  return `                <section class="jornada__fuera" aria-labelledby="titulo-fantasy">
                    <h3 id="titulo-fantasy">RESULTADOS LIGA NORTEÑA</h3>
                    <table class="tabla-clasificacion">
                        <caption>Jornada ${n} · Biwenger</caption>
                        <thead><tr><th scope="col" class="tabla-clasificacion__pos">POS.</th><th scope="col">EQUIPO</th><th scope="col" class="tabla-clasificacion__puntos">PUNTOS</th></tr></thead>
                        <tbody>
${datos.map(e => `                            <tr><td class="tabla-clasificacion__pos">${datos.findIndex(x => x.puntos === e.puntos)+1}</td><th scope="row"><a href="../clubes/${escAttr(e.club)}.html">${esc(club(e.club, 'Resultados fantasy').nombre)}</a></th><td class="tabla-clasificacion__puntos">${e.puntos}</td></tr>`).join('\n')}
                        </tbody>
                    </table>
                    <p class="jornada__fuente">Fuente: captura de Biwenger facilitada por el usuario.</p>
                </section>`;
}

function paginaJornada(j, i) {
  const ant = jornadasDatos[i - 1], sig = jornadasDatos[i + 1];
  const esProxima = j.numero === proximaNumero;
  // Partidos agrupados por día, como en una app de resultados: estado u hora, equipos con sus goles y enlace a la ficha
  const ICONO_FUERA = '<svg class="icono" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M14 4h6v6h-2V7.41l-7.29 7.3-1.42-1.42L16.59 6H14V4zM5 6h6v2H6v10h10v-5h2v7H4V6h1z"/></svg>';
  const hora = (x) => (x.inicio ? fmt({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(x.inicio)) : 'Por confirmar');
  const grupos = [];
  for (const x of [...j.partidos].sort((m, n) => diaDe(m) - diaDe(n))) {
    const clave = fmt({ year: 'numeric', month: '2-digit', day: '2-digit' }).format(diaDe(x));
    if (!grupos.length || grupos[grupos.length - 1].clave !== clave) grupos.push({ clave, dia: fmt({ weekday: 'long', day: 'numeric', month: 'long' }).format(diaDe(x)), partidos: [] });
    grupos[grupos.length - 1].partidos.push(x);
  }
  const fila = (x) => {
    const [gl, gv] = x.resultado ? x.resultado.split('-').map(Number) : [null, null];
    const equipo = (nombre, goles, rival) => {
      const clase = goles === null ? '' : goles > rival ? ' partido__equipo--gana' : goles < rival ? ' partido__equipo--pierde' : '';
      return `<p class="partido__equipo${clase}"><span class="partido__nombre">${esc(nombre)}</span><span class="partido__goles">${goles === null ? '' : goles}</span></p>`;
    };
    const estado = x.resultado
      ? '<span class="partido__chip partido__chip--final">Final</span>'
      : `<time class="partido__hora" datetime="${escAttr(x.inicio || x.dia)}">${esc(hora(x))}</time>`;
    const ficha = x.laliga
      ? `<a class="partido__ficha" href="${escAttr(LALIGA_PARTIDO + x.laliga)}" target="_blank" rel="noopener"><span>${x.resultado ? 'Crónica' : 'Ficha'}</span>${ICONO_FUERA}<span class="visually-hidden">: ${esc(x.local)} contra ${esc(x.visitante)}, en LaLiga (se abre en otra pestaña)</span></a>`
      : '';
    return `                            <li class="partido${x.resultado ? ' partido--final' : ''}"${x.inicio && !x.resultado ? ` data-inicio="${escAttr(x.inicio)}"` : ''}>
                                <p class="partido__estado" data-estado>${estado}</p>
                                <div class="partido__equipos" aria-label="${escAttr(`${x.local} ${x.resultado ? gl + ', ' + x.visitante + ' ' + gv : 'contra ' + x.visitante}`)}">
                                    ${equipo(x.local, gl, gv)}
                                    ${equipo(x.visitante, gv, gl)}
                                </div>
                                ${ficha}
                            </li>`;
  };
  const filas = grupos
    .map(
      (g) => `                    <section class="dia-partidos" aria-label="${escAttr(g.dia)}">
                        <h3 class="dia-partidos__fecha">${esc(g.dia)}</h3>
                        <ul class="partidos">
${g.partidos.map(fila).join('\n')}
                        </ul>
                    </section>`
    )
    .join('\n');
  const previa = estadoJornada(j) === 'Jugada' ? [EXTERNOS.jpPuntos] : esProxima ? [EXTERNOS.ffOnces, EXTERNOS.jpOnces, EXTERNOS.jpPuntos] : [EXTERNOS.jpPuntos];
  const fuera = [...previa, { url: laligaJornada(j.numero), texto: `Jornada ${j.numero} en LaLiga` }]
    .map((e) => `                        <li>${enlaceFuera(e)}</li>`)
    .join('\n');
  const pasos = `                <nav class="jornada__pasos" aria-label="Otras jornadas">
                    ${ant ? `<a href="jornada-${ant.numero}.html" rel="prev">Jornada ${ant.numero}</a>` : '<span></span>'}
                    <a href="index.html">Todas las jornadas</a>
                    ${sig ? `<a href="jornada-${sig.numero}.html" rel="next">Jornada ${sig.numero}</a>` : '<span></span>'}
                </nav>`;
  const contenido = `        <section class="jornada" aria-labelledby="titulo-jornada">
            <div class="container">
${pasos}
                <div class="jornada__cabeza">
                    <h2 id="titulo-jornada">JORNADA ${j.numero} ${LIVE(j.numero, estadoJornada(j) === 'En juego')}</h2>
                    <p class="lead">${esc(rangoJornada(j))}. ${estadoJornada(j) === 'Jugada' ? 'Jornada terminada.' : estadoJornada(j) === 'En juego' ? `${jugados(j)} de ${j.partidos.length} partidos jugados.` : 'Por jugar.'}</p>
                </div>
${tablaFantasy(j.numero)}
                <div class="partidos-jornada" aria-label="Partidos de la jornada ${j.numero}">
${filas}
                </div>
                <script defer src="../js/jornada.js"></script>
                <section class="jornada__fuera" aria-labelledby="titulo-fuera">
                    <h3 id="titulo-fuera">${esProxima ? 'PARA ALINEAR' : 'PARA REPASAR'}</h3>
                    <ul class="jornada__enlaces">
${fuera}
                    </ul>
                    <p class="jornada__fuente">Partidos y resultados de laliga.com${actualizadoPartidos ? `, actualizados el ${esc(actualizadoPartidos)}` : ''}. Los enlaces llevan a webs externas.</p>
                </section>
            </div>
        </section>`;
  return paginaBase({ titulo: `Jornada ${j.numero} | El Diario Norteño`, descripcion: `Partidos y resultados de la jornada ${j.numero} de LaLiga EA Sports.`, ruta: `jornadas/jornada-${j.numero}.html`, contenido });
}

function paginaJornadasIndice() {
  const filas = [...jornadasDatos]
    .reverse()
    .map((j) => {
      const proxima = j.numero === proximaNumero;
      const pasada = !proxima && estadoJornada(j) === 'Jugada';
      return `                    <li class="jornadas__item${proxima ? ' jornadas__item--proxima' : ''}${pasada ? ' jornadas__item--pasada' : ''}">
                        <a href="jornada-${j.numero}.html"><span class="jornadas__numero">JORNADA ${j.numero}</span><span class="jornadas__fechas">${esc(rangoJornada(j))}</span><span class="jornadas__estado">${proxima ? 'Próxima' : estadoJornada(j)}</span>${LIVE(j.numero, estadoJornada(j) === 'En juego')}</a>
                    </li>`;
    })
    .join('\n');
  const contenido = `        <section class="jornadas" aria-labelledby="titulo-jornadas">
            <div class="container">
                <div class="jornadas__cabeza">
                    <h2 id="titulo-jornadas">JORNADAS</h2>
                    <p class="lead">Partidos, resultados y enlaces para alinear de cada jornada de LaLiga EA Sports.</p>
                </div>
                <ul class="jornadas__lista">
${filas}
                </ul>
                <p class="jornada__fuente">Datos de laliga.com${actualizadoPartidos ? `, actualizados el ${esc(actualizadoPartidos)}` : ''}.</p>
            </div>
        </section>`;
  return paginaBase({ titulo: 'Jornadas | El Diario Norteño', descripcion: 'Partidos y resultados de cada jornada de LaLiga EA Sports.', ruta: 'jornadas/', contenido });
}

// ---------- jugadores estrella (data/clubes.json › estrella) ----------
// Una sola fuente para la ficha de cada club y para «ESTRELLAS DE LA TEMPORADA» del MUSEO
const FUENTE_ESTRELLAS = 'Puntos de temporada en Biwenger (media AS y SofaScore), según FútbolFantasy, consultado el 21/12/2026.';
function datosEstrella(c) {
  const e = c.estrella;
  if (!e) throw new Error(`data/clubes.json: el club ${c.id} no tiene "estrella"`);
  for (const k of ['jugador', 'lema', 'texto', 'imagen', 'alt']) if (!e[k]) throw new Error(`data/clubes.json: a la estrella de ${c.id} le falta "${k}"`);
  if (!Number.isInteger(e.puntos)) throw new Error(`data/clubes.json: los puntos de la estrella de ${c.id} tienen que ser un número entero`);
  if (!fs.existsSync(path.join(RAIZ, e.imagen))) throw new Error(`data/clubes.json: falta la viñeta ${e.imagen} (${c.id})`);
  return e;
}
async function estrellaFicha(c) {
  const e = datosEstrella(c);
  const { ancho, alto } = await medir(e.imagen);
  return `<section class="club-panel club-estrella"><h3>JUGADOR ESTRELLA</h3><figure><img id="jugador-vineta" src="../${escAttr(e.imagen)}" alt="${escAttr(e.alt)}" width="${ancho}" height="${alto}" loading="lazy" decoding="async"><figcaption><strong>${esc(e.jugador)}</strong><span>${esc(e.lema)}</span></figcaption></figure><p class="club-estrella__texto">${esc(e.texto)}</p><p class="club-estrella__puntos"><strong>${e.puntos}</strong> puntos esta temporada</p><small>${esc(FUENTE_ESTRELLAS)}</small></section>`;
}
async function seccionEstrellasMuseo() {
  const tarjetas = [];
  for (const c of [...clubes].sort((a, b) => datosEstrella(b).puntos - datosEstrella(a).puntos)) {
    const e = datosEstrella(c);
    const { ancho, alto } = await medir(e.imagen);
    tarjetas.push(`            <li class="estrella">
                <a class="estrella__enlace" href="../clubes/${escAttr(c.id)}.html">
                    <img class="estrella__vineta" src="../${escAttr(e.imagen)}" alt="${escAttr(e.alt)}" width="${ancho}" height="${alto}" loading="lazy" decoding="async">
                    <span class="estrella__texto">
                        <strong class="estrella__jugador">${esc(e.jugador)}</strong>
                        <span class="estrella__lema">${esc(e.lema)}</span>
                        <span class="estrella__datos"><span class="estrella__puntos">${e.puntos} puntos</span><span class="estrella__club">${esc(c.nombre)}</span></span>
                    </span>
                </a>
            </li>`);
  }
  return `    <section class="museo__seccion museo__estrellas" id="estrellas" aria-labelledby="titulo-estrellas"><div class="container">
        <div class="museo__titulo"><h3 id="titulo-estrellas">ESTRELLAS DE LA TEMPORADA</h3><p>El jugador estrella de cada club en la temporada ${TEMPORADA}, de más a menos puntos. Cada tarjeta lleva a la ficha de su club.</p></div>
        <ul class="estrellas">
${tarjetas.join('\n')}
        </ul>
        <p class="estrellas__fuente">${esc(FUENTE_ESTRELLAS)}</p>
    </div></section>`;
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
    'ULTIMA-HORA': await seccionUltimaHora(),
    REALES: seccionReales(),
    CINTA: seccionCinta(),
    CLASIFICACION: seccionClasificacion(),
    'ORDEN-DEL-DIA': await seccionOrdenDelDia(),
    ACTUALIDAD: await seccionActualidad(),
    PIE: pie('raiz'),
  })
);
for (const c of clubes) {
  const rel = `clubes/${c.id}.html`;
  anotar(rel, inyectar(rel, { OG: ogDe(rel, rel), CABECERA: cabecera('sub', c.id), ESTRELLA: await estrellaFicha(c), PIE: pie('sub') }));
}
anotar('MUSEO/index.html', inyectar('MUSEO/index.html', { OG: ogDe('MUSEO/index.html', 'MUSEO/'), CABECERA: cabecera('museo'), ESTRELLAS: await seccionEstrellasMuseo(), PIE: pie('sub') }));
// El índice se pide con una huella de su contenido: tras publicar una edición nadie ve el índice viejo de la caché
const indiceTexto = JSON.stringify(indiceBusqueda(), null, 2) + '\n';
const versionIndice = createHash('sha1').update(indiceTexto).digest('hex').slice(0, 8);
anotar('hemeroteca/index.html', escribir('hemeroteca/index.html', await paginaHemeroteca()));
anotar('data/indice-busqueda.json', escribir('data/indice-busqueda.json', indiceTexto));
if (jornadasDatos.length) {
  anotar('jornadas/index.html', escribir('jornadas/index.html', paginaJornadasIndice()));
  jornadasDatos.forEach((j, i) => anotar(`jornadas/jornada-${j.numero}.html`, escribir(`jornadas/jornada-${j.numero}.html`, paginaJornada(j, i))));
}

console.log(informe.join('\n'));
console.log(`Edición Nº ${edicion.numero}, jornada ${edicion.jornada}. ${noticias.length} noticias, ${(reales.items || []).length} reales.`);

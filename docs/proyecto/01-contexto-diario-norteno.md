# EL DIARIO NORTEÑO · Contexto del proyecto

Actualizado el 13/12/2026, tras revisar el repositorio y la web publicada. Sustituye al prompt maestro original de Elías (v1) y al prompt maestro v2: los dos siguen en el repositorio, en `docs/prompt-maestro.md`, como histórico.

## 1. Qué es
- **Nombre y eslogan:** EL DIARIO NORTEÑO, "EL PERIÓDICO OFICIAL DE LA LIGA".
- **Qué cuenta:** es el diario deportivo satírico de la Liga Norteña (Biwenger): fichajes, clausulazos, piques, estrategias, conversaciones del grupo de WhatsApp, clasificación e historia de la liga.
- **Responsables:** Eli (Elías) y Bichito (Adrián Presa). Los dos desarrollan, redactan y publican.
- **Público:** unos 10 participantes y algún aficionado, que entran casi siempre desde WhatsApp y con el móvil. El móvil es el diseño principal.
- **Tono:** prensa deportiva española, contundente, con humor serio-falso. Tiene que parecer un diario profesional, nunca un blog ni una plantilla.

## 2. Equipos
| # | Club | Presidente (apodo) | Página |
|---|---|---|---|
| 1 | ALVARO CAMUS | Kmus | clubes/alvaro-camus.html |
| 2 | REAL CALVITOS F.C. | Eli | clubes/real-calvitos-fc.html |
| 3 | BOTAFOGO FC | Flipao | clubes/botafogo-fc.html |
| 4 | KING B'CHITTO | El Bichito | clubes/king-bchitto.html |
| 5 | OSOS | Juanyi | clubes/osos.html |
| 6 | LOSRIZOSDEMICABESA | El Pelas | clubes/losrizosdemicabesa.html |
| 7 | RAJADORES DEL FÚTBOL | Ferrin | clubes/rajadores-del-futbol.html |
| 8 | KING IN THE NORTH | Coque | clubes/king-in-the-north.html |
| 9 | SEVI BLINDERS | Sevi | clubes/sevi-blinders.html |
| 10 | FLORENTINO DIVERSIÓN | Ferro | clubes/florentino-diversion.html |

- El orden de la tabla es el del listado original de Elías; la clasificación real se toma siempre de `data/` o de Biwenger.
- Cris es aficionado y no participa en la liga.

## 3. Historial de versiones
| Versión | Rama o etiqueta | Fecha | Qué trae |
|---|---|---|---|
| v0.1 (Elías) | `main`, etiqueta `v0.1-elias` (commit 34fa367) | 29/11/2026 | Un único index.html escrito a mano, con style.css e imágenes .jfif |
| Maquetas (Adrián) | `rediseno` (último commit 0f319a2) | 30/11/2026 | CLAUDE.md, diagnóstico, contenido literal, imágenes .webp y tres maquetas con Hallmark (sport, newsprint, manifesto) más una comparativa |
| Rediseño 2 (Elías) | `rediseno-2` (último commit fcd61bd) | 12/12/2026 | Tema SPORT definitivo con los colores de marca; carrusel de escudos; menú CLUBES; 10 páginas de club (historia, jugador estrella ilustrado y palmarés); MUSEO (hall de la fama, salón de los récords, histórico con gráfico interactivo y medallero, con datos de una Google Sheet histórica); escudo de la liga como favicon y escudo flotante |

## 4. Estado técnico de `rediseno-2` (comprobado el 13/12/2026)
**Estructura**
```
index.html            portada escrita a mano (410 líneas)
css/style.css         tokens en :root, con la marca roja sobre el tema Sport
clubes/*.html         10 fichas de club + clubes.css
MUSEO/                index.html, estilos.css, museo.js, datos.js (datos históricos)
assets/img/           cabeceras/, noticias/ (.webp y versiones -og), escudos/ (10), identidad/escudo-liga-nortena.svg, jugadores/
docs/                 contenido-v0.1.md, diagnostico.md, mapa-imagenes.md, prompt-maestro.md
scripts/              optimizar-imagenes.mjs, encuadres-og.json
.hallmark/log.json    registro de ejecuciones de Hallmark
CLAUDE.md, package.json (sharp)
```

**Orden actual de la portada:** cabecera, menú, carrusel de escudos, noticia destacada, última hora, clasificación (jornada 14), en el orden del día (2 noticias), actualidad, crónicas y pie.

**Menú actual:** INICIO, ACTUALIDAD, CLASIFICACIÓN, CLUBES (desplegable) y MUSEO. No sigue el orden de la página. La cabecera y el menú están copiados a mano en 12 archivos (index, 10 clubes y MUSEO).

**Problemas detectados**
- **Fotos de los jugadores estrella:** se guardan como PNG en base64, partidas en archivos `.js` de unos 2 MB cada uno (40 MB en total). Cada página de club descarga entre 4 y 6 MB. Es el principal problema de rendimiento en móvil.
- **Logo:** la cabecera usa texto en Saira Condensed, no el logo de la portada Nº1.
- **Contenido:** sigue escrito a mano en el HTML. Todavía no existen `data/`, la hemeroteca ni las páginas individuales de noticia.
- **Reglas fijas de Hallmark (Floor) que se incumplen en las páginas de club:** antetítulos en mayúsculas espaciadas ("01 / TRAYECTORIA"), un emoji como icono (🐾) y textos unidos con punto medio. Están pendientes de una auditoría.

**Publicación (deducción, falta confirmarlo en Settings > Pages):** `main` sigue en la v0.1, pero la web publicada ya muestra CLUBES y MUSEO. Por tanto, GitHub Pages está publicando desde la rama `rediseno-2`, no desde `main`. Ver el documento 02.

## 5. Identidad visual vigente
- **Tema base:** Sport (Hallmark), elegido por los dos entre las 3 maquetas.
- **Colores de marca:** rojo #c90016 (oscuro #a90012), amarillo #ffd900 solo para destacar, papel #f7f5ef, negro y blanco.
- **Tipografías actuales:** Saira Condensed 800 para los titulares y Albert Sans para el texto.
- **Logo oficial desde la v0.3:** el de la portada Nº1 ("EL DIARIO NORTEÑO" en rojo, con serifas gruesas de diario deportivo, y debajo "EL PERIÓDICO OFICIAL DE LA LIGA" entre filetes). Va en todos los sitios donde aparezca el nombre del diario. Referencia: `logo-referencia-portada-001.png`.
- **Escudo de la liga:** `assets/img/identidad/escudo-liga-nortena.svg`, que se usa como favicon y como escudo flotante.
- **Inspiración funcional:** jornadaperfecta.com y futbolfantasy.com (distribución de noticias, hemeroteca, banner de actualidad, contadores). Se toma el patrón, nunca su maquetación, sus textos ni su marca.

## 6. Decisiones confirmadas
- Tema Sport con la marca roja (los dos).
- Se trabaja sobre la última versión de Elías y siempre en ramas nuevas. Sus versiones no se reescriben.
- El repositorio de GitHub es compartido. Drive solo guarda material.
- La web es estática en GitHub Pages y tiene noindex.
- La edición semanal se hace a partir de una nota de voz o un brief corto, con las skills de Elías.
- Estructura de la portada (13/12/2026):
  - PORTADA: noticia principal, siempre generada con IA según el formato de la Nº1.
  - EN EL ORDEN DEL DÍA: las 2 o 3 noticias más importantes o recientes.
  - ACTUALIDAD: noticias de menos peso o de jugadores más desconectados.
  - Lo que sale de portada pasa a la HEMEROTECA.
- Menú en el orden real de la página: INICIO > CLASIFICACIÓN > ACTUALIDAD > CLUBES > MUSEO. La cabecera, hasta el carrusel de clubes incluido, se repite en todas las páginas.

## 7. Pendientes de Elías
- Confirmar desde qué rama publica GitHub Pages y aceptar el modelo de publicación del documento 02.
- Formato de datos que escriben sus 3 skills (ver el documento 05). Tiene que ser el mismo que lee la web.
- Apodos o nombres reales en los textos antiguos (la v0.1 lleva nombres y apellidos).
- Consentimiento de los 10 para las imágenes con IA a partir de selfies.
- Periodicidad de publicación.

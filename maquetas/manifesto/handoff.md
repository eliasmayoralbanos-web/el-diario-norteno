# Maqueta manifesto · handoff

- Rediseño completo con Hallmark (tema Manifesto, por petición, línea tabloide contundente) sobre `maquetas/manifesto/index.html`.
- Base: copia de la v0.1 con las imágenes en webp (commit `9eeeca5`).
- No se ha tocado `index.html`, `css/` ni `assets/` de la raíz. Solo cambian `maquetas/manifesto/` y `.hallmark/log.json`.

## Resumen

| | |
| --- | --- |
| **Rediseño** | completo, 1 página |
| **Antes** | 61 FAIL (Floor), 69 REFLEX, 6 WARN |
| **Después** | 0 FAIL, 0 REFLEX abiertos, 4 dispensados (23, 55b, 44c, 77), F1 respondido |
| **Se conserva** | 3/3 enlaces, 15/15 encabezados, las 7 imágenes de la v0.1 y todo el texto de `docs/contenido-v0.1.md` |
| **Cambia** | sistema (tokens del tema Manifesto con los colores de marca, Anton + Public Sans) y composición (cabecera roja, portada cartel, Última hora, En el orden del día, clasificación en papel, Actualidad en filas, crónicas, pie) |
| **Se quita** | el enlace `#` de «LEER NOTICIA COMPLETA» (pasa a ser un desplegable) y los 5 emojis de la tabla |
| **Capturas** | `capturas/manifesto-home-desktop.png` (1440 px) y `capturas/manifesto-home-phone.png` (390 px), página entera; también en Drive, en `04. IMAGENES Y DISEÑO/maquetas/manifesto/` |
| **Comparativa** | `capturas/compare.html` (antes y después; las imágenes, en `capturas/compare/`) |

## Decisiones (bloque Picks)

- **Forma:** primera plana de tabloide. El sorteo `1d6c6b` daba Feature Stack con portada Poster, menú en píldora flotante y pie colofón. Lo he cambiado todo porque el encargo pedía una portada de tabloide con cabecera de periódico.
- **Tema:** Manifesto, por petición. Fondo casi negro cálido, tinta blanco roto, Anton en mayúsculas y Public Sans para el texto, esquinas rectas, sin sombras.
- **Colores de marca:**
  - El rojo #c90016 es el rojo de combate del tema (y #a90012 el oscuro). Va en la cabecera, el botón principal, el 14 de la jornada, los puestos del podio y la raya del farolillo.
  - Para texto y anillo de foco sobre el fondo negro, el rojo de marca se aclara un paso, a #e01a2b, porque #c90016 sobre negro se queda en 2,99:1 y no llega al mínimo de 3:1.
  - El amarillo #ffd900 solo marca los puntos del líder.
  - El papel #f7f5ef es el inserto claro de la clasificación.
- **Cabecera (mancheta roja):** EL DIARIO NORTEÑO en Anton blanco roto sobre un campo rojo de marca, como la cabecera roja de un tabloide. Encima, la fila de edición: Edición digital, Lunes, 30 de noviembre de 2026, Nº 1, Jornada 14 y Temporada 2026/2027, separados por filetes y sin puntos medios. Debajo va el eslogan y, tras ella, el menú en una barra oscura con una barra de tinta.
- **Firma (cambio respecto a tu sugerencia):** el titular EL COMIENZO DE ALGO BONITO a tamaño cartel, en tres líneas fijas, junto a la portada 001 a sangre. **No lo he puesto encima de la foto.** La portada 001 es una portada impresa: arriba lleva su propia cabecera y menú, abajo su propio titular, y la franja limpia del centro está llena de borde a borde con las dos caras y el apretón de manos. Cualquier titular encima tapaba una cara o el apretón. Por eso el titular va al lado (escritorio) o debajo (móvil), y la foto sangra por el borde derecho en escritorio y de borde a borde en móvil.
- **Portada:** la foto se recorta solo con CSS (`.foto--portada`) al apretón de manos, sin la cabecera, el texto en cursiva ni el titular impresos, para que no se repitan. El archivo no cambia. A 390 px, la primera pantalla muestra la cabecera, el menú, la foto, el titular, la entradilla y el botón. A 1280 x 800 también cabe todo.
- **Jerarquía:** principal con titular de cartel (unos 120 px a 1440). En el orden del día con dos piezas de foto grande y titular de 52 px (Kmus) y 31 px (Eli), en 7 y 5 columnas. Actualidad en filas bajo filetes, con miniatura cuadrada y titular de 39 px. Cada sección lleva una barra de tinta encima de su rótulo.
- **Clasificación:** pieza propia, como un inserto en papel claro sobre el pliego negro. A la izquierda van el rótulo, JORNADA con el 14 grande en rojo, LA LIGA NORTEÑA, el subtítulo y líder y farolillo. A la derecha va la tabla: el podio con el número en rojo, cerrado con una barra de tinta, el líder más grande con los puntos en amarillo y el farolillo en rojo oscuro bajo una raya roja. A 390 px la tabla cabe entera, sin desplazamiento horizontal.
- **Secciones:** Portada (principal) → Última hora → En el orden del día → Clasificación → Actualidad → Crónicas → Pie.
- **Material:** real: los textos de la v0.1, la tabla de la J14 y las 7 fotos, en el duotono del tema. Ausente: el texto de la noticia de Rajadores y Blinders, las crónicas y el número de edición confirmado. No se usan las fotos de Flipao, Juanyi, Coque ni Cris, ni ninguna foto de la biblioteca de Hallmark.
- **Barrido:** sloplint `--render --kept` con 0 FAIL y 0 REFLEX abiertos.
- **Revisión final:** la he hecho yo sobre las capturas, no en contexto limpio con un subagente. Corregí tres cosas: una línea clara en el borde de la foto principal, los filetes del podio y del farolillo (salían cortados bajo el nombre del equipo) y el rótulo de Actualidad, cuya barra de tinta no llegaba a todo el ancho.

## Frases cambiadas (antes → después)

`copy: verbatim`: ninguna frase se ha reescrito. Los cambios son de forma: un texto partido, un emoji quitado o un texto que pasa al desplegable.

| # | Dónde | Antes | Después | Motivo |
| --- | --- | --- | --- | --- |
| 1 | Clasificación, subtítulo | `CLASIFICACIÓN GENERAL · TEMPORADA 2026/27` | `CLASIFICACIÓN GENERAL` / `TEMPORADA 2026/27`, en dos líneas | CLAUDE.md: reescribir los puntos medios (gate 63) |
| 2 | Tabla, posición 1 | `🥇 1` | `1` (número en rojo, número y nombre más grandes, puntos sobre amarillo) | CLAUDE.md: podio con tipografía y color (gate 30a) |
| 3 | Tabla, posición 2 | `🥈 2` | `2` (número en rojo) | ídem |
| 4 | Tabla, posición 3 | `🥉 3` | `3` (número en rojo; barra de tinta bajo la fila: cierra el podio) | ídem |
| 5 | Pie de la tabla | `🔴 LÍDER: ALVARO CAMUS` | `LÍDER: ALVARO CAMUS` | ídem (gates 30a y 63) |
| 6 | Pie de la tabla | `⚫ FAROLILLO ROJO: FLORENTINO DIVERSIÓN` | `FAROLILLO ROJO: FLORENTINO DIVERSIÓN` (en rojo oscuro) | ídem |
| 7 | Noticia destacada | Párrafo completo bajo el titular | Entradilla: `Un periódico del norte para todos.` En el desplegable: `Imparcial, y si mentiras. La realidad de la LIGA NORTEÑA cruda.` | CLAUDE.md: la portada muestra titular y entradilla. La errata «y si mentiras» se mantiene (diagnóstico 2.5) |
| 8 | Noticia destacada | Enlace `LEER NOTICIA COMPLETA` → `#` | Desplegable `<details>` con el mismo texto en el `<summary>` (sin JavaScript) | Petición del prompt |
| 9 | Noticia destacada, titular | `EL COMIENZO DE ALGO BONITO` en una línea | El mismo texto en tres líneas fijas: `EL COMIENZO` / `DE ALGO` / `BONITO` | Titular de cartel: cada línea en su propio elemento para que no se parta mal |
| 10 | Kmus | Texto completo en la portada | Entradilla: `Álvaro Camus atraviesa un momento espectacular.` El resto, en el desplegable | Entradilla provisional = primera frase (diagnóstico 2.14) |
| 11 | Eli | ídem | Entradilla: `CALVITOS FC atraviesa días de tensión después de sufrir numerosos clausulazos sobre sus jugadores.` | ídem |
| 12 | Bichito | ídem | Entradilla: `Adrián Presa, presidente de KING B'CHITTO, protagoniza uno de los movimientos más destacados del mercado con la incorporación de Pedri.` | ídem |
| 13 | El Pelas | ídem | Entradilla: `Pablo Angulo está protagonizando una de las grandes remontadas de la temporada.` | ídem |
| 14 | Sevi | ídem | Entradilla: `Sergio Calvo no atraviesa su mejor momento.` | ídem |
| 15 | Ferro | ídem | Entradilla: `La temporada se complica para Borja Velasco.` | ídem |
| 16 | Kmus y Eli, texto completo | Dos párrafos dentro de un solo `<p>` (se veían como uno) | Dos `<p>` en el desplegable | Se leen como en el original de Elías |
| 17 | Rótulo «NOTICIA DESTACADA» | Encabezado visible sobre la noticia | Sigue siendo el `h2` de la sección, pero solo para lectores de pantalla | Visible era un antetítulo (gate 54); la posición en portada ya lo dice |
| 18 | Etiqueta de jornada | `JORNADA 14` en una pastilla negra | `JORNADA` y el `14` en grande, en rojo (mismo texto) | Rótulo como pieza tipográfica, no como antetítulo |

## Textos añadidos (no estaban en la v0.1)

| Texto | Dónde | Fuente |
| --- | --- | --- |
| `Lunes, 30 de noviembre de 2026` | fila de edición (`<time datetime="2026-11-30">`) | petición del prompt (fecha = hoy). Es lunes de verdad |
| `Nº 1` | fila de edición | petición del prompt (número de edición); se deduce de «Primera portada». **Pendiente de confirmar** |
| `Jornada 14` | fila de edición | petición del prompt; es la jornada de la tabla |
| `Kmus, líder de la Liga Norteña.` | pie de foto | la tabla y la noticia de Kmus |
| `Eli, presidente de CALVITOS FC.` | pie de foto | la noticia de Eli («el presidente calvitista») |
| `Diario satírico entre amigos. Las imágenes están generadas con IA.` | pie | CLAUDE.md (aviso fijo) |
| `Clasificación general de la Liga Norteña tras la jornada 14` | `<caption>` de la tabla, solo para lectores de pantalla | accesibilidad |
| `Saltar al contenido` | enlace de salto, visible solo con el teclado | accesibilidad |
| `<meta name="robots" content="noindex, nofollow">` | `<head>` | CLAUDE.md (privacidad) |
| `LEER NOTICIA COMPLETA` en 6 noticias más | desplegables | petición del prompt |

## Otros cambios

- **Orden:** Última hora pasa de estar encima de la noticia destacada a estar debajo. Así, en móvil, el titular y la foto principal salen en la primera pantalla. La clasificación sube por delante de Actualidad.
- **Desplegables:** «Leer noticia completa» es un `<details>`/`<summary>` sin JavaScript. Cuando cada noticia tenga su página (v0.2, `generar.mjs`), el `<summary>` se cambia por un enlace a esa página.
- **Encuadres:** la foto principal se recorta con `left`, `top` y `width` en `.foto--portada .foto__marco > img`. Para verla entera, basta con quitar esa regla y la del `aspect-ratio`. En el resto de fotos el encuadre va en `--pos` (como en newsprint). En Kmus queda fuera el rótulo impreso «KMUS IMPONE SU LEY», que ya es el titular.
- **Imágenes:** usan las rutas webp con `width` y `height`. La principal lleva `fetchpriority="high"` y el resto `loading="lazy"`. Todas van en el duotono del tema (blanco roto sobre negro). Son las fotos originales; solo cambia cómo se pintan.
- **Pies de foto:** solo en «En el orden del día». En Actualidad el titular de al lado ya nombra a la persona.
- **Clasificación:** los nombres de equipo pasan de `<td>` a `<th scope="row">`, para que los lectores de pantalla lean bien cada fila.
- **Movimiento:** el titular de la portada sube una vez al cargar (`clip-path`); con «reducir movimiento» aparece quieto. Sin JavaScript se ve todo.
- **Archivos:** `css/tokens.css` (tokens del tema con los colores de marca), `css/base.css` (reglas base) y `css/style.css` (la página). Ningún color ni tipografía fuera de los tokens.

## Pendiente para Eli y Bichito

- Confirmar el número de edición (`Nº 1`).
- El texto de la noticia de Rajadores y Blinders que solo aparece dentro de la imagen de portada.
- Las crónicas de la jornada: la sección muestra la frase de la v0.1 hasta que haya una.
- Lo que más mejoraría esta portada: una foto principal limpia (sin texto impreso) de 1600 px de ancho o más. Así el titular podría ir encima, como en un tabloide.

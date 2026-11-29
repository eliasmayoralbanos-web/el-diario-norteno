# Maqueta newsprint · handoff

- Rediseño completo con Hallmark (tema Newsprint, por petición), sobre `maquetas/newsprint/index.html`.
- Base: copia de la v0.1 con las imágenes en webp (commit `9eeeca5`).
- No se ha tocado `index.html`, `css/` ni `assets/` de la raíz. Solo cambian `maquetas/newsprint/` y `.hallmark/log.json`.

## Resumen

| | |
| --- | --- |
| **Rediseño** | completo, 1 página |
| **Antes** | 61 FAIL (Floor) · 69 REFLEX · 6 WARN |
| **Después** | 0 FAIL · 0 REFLEX abiertos · 3 dispensados (23, 44c, 77) · F1 respondido |
| **Se conserva** | 3/3 enlaces, 15/15 encabezados, las 7 imágenes de la v0.1 y todo el texto de `docs/contenido-v0.1.md` |
| **Cambia** | sistema (tokens, Zilla Slab + Spectral, cifras en Libre Franklin) y composición (mancheta, primera plana, columna, clasificación, actualidad, crónicas, pie) |
| **Se quita** | el enlace `#` de «LEER NOTICIA COMPLETA» (pasa a ser un desplegable) y los 5 emojis de la tabla |
| **Capturas** | `capturas/newsprint-home-desktop.png` (1440 px) y `capturas/newsprint-home-phone.png` (390 px), página entera; también en Drive, en `04. IMAGENES Y DISEÑO/maquetas/newsprint/` |
| **Comparativa** | `capturas/compare.html` (antes y después; las imágenes, en `capturas/compare/`) |

## Decisiones (bloque Picks)

- **Forma:** primera plana de diario. El sorteo `de3ab5` daba Narrative Workflow con portada Poster, barra al borde y pie colofón. Lo he cambiado todo porque el encargo pedía una primera plana clásica con mancheta.
- **Tema:** Newsprint, por petición. El rojo #c90016 (oscuro #a90012) sustituye al ladrillo del tema. Va en la mancheta, el 14 de la jornada, los puestos del podio, la fila del farolillo y la marca del menú. El amarillo #ffd900 solo marca los puntos del líder. El papel #f7f5ef sustituye al papel del tema. Las fotos van en blanco y negro.
- **Mancheta (firma):** EL DIARIO NORTEÑO a todo el ancho en rojo, entre dobles rayas. Encima va la fila de edición: Edición digital, fecha, Nº 1, Jornada 14 y Temporada 2026/2027. Debajo, el eslogan y el menú. El material la sostiene: es el nombre del diario, así que me quedo con tu sugerencia.
- **Primera plana:** la noticia principal ocupa dos tercios del ancho. Lleva el titular en grande, la entradilla con el botón del desplegable y una foto ancha. Debajo va Última hora tras una doble raya. El tercio derecho es «En el orden del día», separado por un filete. Ahí van dos piezas con foto, pie y titular un paso menor que el principal.
- **Clasificación:** es una pieza propia en banda de papel gris entre dobles rayas. A la izquierda, el rótulo, la JORNADA con el 14 en grande, LA LIGA NORTEÑA, el subtítulo y líder y farolillo. A la derecha, la tabla en filas con filetes y los puntos en cifras tabulares. El podio lleva el número en rojo y el nombre más grande, cerrado con doble raya. El líder lleva los puntos sobre amarillo. El farolillo va en rojo oscuro bajo una raya roja.
- **Actualidad:** cuatro columnas separadas por filetes, con la foto 4:5, el titular, la entradilla y el desplegable. Es un paso por debajo de «En el orden del día».
- **Móvil (diario de bolsillo):** va en una sola columna. A 390 px, la primera pantalla muestra la mancheta, el titular principal, la entradilla, el botón y la foto completa. Actualidad pasa a filas con una miniatura cuadrada junto al titular. La tabla cabe sin desplazamiento horizontal.
- **Secciones:** Primera plana (principal + Última hora | En el orden del día) → Clasificación → Actualidad → Crónicas → Pie.
- **Material:** real: los textos de la v0.1, la tabla de la J14 y las 7 fotos. Ausente: el texto de la noticia de Rajadores y Blinders, las crónicas y la fecha confirmada de la edición.
- **Barrido:** sloplint `--render --kept` con 0 FAIL y 0 REFLEX abiertos.
- **Revisión final:** la he hecho yo sobre las capturas, no en contexto limpio con un subagente. Corregí tres cosas: el eslogan descentrado, «CLASIFICACIÓN» partido a mitad de palabra y el encuadre de la foto principal, que dejaba ver la barra del menú impreso o cortaba el texto incrustado.

## Frases cambiadas (antes → después)

`copy: verbatim`: ninguna frase se ha reescrito. Los cambios son de forma: un texto partido, un emoji quitado o un texto que pasa al desplegable.

| # | Dónde | Antes | Después | Motivo |
| --- | --- | --- | --- | --- |
| 1 | Clasificación, subtítulo | `CLASIFICACIÓN GENERAL · TEMPORADA 2026/27` | `CLASIFICACIÓN GENERAL` / `TEMPORADA 2026/27`, en dos líneas | CLAUDE.md: reescribir los puntos medios (gate 63) |
| 2 | Tabla, posición 1 | `🥇 1` | `1` (número en rojo, nombre más grande, puntos sobre amarillo) | CLAUDE.md: podio con tipografía y color (gate 30a) |
| 3 | Tabla, posición 2 | `🥈 2` | `2` (número en rojo) | ídem |
| 4 | Tabla, posición 3 | `🥉 3` | `3` (número en rojo; doble raya bajo la fila: cierra el podio) | ídem |
| 5 | Pie de la tabla | `🔴 LÍDER: ALVARO CAMUS` | `LÍDER: ALVARO CAMUS` | ídem (gates 30a y 63) |
| 6 | Pie de la tabla | `⚫ FAROLILLO ROJO: FLORENTINO DIVERSIÓN` | `FAROLILLO ROJO: FLORENTINO DIVERSIÓN` (en rojo oscuro) | ídem |
| 7 | Noticia destacada | Párrafo completo bajo el titular | Entradilla: `Un periódico del norte para todos.` En el desplegable: `Imparcial, y si mentiras. La realidad de la LIGA NORTEÑA cruda.` | CLAUDE.md: la portada muestra titular y entradilla. La errata «y si mentiras» se mantiene (diagnóstico 2.5) |
| 8 | Noticia destacada | Enlace `LEER NOTICIA COMPLETA` → `#` | Desplegable `<details>` con el mismo texto en el `<summary>` (sin JavaScript) | Petición del prompt |
| 9 | Kmus | Texto completo en la portada | Entradilla: `Álvaro Camus atraviesa un momento espectacular.` El resto, en el desplegable | Entradilla provisional = primera frase (diagnóstico 2.14) |
| 10 | Eli | ídem | Entradilla: `CALVITOS FC atraviesa días de tensión después de sufrir numerosos clausulazos sobre sus jugadores.` | ídem |
| 11 | Bichito | ídem | Entradilla: `Adrián Presa, presidente de KING B'CHITTO, protagoniza uno de los movimientos más destacados del mercado con la incorporación de Pedri.` | ídem |
| 12 | El Pelas | ídem | Entradilla: `Pablo Angulo está protagonizando una de las grandes remontadas de la temporada.` | ídem |
| 13 | Sevi | ídem | Entradilla: `Sergio Calvo no atraviesa su mejor momento.` | ídem |
| 14 | Ferro | ídem | Entradilla: `La temporada se complica para Borja Velasco.` | ídem |
| 15 | Kmus y Eli, texto completo | Dos párrafos dentro de un solo `<p>` (se veían como uno) | Dos `<p>` en el desplegable | Se leen como en el original de Elías |
| 16 | Rótulo «NOTICIA DESTACADA» | Encabezado visible sobre la noticia | Sigue siendo el `h2` de la sección, pero solo para lectores de pantalla | Visible era un antetítulo (gate 54); la posición en portada ya lo dice |
| 17 | Etiqueta de jornada | `JORNADA 14` en una pastilla negra | `JORNADA` y el `14` en grande, en rojo (mismo texto) | Rótulo como pieza tipográfica, no como antetítulo |

## Textos añadidos (no estaban en la v0.1)

| Texto | Dónde | Fuente |
| --- | --- | --- |
| `17 de noviembre de 2026` | mancheta (`<time datetime="2026-11-17">`) | la imagen de portada. **Pendiente de confirmar (diagnóstico 2.9):** la portada dice «LUNES», pero el 17-11-2026 es martes, así que he quitado el día de la semana |
| `Nº 1` | mancheta | petición del prompt (número de edición); se deduce de «Primera portada» |
| `Jornada 14` | mancheta | petición del prompt; es la jornada de la tabla |
| `Eli y Bichito, autores de El Diario Norteño.` | pie de la foto principal | CLAUDE.md («hecho por Eli y Bichito») |
| `Kmus, líder de la Liga Norteña.` | pie de foto | la tabla y la noticia de Kmus |
| `Eli, presidente de CALVITOS FC.` | pie de foto | la noticia de Eli («el presidente calvitista») |
| `Diario satírico entre amigos. Las imágenes están generadas con IA.` | pie | CLAUDE.md (aviso fijo) |
| `Clasificación general de la Liga Norteña tras la jornada 14` | `<caption>` de la tabla, solo para lectores de pantalla | accesibilidad |
| `Saltar al contenido` | enlace de salto, visible solo con el teclado | accesibilidad |
| `<meta name="robots" content="noindex, nofollow">` | `<head>` | CLAUDE.md (privacidad) |
| `LEER NOTICIA COMPLETA` en 6 noticias más | desplegables | petición del prompt |

## Otros cambios

- **Orden:** Última hora pasa de estar encima de la noticia destacada a estar debajo. Así, en móvil, el titular y la foto principal salen en la primera pantalla. La clasificación sube por delante de Actualidad.
- **Encuadres:** la foto principal es la portada impresa (PNG vertical con texto). En la maqueta se recorta en ancho, solo con CSS (`object-position` y `scale`), para quedarse con Eli y Bichito dándose la mano. Así no se repiten en la primera pantalla la mancheta y el titular impresos. El archivo no cambia. Para verla entera, basta con quitar las dos reglas de `.foto--principal`. En «En el orden del día» y en Actualidad las fotos también se recortan (4:3 y 4:5), con el sujeto encuadrado. En Kmus queda fuera el rótulo impreso «KMUS IMPONE SU LEY», que ya es el titular.
- **Imágenes:** usan las rutas webp con `width` y `height`. La principal lleva `fetchpriority="high"` y el resto `loading="lazy"`. Todas van en blanco y negro (`filter: grayscale`), como pide el tema.
- **Pies de foto:** los llevan la principal y las dos de «En el orden del día». En Actualidad no hay pie, porque el titular de al lado ya nombra a la persona. El tema pide pie en todas, así que lo anoto como excepción.
- **Clasificación:** los nombres de equipo pasan de `<td>` a `<th scope="row">`, para que los lectores de pantalla lean bien cada fila.
- **Textos alternativos:** he reescrito tres porque CLAUDE.md exige un alt descriptivo:
  - Principal: «Primera portada de El Diario Norteño» → «Primera portada de El Diario Norteño: Eli y Bichito, de traje, se dan la mano en un estadio».
  - Kmus: «Imagen de la segunda noticia» → «Kmus, de traje, apoya el puño sobre la mesa de un despacho con el escudo del club detrás».
  - Eli: «Imagen de la tercera noticia» → «Eli, con gafas y los ojos llorosos en un sofá, sostiene un cartel: CALVITOS FC EN PIE DE GUERRA: ELI NO OLVIDA LOS CLAUSULAZOS».
  - Los otros cuatro se conservan literales. Conviene que Elías los revise.
- **Fuentes:** Zilla Slab 700 para titulares, Spectral 400/500 para el texto y Libre Franklin 500 solo para los puntos de la tabla. Se cargan desde Google Fonts.

## Dispensas y respuestas (en la cabecera de `css/style.css`)

- **23 (color de acento):** el rojo ocupa cerca del 13 % de la primera pantalla a 1280 px por la mancheta, que es la marca del diario.
- **44c (altura de la portada):** la herramienta mide como portada la mancheta y el menú; la noticia principal llena la primera pantalla justo debajo.
- **77 (sección fina):** Crónicas tiene una sola frase literal y espera su primera crónica.
- **F1 (comillas rectas):** KING B'CHITTO es el nombre del equipo.
- **Aviso de palabras:** la herramienta avisa de que la página muestra 351 palabras frente a 673. Lo descarto: todo el texto sigue en el HTML, pero dentro de desplegables cerrados.

## Material que mejoraría la página

1. **El texto completo de «CONTINÚAN LAS TENSIONES ENTRE RAJADORES Y BLINDERS»** (diagnóstico 2.1). Daría a Última hora una noticia de verdad.
2. **La fecha real de la edición** (diagnóstico 2.9), para la mancheta.
3. **Una foto horizontal de Eli y Bichito sin texto incrustado** (1600 px de ancho o más). Sustituiría al recorte de la portada impresa.
4. Entradillas escritas por vosotros, en lugar de usar la primera frase de cada texto.

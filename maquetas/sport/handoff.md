# Maqueta sport · handoff

- Rediseño completo con Hallmark (tema Sport, por petición), sobre `maquetas/sport/index.html`.
- Base: copia de la v0.1 con las imágenes en webp (commit `9eeeca5`).
- No se ha tocado `index.html`, `css/` ni `assets/` de la raíz.

## Resumen

| | |
| --- | --- |
| **Rediseño** | completo, 1 página |
| **Antes** | 61 FAIL (Floor) · 69 REFLEX · 6 WARN |
| **Después** | 0 FAIL · 0 REFLEX abiertos · 3 dispensados (23, 44c, 77) · F1 respondido |
| **Se conserva** | 3/3 enlaces, 15/15 encabezados, las 7 imágenes de la v0.1 y todo el texto de `docs/contenido-v0.1.md` |
| **Cambia** | sistema (tokens, tipografía Saira Condensed + Albert Sans) y composición (cabecera, portada, marcador, orden del día, actualidad, crónicas, pie) |
| **Se quita** | el enlace `#` de «LEER NOTICIA COMPLETA» (pasa a ser un desplegable) y los 5 emojis de la tabla |
| **Capturas** | `capturas/sport-home-desktop.png` (1440 px) y `capturas/sport-home-phone.png` (390 px), página entera; también en Drive, en `04. IMAGENES Y DISEÑO/maquetas/sport/` |
| **Comparativa** | `capturas/compare.html` (antes y después; las imágenes, en `capturas/compare/`) |

## Decisiones (bloque Picks)

- **Forma:** portada de diario. El sorteo `cd6670` daba Feature Stack, pero lo he cambiado porque el material es una portada de periódico, no una ficha de producto.
- **Tema:** Sport, por petición. La marca sustituye al acento volt: el rojo #c90016 va en el nombre, la regla del menú y el farolillo; el amarillo #ffd900, en el líder y el número de jornada. El papel #f7f5ef sustituye al papel frío del tema. Las fotos van en color y no en el duotono del tema, porque son vuestras imágenes y llevan rótulos propios.
- **Cabecera:** fila de datos (edición, número, jornada y temporada), el nombre centrado en rojo y el eslogan. Debajo, el menú en barra negra con el subrayado rojo de la v0.1. El sorteo daba una píldora flotante; la he cambiado.
- **Portada:** el titular de la principal ocupa 7 columnas y la portada impresa 5. En móvil van el titular y la foto en la primera pantalla.
- **Firma:** la clasificación de la jornada 14 como marcador de estadio, en banda negra. El 14 va sobre amarillo, el líder sobre amarillo y el farolillo rojo sobre rojo, con una regla gruesa que cierra el podio.
- **Secciones:** Noticia destacada → Última hora (banda papel) → Clasificación (banda negra) → En el orden del día (dos piezas, la de Kmus dominante) → Actualidad (4 filas) → Crónicas → Pie.
- **Material:** real: los textos de la v0.1, la tabla de la J14 y las 7 fotos. Ausente: el texto de la noticia de Rajadores y Blinders, las crónicas y la fecha de la edición.
- **Barrido:** sloplint `--render` con 0 FAIL y 0 REFLEX abiertos.
- **Revisión final:** en contexto limpio. Dio 7 hallazgos y los 7 están resueltos: fotos completas sin recortar sus rótulos, texto de la portada centrado frente a la foto, portada dentro de la primera pantalla de 1440×900, Crónicas más compacta, cabecera del marcador repartida a lo alto de la tabla, fila de datos de 2×2 en móvil y alt descriptivo en dos imágenes. Queda una pega abierta: la foto principal es a su vez una portada impresa, así que el nombre y el titular aparecen dos veces en la primera pantalla.

## Frases cambiadas (antes → después)

`copy: verbatim`: ninguna frase se ha reescrito. Los cambios son de forma: un texto partido, un emoji quitado o un elemento que pasa a otro sitio.

| # | Dónde | Antes | Después | Motivo |
| --- | --- | --- | --- | --- |
| 1 | Clasificación, subtítulo | `CLASIFICACIÓN GENERAL · TEMPORADA 2026/27` | `CLASIFICACIÓN GENERAL` / `TEMPORADA 2026/27`, en dos líneas | CLAUDE.md: reescribir los puntos medios (gate 63) |
| 2 | Tabla, posición 1 | `🥇 1` | `1` (fila sobre amarillo) | CLAUDE.md: podio con tipografía y color (gate 30a) |
| 3 | Tabla, posición 2 | `🥈 2` | `2` | ídem |
| 4 | Tabla, posición 3 | `🥉 3` | `3` (regla gruesa bajo la fila: cierra el podio) | ídem |
| 5 | Pie de la tabla | `🔴 LÍDER: ALVARO CAMUS` | `LÍDER: ALVARO CAMUS` | ídem (gate 30a y 63: punto decorativo) |
| 6 | Pie de la tabla | `⚫ FAROLILLO ROJO: FLORENTINO DIVERSIÓN` | `FAROLILLO ROJO: FLORENTINO DIVERSIÓN` | ídem |
| 7 | Noticia destacada | Párrafo completo bajo el titular | Entradilla: `Un periódico del norte para todos.` En el desplegable: `Imparcial, y si mentiras. La realidad de la LIGA NORTEÑA cruda.` | CLAUDE.md: la portada muestra titular y entradilla. La errata «y si mentiras» se mantiene (diagnóstico 2.5) |
| 8 | Noticia destacada | Enlace `LEER NOTICIA COMPLETA` → `#` | Desplegable `<details>` con el mismo texto en el `<summary>` | Petición del prompt: sin JavaScript |
| 9 | Kmus | Texto completo en la portada | Entradilla: `Álvaro Camus atraviesa un momento espectacular.` El resto, en el desplegable | Entradilla provisional = primera frase (diagnóstico 2.14) |
| 10 | Eli | ídem | Entradilla: `CALVITOS FC atraviesa días de tensión después de sufrir numerosos clausulazos sobre sus jugadores.` | ídem |
| 11 | Bichito | ídem | Entradilla: `Adrián Presa, presidente de KING B'CHITTO, protagoniza uno de los movimientos más destacados del mercado con la incorporación de Pedri.` | ídem |
| 12 | El Pelas | ídem | Entradilla: `Pablo Angulo está protagonizando una de las grandes remontadas de la temporada.` | ídem |
| 13 | Sevi | ídem | Entradilla: `Sergio Calvo no atraviesa su mejor momento.` | ídem |
| 14 | Ferro | ídem | Entradilla: `La temporada se complica para Borja Velasco.` | ídem |
| 15 | Rótulo «NOTICIA DESTACADA» | Encabezado visible sobre la noticia | Sigue siendo el `h2` de la sección, pero solo para lectores de pantalla | Visible era un antetítulo (gate 54); la posición en portada ya lo dice |

## Textos añadidos (no estaban en la v0.1)

| Texto | Dónde | Fuente |
| --- | --- | --- |
| `Nº 1` | cabecera | petición del prompt (número de edición); se deduce de «Primera portada» |
| `Jornada 14` | cabecera | petición del prompt; es la jornada de la tabla |
| `Diario satírico entre amigos. Las imágenes están generadas con IA.` | pie | CLAUDE.md (aviso fijo) |
| `Clasificación general de la Liga Norteña tras la jornada 14` | `<caption>` de la tabla, solo para lectores de pantalla | accesibilidad |
| `<meta name="robots" content="noindex, nofollow">` | `<head>` | CLAUDE.md (privacidad) |
| `LEER NOTICIA COMPLETA` en 6 noticias más | desplegables | petición del prompt |

## Otros cambios

- **Orden:** Última hora pasa de estar encima de la noticia destacada a estar debajo, y la clasificación sube al tercer bloque, para que se vea pronto también en móvil.
- **Imágenes:** usan las rutas webp con `width` y `height` (sin saltos de maquetación). La portada lleva `fetchpriority="high"` y el resto `loading="lazy"`.
- **Clasificación:** los nombres de equipo pasan de `<td>` a `<th scope="row">`, para que los lectores de pantalla lean bien cada fila.
- **Textos alternativos:** dos se han reescrito porque CLAUDE.md exige alt descriptivo y los de la v0.1 estaban mal numerados:
  - Kmus: «Imagen de la segunda noticia» → «Kmus, de traje, apoya el puño sobre la mesa de un despacho con el escudo del club detrás; abajo, el rótulo KMUS IMPONE SU LEY».
  - Eli: «Imagen de la tercera noticia» → «Eli, con gafas y los ojos llorosos en un sofá, sostiene un cartel: CALVITOS FC EN PIE DE GUERRA: ELI NO OLVIDA LOS CLAUSULAZOS».
  - Los otros cinco se conservan literales. Conviene que Elías los revise.

## Dispensas y respuestas (en la cabecera de `css/style.css`)

- **23 (color de acento):** el rojo ocupa el 18 % de la primera pantalla por el nombre del diario, que es la marca.
- **44c (altura de la portada):** la herramienta mide como portada la cabecera y el menú; la noticia principal ocupa la primera pantalla justo debajo.
- **77 (secciones finas):** Última hora y Crónicas tienen una sola frase literal cada una, y Crónicas espera su primera crónica.
- **F1 (comillas rectas):** KING B'CHITTO es el nombre del equipo.
- **Aviso de palabras:** la herramienta avisa de que la página muestra 324 palabras frente a 673. Lo descarto: todo el texto está en el HTML, pero dentro de desplegables cerrados.

## Material que mejoraría la página

1. **El texto completo de «CONTINÚAN LAS TENSIONES ENTRE RAJADORES Y BLINDERS»** (diagnóstico 2.1). Daría a Última hora una noticia de verdad.
2. Entradillas escritas por vosotros, en lugar de usar la primera frase de cada texto.
3. Una foto horizontal de la portada (1600 px de ancho o más), para que la noticia principal no dependa de un PNG vertical con texto incrustado.

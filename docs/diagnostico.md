# Diagnóstico de la v0.1 de El Diario Norteño

- Fecha: 29-11-2026
- Base: etiqueta `v0.1-elias` (commit `34fa367`). Analizada desde la rama `rediseno`.
- Archivos analizados: `index.html`, `css/style.css` y `assets/img/`. No se ha modificado ningún archivo del sitio.
- Contenido literal: [contenido-v0.1.md](contenido-v0.1.md).
- Capturas de la auditoría (no se suben a git): `.hallmark/before/`. Hay capturas a 1280×800, 1440×900 y 1920×1080, y la página entera a 1440 y a 375 px.

---

## 1. Inventario literal

Está en [docs/contenido-v0.1.md](contenido-v0.1.md). Contiene, en el orden de la página: metadatos, cabecera, menú, última hora, noticia destacada, las 6 noticias, crónicas, la clasificación de la jornada 14 con sus puntos, el pie y los alt de todas las imágenes.

También incluye el texto que está **dentro de la imagen de portada**. No aparece en el HTML, pero es contenido de Elías y se perdería si cambiamos la imagen.

---

## 2. Discrepancias para validar con Elías

No se resuelve ninguna. Cada punto lleva la pregunta que hay que hacerle.

> Nota: los puntos 2.1 a 2.6 salen de comparar el prompt original de Elías con la web. Los demás los he encontrado revisando la web. El contraste completo con su prompt está en la sección 6, y su versión actualizada en [prompt-maestro.md](prompt-maestro.md).

| # | Discrepancia | Dónde | Pregunta para Elías |
| --- | --- | --- | --- |
| 2.1 | La noticia **«CONTINÚAN LAS TENSIONES ENTRE RAJADORES Y BLINDERS»** no está en el HTML. Solo aparece escrita dentro de la imagen de portada, sin tilde («CONTINUAN»), con la entradilla «El enfrentamiento entre ambos clanes vuelve a encender la liga» y la referencia «PÁG. 3». No tiene texto completo. | `assets/img/cabeceras/PORTADA 001…png` | ¿Tienes el texto completo de esta noticia? ¿Va en Última hora? |
| 2.2 | Las fotos **007 Flipao, 008 Juanyi, 009 Coque y 010 Cris** están en `assets/` pero ninguna noticia las usa. Flipao (BOTAFOGO FC), Juanyi (OSOS) y Coque (KING IN THE NORTH) no tienen noticia. | `assets/img/noticias/` | ¿Para qué noticias eran? ¿Hay textos pendientes? |
| 2.3 | **«LEER NOTICIA COMPLETA»** apunta a `#`, así que no lleva a ningún sitio. | `index.html:75` | ¿Existe un texto completo de «El comienzo de algo bonito»? |
| 2.4 | **CRÓNICAS** solo tiene un texto de relleno («Aquí publicaremos…») y no está en el menú. En cambio, el menú dibujado en la imagen de portada sí la incluye. | `index.html:35-37`, `:212-221` | ¿La quitamos hasta tener la primera crónica o la dejamos anunciada? |
| 2.5 | Posible errata: **«Imparcial, y si mentiras.»** Probablemente quería decir «y sin mentiras». | `index.html:72` | ¿Lo corregimos a «y sin mentiras»? |
| 2.6 | **Nombres y apellidos reales** en los textos: Álvaro Camus (también es el nombre del equipo), Adrián Presa, Pablo Angulo, Sergio Calvo y Borja Velasco. El repositorio es público. | `index.html:98, 138, 159, 177, 195` | Según CLAUDE.md, siguen así hasta que Eli y Bichito decidáis. ¿Los cambiamos por apodos? |
| 2.7 | El equipo de Eli tiene dos nombres: «CALVITOS FC» en los textos y «REAL CALVITOS F.C.» en la tabla. | `index.html:115, 117, 177` y `:260` | ¿Cuál es el nombre oficial? |
| 2.8 | «RAJADORES DEL FÚTBOL» lleva tilde en la tabla, pero en la lista de equipos de CLAUDE.md aparece «RAJADORES DEL FUTBOL». | `index.html:290` | ¿Cómo se escribe? |
| 2.9 | La imagen de portada dice «LUNES, 17 DE NOVIEMBRE DE 2026», pero el 17-11-2026 cae en **martes**. | imagen de portada | ¿Cuál es la fecha real de la edición? |
| 2.10 | La temporada aparece de dos formas: «Temporada 2026/2027» en la cabecera y «TEMPORADA 2026/27» en la tabla. | `index.html:26`, `:238` | ¿Cuál dejamos? |
| 2.11 | La noticia de Kmus cita la jornada 13 («63 puntos») y la tabla es de la jornada 14. | `index.html:98`, `:230` | ¿El texto es de la J13 y la tabla de la J14? ¿Cuántos puntos hizo cada equipo en la J14? |
| 2.12 | La imagen de portada remite a páginas que no existen («PÁG. 3», «página 6») y a secciones que tampoco existen (ANÁLISIS, POLÉMICAS). | imagen de portada | ¿Se mantiene la imagen tal cual o se rehace sin esas referencias? |
| 2.13 | Falta el aviso de sátira en el pie, que exige CLAUDE.md. | `index.html:329-337` | Aviso propuesto: «Diario satírico entre amigos. Las imágenes están generadas con IA». ¿OK? |
| 2.14 | Las noticias no tienen entradilla propia, solo titular y texto. | todas | ¿Escribís vosotros la entradilla o usamos la primera frase de cada texto? |

---

## 3. Problemas técnicos

### 3.1 Imágenes

| Archivo | Tamaño | Dimensiones | En uso |
| --- | --- | --- | --- |
| `cabeceras/PORTADA 001_El comienzo de algo bonito.png` | 2,3 MB | 1024×1536 | sí |
| `noticias/FOTO 001_Kmus lider.jpg` | 137 KB | 747×767 | sí |
| `noticias/FOTO 002_Eli triste clausulazos.jfif` | 674 KB | 864×1152 | sí |
| `noticias/FOTO 003_Bichito ficha pedri.jfif` | 696 KB | 864×1152 | sí |
| `noticias/FOTO 004_Sevi desesperado.jfif` | 687 KB | 864×1152 | sí |
| `noticias/FOTO 005_Pelas horizonte.jfif` | 899 KB | 864×1152 | sí |
| `noticias/FOTO 006_Ferro cuerda.jfif` | 791 KB | 864×1152 | sí |
| `noticias/FOTO 007_Flipao sudando.jfif` | 731 KB | 864×1152 | no |
| `noticias/FOTO 008_Juanyi reunion.jfif` | 635 KB | 864×1152 | no |
| `noticias/FOTO 009_Coque albornoz.jfif` | 805 KB | 864×1152 | no |
| `noticias/FOTO 010_Cris entrevistado.jfif` | 792 KB | 864×1152 | no |

- Las imágenes que se usan suman unos **6,1 MB**, una carga muy alta para un móvil que entra desde WhatsApp. Todas menos una pasan del límite de 200 KB de CLAUDE.md; la de Kmus (137 KB) es la excepción.
- Usan el formato `.jfif`, mayúsculas y espacios en el nombre, que en la URL se convierten en `%20`. CLAUDE.md pide `aaaa-mm-dd-slug.webp`.
- Las etiquetas `<img>` no llevan `width` ni `height`, así que la página salta mientras se cargan las imágenes. Tampoco llevan `loading="lazy"` ni `srcset`.
- La portada es un PNG con texto incrustado: titulares, menú y fechas. Ese texto no lo leen los lectores de pantalla ni los buscadores, y solo se puede cambiar rehaciendo la imagen.

### 3.2 Diseño adaptable

- Solo hay dos puntos de corte: `max-width: 700px` (dos bloques repetidos, en `style.css:388` y `:460`) y `max-width: 600px` (`:626`). CLAUDE.md exige que funcione a 390, 768, 1280 y 1440 px.
- **En móvil, las noticias de «En el orden del día» no pasan a una sola columna.** La regla de 700 px cambia el contenedor pero no el `article`, que mantiene `grid-template-columns: 1.1fr 1fr` (`style.css:281`). A 375 px la foto y el texto quedan lado a lado y el texto ocupa una columna de unos 120 px. Es el problema más visible de la captura móvil.
- Las fotos tienen alturas fijas (`height: 420px`, `190px` y `120px`) con `object-fit: contain`, lo que deja franjas vacías alrededor.
- La portada se muestra con `max-height: 900px` sobre fondo negro, así que en escritorio ocupa más de una pantalla y empuja el titular fuera de la vista.

### 3.3 Tipografía

- Las fuentes son Arial para el texto y Georgia para los titulares, sin fuentes web. El cuerpo de texto no usa tokens: las fuentes y 20 colores están escritos directamente en el CSS.
- La cabecera (`h1`) tiene `line-height: 0.98` y `letter-spacing: -0.065em` en mayúsculas, así que las letras se pisan si el título ocupa dos líneas.
- Se usan cuatro grosores de letra (400, 700, 800 y 900).

### 3.4 Metadatos, privacidad y vista previa en WhatsApp

- No hay `<meta name="robots" content="noindex">` ni `robots.txt`, aunque CLAUDE.md los exige.
- No hay Open Graph (`og:title`, `og:description`, `og:image` de 1200×630). Al compartir el enlace por WhatsApp no aparece vista previa con imagen.
- Faltan favicon y `theme-color`.
- `<meta charset>` va después del `<link>` de la hoja de estilos (`index.html:5-6`); lo correcto es ponerlo primero.

### 3.5 Accesibilidad

- Los textos alternativos son genéricos y además están mal numerados: «Imagen de la segunda noticia» corresponde a la primera, y «Imagen de la tercera noticia» a la segunda (`index.html:93`, `:110`). Los de Actualidad describen al presidente, no la escena.
- No hay estilo de foco (`:focus-visible`) en ningún sitio. Navegando con teclado no se ve dónde estás.
- Las medallas (🥇🥈🥉) y los círculos (🔴⚫) son emojis usados como iconos. Los lectores de pantalla los leen como «medalla de oro», «círculo rojo»…
- Hay textos en mayúsculas espaciadas de 11 y 12 px: la etiqueta de jornada, el subtítulo de la tabla, el pie de la tabla y la información de edición.
- La clasificación en móvil cabe a 375 px, pero con texto de 12 px y un pie de 11 px. Las columnas de posición y puntos tienen anchos fijos (65 y 85 px) y la tabla no está dentro de un contenedor con desplazamiento, así que si se añade una columna (por ejemplo, los puntos de la jornada) se desbordará.

### 3.6 CSS sin uso o duplicado

- `.section-title` se usa en el HTML (`index.html:227`) pero no tiene reglas en el CSS.
- `#clasificacion > a` (`style.css:421`) no corresponde a ningún elemento.
- El bloque `@media (max-width: 700px)` está duplicado.
- La sección de clasificación (`style.css:516-670`) repite con valores escritos a mano los colores que ya existen como variables en `:root`.

---

## 4. Auditoría con Hallmark (`/hallmark audit ./index.html`)

Herramienta: `sloplint --genre editorial --render --before`, más mi revisión de las capturas.
Total: **61 FAIL** (Floor), **69 REFLEX** y **6 WARN**, que incluyen las 3 comprobaciones de acabado (Finish). Detalle completo en `.hallmark/before.txt`, que no se sube a git.

### Lectura rápida

- **Para qué es la página:** que los 10 de la liga entren desde WhatsApp, lean la portada y consulten la tabla.
- **Qué funciona y se queda:** el rojo #c90016 con el negro y el papel, la cabecera a lo ancho con el nombre en rojo y la tabla como objeto propio. Tiene aspecto de diario de verdad.
- **Qué parece hecho por defecto:** medallas en emoji, rótulos en mayúsculas espaciadas pequeñas, colores escritos a mano en lugar de tokens y una portada que es una imagen de otra portada.
- **Qué está roto:** las noticias de «En el orden del día» en móvil, «LEER NOTICIA COMPLETA» que no lleva a ningún sitio, el foco invisible, 6 MB de imágenes y la falta de noindex y Open Graph.

### Floor (FAIL: obligatorio, no se puede dispensar)

| Gate | Hallazgo | Archivo:línea |
| --- | --- | --- |
| 48 | Colores y fuentes escritos fuera de los tokens (32 casos): `#dedede` en `body`, Arial y Georgia en cada titular, y todos los colores de la clasificación. | `style.css:30, 32, 80, 224, 311, 354, 448, 455, 524-666` |
| 26a | No hay `:focus-visible` en ningún sitio. El foco de «LEER NOTICIA COMPLETA» tiene un contraste de 1,01:1, es decir, invisible. | `style.css:1`, `index.html:75` |
| 30a | Emojis usados como iconos: 🥇🥈🥉 en la tabla y 🔴⚫ en el pie. | `index.html:253, 259, 265, 317, 318` |
| 34 | Falta `overflow-x: clip` en `html` y `body`. | `style.css:24-35` |
| 50 | Columnas con imágenes sin `minmax(0, 1fr)`. | `style.css:273, 281, 392, 500` |
| 67 | Rótulos en mayúsculas espaciadas y pequeñas: información de edición, eslogan, enlaces del menú, subtítulo de la tabla, «JORNADA 14» y pie de la tabla. | `style.css:61, 88, 126, 544, 649`; `index.html:21, 35, 229, 316` |
| 63 | Texto unido con punto medio: «CLASIFICACIÓN GENERAL · TEMPORADA 2026/27». *(Lo he detectado yo, no la herramienta.)* | `index.html:238` |
| 58 | Unas 240 palabras en una sola pantalla a 1440 px (desde y=1650). En total hay 675 palabras visibles, frente a un máximo de 450. | `index.html:89-119` |
| 44b | Con 1280×800, el titular de la noticia destacada («EL COMIENZO DE ALGO BONITO») no aparece en la primera pantalla: lo tapa la portada de hasta 900 px. *(Revisado en la captura.)* | `index.html:64-69`, `style.css:215` |
| 7a | Blanco puro `#ffffff` escrito a mano en la clasificación. | `style.css:524, 531, 559, 619, 654, 666` |
| 55a | Cabecera en mayúsculas con `line-height: 0.98`: las letras se pisan si el título ocupa dos líneas. | `style.css:84` |

### Reflex (REFLEX: se corrige o se dispensa con un motivo)

| Gate | Hallazgo | Archivo:línea |
| --- | --- | --- |
| 7b | Blanco puro mediante `var(--blanco)` en 13 sitios: menú, última hora, destacada, tarjetas y pie. | `style.css:129, 138, 173, 180, 203, 210, 234, 243, 291, 340, 425, 441, 447` |
| 24b | 50 medidas fuera de la escala de 4 px (9, 13, 18, 22, 25 px…). | `style.css:54-667` (lista completa en `.hallmark/before.txt`) |
| 26b | No hay estilos `:active`. | `style.css:1` |
| 44c | Con 1440×900, la cabecera termina a 235 px y el resto de la primera pantalla es la caja de Última hora y la portada sin titular. | `index.html:17-54` |
| 49b | A 320 px, «LEER NOTICIA COMPLETA» se parte en dos líneas. | `index.html:75` |
| 59 | El espacio entre secciones es de 24 a 104 px: las secciones se pegan unas a otras. | `style.css:150, 520` |
| 77 | Dos secciones sin peso visual: Última hora y Crónicas, esta última vacía. | `index.html:46-54, 212-221` |
| 78 | Rótulos de sección a 20 px debajo de un título de 93 px: el salto de escala es excesivo. | `style.css:153-161` |

### Finish (WARN: acabado, se responde pero no bloquea)

| Gate | Hallazgo | Archivo:línea |
| --- | --- | --- |
| F1 | Apóstrofo recto en «KING B'CHITTO» (3 veces). Sugerencia de la herramienta: ’ tipográfico. **Ojo:** es el nombre del equipo, así que lo decidís vosotros. | `index.html:115` y siguientes |
| F3 | Ningún titular usa `text-wrap: balance`. | `style.css:77` |
| F19 | Cuatro grosores de letra (400, 700, 800 y 900). El máximo recomendado son tres. | toda la página |
| 3 *(juzgado)* | Rótulos con una franja lateral gruesa (`border-left` de 8 y 5 px). | `style.css:156, 656` |

### Qué resolvería cada nivel de rediseño

- **Polish** (sin tocar la maqueta) resuelve: tokens (48, 7a, 7b), foco (26a, 26b), `overflow-x` (34), `minmax` (50), `line-height` (55a), emojis por tipografía y color (30a), punto medio (63), rótulos (67, según las excepciones de CLAUDE.md), escala de 4 px (24b), F1, F3 y F19.
- **Solo un rediseño completo** resuelve: la primera pantalla (44b, 44c), el exceso de palabras por pantalla (58: la portada pasa a titular y entradilla, y el texto completo va a la página de la noticia), el espaciado y la escala entre secciones (59, 78), las secciones sin peso (77), la portada que es una imagen de otra portada y el problema de las noticias en móvil.
- **Recomendación:** rediseño completo, que coincide con lo que ya plantea CLAUDE.md desde la v0.2 (páginas por noticia, plantillas y datos en JSON).

---

## 5. Modelo de datos propuesto (`data/`)

Criterios:
- Cada dato sale de la v0.1; no he inventado ninguno.
- Lo que no existe todavía va como `null` y queda marcado como pendiente.
- Las rutas de imagen siguen la convención de CLAUDE.md. Hoy esos archivos no existen: se crearán al convertir las imágenes.
- Los equipos se referencian por `id` para que los nombres se escriban en un solo sitio (resuelve 2.7 y 2.8 cuando Elías confirme).

### 5.1 `data/equipos.json`

Hay un registro por equipo, más el aficionado. El ejemplo es real; los nombres salen de la tabla de la v0.1 y los apodos de CLAUDE.md.

```json
{
  "equipos": [
    {
      "id": "real-calvitos",
      "nombre": "REAL CALVITOS F.C.",
      "nombresAlternativos": ["CALVITOS FC"],
      "presidente": { "apodo": "Eli", "nombreReal": null },
      "foto": null
    }
  ],
  "aficionados": [
    { "id": "cris", "apodo": "Cris", "foto": "assets/img/personas/cris.webp" }
  ]
}
```

- `nombreReal` queda en `null` a propósito, hasta que decidáis el punto 2.6. Hoy los nombres reales están dentro de los textos de las noticias, no como un dato aparte.
- `nombresAlternativos` recoge las variantes que hay en la v0.1. Se elimina cuando Elías confirme el nombre oficial.

### 5.2 `data/clasificacion.json`

Se guarda una tabla por jornada, y la portada usa la última. El ejemplo es la jornada 14 completa, tal como está en la v0.1.

```json
{
  "temporada": "2026/2027",
  "jornadas": [
    {
      "jornada": 14,
      "tabla": [
        { "pos": 1,  "equipo": "alvaro-camus",         "puntos": 656 },
        { "pos": 2,  "equipo": "real-calvitos",        "puntos": 622 },
        { "pos": 3,  "equipo": "botafogo",             "puntos": 609 },
        { "pos": 4,  "equipo": "king-bchitto",         "puntos": 585 },
        { "pos": 5,  "equipo": "osos",                 "puntos": 560 },
        { "pos": 6,  "equipo": "losrizosdemicabesa",   "puntos": 536 },
        { "pos": 7,  "equipo": "rajadores-del-futbol", "puntos": 502 },
        { "pos": 8,  "equipo": "king-in-the-north",    "puntos": 486 },
        { "pos": 9,  "equipo": "sevi-blinders",        "puntos": 475 },
        { "pos": 10, "equipo": "florentino-diversion", "puntos": 390 }
      ],
      "puntosJornada": null
    }
  ]
}
```

- El líder y el farolillo rojo no se guardan: se calculan a partir de la tabla, la primera y la última posición.
- `puntosJornada` queda en `null` porque la v0.1 no tiene los puntos de cada jornada (pregunta 2.11).

### 5.3 `data/noticias.json`

Una noticia equivale a una página estática con Open Graph. El ejemplo es real: la noticia de Kmus.

```json
{
  "noticias": [
    {
      "id": "2026-11-17-kmus-impone-su-ley",
      "edicion": "2026-11-17",
      "seccion": "orden-del-dia",
      "orden": 1,
      "titular": "KMUS IMPONE SU LEY: EL LÍDER NO DA TREGUA",
      "entradilla": null,
      "cuerpo": [
        "Álvaro Camus atraviesa un momento espectacular. ALVARO CAMUS lidera la clasificación con 656 puntos y continúa dominando jornada tras jornada. Su última exhibición llegó en la jornada 13, donde consiguió la mejor puntuación con 63 puntos. Eli y Flipao siguen al acecho, pero el líder no parece dispuesto a ceder.",
        "La regularidad se ha convertido en su principal arma y sus perseguidores empiezan a notar la presión. Cada jornada que pasa, Kmus amplía su condición de favorito y demuestra que no está dispuesto a regalar ni un solo punto. En la liga ya se preguntan quién será capaz de frenar una dinámica que empieza a adquirir tintes históricos. De momento, el trono tiene dueño y parece bastante cómodo en él."
      ],
      "equipos": ["alvaro-camus", "real-calvitos", "botafogo"],
      "imagen": {
        "src": "assets/img/noticias/2026-11-17-kmus-impone-su-ley.webp",
        "original": "FOTO 001_Kmus lider.jpg",
        "alt": null,
        "og": "assets/img/og/2026-11-17-kmus-impone-su-ley.jpg"
      },
      "satira": true
    }
  ]
}
```

- `seccion` puede ser: `ultima-hora`, `destacada`, `orden-del-dia`, `actualidad` o `cronica`.
- `entradilla` queda en `null` hasta que se resuelva el punto 2.14.
- `alt` queda en `null` porque el actual («Imagen de la segunda noticia») no describe la imagen. El alt nuevo debe describir la escena; lo propongo yo y lo validáis vosotros.
- La fecha `2026-11-17` sale de la imagen de portada, pendiente de confirmar (punto 2.9).
- Los dos párrafos del `cuerpo` se respetan tal como Elías los separó en el código.

### 5.4 `data/ediciones.json`

Una edición equivale a una portada en la hemeroteca. El ejemplo es real: la primera edición.

```json
{
  "ediciones": [
    {
      "id": "2026-11-17",
      "numero": 1,
      "fecha": "2026-11-17",
      "temporada": "2026/2027",
      "jornada": 14,
      "ultimaHora": {
        "titular": "ÚLTIMA HORA: ARRANCA EL DIARIO NORTEÑO",
        "texto": "Nace EL DIARIO NORTEÑO, el nuevo periódico oficial de la liga. Sus puertas quedan abiertas para informar de fichajes, polémicas y toda la actualidad."
      },
      "destacada": "2026-11-17-el-comienzo-de-algo-bonito",
      "noticias": [
        "2026-11-17-kmus-impone-su-ley",
        "2026-11-17-eli-en-pie-de-guerra",
        "2026-11-17-el-bichito-ficha-a-pedri",
        "2026-11-17-losrizosdemicabesa-resucita",
        "2026-11-17-sevi-blinders-no-levanta-cabeza",
        "2026-11-17-florentino-diversion-en-caida-libre"
      ],
      "portadaImagen": "assets/img/cabeceras/2026-11-17-el-comienzo-de-algo-bonito.webp"
    }
  ]
}
```

- El orden de `noticias` es el de la v0.1.
- `ultimaHora` va dentro de la edición porque en la v0.1 no es una noticia con página propia. Si la noticia de Rajadores y Blinders (2.1) se publica, pasaría a ser una noticia con `seccion: "ultima-hora"`.
- La clasificación no se copia en la edición: se toma de `clasificacion.json` usando el número de `jornada`.

---

## 6. Contraste con el prompt original de Elías

| # | El prompt dice | La realidad (repositorio o CLAUDE.md) | Qué se hace |
| --- | --- | --- | --- |
| 6.1 | La estructura incluye `js/`, `pages/`, `data/` y, dentro de `assets/img/`, las carpetas `logo/`, `participantes/` e `iconos/`. | En el repositorio solo existen `index.html`, `css/style.css`, `assets/img/cabeceras/` y `assets/img/noticias/`. No hay JavaScript. | Esas carpetas eran un plan. `data/` y `plantillas/` llegan con la v0.2, como recoge CLAUDE.md. |
| 6.2 | El menú tiene INICIO, ACTUALIDAD, CRÓNICAS y CLASIFICACIÓN. | En la web no aparece CRÓNICAS. | Ver la pregunta 2.4. |
| 6.3 | «CONTINÚAN LAS TENSIONES ENTRE RAJADORES Y BLINDERS» es la noticia secundaria. | Solo está escrita dentro de la imagen de portada. | Ver la pregunta 2.1. |
| 6.4 | El equipo se escribe «RAJADORES DEL FUTBOL», sin tilde. | En la tabla de la web lleva tilde. | Ver la pregunta 2.8. |
| 6.5 | La inspiración principal es MARCA. | CLAUDE.md toma el género de la prensa deportiva española, nunca la maquetación, el logo ni los textos de un medio real. | Lo he cambiado en la versión actualizada del prompt. |
| 6.6 | Aparecen los nombres completos de Eli, Bichito y Cris. | El repositorio es público y CLAUDE.md prohíbe subir datos personales. | La versión actualizada usa solo apodos. El original no se sube a git; conviene guardarlo en Drive, en `00. DIRECCION DEL PROYECTO`. |
| 6.7 | «No realices modificaciones hasta aprobar el diagnóstico.» | Este diagnóstico cumple esa primera tarea. | Elías debe validarlo (secciones 2 y 6) antes de fusionar nada con `main`. |

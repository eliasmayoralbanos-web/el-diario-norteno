# EL DIARIO NORTEÑO · Reglas del proyecto (CLAUDE.md)

## Qué es
Diario deportivo digital satírico de la Liga Norteña (Biwenger), hecho por Eli (Elías) y Bichito (Adrián).
Eslogan: EL PERIÓDICO OFICIAL DE LA LIGA. Inspiración: prensa deportiva española (rojo, negro, blanco y amarillo para destacar). Se toma de referencia el género, nunca la maquetación, el logo ni los textos de ningún medio real.
Público: los 10 participantes y algún aficionado, que entran casi siempre desde WhatsApp con el móvil. Por eso el móvil es el diseño principal, no una versión reducida del escritorio.

## Equipos (fuente: Elías)
1 ALVARO CAMUS (Kmus) · 2 REAL CALVITOS F.C. (Eli) · 3 BOTAFOGO FC (Flipao) · 4 KING B'CHITTO (El Bichito) · 5 OSOS (Juanyi) · 6 LOSRIZOSDEMICABESA (El Pelas) · 7 RAJADORES DEL FUTBOL (Ferrin) · 8 KING IN THE NORTH (Coque) · 9 SEVI BLINDERS (Sevi) · 10 FLORENTINO DIVERSIÓN (Ferro). Aficionado: Cris (no participa).

## Reglas de contenido
- Nunca inventes puntuaciones, fichajes, resultados ni declaraciones. Todo dato o cita sale de lo que aportamos Eli o Bichito.
- La sátira se permite y se señala: aviso fijo en el pie ("Diario satírico entre amigos. Las imágenes están generadas con IA").
- El contenido de la v0.1 de Elías se conserva literal (docs/contenido-v0.1.md). Solo se cambia una frase cuando una regla de diseño lo obliga, y cada cambio se anota con su versión anterior y la nueva.
- Privacidad: noindex en todas las páginas y robots.txt con Disallow. Los nombres y apellidos reales siguen como en la v0.1 hasta que Eli y Bichito decidan si se cambian por apodos.
- Nunca subas al repositorio (es público) selfies originales, claves de API ni datos personales. Los selfies se guardan en Drive.

## Fuente de verdad
- GitHub (`main`) es el código publicado. Drive guarda originales, briefs, selfies y capturas de validación. El código nunca vive en Drive.
- La v0.1 de Elías está etiquetada como `v0.1-elias` y nunca se reescribe.

## Git
- Nunca se trabaja directamente en `main`. Ramas: `rediseno`, `maquetas`, `edicion/aaaa-mm-dd`.
- A `main` solo se fusiona con el OK de los dos, mediante una pull request en GitHub.
- Antes de cada sesión: `git pull`. Al terminar: commit con un mensaje claro y `git push`.

## Arquitectura (desde la v0.2)
- Web estática en GitHub Pages, sin pasos de compilación en el servidor. Los HTML se generan en local con `node scripts/generar.mjs` y se suben ya generados.
- Contenido en `data/`: `noticias.json`, `clasificacion.json`, `equipos.json` y `ediciones.json`. Plantillas en `plantillas/`.
- Los HTML generados (index.html, noticias/*.html, hemeroteca/*) nunca se editan a mano: se cambian los datos o las plantillas y se vuelve a generar.
- Cada noticia tiene su página estática con Open Graph (og:title, og:description y og:image de 1200x630) para que WhatsApp muestre la vista previa.
- La portada es navegable: cada titular abre su noticia. La hemeroteca guarda la portada de cada edición o jornada.
- Imágenes: `assets/img/<carpeta>/aaaa-mm-dd-slug.webp`, en minúsculas y sin espacios, de 200 KB como máximo y con texto alternativo descriptivo.
- Rutas siempre relativas (GitHub Pages sirve la web en /el-diario-norteno/).

## Diseño
- Desde el prompt 5, design.md y css/tokens.css mandan sobre cualquier decisión visual. Ningún color ni tipografía se escribe fuera de los tokens.
- Colores de marca de la v0.1: rojo #c90016 (oscuro #a90012), amarillo #ffd900 (solo para destacar), papel #f7f5ef, negro y blanco.
- Debe funcionar con 390 px (móvil), 768 px, 1280 px y 1440 px.

## Skills
- /hallmark: solo cuando se nombre y solo para rediseños o páginas nuevas. Los cambios del día a día se hacen en el sistema de design.md, sin Hallmark.
- Hallmark y el género de diario (conflictos ya resueltos):
  - Titulares en mayúsculas: permitidos como titulares (display), sin espaciado extra entre letras.
  - Cintillos y rótulos de sección (ÚLTIMA HORA, ACTUALIDAD…) se convierten en encabezados de verdad, nunca en antetítulos pequeños en mayúsculas espaciadas.
  - Medallas en emoji y círculos 🔴⚫: se sustituyen por tipografía y color en la tabla.
  - Textos unidos con punto medio (·): se reescriben con coma o se separan en líneas.
  - Límite de unas 80 palabras por pantalla: la portada muestra titular y entradilla, y el texto completo va en la página de la noticia.
  - Nunca se usan fotos de la biblioteca de Hallmark. Solo nuestras imágenes, o un hueco marcado si falta una.
- crear-web-como-servicio: se usa para la calidad de construcción (rendimiento, accesibilidad, imágenes). Su parte de Hostinger y de proxy NO aplica.
- redaccion-diario-norteno (.claude/skills/): para cada edición semanal.

## Edición semanal (objetivo: 15 minutos o menos)
Brief en Drive o en el chat → la skill de redacción genera titular, subtítulo, artículo breve y prompt de imagen → imagen con scripts/imagen-gemini.mjs → entrada en data/*.json → generar.mjs → revisión en local → commit en edicion/fecha → pull request → OK del otro → fusión y publicación.

## Al modificar código
Antes de tocar nada, di qué archivos vas a cambiar. No reconstruyas lo que funciona. No dupliques CSS. Comprueba las imágenes y las demás secciones tras cada cambio.

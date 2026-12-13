# EL DIARIO NORTEÑO · Arranque del proyecto y prompts de la v0.3 (publicación: 13/12/2026)

## A. Montar el proyecto en Claude (10 minutos)
1. Crea el proyecto **EL DIARIO NORTEÑO** y pega en sus instrucciones el bloque de `00-instrucciones-proyecto.md`.
2. Sube como archivos del proyecto:
   - Los documentos `01` a `06`.
   - `logo-referencia-portada-001.png` y `portada-001-el-comienzo-de-algo-bonito.png`.
   - Las capturas de jornadaperfecta.com y futbolfantasy.com, si las tienes (portada, banner de noticias, cuenta atrás y listado de noticias).
3. **Skills:** las de tu cuenta (hallmark, crear-web-como-servicio, apple-design, frontend-design…) se pueden usar desde cualquier proyecto, así que no hay que copiarlas. Las 3 skills de Elías, súbelas a tu cuenta cuando te las pase. Su copia maestra vivirá en el repositorio.
4. **CREACIONES WEB** se queda como está. Lo del Diario se trabaja desde ahora en este proyecto.

## B. Antes de lanzar Claude Code
- Descarga los documentos `01` a `05` y guárdalos en `Documents\el-diario-norteno\docs\proyecto\`. Si el repositorio no está clonado en tu PC, el prompt 0 lo clona.
- Pide a Elías dos cosas:
  1. Que te pase sus 3 skills (archivos `SKILL.md`).
  2. Que esté disponible esta tarde para aprobar la PR y cambiar *Settings > Pages* a `main` (lo explica el documento 02).
- **Fecha de la próxima jornada:** el prompt 3 la busca, pero tú la confirmas.

## C. Primer mensaje en el chat del proyecto
```text
Arrancamos el proyecto. Lee los documentos 01 a 06 y la portada Nº1. Hoy publicamos la v0.3 a partir de rediseno-2 de Elías (tema Sport, con CLUBES y MUSEO), en la rama nueva rediseno-3.
1) Clona el repositorio público y confirma que el estado de rediseno-2 coincide con el documento 01. Señálame cualquier diferencia.
2) Revisa el alcance P0 y P1 de la v0.3 (documento 04) y dime si es realista para publicar hoy con unas 4-5 horas de Claude Code, qué recortarías y en qué orden.
3) Redáctame el mensaje de WhatsApp para Elías: cercano y sin sonar a que le corrijo. Que incluya:
   - Qué vamos a publicar hoy.
   - Que necesito sus 3 skills.
   - Que acepte el contrato de datos del documento 05, o que me diga en qué formato escriben sus skills.
   - El cambio de Pages a main y la etiqueta v0.2-elias.
   - Las decisiones pendientes del documento 01.
No toques código aquí: eso se hace en Claude Code con los prompts del documento 06.
```

## D. Prompts para Claude Code
Abre Claude Code en `Documents\el-diario-norteno`; si no existe, en `Documents`. Lánzalos en orden y haz un commit al final de cada uno. Haz `/clear` entre prompts si el contexto crece.

### Prompt 0 · Preparación (en modo plan; Shift+Tab)
```text
Preparamos la v0.3 de El Diario Norteño. Si no estás dentro del repositorio, clona https://github.com/eliasmayoralbanos-web/el-diario-norteno.git en Documents y entra.
1) git fetch --all --tags. Comprueba que no hay cambios sin guardar. Si los hay, para y dímelo.
2) Crea la etiqueta v0.2-elias sobre origin/rediseno-2 (commit fcd61bd o posterior: dime cuál) y súbela con git push origin v0.2-elias. NO modifiques rediseno-2.
3) Crea la rama rediseno-3 desde origin/rediseno-2 y cámbiate a ella.
4) Lee docs/proyecto/01 a 05. Si no están en esa carpeta, pídemelos. Contrasta el documento 01 con el código real y dime cualquier diferencia.
5) Sustituye CLAUDE.md por el bloque "CLAUDE.md v3" del final del documento 06 (te lo pego a continuación) y conserva el anterior en docs/historico/CLAUDE-v2.md.
6) Añade al .gitignore: referencias/ y .env.local.
7) Comprueba que tienes disponibles hallmark, frontend-design, apple-design, crear-web-como-servicio y animation-performance. Dime cuáles faltan.
8) Si te paso las skills de Elías, guárdalas en .claude/skills/<nombre>/SKILL.md y dime si escriben en el contrato de datos del documento 05. Si no, enséñame las diferencias.
Dame el plan antes de ejecutarlo. Commit: "Prepara rediseno-3: CLAUDE.md v3 y documentación del proyecto".

[PEGA AQUÍ EL BLOQUE CLAUDE.md v3]
```

### Prompt 1 · Base técnica: datos, generador y rendimiento
```text
Lee CLAUDE.md y docs/proyecto/05. Objetivo: separar el contenido del HTML sin perder nada de la versión de Elías y sin rehacer su diseño.
1) Fotos de jugadores: convierte cada grupo assets/img/jugadores/<club>-N.js (PNG en base64 troceado) en assets/img/jugadores/<club>.webp (como máximo 1200 px de ancho y unos 200 KB). Haz lo mismo con king-bchitto.png. En cada página de club, cambia los <script> y el data: por un <img> con width, height, loading="lazy" y el mismo alt. Borra los .js solo cuando compruebes que las 10 páginas cargan su imagen. Dime el peso por página antes y después.
2) Crea data/noticias.json, data/ediciones.json, data/clasificacion.json y data/jornadas.json con el contrato del documento 05. Migra literalmente todas las noticias, la última hora, la clasificación de la jornada 14 y la edición Nº1 desde el index.html actual. data/jornadas.json queda vacío por ahora.
3) Crea scripts/generar.mjs (Node, sin dependencias nuevas). Debe:
   a) Inyectar la cabecera común (logo, línea de edición, menú y carrusel de clubes) entre los marcadores <!-- CABECERA:inicio --> y <!-- CABECERA:fin --> de index.html, de las 10 páginas de club y de MUSEO/index.html, con las rutas relativas correctas para cada nivel.
   b) Inyectar en index.html las secciones PORTADA, EN EL ORDEN DEL DÍA (2-3 noticias), ACTUALIDAD y CLASIFICACIÓN entre sus marcadores, leyendo de data/.
   c) Generar hemeroteca/index.html y data/indice-busqueda.json (todas las noticias, más las reales si existen).
   d) Escribir en el HTML la fecha y la hora de la próxima jornada en texto, para que se vean sin JavaScript.
   Todo lo que esté fuera de los marcadores no se toca. Añade "generar" a package.json.
4) Ejecuta generar.mjs y compara la portada antes y después a 390 y 1440 px (capturas en .hallmark/ o en referencias/). El contenido y el aspecto tienen que ser idénticos, salvo lo que cambie el prompt 2.
Commit por bloques: "Fotos de jugadores en webp", "Contenido en data/" y "Generador de cabecera y portada".
```

### Prompt 2 · Diseño: logo, cabecera, jerarquía y hemeroteca (Hallmark)
```text
Lee CLAUDE.md, docs/proyecto/03 y 04, y la imagen de referencia docs/proyecto/logo-referencia-portada-001.png (si no está, recórtala de la mancheta de assets/img/cabeceras/PORTADA 001_El comienzo de algo bonito.png).
1) LOGO. Prepara dos opciones de assets/img/identidad/logo-diario-norteno.svg, cada una en versión completa (nombre y eslogan entre filetes) y compacta:
   A) Vectorizada del recorte (súbelo de resolución y pásalo por potrace).
   B) Recreada con una fuente libre de serifas gruesas lo más fiel posible, con la Ñ bien dibujada.
   Enséñame las dos a 390 y 1440 px y espera a que elija. Después úsala en la cabecera común, en el pie, en el MUSEO, en la hemeroteca y en las imágenes OG.
2) "lock the system": con /hallmark, genera design.md a partir de los tokens actuales de css/style.css (tema Sport con la marca roja). Desde ahí, design.md manda.
3) CABECERA Y MENÚ. Usa frontend-design y apple-design.
   - Menú en este orden: INICIO > CLASIFICACIÓN > ACTUALIDAD > CLUBES (desplegable) > MUSEO. Cada enlace lleva a su ancla real.
   - Reordena la portada para que siga ese orden: portada, última hora, clasificación, en el orden del día, actualidad y crónicas.
   - En móvil: el menú sin desplazamiento horizontal ni barra visible, y la cabecera compacta al hacer scroll, con el logo compacto.
   - Todo dentro del generador, para que se repita en CLUBES y MUSEO.
4) JERARQUÍA.
   - La PORTADA domina (imagen generada con IA, titular y entradilla).
   - EN EL ORDEN DEL DÍA: 2 o 3 piezas con foto media.
   - ACTUALIDAD: lista más ligera, con foto pequeña, al estilo de los listados de jornadaperfecta.com y futbolfantasy.com (solo el patrón; mira las capturas de referencias/ si existen).
   - "Ver más…" al final de ORDEN DEL DÍA y de ACTUALIDAD, que lleve a hemeroteca/ con el filtro de esa sección.
5) HEMEROTECA. /hallmark para la página nueva hemeroteca/index.html, con design.md:
   - Noticias por fecha e importancia.
   - Filtros por sección y por club.
   - Buscador sobre data/indice-busqueda.json, con resultados marcados "Liga Norteña" o "Fútbol real".
   - Sin JavaScript, se ve el listado completo.
6) Barrido: sloplint --render sobre index.html, hemeroteca/index.html, una página de club y MUSEO, hasta 0 FAIL. Los REFLEX se corrigen o se justifican. En las páginas de club, corrige solo lo que rompa el Floor (antetítulos "01 / …", 🐾, puntos medios), sin reescribir los textos de Elías: lista cada cambio en versión antes y después.
Commit por bloques.
```

### Prompt 3 · Contadores y banner de noticias reales
```text
Lee docs/proyecto/04 (apartados 3.1 y 3.3).
1) JORNADA. Busca en laliga.com (o en Biwenger, si te paso una captura) la fecha y la hora del primer partido de la próxima jornada y de las 3 siguientes. Enséñamelas con su fuente y espera mi OK antes de escribir data/jornadas.json. No supongas nada.
2) CONTADORES (js/cuenta-atras.js, ligero, sin dependencias), en una franja bajo la cabecera, visible en la primera pantalla del móvil:
   - "Cierre de alineaciones / inicio de jornada N": cuenta atrás hasta el inicio.
   - "Cierre de clausulazos": cuenta atrás hasta el inicio menos 24 h.
   - Funcionamiento: actualización cada segundo sin mover la maquetación (cifras tabulares); al llegar a cero muestra "Jornada en juego" o "Clausulazos cerrados"; zona horaria Europe/Madrid. Sin JavaScript se ven la fecha y la hora en texto, porque las escribe generar.mjs. Respeta prefers-reduced-motion.
3) BANNER DE NOTICIAS REALES (P1, solo si queda tiempo):
   - Busca de 5 a 8 noticias recientes de LaLiga útiles para alinear (lesiones, sanciones, convocatorias), de medios fiables. Escribe el titular con palabras propias, con medio, fecha y enlace en data/noticias-reales.json.
   - Enséñamelas antes de publicarlas.
   - Componente de cinta o lista compacta al estilo del patrón de jornadaperfecta.com. Accesible y sin animación automática que no se pueda pausar. Se oculta si el archivo está vacío.
   - Las noticias reales entran en el índice del buscador.
4) Revisión con apple-design (interacción) y animation-performance (rendimiento).
Commits: "Contadores de jornada y clausulazos" y "Banner de noticias reales".
```

### Prompt 4 · QA, pull request y publicación
```text
Cierre de la v0.3:
1) Ejecuta generar.mjs y sirve la web con npx serve. Revisa en 390, 768, 1280 y 1440 px: portada, hemeroteca y buscador, las 10 páginas de club y MUSEO.
   - Comprueba enlaces rotos, imágenes, consola sin errores, noindex en todas las páginas y el aviso de sátira con IA en el pie.
   - Peso de la portada y de una página de club.
2) sloplint --render sin FAIL en las páginas tocadas. Auditoría de animation-performance.
3) Copia las capturas de 390 y 1440 px a [DRIVE]\04. IMÁGENES Y DISEÑO\v0.3\.
4) git push de rediseno-3 y abre una PR hacia main titulada "v0.3: cabecera común, logo Nº1, hemeroteca, buscador y contadores". En la descripción incluye:
   - Qué cambia.
   - Qué no se ha tocado del trabajo de Elías.
   - Frases cambiadas (antes y después).
   - Pendientes para la v0.4.
   - Pasos para Elías: aprobar y fusionar la PR, Settings > Pages > main / (root), comprobar la web.
5) Redáctame el mensaje de WhatsApp para Elías con el enlace de la PR y las capturas de Drive.
NO fusiones la PR: la fusiona Elías. Cuando me confirme que está fusionada, crea y sube la etiqueta v0.3 sobre main, y comprueba la web publicada desde el móvil (dime qué ver).
```

---

## E. CLAUDE.md v3 (lo pega el prompt 0 en la raíz del repositorio)
```markdown
# EL DIARIO NORTEÑO · Reglas del proyecto (CLAUDE.md v3)

## Qué es
Diario deportivo satírico de la Liga Norteña (Biwenger), de Eli (Elías) y Bichito (Adrián). Público: los 10 de la liga, que entran desde WhatsApp en el móvil. El móvil es el diseño principal. Contexto completo en docs/proyecto/01 a 05.

## Git (innegociable)
- Las versiones publicadas quedan etiquetadas (v0.1-elias, v0.2-elias, v0.3…) y nunca se reescriben. Nada de push --force.
- Cada iteración va en una rama nueva desde la última versión publicada: rediseno-N (diseño o funcionalidad) o edicion/aaaa-mm-dd (noticias).
- Se publica fusionando una PR en main con el OK de los dos. GitHub Pages publica desde main (ver docs/proyecto/02).
- Antes de tocar nada: git fetch --all y árbol limpio. Commits por bloques, con mensajes claros.

## Contenido
- Nunca inventes puntuaciones, fichajes, resultados, fechas de jornada, palmarés ni declaraciones. Lo que falte se marca [PENDIENTE] o se pregunta.
- La sátira se señala: aviso fijo en el pie ("Diario satírico entre amigos. Las imágenes están generadas con IA").
- Noticias reales: titular con palabras propias, medio, fecha y enlace. Nunca se copian textos.
- Los textos de Elías no se reescriben. Si una regla obliga a cambiar una frase, se anota en versión antes y después en la PR.
- Repositorio público: nunca selfies originales, claves (GEMINI_API_KEY, Biwenger) ni datos personales. Las claves van en .env.local (ignorado) o en Secrets de Actions.

## Arquitectura
- Web estática en GitHub Pages, sin compilación en el servidor. Rutas siempre relativas.
- Contenido en data/ (contrato en docs/proyecto/05): noticias, ediciones, clasificacion, jornadas, noticias-reales.
- scripts/generar.mjs inyecta, entre marcadores <!-- X:inicio --> y <!-- X:fin -->, la cabecera común (en index, clubes/* y MUSEO) y las secciones de portada, y genera hemeroteca/ y data/indice-busqueda.json. Lo que está entre marcadores no se edita a mano: se cambian los datos o el generador y se ejecuta npm run generar.
- Imágenes: assets/img/<carpeta>/aaaa-mm-dd-slug.webp, en minúsculas, 200 KB como máximo, con alt descriptivo y versión -og de 1200x630. Script: scripts/optimizar-imagenes.mjs.
- Para ver la web en local: npx serve . (con file:// no se cargan los JSON).

## Diseño
- design.md y los tokens de css/style.css mandan. Ningún color ni fuente fuera de los tokens.
- Tema Sport con la marca: rojo #c90016 / #a90012, amarillo #ffd900 solo para destacar, papel #f7f5ef, negro y blanco.
- Logo oficial: assets/img/identidad/logo-diario-norteno.svg (el de la portada Nº1), en todas las cabeceras, el pie y las imágenes OG. El favicon es el escudo de la liga.
- Menú: INICIO > CLASIFICACIÓN > ACTUALIDAD > CLUBES > MUSEO, en el orden real de la página, y la cabecera común en todas las páginas.
- Probar siempre en 390, 768, 1280 y 1440 px.

## Skills
- /hallmark solo si se nombra: redesign y audit para rediseños, páginas o componentes nuevos, y lock the system. Los cambios pequeños se hacen en el sistema existente.
- Hallmark y el género (resuelto):
  - Titulares en mayúsculas sin espaciado entre letras.
  - Rótulos como encabezados reales, sin antetítulos espaciados.
  - Sin emojis como icono y sin puntos medios.
  - Portada con titular y entradilla.
  - Nunca fotos de la biblioteca de Hallmark.
- frontend-design para los componentes nuevos; apple-design para interacción y movimiento; animation-performance antes de publicar.
- crear-web-como-servicio para la calidad de construcción y las imágenes. Su parte de Hostinger y de proxy NO aplica.
- Skills de Elías en .claude/skills/ (generar-portada, generar-noticia-secundaria, generar-noticia-actualidad). Esta es la copia maestra y escriben en el contrato de data/.
- Prioridad: Floor de Hallmark y accesibilidad > design.md > el resto.

## Al modificar código
Antes de tocar nada, di qué archivos vas a cambiar. No reconstruyas lo que funciona. No dupliques CSS. Comprueba imágenes, enlaces y las demás secciones tras cada cambio.
```

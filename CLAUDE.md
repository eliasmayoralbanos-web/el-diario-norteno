# EL DIARIO NORTEÑO · Reglas del proyecto (CLAUDE.md v3)

## Qué es
Diario deportivo satírico de la Liga Norteña (Biwenger), de Eli (Elías) y Bichito (Adrián). Público: los 10 de la liga, que entran desde WhatsApp en el móvil. El móvil es el diseño principal. Contexto completo en docs/proyecto/01 a 05.

## Sesiones (lo primero, siempre)
- Protocolo común de Elías y Bichito: docs/proyecto/10-protocolo-sesiones.md. Si algo de este archivo lo contradice, manda el protocolo.
- Antes de modificar nada, comprueba en CONTROL_DE_SESIONES (Google Drive) que hay una sesión abierta a nombre de quien trabaja. Si no puedes leer el registro, pregúntaselo al usuario. Si está ocupado por el otro, no toques archivos, ramas ni commits.
- «guardar contexto» cierra la sesión: se sincroniza y verifica todo antes de marcar el proyecto como DISPONIBLE.

## Git (innegociable)
- Las versiones publicadas quedan etiquetadas (v0.1-elias, v0.2-elias, v0.3…) y nunca se reescriben. Nada de push --force.
- Rama nueva solo si se modifica el repositorio, desde el último commit validado del registro de sesiones (no necesariamente main): rediseno-N (diseño o funcionalidad) o edicion/aaaa-mm-dd (noticias).
- Se publica fusionando una PR en main con el OK de los dos. GitHub Pages publica desde main (ver docs/proyecto/02).
- Antes de tocar nada: git fetch --all y árbol limpio. Commits por bloques, con mensajes claros.

## Contenido
- Nunca inventes puntuaciones, fichajes, resultados, fechas de jornada, palmarés ni declaraciones. Lo que falte se marca [PENDIENTE] o se pregunta.
- La sátira se señala: aviso fijo en el pie ("Diario satírico entre amigos. Las imágenes están generadas con IA").
- Noticias reales: titular con palabras propias, medio, fecha y enlace. Nunca se copian textos.
- Hemeroteca: solo lo retirado de portada. La edición vigente entra cuando la sustituye la siguiente. Las noticias reales se sustituyen enteras y no se archivan.
- Entrevistas: solo respuestas recibidas. generar.mjs se detiene si queda alguna sin respuesta o [PENDIENTE], salvo que la noticia lleve "respuestas": "pendientes": entonces las preguntas sin respuesta ("r": null) se publican como «Sin respuesta al cierre de esta edición».
- Los textos de Elías no se reescriben. Si una regla obliga a cambiar una frase, se anota en versión antes y después en la PR.
- Repositorio público: nunca selfies originales, claves (GEMINI_API_KEY, Biwenger) ni datos personales. Las claves van en .env.local (ignorado) o en Secrets de Actions.

## Arquitectura
- Web estática en GitHub Pages, sin compilación en el servidor. Rutas siempre relativas.
- Contenido en data/ (contrato en docs/proyecto/05): noticias, ediciones, clasificacion, jornadas, partidos, noticias-reales.
- scripts/generar.mjs inyecta, entre marcadores <!-- X:inicio --> y <!-- X:fin -->, la cabecera común (en index, clubes/* y MUSEO) y las secciones de portada, y genera hemeroteca/, jornadas/ y data/indice-busqueda.json. Lo que está entre marcadores no se edita a mano: se cambian los datos o el generador y se ejecuta npm run generar.
- Nueva edición: node scripts/cargar-edicion.mjs <carpeta> (con noticias.json y edicion.json) y después npm run generar.
- Imágenes: assets/img/<carpeta>/aaaa-mm-dd-slug.webp, en minúsculas, 200 KB como máximo, con alt descriptivo y versión -og de 1200x630. Script: scripts/optimizar-imagenes.mjs.
- Para ver la web en local: npx serve . (con file:// no se cargan los JSON).

## Diseño
- design.md y los tokens de css/style.css mandan. Ningún color ni fuente fuera de los tokens.
- Tema Sport con la marca: rojo #c90016 / #a90012, amarillo #ffd900 solo para destacar, papel #f7f5ef, negro y blanco.
- Logo oficial: assets/img/identidad/logo-diario-norteno.svg (el de la portada Nº1), en todas las cabeceras, el pie y las imágenes OG. El favicon es el DN (favicon-dn-*.png) y logo-dn.svg es el logo abreviado; el escudo de la liga queda como escudo flotante.
- Menú: INICIO > ACTUALIDAD > CLASIFICACIÓN > JORNADAS > CLUBES > MUSEO (las anclas de portada en su orden real; JORNADAS, CLUBES y MUSEO son páginas propias), y la cabecera común en todas las páginas.
- Orden de la portada: portada (con sumario de la edición), última hora, noticias de LaLiga, cinta de la jornada, en el orden del día, actualidad, crónicas y clasificación.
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
- Skills de Elías en .claude/skills/ (generar-portada, generar-noticia-secundaria, generar-noticia-actualidad). Será la copia maestra: a 21/12/2026 todavía no están subidas (pendiente de Elías). Escriben en el contrato de data/.
- Prioridad: Floor de Hallmark y accesibilidad > design.md > el resto.

## Al modificar código
Antes de tocar nada, di qué archivos vas a cambiar. No reconstruyas lo que funciona. No dupliques CSS. Comprueba imágenes, enlaces y las demás secciones tras cada cambio.

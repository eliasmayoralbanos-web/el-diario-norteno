# EL DIARIO NORTEÑO · Flujo editorial y contrato de datos

## 1. Flujo con nota de voz (objetivo: 15 minutos o menos)
1. **Dictado:** Adrián o Elías dictan una nota de voz o escriben un brief en el chat del proyecto o en Claude Code. Ejemplo: *"Noticia de actualidad: Ferro ha vendido a Vinícius por 2 kilos y en el grupo dice que es estrategia. Implicados: Ferro, Kmus. Imagen: Ferro en rueda de prensa con cara de póker."*
2. **Skill según el tipo:**
   - GENERAR PORTADA → noticia principal y portada completa.
   - GENERAR NOTICIA SECUNDARIA → EN EL ORDEN DEL DÍA.
   - GENERAR NOTICIA ACTUALIDAD → ACTUALIDAD.
3. **Qué devuelve la skill:**
   - Titular (mayúsculas, unas 7 palabras), subtítulo, entradilla y cuerpo breve (de 80 a 150 palabras).
   - Sección, equipos y personas implicados.
   - Prompt de imagen e imagen generada (en .webp y su versión -og de 1200x630).
   - Entrada en `data/noticias.json` y actualización de `data/ediciones.json`.
4. **Publicación:** se regenera la web, se revisa en local y se crea la rama `edicion/aaaa-mm-dd` con su PR. Con el OK del otro, se publica.
5. **Salida:** un mensaje listo para el grupo de WhatsApp, con el enlace a la noticia.
6. **Datos que no se inventan:** si la nota de voz no trae un dato real (puntos, precio o jornada), la skill lo pregunta o lo marca como [PENDIENTE].

## 2. Contrato de datos (propuesta para acordar con Elías)
Las skills de Elías escriben aquí, y la web solo lee de aquí.

### data/noticias.json
```json
[
  {
    "id": "2026-11-29-kmus-impone-su-ley",
    "fecha": "2026-11-29",
    "seccion": "orden-del-dia",
    "importancia": 2,
    "titular": "KMUS IMPONE SU LEY: EL LÍDER NO DA TREGUA",
    "subtitulo": "",
    "entradilla": "Álvaro Camus atraviesa un momento espectacular.",
    "cuerpo": ["Párrafo 1", "Párrafo 2"],
    "clubes": ["alvaro-camus"],
    "personas": ["kmus"],
    "imagen": {
      "src": "assets/img/noticias/2026-11-29-kmus-lider.webp",
      "og": "assets/img/noticias/2026-11-29-kmus-lider-og.webp",
      "alt": "Kmus celebra el liderato"
    },
    "tipo": "satira",
    "jornada": 14
  }
]
```
- **`seccion`:** `portada` | `orden-del-dia` | `actualidad` | `cronica`.
- **`importancia`:** de 1 (máxima) a 3.
- **`imagen.encuadre`** (opcional): punto de interés del recorte cuadrado de EN EL ORDEN DEL DÍA, como `object-position` (por ejemplo `"50% 80%"`). Sin él, se usa `50% 30%`.
- **`tipo`:** siempre `satira` en las noticias norteñas.
- **`entrevista`** (opcional): `[{ "p": "Pregunta", "r": "Respuesta recibida" }]`. Se muestra después de `cuerpo`.
- **`formato`** (opcional): `"entrevista"` da a la noticia el formato de entrevista: sello ENTREVISTA en la foto, botón «LEER LA ENTREVISTA» y preguntas numeradas con su respuesta.
- **`subtitulo`** (opcional): se muestra bajo el titular. En las entrevistas, la referencia a la entrevista.
- **`respuestas`** (opcional): `"pendientes"` permite publicar preguntas enviadas con `"r": null`, que salen como «Sin respuesta al cierre de esta edición». Nunca se inventa una respuesta; `[PENDIENTE]` sigue deteniendo la generación.
- **`imagen_entrevista`** (opcional): `{ "src", "og", "alt" }`, foto de cabecera dentro de la entrevista desplegada (3:2).
- **`entrevista[].r`**: un texto o una lista de párrafos. Un párrafo solo entre paréntesis, como `"(Sonríe)."`, sale como acotación.
- **`destacado`** (opcional): frase del entrevistado que sale resaltada antes de las preguntas. Se copia literal, sin comillas.
- **`firma`** (opcional): `{ "nombre", "cargo" }`, firma al pie de la entrevista.
- **`seccion`: `ultima-hora`**: la noticia de `edicion.ultima_hora`. Con `imagen` o `cuerpo`, la sección ÚLTIMA HORA muestra foto, titular, entradilla y «LEER NOTICIA COMPLETA»; sin ellos, solo titular y entradilla.
- **`actualizacion`** (opcional): `{ "fecha": "aaaa-mm-dd", "texto": ["párrafo"] }`. Novedad sobre una noticia ya publicada: sale bajo la entradilla con la etiqueta ACTUALIZACIÓN y su fecha, sin tocar el texto original. Vacía o con [PENDIENTE], `generar.mjs` se detiene.
- **`banda`** (opcional, solo en la noticia de última hora): resumen de la banda ÚLTIMA HORA que sale bajo el menú de la portada, con el titular fijo y este texto en movimiento. Sin `banda`, no hay banda.
- **ACTUALIDAD** lleva siempre al menos una noticia con `imagen`; si ninguna la tiene, `generar.mjs` se detiene.

### data/ediciones.json
```json
[
  {
    "numero": 1,
    "fecha": "2026-11-17",
    "jornada": 14,
    "portada": "2026-11-17-el-comienzo-de-algo-bonito",
    "imagen_portada": "assets/img/cabeceras/2026-11-29-portada-001-el-comienzo-de-algo-bonito.webp",
    "orden_del_dia": ["2026-11-29-kmus-impone-su-ley", "2026-11-29-eli-en-pie-de-guerra"],
    "actualidad": ["..."]
  }
]
```
- **`retiradas`** (opcional): noticias que salieron en esta edición y se sustituyeron antes de la siguiente (por ejemplo, una última hora). Van a la hemeroteca como «Edición Nº N».
- **Regla de rotación:** la portada muestra la última edición. Cualquier noticia que no esté asignada a esa edición aparece solo en la hemeroteca.

### data/jornadas.json
```json
[{ "numero": 16, "inicio": "2026-12-19T21:00:00+01:00", "fuente": "laliga.com, comprobado el 13/12/2026" }]
```
- **`cerrada`** (opcional): `true` cuando todos los partidos han terminado. La jornada sale de los contadores, la cinta y el LIVE sin esperar las 72 h, y los contadores pasan a la siguiente.

La fecha del ejemplo es inventada. La real se comprueba siempre antes de cargarla.

### data/partidos.json
```json
{
  "actualizado": "2026-12-13T21:15:00+01:00",
  "fuente": "laliga.com",
  "jornadas": [{ "numero": 17, "partidos": [
    { "local": "Sevilla FC", "visitante": "R. Racing Club", "inicio": "2026-12-19T14:00:00+01:00", "resultado": null, "laliga": "temporada-2026-2027-laliga-ea-sports-sevilla-fc-r-racing-club-17" }
  ] }]
}
```
- Sin hora oficial, `"dia": "aaaa-mm-dd"` en lugar de `inicio` (la web muestra «hora por confirmar»).
- `resultado`: `"2-1"` cuando el partido ha terminado; `null` si no.
- `laliga`: final de la dirección de la ficha del partido en laliga.com (alineaciones oficiales y crónica).
- Genera `jornadas/index.html` y `jornadas/jornada-N.html`. FútbolFantasy y Jornada Perfecta solo se enlazan, nunca se rastrean.

### data/clasificacion.json
```json
{
  "jornada": 14,
  "actualizado": "2026-12-13T17:00:00+01:00",
  "fuente": "manual",
  "equipos": [{ "pos": 1, "club": "alvaro-camus", "puntos": 656 }]
}
```
- **`fuente`:** `manual` o `biwenger`.
- **Clasificación en directo** (opcional): `"estado": "provisional"`, `"nota": "a falta del Athletic-Betis de esta noche"` y, en cada equipo, `"jornada_puntos"` (puntos de la jornada en curso). La tabla pasa a «CLASIFICACIÓN EN DIRECTO», con LIVE y una columna con los puntos de la jornada. Al cerrar la jornada: `"estado": "final"`.
- **`pos_anterior`** (opcional, en cada equipo): puesto en la clasificación anterior. La tabla marca con flecha verde o roja cuántos puestos sube o baja, como Biwenger. Al cargar una jornada nueva, `pos_anterior` es la `pos` de la clasificación que se sustituye.
- La tabla lleva medallas de oro, plata y bronce en los tres primeros y el farolillo rojo en el último, y se puede ordenar por los puntos de la jornada o por los totales (`js/clasificacion.js`).

### data/clubes.json
```json
[{ "id": "osos", "nombre": "OSOS", "presidente": "Juan", "escudo": "assets/img/escudos/escudo_juan.webp",
   "estrella": { "jugador": "Kang-in Lee", "lema": "El Oso de Seda", "texto": "Una frase.", "puntos": 97,
                 "imagen": "assets/img/jugadores/osos-kang-in-lee.webp", "alt": "Kang-in Lee con oso" } }]
```
- **`estrella`**: el jugador estrella del club. Sale en su ficha (entre los marcadores ESTRELLA) y en «ESTRELLAS DE LA TEMPORADA» del MUSEO, ordenado por puntos. La viñeta es de 1200x800, 200 KB como máximo. Si falta la viñeta o un campo, `generar.mjs` se detiene.

### data/noticias-reales.json
```json
{
  "actualizado": "2026-12-13T17:00:00+01:00",
  "items": [{ "titulo": "Titular en palabras propias", "medio": "Nombre del medio", "fecha": "2026-12-13", "tipo": "lesion", "equipo": "FC Barcelona", "url": "https://..." }]
}
```
- **`equipo`** (opcional): club de LaLiga de la noticia, escrito como en `data/partidos.json`. Su escudo sale junto al titular desde `assets/img/laliga/<nombre-en-minusculas-con-guiones>.webp` (por ejemplo, `atletico-de-madrid.webp`). Si falta el archivo, `generar.mjs` se detiene.

## 3. Dónde viven las skills de Elías
- **Copia maestra:** en el repositorio, en `.claude/skills/generar-noticia-secundaria/`, `generar-noticia-actualidad/` y `generar-portada/`. Claude Code las carga solas desde la carpeta del repositorio.
- **Para usarlas desde el chat del proyecto:** subirlas también como skills de la cuenta. Cada vez que Elías las cambie, se vuelve a subir la versión del repositorio, que es la que manda.
- **Al recibir una versión nueva:** comprobar que escribe en el contrato de datos de este documento. Si no, se ajusta la skill o el contrato, de acuerdo entre los dos, nunca uno solo.

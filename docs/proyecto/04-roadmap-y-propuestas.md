# EL DIARIO NORTEÑO · Roadmap y propuestas técnicas

## 1. Notas de revisión del 13/12/2026 (Adrián)
1. Menú en el orden real de la página: INICIO > CLASIFICACIÓN > ACTUALIDAD > CLUBES > MUSEO. La cabecera, hasta el carrusel de clubes, se repite en CLUBES y MUSEO.
2. Jerarquía de noticias:
   - PORTADA: siempre generada con IA.
   - ORDEN DEL DÍA: 2 o 3 noticias, las más importantes o recientes.
   - ACTUALIDAD: noticias de menos peso.
3. Componentes nuevos: contador de inicio de jornada y cierre de alineación, contador de cierre de clausulazos, banner de noticias reales y clasificación en tiempo real.
4. Logo de la portada Nº1 en todos los sitios.
5. Hemeroteca, con acceso desde "Ver más…", y buscador de noticias, tanto norteñas como reales.
6. Integrar las 3 skills de Elías.

## 2. Plan por versiones
| Versión | Contenido | Estado |
|---|---|---|
| **v0.3 (hoy, 13/12)** | **P0:** menú y cabecera compartida en todas las páginas; logo de la Nº1; portada con su jerarquía (portada, orden del día, actualidad) leída de `data/noticias.json`; "Ver más" y hemeroteca; buscador de noticias norteñas; contadores con la fecha de la jornada cargada a mano; fotos de jugadores como .webp. **P1, si hay tiempo:** banner de noticias reales con datos manuales y fuente; páginas individuales de noticia con Open Graph. | En curso |
| v0.4 | Clasificación automática desde Biwenger (GitHub Actions); lesiones y sanciones automáticas; buscador también de noticias reales; plantilla de portada componible para GENERAR PORTADA. | Propuesta |
| v0.5 | Crónicas de jornada; perfiles de jugador; mercado de fichajes; opinión. | Ideas |

## 3. Propuestas técnicas
### 3.1 Contadores (v0.3)
- **Datos:** `data/jornadas.json` con `numero` e `inicio`, en ISO con zona horaria de Madrid, más la `fuente`.
- **Cierre de alineación:** es el `inicio`, es decir, el primer partido de la jornada.
- **Cierre de clausulazos:** `inicio` menos 24 horas, según la regla de nuestra liga.
- **Funcionamiento:** JavaScript ligero. Sin JS se ve la fecha y la hora en texto. Al llegar a cero muestra "Jornada en juego" y pasa a la siguiente jornada del archivo.
- **Fecha de la jornada:** se carga a mano, comprobada en laliga.com o en Biwenger, y nunca se supone. En la v0.4 se automatiza.

### 3.2 Clasificación en tiempo real (v0.4) · Recomendación: GitHub Actions + API interna de Biwenger
- **Hecho:** Biwenger no tiene una API pública documentada. Su web funciona con una API interna en JSON que exige iniciar sesión. Los endpoints concretos y sus condiciones de uso están **sin verificar**.
- **Por qué no desde la web:** la página no puede llamar a Biwenger directamente, porque expondría las credenciales en un repositorio público y probablemente lo bloquearía CORS.
- **Método propuesto:**
  1. **Investigación (30 min):** con la sesión iniciada en Biwenger, abrir las herramientas de desarrollo del navegador (F12, pestaña *Network*), entrar en la clasificación de la liga e identificar la petición que devuelve el JSON. Anotar el endpoint y las cabeceras necesarias, nunca el token.
  2. **Script** `scripts/biwenger-clasificacion.mjs`: inicia sesión con una cuenta de la liga, descarga la clasificación y escribe `data/clasificacion.json` con la fecha de actualización y la fuente.
  3. **GitHub Action** con `schedule`: cada 30 minutos en días de jornada y una vez al día el resto. Credenciales en *Secrets*. Hace commit solo si hay cambios, y Pages republica en uno o dos minutos. En repositorios públicos, Actions no tiene coste.
  4. **La web** muestra "Actualizado hace X min" y su fuente.
- **Riesgos:**
  - La API interna puede cambiar sin aviso, y su uso automatizado puede ir contra las condiciones de Biwenger.
  - El `schedule` de Actions puede retrasarse varios minutos, así que es "casi en tiempo real", no al segundo.
- **Alternativa sin riesgo:** captura de la clasificación de Biwenger, que Claude lee y convierte en `clasificacion.json` en 2 minutos. Sirve también de respaldo si falla la automática.

### 3.3 Banner de noticias reales (lesiones, sanciones…)
- **v0.3 (manual):** `data/noticias-reales.json` con titular en palabras propias, medio, fecha, tipo (lesión, sanción, convocatoria o general) y enlace. Lo rellena Claude Code buscando en fuentes fiables, y lo revisamos antes de publicar. Si está vacío, el banner no aparece.
- **v0.4 (automático):**
  - Lesiones y sanciones, desde el estado de los jugadores en la propia API de Biwenger. Se aprovecha la misma Action.
  - Titulares generales, desde los RSS de medios deportivos (solo titular y enlace).
- **jornadaperfecta.com y futbolfantasy.com:** solo como referencia de diseño. No tienen API pública y no se rastrean.

### 3.4 Hemeroteca y buscador
- **Fuente de datos:** `data/noticias.json` para todas las noticias norteñas.
- **Qué sale en portada:** lo que asigna la última edición de `data/ediciones.json`. El resto aparece en `hemeroteca/`, ordenado por fecha e importancia, con filtros por sección y por club.
- **"Ver más":** al final de ORDEN DEL DÍA y de ACTUALIDAD, lleva a la hemeroteca con el filtro aplicado.
- **Buscador:** funciona en el navegador sobre un índice JSON generado. En la v0.3 busca en las noticias norteñas y en las reales del banner; cada resultado indica si es "Liga Norteña" o "Fútbol real".

### 3.5 Portada generada (skill GENERAR PORTADA)
- **Recomendación:** que la IA genere solo la fotografía. La portada completa (mancheta, titulares y bandas) se compone con una plantilla HTML y CSS y se exporta a PNG con Puppeteer, que ya está instalado.
- **Por qué:** los generadores de imagen escriben mal el texto, como el logo o la Ñ. Así el logo siempre es el oficial y los titulares son legibles y editables.
- **Pendiente:** alinearlo con cómo la plantee Elías.

## 4. Riesgos abiertos
| Riesgo | Impacto | Medida |
|---|---|---|
| Pages publica desde `rediseno-2` (deducción) | Alto: un push publica sin revisión | Migrar a `main` (documento 02) |
| Las skills de Elías escriben en otro formato de datos | Alto: no se actualizaría la web | Acordar el contrato del documento 05 antes de usarlas |
| Fotos de jugadores en base64 (40 MB) | Alto en móvil | Convertirlas a .webp en la v0.3 |
| API interna de Biwenger | Medio | Respaldo manual por captura |
| Publicar hoy con mucho alcance | Medio | P0 cerrado; P1 solo si sobra tiempo |
| Imágenes con IA de personas reales | Medio | Consentimiento del grupo y aviso en el pie |

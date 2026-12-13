# EL DIARIO NORTEÑO · Sistema de diseño y skills

## 1. Reparto de skills
| Skill | Para qué se usa aquí | Cuándo |
|---|---|---|
| **/hallmark** | Rediseños, páginas o componentes nuevos (`redesign`), auditorías (`audit`) y fijar el sistema (`lock the system` genera `design.md`). Revisión anti-IA con sloplint `--render`. | Solo cuando se nombre. Los cambios pequeños se hacen en el sistema existente, sin lanzarla. |
| **frontend-design** | Criterio estético en componentes nuevos (contadores, banner, hemeroteca, buscador). | En cada componente nuevo. |
| **apple-design** | Interacción y movimiento: menú móvil, desplegables, buscador, contadores y carrusel. | Revisión tras construir. |
| **animation-performance** | Tirones y rendimiento del movimiento. | Antes de cada publicación (si está instalada en la cuenta). |
| **crear-web-como-servicio** | Calidad de construcción: imágenes, rendimiento, accesibilidad e imágenes con IA. Su parte de Hostinger y de proxy NO aplica. | Al construir y optimizar. |
| **Skills de Elías** (GENERAR NOTICIA SECUNDARIA, GENERAR NOTICIA ACTUALIDAD, GENERAR PORTADA) | Contenido de cada edición. | En cada edición. |

**Orden de prioridad:** Floor de Hallmark y accesibilidad > `design.md` y tokens del repositorio > estilo del tema Sport > el resto.

## 2. Hallmark y el género de diario (conflictos resueltos)
- **Titulares en mayúsculas:** permitidos como titulares, sin espaciado extra entre letras.
- **Rótulos de sección:** son encabezados reales, nunca antetítulos pequeños en mayúsculas espaciadas. Hay que corregir "01 / TRAYECTORIA" en las páginas de club.
- **Emojis como icono** (medallas, 🐾, círculos de colores): se sustituyen por tipografía, color o SVG propio.
- **Textos unidos con punto medio:** se reescriben con coma o en líneas separadas.
- **Unas 80 palabras por pantalla:** la portada muestra titular y entradilla, y el texto completo va en la noticia o en un desplegable.
- **Fotos de la biblioteca de Hallmark:** nunca. Solo nuestras imágenes.
- **Datos:** no se inventan. Clasificación, fechas y palmarés salen de `data/`, de Biwenger o de la hoja histórica.
- **Contenido visible sin JavaScript:** los contadores muestran también la fecha y la hora en texto, y la portada no depende de JS para verse.

## 3. Logo
- **Fuente:** la mancheta de la portada Nº1 (`logo-referencia-portada-001.png`, recortada de `assets/img/cabeceras/PORTADA 001_El comienzo de algo bonito.png`).
- **Formato objetivo:** `assets/img/identidad/logo-diario-norteno.svg`, en vector y en dos versiones: completa (nombre y eslogan entre filetes) y compacta (solo el nombre, para la cabecera fija en móvil y para el pie).
- **Método:**
  - Opción A: vectorizar el recorte (subirlo de resolución y pasarlo por potrace).
  - Opción B: recrearlo con una fuente libre de serifas gruesas lo más parecida posible.
  - Se elige la versión más nítida a 390 px y en un favicon grande, y se enseñan las dos para validar.
- **Uso:** en todas las cabeceras (portada, clubes, MUSEO, hemeroteca), en el pie, en las imágenes Open Graph y en las portadas generadas. El escudo de la liga sigue siendo el favicon y el escudo flotante.

## 4. Sistema visual vigente
- Tokens en `:root` de `css/style.css`: espaciado (`--space-*`), tipografía (`--text-*`) y la marca. Todo color y toda fuente pasan por tokens.
- Desde la v0.3 se fija como `design.md` con `lock the system`, para que cualquier componente nuevo comparta el sistema.
- Puntos de corte que hay que probar: 390, 768, 1280 y 1440 px.

## 5. Referencias de patrón (no se copian)
| Referencia | Qué se toma |
|---|---|
| jornadaperfecta.com | Banner o cinta de noticias reales (lesiones, sanciones, onces probables), cuenta atrás de jornada, enlaces "Ver más" que llevan al listado completo y archivo ordenado por fecha. |
| futbolfantasy.com | Jerarquía de noticias (destacada, secundarias y lista), filtros por tipo o equipo y buscador. |
| Prensa deportiva española en papel | Mancheta, jerarquía de titulares y filetes. |

Las capturas de estas webs se guardan en Drive o en la carpeta ignorada `referencias/`, nunca en el repositorio.

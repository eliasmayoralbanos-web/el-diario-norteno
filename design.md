# Design: El Diario Norteño

El sistema fijado. Toda ejecución de Hallmark lo lee primero y todas las páginas lo comparten (portada, clubes, MUSEO, hemeroteca). Se cambia a propósito: este archivo es la regla. Prioridad: Floor de Hallmark y accesibilidad > este archivo > el resto.

## System
- Genre: editorial (prensa deportiva española en papel)
- Shape of the first page: Front Page (mancheta, menú en barra de tinta, carrusel de escudos, portada, última hora, clasificación como marcador, en el orden del día, actualidad)
- Theme: Sport (by request, elegido por Eli y Bichito) con la marca de El Diario Norteño en lugar del volt
- Axes: light/display-condensed/chromatic-red · posture: restrained

## Tokens
El `:root` de `css/style.css` es la fuente de verdad (no hay tokens.css aparte). Ningún color ni fuente fuera de estos roles:
```css
:root {
  --color-paper: #f7f5ef;  --color-paper-2: #eeebe2;  --color-paper-3: #e4e0d4;
  --color-ink: #171411;  --color-ink-2: #2b2723;  --color-muted: #5e5850;  --color-muted-on-ink: #c9c2b6;
  --color-rule: #cdc7ba;  --color-rule-2: #171411;  --color-rule-on-ink: #4a443d;
  --color-accent: #c90016;  --color-accent-deep: #a90012;  --color-accent-ink: #f7f5ef;
  --color-highlight: #ffd900;  --color-highlight-ink: #171411;
  --color-focus: #a90012;  --color-focus-on-ink: #ffd900;
  --font-display: "Saira Condensed", sans-serif;  --font-body: "Albert Sans", ui-sans-serif, sans-serif;
  --radius-card: 4px;  --radius-pill: 4px;  --rule-hair: 1px;  --rule-bar: 2px;  --shadow-card: none;
}
```
La escala de espaciado (`--space-*`), la tipográfica (`--text-*`), las curvas y las duraciones viven en el mismo `:root`.

## Marca
- Rojo `--color-accent` para la marca: logo, filetes del menú, farolillo rojo. Amarillo `--color-highlight` solo para destacar una cifra (el líder). Papel cálido, tinta casi negra.
- Logo: `assets/img/identidad/logo-diario-norteno.svg` (completo: nombre y eslogan entre filetes) y `logo-diario-norteno-compacto.svg` (solo el nombre, para la cabecera fija en móvil y el pie). Vectorizado de la mancheta de la portada Nº1; nunca se redibuja con una fuente.
- Escudo de la liga: el original es `escudo-liga-nortena.svg` (1600 px). En la web se usan sus copias ligeras: `-208.webp` (escudo flotante).
- Logo abreviado: `logo-dn.svg`, la D y la N de la mancheta en blanco sobre círculo rojo. De él salen el favicon (`favicon-dn-16`, `-32` y `-48.png`) y el icono de inicio en el móvil (`favicon-dn-180.png`).
- Fotos: las imágenes propias generadas con IA van en color (sin el duotono del tema), con su texto alternativo.

## Género de diario frente a Hallmark (resuelto)
- Titulares en mayúsculas con `--font-display`, sin espaciado extra entre letras.
- Rótulos de sección como encabezados reales (h2), nunca antetítulos en mayúsculas espaciadas ni "01 / …".
- Sin emojis como icono y sin textos unidos con punto medio.
- Portada: titular y entradilla; el texto completo en un desplegable o en la hemeroteca.

## Controls
- Primary: contorno de tinta `--rule-bar` · `--radius-card` · 44 px de alto mínimo · relleno de tinta al pasar y abierto.
- Secondary: enlace de texto subrayado, misma familia del cuerpo.
- Menú: barra de tinta, enlaces en `--font-display`, el activo subrayado en rojo.

## Motion
- Character: brisk; solo `transform` y `opacity`, `--dur-short`; ninguna revelación al hacer scroll; con reduced motion todo termina a la vez.
- Movimiento continuo permitido solo en la banda ÚLTIMA HORA (desplazamiento lineal y halo de alerta), siempre con pausa y con reduced motion.

## Components
- **Banda ÚLTIMA HORA** (solo portada, bajo el menú y encima de los contadores; sale si la noticia de `ultima_hora` lleva `banda`): barra de tinta con filete rojo inferior. Rótulo «ÚLTIMA HORA» en un bloque `--color-accent`, icono de alerta (SVG propio: círculo claro, triángulo rojo con exclamación) con halo rojo que late cada 1,6 s, titular fijo enlazado a `#ultima-hora` y resumen en desplazamiento continuo a unos 40 px/s (`js/banda.js`). Se para al pasar el ratón, con el foco y con el botón Pausar/Reanudar, que también para el icono. Con reduced motion: sin animación, resumen completo en varias líneas, sin copia ni botón. Sin JavaScript, sin botón. En móvil, dos filas.
- **Actualización de noticia**: bloque bajo la entradilla con filete izquierdo `--color-accent` sobre `--color-paper-2`, icono de flecha circular y la etiqueta ACTUALIZACIÓN en display con su fecha.
- **Botón «Abrir Biwenger»** (contadores, en todas las páginas que los llevan): control primario de contorno de tinta, 44 px de alto, icono de la app a 32 px a la izquierda. Enlace normal a `https://biwenger.as.com/`, sin pestaña nueva.

## Breakpoints
- Se prueba en 390, 768, 1280 y 1440 px. El móvil es el diseño principal.

## Exports
El `:root` de `css/style.css` en este proyecto. Los bloques Tailwind, DTCG o shadcn se añaden aquí si se piden.

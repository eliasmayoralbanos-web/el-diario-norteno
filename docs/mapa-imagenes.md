# Mapa de imágenes (v0.1 → webp)

- Generado con `scripts/optimizar-imagenes.mjs --fecha 2026-11-29` (`npm run imagenes -- --fecha 2026-11-29`).
- Los originales siguen en su sitio, sin cambios. `index.html` todavía apunta a ellos: el cambio de rutas llegará con el rediseño.
- Todas las versiones nuevas son `.webp`, pesan 200 KB como máximo, no superan 1600 px de ancho y no llevan EXIF, ICC ni XMP.
- La fecha `2026-11-29` del nombre es la de la conversión, como en los ejemplos del prompt. La fecha real de la edición sigue pendiente (diagnóstico, 2.9). Si cambia, se regenera con `--fecha aaaa-mm-dd --forzar`.

## Versión web

| Original | Nuevo | Antes | Después | Noticia en la que se usa |
| --- | --- | ---: | ---: | --- |
| `cabeceras/PORTADA 001_El comienzo de algo bonito.png` | `cabeceras/2026-11-29-portada-001-el-comienzo-de-algo-bonito.webp` | 2.349 KB | 172 KB | Noticia destacada: EL COMIENZO DE ALGO BONITO |
| `noticias/FOTO 001_Kmus lider.jpg` | `noticias/2026-11-29-kmus-lider.webp` | 137 KB | 54 KB | En el orden del día: KMUS IMPONE SU LEY: EL LÍDER NO DA TREGUA |
| `noticias/FOTO 002_Eli triste clausulazos.jfif` | `noticias/2026-11-29-eli-triste-clausulazos.webp` | 674 KB | 81 KB | En el orden del día: ELI, EN PIE DE GUERRA: LOS CLAUSULAZOS ENCIENDEN LA LIGA |
| `noticias/FOTO 003_Bichito ficha pedri.jfif` | `noticias/2026-11-29-bichito-ficha-pedri.webp` | 696 KB | 100 KB | Actualidad: BOMBAZO EN EL MERCADO: EL BICHITO FICHA A PEDRI |
| `noticias/FOTO 004_Sevi desesperado.jfif` | `noticias/2026-11-29-sevi-desesperado.webp` | 687 KB | 109 KB | Actualidad: SEVI BLINDERS NO LEVANTA CABEZA: CRISIS EN EL NOVENO PUESTO |
| `noticias/FOTO 005_Pelas horizonte.jfif` | `noticias/2026-11-29-pelas-horizonte.webp` | 899 KB | 180 KB | Actualidad: LOSRIZOSDEMICABESA RESUCITA: EL PELAS VUELVE A CREER |
| `noticias/FOTO 006_Ferro cuerda.jfif` | `noticias/2026-11-29-ferro-cuerda.webp` | 791 KB | 139 KB | Actualidad: FLORENTINO DIVERSIÓN, EN CAÍDA LIBRE: FERRO CIERRA LA TABLA |
| `noticias/FOTO 007_Flipao sudando.jfif` | `noticias/2026-11-29-flipao-sudando.webp` | 731 KB | 116 KB | Ninguna (diagnóstico, 2.2) |
| `noticias/FOTO 008_Juanyi reunion.jfif` | `noticias/2026-11-29-juanyi-reunion.webp` | 635 KB | 76 KB | Ninguna (diagnóstico, 2.2) |
| `noticias/FOTO 009_Coque albornoz.jfif` | `noticias/2026-11-29-coque-albornoz.webp` | 805 KB | 135 KB | Ninguna (diagnóstico, 2.2) |
| `noticias/FOTO 010_Cris entrevistado.jfif` | `noticias/2026-11-29-cris-entrevistado.webp` | 792 KB | 145 KB | Ninguna (diagnóstico, 2.2) |
| **Total** | | **9.195 KB** | **1.307 KB** | |
| **Solo las 7 que usa la web** | | **6.233 KB** | **835 KB** | El peso baja un 87 %. |

Todas conservan sus medidas originales (864×1152; Kmus 747×767; portada 1024×1536), porque ninguna llega a 1600 px de ancho y el script no amplía.

## Versión Open Graph (1200×630, sufijo `-og.webp`)

| Imagen | Peso | Encuadre |
| --- | ---: | --- |
| `cabeceras/2026-11-29-portada-001-el-comienzo-de-algo-bonito-og.webp` | 76 KB | manual: las caras de Eli y Bichito (y=0,30) |
| `noticias/2026-11-29-kmus-lider-og.webp` | 33 KB | manual: la cara, con el escudo detrás (y=0,25) |
| `noticias/2026-11-29-eli-triste-clausulazos-og.webp` | 43 KB | manual: la cara (y=0,30) |
| `noticias/2026-11-29-bichito-ficha-pedri-og.webp` | 48 KB | automático |
| `noticias/2026-11-29-sevi-desesperado-og.webp` | 58 KB | automático |
| `noticias/2026-11-29-pelas-horizonte-og.webp` | 59 KB | automático (sale de espaldas, como en la foto) |
| `noticias/2026-11-29-ferro-cuerda-og.webp` | 56 KB | automático |
| `noticias/2026-11-29-flipao-sudando-og.webp` | 61 KB | automático |
| `noticias/2026-11-29-juanyi-reunion-og.webp` | 63 KB | manual: la reunión, con el hombre de primer plano a la derecha (y=0,52) |
| `noticias/2026-11-29-coque-albornoz-og.webp` | 73 KB | automático |
| `noticias/2026-11-29-cris-entrevistado-og.webp` | 97 KB | manual: la cara (y=0,33) |

Notas:
- **Encuadre automático.** Usa `sharp.strategy.attention`, que busca la zona más llamativa de la imagen. En la primera pasada falló en 5 imágenes: en Eli se quedaba con el cartel, en Kmus con las manos y el rótulo, en Cris cortaba la frente, en Juanyi dejaba la sala vacía y en la portada se quedaba con el titular. Esas 5 llevan el encuadre manual de `scripts/encuadres-og.json`.
- **Por validar:** en `juanyi-reunion` no sé cuál de los presentes es Juanyi. He centrado el hombre de primer plano; si es otro, se cambia el valor `y` en `scripts/encuadres-og.json`.
- **Calidad:** las originales miden 864 px de ancho (la portada, 1024), así que para llegar a 1200×630 el script amplía alrededor de un 40 %. Se ve correcto, pero no es nitidez nativa. Si queremos vistas previas más nítidas, las imágenes nuevas deberían generarse a 1200 px de ancho o más.
- **WhatsApp y webp:** no todas las apps de mensajería muestran la vista previa cuando `og:image` es webp. Hay que probarlo con el primer enlace de noticia. Si falla, `--og-formato jpg` genera las OG en JPG sin tocar nada más.

## Uso en cada edición

```
npm run imagenes -- --fecha 2026-12-06 --solo noticias
```

- Solo procesa las imágenes que aún no tienen su versión `.webp`. Con `--forzar` las rehace todas.
- Si el encuadre automático de la OG falla, añade el slug a `scripts/encuadres-og.json` con la altura de la cara (0 = arriba, 1 = abajo) y vuelve a lanzar el script con `--forzar --solo "<parte del nombre original>"` (por ejemplo, `--solo "Juanyi"`).

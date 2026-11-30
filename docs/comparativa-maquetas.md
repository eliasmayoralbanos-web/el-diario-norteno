# Comparativa de maquetas de la portada

Fecha: 30 de noviembre de 2026. Rama: `rediseno`.
Las tres maquetas parten de la misma base (la v0.1 de Elías con las imágenes en webp, commit `9eeeca5`) y conservan todo su texto, sus 7 imágenes y sus 3 enlaces. Lo que cambia es la línea de diseño.

**Cómo verlas:** abre `maquetas/index.html` con doble clic. Salen las tres lado a lado, con un botón para pasar de móvil (390 px) a escritorio (1440 px), y enlaces a cada maqueta y a sus capturas de página entera. El detalle de cada una está en su `maquetas/<nombre>/handoff.md`.

Colores de marca en las tres: rojo #c90016 (oscuro #a90012), amarillo #ffd900 solo para destacar al líder y papel #f7f5ef. Ninguna usa fotos que no sean nuestras.

## A. Sport

| Aspecto | Sport |
| --- | --- |
| **Línea de diseño** | Diario deportivo de estadio. Papel claro, nombre del diario en rojo, menú en barra negra con el subrayado rojo de la v0.1. Las fotos van en color, tal como están. |
| **Tipografías** | Saira Condensed 800 (titulares, condensada y deportiva) y Albert Sans 400/500 (texto). |
| **Paleta** | Papel #f7f5ef y sus grises cálidos, tinta #171411, rojo #c90016 en el nombre, la regla del menú y el farolillo, amarillo #ffd900 en el líder y en el número de jornada. El rojo ocupa un 18 % de la primera pantalla. |
| **Jerarquía de la portada** | Escritorio: titular de la principal en 7 columnas y la portada impresa en 5. Luego Última hora en banda de papel, Clasificación, En el orden del día (Kmus domina), Actualidad en 4 filas y Crónicas. |
| **Clasificación** | Es la firma de la maqueta: un marcador de estadio en banda negra. El 14 de la jornada va sobre amarillo, la fila del líder entera en amarillo, el farolillo en rojo y una regla gruesa cierra el podio. Es la tabla más vistosa de las tres. |
| **Experiencia en móvil** | La primera pantalla muestra cabecera, menú, titular y la portada impresa. Fila de datos en 2×2. La tabla cabe sin scroll lateral. Es la página más larga en móvil (unos 6.300 px). |
| **Frases cambiadas** | 15, todas de forma: subtítulo de la tabla partido en dos líneas (sin punto medio), 5 emojis de la tabla quitados, entradillas provisionales (primera frase de cada texto) con el resto en «Leer noticia completa», y el rótulo «NOTICIA DESTACADA» solo para lectores de pantalla. Además, 2 textos alternativos reescritos (Kmus y Eli). Ninguna frase reescrita. |
| **Puntos fuertes** | La más «prensa deportiva» en color. Las imágenes con IA lucen tal cual, con sus rótulos. La clasificación es lo que más entra por los ojos y sube al tercer bloque. Es la única revisada en contexto limpio (7 hallazgos, todos resueltos). |
| **Riesgos** | La foto principal es a su vez una portada impresa, así que el nombre del diario y el titular salen dos veces en la primera pantalla. Página larga en móvil. Saira Condensed en titulares largos puede apretar demasiado. |

## B. Newsprint

| Aspecto | Newsprint |
| --- | --- |
| **Línea de diseño** | Primera plana clásica de periódico. Mancheta roja a todo el ancho entre dobles rayas, papel, filetes y columnas. Fotos en blanco y negro. |
| **Tipografías** | Zilla Slab 700 (titulares, con remate), Spectral 400/500 (texto, de lectura) y Libre Franklin 500 solo para las cifras de la tabla. |
| **Paleta** | Papel #f7f5ef, tinta casi negra, rojo #c90016 en la mancheta, el 14, el podio, el farolillo y la marca del menú, amarillo #ffd900 solo en los puntos del líder. Rojo en un 13 % de la primera pantalla. |
| **Jerarquía de la portada** | Escritorio: la principal ocupa dos tercios (titular grande, entradilla, botón y foto ancha) con Última hora debajo. El tercio derecho es En el orden del día. Luego Clasificación, Actualidad en 4 columnas y Crónicas. |
| **Clasificación** | Banda de papel gris entre dobles rayas. Rótulo y datos a la izquierda, tabla a la derecha con filetes y cifras tabulares. Podio con número rojo y nombre más grande, líder con los puntos sobre amarillo y farolillo en rojo oscuro. Sobria y muy legible. |
| **Experiencia en móvil** | Una columna. La primera pantalla muestra mancheta, titular, entradilla, botón y la foto entera (recortada a Eli y Bichito dándose la mano, sin el texto impreso). Actualidad pasa a filas con miniatura. Es la página más corta en móvil (unos 5.100 px). |
| **Frases cambiadas** | 17, todas de forma: las mismas que Sport más los dos párrafos de Kmus y Eli separados en dos `<p>` y el rótulo de jornada como pieza tipográfica. Además, 3 textos alternativos reescritos. Añade la fecha «17 de noviembre de 2026» sacada de la imagen de portada, pendiente de confirmar (la portada dice «LUNES» y ese día es martes). |
| **Puntos fuertes** | La más legible y la más corta en móvil. La primera pantalla no repite nada. Es la que mejor aguanta textos largos y la más fácil de mantener cada semana. |
| **Riesgos** | Se parece más a un diario generalista que a uno deportivo. El blanco y negro apaga las imágenes con IA, que son la gracia del diario. Revisión final hecha sobre capturas, no en contexto limpio. |

## C. Manifesto

| Aspecto | Manifesto |
| --- | --- |
| **Línea de diseño** | Tabloide contundente. Fondo casi negro, cabecera roja como la de un tabloide, titular de cartel enorme y fotos en duotono. |
| **Tipografías** | Anton (titulares, en mayúsculas, muy condensada) y Public Sans 400/500/600 (texto). |
| **Paleta** | Fondo casi negro cálido y tinta blanco roto, rojo #c90016 en la cabecera, el botón, el 14, el podio y el farolillo. Para texto rojo sobre negro se aclara a #e01a2b, porque #c90016 sobre negro no llega al contraste mínimo. Amarillo #ffd900 solo en los puntos del líder. Papel #f7f5ef en el inserto de la clasificación. |
| **Jerarquía de la portada** | Escritorio: titular de cartel (unos 120 px) en tres líneas junto a la foto a sangre. Luego Última hora, En el orden del día (Kmus 7 columnas, Eli 5), Clasificación, Actualidad en filas y Crónicas. Cada sección lleva una barra de tinta. |
| **Clasificación** | Un inserto en papel claro sobre el pliego negro, como una página metida dentro del periódico. Podio con número rojo, líder más grande con los puntos en amarillo y farolillo en rojo oscuro bajo una raya roja. Destaca porque es la única zona clara. |
| **Experiencia en móvil** | La primera pantalla es la más potente: cabecera roja, menú, foto recortada al apretón de manos (sin el texto impreso), titular de cartel, entradilla y botón. La tabla cabe sin scroll lateral. Unos 5.400 px. |
| **Frases cambiadas** | 18, todas de forma: las mismas que Newsprint más el titular partido en tres líneas fijas (EL COMIENZO / DE ALGO / BONITO). Añade la fecha «Lunes, 30 de noviembre de 2026» (la de hoy) y «Nº 1», pendientes de confirmar. Ninguna frase reescrita. |
| **Puntos fuertes** | La que más impacta al abrir el enlace desde WhatsApp. La primera pantalla no repite nada y el titular manda. Es la más cercana al tono satírico y de pique entre amigos. |
| **Riesgos** | Leer textos largos en blanco sobre negro cansa más. El duotono quita el color a las imágenes con IA. Anton en titulares muy largos ocupa mucho alto en móvil. El rojo de texto no es exactamente el de marca. Revisión final hecha sobre capturas, no en contexto limpio. |

## Pendiente en las tres

- El texto de «CONTINÚAN LAS TENSIONES ENTRE RAJADORES Y BLINDERS», que solo existe dentro de la imagen de portada.
- La errata «Imparcial, y si mentiras» (seguramente «y sin mentiras»): se ha dejado tal cual hasta que Elías diga.
- Nombres y apellidos reales en los textos (el repositorio es público): siguen como en la v0.1 hasta que se decida si van apodos.
- La fecha y el número de la edición.
- Una foto horizontal de Eli y Bichito sin texto impreso (1600 px o más) mejoraría las tres.
- Entradillas escritas por nosotros en vez de la primera frase de cada texto.

## Recomendación

**Manifesto como base, con las fotos en color de Sport.**

1. **El público entra desde WhatsApp con el móvil**, y Manifesto es la que mejor resuelve esa primera pantalla: cabecera, foto limpia, titular de cartel y botón, sin repetir el nombre ni el titular. Sport la repite (la foto es una portada impresa) y Newsprint es correcta pero tranquila.
2. **Es la que más suena a lo que es el diario**: un tabloide satírico de pique entre amigos, en rojo, negro y amarillo, que es justo la referencia de prensa deportiva española que marca CLAUDE.md. Newsprint queda más cerca de un diario generalista.
3. **La portada muestra poco texto** (titular y entradilla; lo largo va en «Leer noticia completa» y, desde la v0.2, en la página de cada noticia), así que el riesgo de leer sobre negro se limita a esas páginas, que pueden ir sobre papel claro como ya va la clasificación.
4. **El ajuste**: pasar las fotos del duotono al color, como en Sport. Las imágenes con IA son la gracia del diario y en duotono pierden mucho.

Si Elías prefiere algo más clásico y cómodo de leer, la segunda opción es **Newsprint con fotos en color**: es la más legible y la más corta en móvil. Sport la dejaría como fuente de ideas (el marcador de la clasificación) más que como base, mientras la foto principal sea una portada impresa.

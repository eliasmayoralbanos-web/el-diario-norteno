# EL DIARIO NORTEÑO · Guía rápida de colaboración (1 página)

**Idea base:** GitHub es la única fuente de verdad. Lo que no está en `main`, no está publicado. Claude (Adrián) y ChatGPT (Elías) trabajan con el mismo contexto: `CLAUDE.md` + `docs/proyecto/` + las skills de `.claude/skills/`.

## 1. Pedir un cambio: la plantilla de 5 líneas
Sirve igual en Claude y en ChatGPT:
```
TIPO: noticia | portada | cambio de diseño | datos (clasificación, jornadas, noticias reales)
QUÉ: una o dos frases con la idea («Crónica de la J16: Kmus gana con 87 puntos»)
DATOS REALES: puntos, fichajes, fechas… (si falta algo, que lo marque [PENDIENTE], nunca que lo invente)
MATERIAL: fotos o capturas adjuntas (las selfies originales nunca se suben al repositorio)
RAMA: edicion/aaaa-mm-dd (noticias) o rediseno-N (diseño)
```

## 2. Adrián en Claude Code (escribe en el repositorio)
1. Abre la carpeta del repositorio. Pega la plantilla.
2. Claude crea la rama desde `main`, cambia `data/` o el código y ejecuta `npm run generar`.
3. Lo comprueba en 390 y 1440 px, hace los commits y la PR.
4. Avisa a Elías con el enlace de la PR y las capturas (Drive › 04. IMAGENES Y DISEÑO › vX).

## 3. Elías en ChatGPT (redacta; GitHub web para publicar)
1. Proyecto de ChatGPT «Diario Norteño» con estos archivos como conocimiento: `CLAUDE.md`, `docs/proyecto/01`, `04`, `05` y sus 3 skills.
2. Pega la plantilla. ChatGPT devuelve el bloque JSON de `data/noticias.json` (contrato en `docs/proyecto/05`) y el texto de la noticia.
3. Para publicarlo hay dos caminos:
   - Se lo pasa a Adrián.
   - O en github.com: rama nueva › editar `data/noticias.json` › «Commit changes» › «Create pull request». El HTML lo regenera Adrián con `npm run generar` en la misma PR.

## 4. GitHub: revisar y publicar
- **Una PR por idea**, con una rama nueva desde `main`. Nunca se trabaja directamente en `main`.
- **Revisa y aprueba el otro:** quien no la ha hecho aprueba (Review › Approve) y quien la hizo la fusiona (Merge pull request).
- **Publicación:** Pages publica `main` solo en 1 a 3 minutos. Compruébalo en Actions («pages build and deployment» en verde) y en el móvil (recarga forzada).
- **Etiquetas:** las versiones de diseño llevan etiqueta (`v0.3`, `v0.3.1`…). Las ediciones de noticias, no.
- **Volver atrás:** abrir la PR fusionada › «Revert» › fusionar la PR que se crea. Nunca `push --force`.

## 5. Buenas prácticas
- **Datos:** nada inventado. Puntos, fechas y fichajes, de Biwenger o laliga.com, con fecha de consulta.
- **Textos de Elías:** no se reescriben. Si una regla obliga a cambiar una frase, va en la PR con su versión de antes y de después.
- **Webs de terceros:** FútbolFantasy y Jornada Perfecta solo se enlazan; no se copian ni se rastrean.
- **Claves:** fuera del repositorio. Biwenger y Gemini van en `.env.local` o en Secrets de Actions.
- **Skills:** la copia maestra está en `.claude/skills/`. Si Elías cambia una en ChatGPT, sube el `.md` en una PR para que las dos versiones sigan iguales.

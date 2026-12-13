# EL DIARIO NORTEÑO · Git, versiones y publicación

## 1. Principios
1. **Cada versión publicada de Elías queda congelada** con una etiqueta (`v0.1-elias`, `v0.2-elias`…). Nadie la reescribe.
2. **Cada iteración va en una rama nueva** que parte de la última versión publicada. Diseño o funcionalidad: `rediseno-3`, `rediseno-4`… Noticias: `edicion/aaaa-mm-dd`.
3. **Se publica con el OK de los dos,** mediante una pull request (PR) en GitHub.
4. **Antes de empezar:** `git fetch --all` y partir de lo último. **Al terminar:** commit con un mensaje claro y `git push`.

## 2. Situación actual y modelo propuesto
**Hoy (deducción):** GitHub Pages publica desde `rediseno-2`, porque `main` sigue en la v0.1. Hay un riesgo: cualquier push a `rediseno-2` se publica al momento y además modifica la versión de Elías.

**Modelo propuesto (lo decide Elías, que es el propietario):**
- `main` = lo publicado. GitHub Pages publica siempre desde `main`, carpeta raíz (`/ (root)`).
- Las ramas de trabajo nunca se publican directamente: se fusionan en `main` mediante una PR aprobada.
- Cada fusión lleva su etiqueta: `v0.3`, `v0.4`… Las de Elías, `vX-elias`.

**Paso único de migración (solo Elías puede tocar Settings):**
1. Etiquetar el estado actual: `git tag v0.2-elias origin/rediseno-2` y `git push origin v0.2-elias`. Claude Code puede hacerlo.
2. Cuando la v0.3 esté aprobada, fusionar la PR `rediseno-3 → main`. Al venir de `rediseno-2`, incluye todo el trabajo de Elías.
3. En GitHub: *Settings*, *Pages*, *Build and deployment*, *Source: Deploy from a branch*, *Branch: main / (root)* y *Save*. La web tarda unos minutos en actualizarse.

**Alternativa si hoy Elías prefiere no tocar `main`:** que cambie Pages a `rediseno-3`. Funciona, pero se pierde la regla de que lo publicado vive en `main`. Se puede hacer como solución puntual y migrar después.

## 3. Ciclo de una iteración (diseño o funcionalidad)
1. **Preparar en Claude Code:** `git fetch --all`, crear `rediseno-N` desde la última versión publicada, comprobar que el árbol de trabajo está limpio y que existe la etiqueta de la versión anterior.
2. **Construir** por bloques, con un commit por bloque. Sin tocar nada fuera del alcance acordado.
3. **QA:**
   - Ver en local con `npx serve .`. Con `file://` no funciona la lectura de JSON.
   - Probar en 390, 768, 1280 y 1440 px.
   - Pasar sloplint `--render` sin ningún FAIL y la auditoría de animation-performance.
   - Comprobar enlaces e imágenes en todas las páginas.
   - Verificar la vista previa de WhatsApp.
4. **Validar:** `git push`, abrir la PR con el resumen y las capturas (también en Drive) y enviar un mensaje a Elías.
5. **Publicar:** Elías aprueba y se fusiona la PR. Etiqueta y comprobación en la web real desde el móvil.

## 4. Ciclo de una edición (noticias)
1. **Nota de voz o brief** en el chat del proyecto o directamente en Claude Code.
2. **Skill de Elías** según el tipo: portada, orden del día o actualidad. Genera textos, imagen y datos.
3. **Rama** `edicion/aaaa-mm-dd`: se regenera la web, se revisa en local y se abre la PR.
4. **OK del otro**, fusión y publicación. El mensaje para el grupo de WhatsApp sale ya preparado.

## 5. Convivencia entre los dos
- **Al empezar la sesión:** `git pull`. Si los dos trabajáis a la vez, cada uno en su rama.
- **Conflictos:** nunca se resuelven a ciegas. Claude Code explica qué choca y se decide.
- **Skills compartidas:** la copia maestra está en el repositorio, en `.claude/skills/<nombre>/SKILL.md`. Cuando Elías las actualice, `git pull` y las tenemos los dos. La copia en la cuenta de claude.ai, si se usa desde el chat, se actualiza a partir de la del repositorio.
- **Recuperar una versión:** `git checkout v0.2-elias` para verla. Volver a publicar una versión anterior es una PR que revierte, nunca un `push --force`.

## 6. Qué nunca se sube al repositorio (es público)
- Selfies ni fotos originales sin editar (van en Drive).
- Claves de API: GEMINI_API_KEY y las credenciales de Biwenger. Van en variables de entorno locales o en *Secrets* de GitHub Actions.
- Capturas de webs de terceros (jornadaperfecta, futbolfantasy). Van en Drive o en una carpeta ignorada por Git.

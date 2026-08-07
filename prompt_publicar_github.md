# Prompt para Claude Code — Publicar la encuesta en GitHub Pages

Pega esto en Claude Code, dentro de esta carpeta (`Proyecto Tilapia`):

---

Este es un proyecto nuevo, sin repositorio de git todavía. Es un sitio estático (sin build, sin npm) con dos páginas: `index.html` (encuesta pública) y `admin.html` (panel de administrador), más las carpetas `css/` y `js/`. Necesito que lo publiques en GitHub Pages:

1. Inicializa git en esta carpeta si no lo está ya (`git init`), y confirma la rama principal se llame `main`.
2. Crea un `.gitignore` básico si hace falta (no debería haber nada que ignorar aquí, es todo estático).
3. Agrega y commitea todos los archivos: `git add -A && git commit -m "Encuesta de satisfacción — versión inicial"`.
4. Crea un repositorio nuevo en GitHub y publícalo:
   - Si tienes `gh` (GitHub CLI) instalado y autenticado, usa `gh repo create` (pregúntame el nombre si no lo tengo definido, sugiero `EncuestaTilapia`, público) y luego `git push -u origin main`.
   - Si no tienes `gh` disponible o no está autenticado, dime exactamente qué comando de `git remote add origin ...` necesitas que corra, después de que yo cree el repo vacío manualmente en github.com — dime el nombre sugerido para que yo lo cree.
5. Habilita GitHub Pages para este repo, sirviendo desde la rama `main` y la carpeta raíz (`/`). Si tienes `gh` autenticado, intenta hacerlo por API (`gh api -X POST repos/{owner}/{repo}/pages -f "source[branch]=main" -f "source[path]=/"`); si falla o no tienes `gh`, dime que lo active yo manualmente en Settings → Pages del repo (es un solo clic).
6. Al terminar, dame el link final del sitio (debería verse como `https://TU-USUARIO.github.io/NOMBRE-REPO/`) y confírmame que tanto `index.html` como `admin.html` cargan ahí.

**Importante — no lo olvides:** el archivo `js/firebase-config.js` todavía tiene valores de ejemplo (`TU_API_KEY`, etc.). El sitio no va a funcionar de verdad (ni el formulario ni el login del admin) hasta que yo siga los pasos del `README.md` para crear el proyecto de Firebase y pegue ahí la configuración real — eso es algo que hago yo manualmente en la consola de Firebase, no depende de ti. Publica igual el sitio con los valores de ejemplo por ahora; lo actualizo y hago push de nuevo cuando tenga las credenciales reales.

---

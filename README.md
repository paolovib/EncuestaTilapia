# Encuesta de Satisfacción — Filetes de Tilapia

Sitio estático (sin build, sin npm) con dos páginas:

- **`index.html`** — el formulario público de la encuesta (el link que se comparte con los clientes).
- **`admin.html`** — el panel de administrador, protegido con usuario/contraseña, con métricas, gráficas, tabla completa y exportar a Excel.

Guarda las respuestas en **Firestore** (base de datos de Firebase) y el login del admin usa **Firebase Authentication**. No necesitas saber programar para desplegarlo — son puros pasos de configuración. Tiempo estimado: 15-20 minutos la primera vez.

---

## 1. Crear el proyecto de Firebase

1. Ve a [console.firebase.google.com](https://console.firebase.google.com) e inicia sesión con una cuenta de Google.
2. **Agregar proyecto** → ponle un nombre (ej. "Encuesta Tilapia") → puedes desactivar Google Analytics, no hace falta → **Crear proyecto**.

## 2. Activar la base de datos (Firestore)

1. En el menú izquierdo: **Compilación → Firestore Database** → **Crear base de datos**.
2. Elige **Modo de producción** → selecciona la ubicación más cercana (ej. `us-central` o `southamerica-east1`) → **Habilitar**.
3. Ve a la pestaña **Reglas** y reemplaza todo el contenido por esto:

   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /respuestas_tilapia/{respuestaId} {
         allow create: if true;
         allow read, update, delete: if request.auth != null;
       }
     }
   }
   ```

   Esto permite que CUALQUIERA pueda enviar una respuesta (necesario para el formulario público), pero solo alguien logueado (el admin) puede leerlas o borrarlas. Clic en **Publicar**.

## 3. Activar el login del admin (Authentication)

1. Menú izquierdo: **Compilación → Authentication** → **Comenzar**.
2. En la pestaña **Sign-in method**, habilita **Correo electrónico/contraseña**.
3. Ve a la pestaña **Users** → **Add user** → escribe el correo y contraseña que va a usar tu cliente para entrar al panel de admin (ej. `admin@suempresa.com`). Guárdalo, esas son las credenciales de acceso al dashboard.

   *Puedes crear más de un usuario aquí si quieres que varias personas tengan acceso.*

## 4. Obtener la configuración del proyecto

1. Clic en el ícono de engranaje ⚙️ (arriba, junto a "Descripción general del proyecto") → **Configuración del proyecto**.
2. Baja hasta **"Tus apps"** → clic en el ícono `</>` (Web) → ponle un apodo (ej. "Encuesta Web") → **Registrar app** (no hace falta el paso de Firebase Hosting, sáltalo).
3. Te va a mostrar un bloque de código con `apiKey`, `authDomain`, `projectId`, etc. — copia esos valores.
4. Abre el archivo **`js/firebase-config.js`** de este proyecto y reemplaza los valores de ejemplo por los tuyos:

   ```js
   window.firebaseConfig = {
     apiKey: "AIza...",
     authDomain: "tu-proyecto.firebaseapp.com",
     projectId: "tu-proyecto",
     storageBucket: "tu-proyecto.appspot.com",
     messagingSenderId: "123456789",
     appId: "1:123456789:web:abcdef",
   };
   ```

## 5. Publicar en GitHub Pages

No necesitas usar la terminal ni git — se puede hacer todo desde el navegador:

1. Ve a [github.com](https://github.com) → **New repository** → ponle un nombre (ej. `EncuestaTilapia`) → público → **Create repository**.
2. En la página del repo recién creado, clic en **"uploading an existing file"** (o el botón Add file → Upload files).
3. Arrastra TODOS los archivos y carpetas de este proyecto (`index.html`, `admin.html`, `README.md`, la carpeta `css/` completa, la carpeta `js/` completa — con el `firebase-config.js` ya editado con tus datos) → **Commit changes**.
4. Ve a **Settings** (del repo) → **Pages** (menú izquierdo) → en "Source" elige la rama `main` y la carpeta `/ (root)` → **Save**.
5. Espera 1-2 minutos y recarga la página — va a mostrar el link público, algo como:

   `https://tu-usuario.github.io/EncuestaTilapia/`

   El formulario queda en esa URL directamente, y el panel de admin en:

   `https://tu-usuario.github.io/EncuestaTilapia/admin.html`

## 6. Probarlo

1. Abre el link del formulario, respóndelo como si fueras un cliente, envíalo.
2. Abre el link de `admin.html`, entra con el correo/contraseña que creaste en el paso 3.
3. Deberías ver esa respuesta reflejada al instante en el dashboard (KPIs, gráficas y tabla) — la conexión es en tiempo real.

---

## Notas

- **Compartir el formulario:** desde el panel de admin, el botón "📱 QR / Link" genera un código QR y el link listo para copiar y compartir con tus clientes (por WhatsApp, impreso en el empaque, etc.).
- **Exportar:** el botón "📥 Exportar Excel" descarga TODAS las respuestas actuales en un `.xlsx` con columnas legibles.
- **Cambios futuros:** si más adelante quieres agregar/quitar preguntas, cambiar textos o el diseño, son solo archivos HTML/CSS/JS planos — se puede volver a compartir este proyecto conmigo para hacerle ajustes.
- **Costo:** el plan gratuito de Firebase (Spark) alcanza sin problema para el volumen de una encuesta de este tamaño. GitHub Pages es gratis siempre.

// ⚠️ REEMPLAZA estos valores con los de TU proyecto de Firebase.
// Los obtienes en: Firebase Console → ⚙️ Configuración del proyecto →
// desplázate hasta "Tus apps" → app web → "Config".
// Ver README.md para la guía paso a paso completa.

window.firebaseConfig = {
  apiKey: "TU_API_KEY",
  authDomain: "TU_PROYECTO.firebaseapp.com",
  projectId: "TU_PROYECTO",
  storageBucket: "TU_PROYECTO.appspot.com",
  messagingSenderId: "TU_SENDER_ID",
  appId: "TU_APP_ID",
};

// Nombre de la colección de Firestore donde se guardan las respuestas.
// Si cambias esto, cámbialo también en survey.js y admin.js.
window.COLECCION_RESPUESTAS = "respuestas_tilapia";

// ⚠️ REEMPLAZA estos valores con los de TU proyecto de Firebase.
// Los obtienes en: Firebase Console → ⚙️ Configuración del proyecto →
// desplázate hasta "Tus apps" → app web → "Config".
// Ver README.md para la guía paso a paso completa.

window.firebaseConfig = {
  apiKey: "AIzaSyAsgpGranReqjzlSY8Jw1DTu-9k_WjKN_E",
  authDomain: "encuesta-tilapia.firebaseapp.com",
  projectId: "encuesta-tilapia",
  storageBucket: "encuesta-tilapia.firebasestorage.app",
  messagingSenderId: "797187938610",
  appId: "1:797187938610:web:9d12e61e618cea99591f2b",
};

// Nombre de la colección de Firestore donde se guardan las respuestas.
// Si cambias esto, cámbialo también en survey.js y admin.js.
window.COLECCION_RESPUESTAS = "respuestas_tilapia";

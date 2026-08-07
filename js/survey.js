import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const app = initializeApp(window.firebaseConfig);
const db = getFirestore(app);

const form = document.getElementById("form-encuesta");
const btnEnviar = document.getElementById("btn-enviar");
const errorMsg = document.getElementById("error-msg");
const pantallaExito = document.getElementById("pantalla-exito");

// Resalta visualmente la opción marcada dentro de cada grupo de radios.
document.querySelectorAll(".opciones input[type=radio]").forEach((input) => {
  input.addEventListener("change", () => {
    const grupo = input.closest(".opciones");
    grupo.querySelectorAll(".opcion").forEach((op) => op.classList.remove("seleccionada"));
    input.closest(".opcion").classList.add("seleccionada");
  });
});

// Muestra el campo de texto libre solo si eligió "Otro" en dónde compraste.
const radiosDonde = document.querySelectorAll('input[name="donde_compraste"]');
const campoOtro = document.getElementById("donde_compraste_otro");
radiosDonde.forEach((input) => {
  input.addEventListener("change", () => {
    campoOtro.style.display = input.value === "Otro" && input.checked ? "block" : "none";
  });
});

function valorRadio(nombre) {
  const marcado = form.querySelector(`input[name="${nombre}"]:checked`);
  return marcado ? marcado.value : null;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  errorMsg.style.display = "none";

  const respuesta = {
    satisfaccion_general: valorRadio("satisfaccion_general"),
    sabor: valorRadio("sabor"),
    frescura_color: valorRadio("frescura_color"),
    calibre: valorRadio("calibre"),
    cantidad_paquete: valorRadio("cantidad_paquete"),
    empaque: valorRadio("empaque"),
    precio: valorRadio("precio"),
    recompra: valorRadio("recompra"),
    nps: valorRadio("nps") !== null ? Number(valorRadio("nps")) : null,
    mejora: form.querySelector('textarea[name="mejora"]').value.trim(),
    donde_compraste: valorRadio("donde_compraste"),
    donde_compraste_otro:
      valorRadio("donde_compraste") === "Otro" ? campoOtro.value.trim() : "",
    creadoEn: serverTimestamp(),
  };

  // Las 9 primeras preguntas son obligatorias; "mejora" y la info adicional son opcionales.
  const obligatorias = [
    "satisfaccion_general",
    "sabor",
    "frescura_color",
    "calibre",
    "cantidad_paquete",
    "empaque",
    "precio",
    "recompra",
    "nps",
  ];
  const faltante = obligatorias.some((campo) => respuesta[campo] === null || respuesta[campo] === undefined);
  if (faltante) {
    errorMsg.style.display = "block";
    errorMsg.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }

  btnEnviar.disabled = true;
  btnEnviar.textContent = "Enviando...";

  try {
    await addDoc(collection(db, window.COLECCION_RESPUESTAS), respuesta);
    form.style.display = "none";
    pantallaExito.style.display = "block";
    window.scrollTo({ top: 0, behavior: "smooth" });
  } catch (err) {
    console.error("Error al guardar la respuesta:", err);
    errorMsg.textContent = "Hubo un problema al enviar tu respuesta. Por favor intenta de nuevo.";
    errorMsg.style.display = "block";
    btnEnviar.disabled = false;
    btnEnviar.textContent = "Enviar respuesta";
  }
});

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore,
  collection,
  onSnapshot,
  query,
  orderBy,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {
  getAuth,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const app = initializeApp(window.firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

const pantallaLogin = document.getElementById("pantalla-login");
const pantallaDashboard = document.getElementById("pantalla-dashboard");
const formLogin = document.getElementById("form-login");
const loginError = document.getElementById("login-error");
const btnLogin = document.getElementById("btn-login");
const btnLogout = document.getElementById("btn-logout");

let unsubscribeSnapshot = null;

// --- Autenticación ---

formLogin.addEventListener("submit", async (e) => {
  e.preventDefault();
  loginError.style.display = "none";
  btnLogin.disabled = true;
  btnLogin.textContent = "Ingresando...";

  const email = document.getElementById("login-email").value.trim();
  const password = document.getElementById("login-password").value;

  try {
    await signInWithEmailAndPassword(auth, email, password);
  } catch (err) {
    console.error("Error de login:", err);
    loginError.textContent = "Correo o contraseña incorrectos.";
    loginError.style.display = "block";
  } finally {
    btnLogin.disabled = false;
    btnLogin.textContent = "Ingresar";
  }
});

btnLogout.addEventListener("click", () => signOut(auth));

onAuthStateChanged(auth, (user) => {
  if (user) {
    pantallaLogin.style.display = "none";
    pantallaDashboard.style.display = "block";
    iniciarEscuchaRespuestas();
  } else {
    pantallaDashboard.style.display = "none";
    pantallaLogin.style.display = "block";
    if (unsubscribeSnapshot) {
      unsubscribeSnapshot();
      unsubscribeSnapshot = null;
    }
  }
});

// --- Escucha en tiempo real de las respuestas ---

function iniciarEscuchaRespuestas() {
  const q = query(collection(db, window.COLECCION_RESPUESTAS), orderBy("creadoEn", "desc"));
  unsubscribeSnapshot = onSnapshot(q, (snapshot) => {
    const respuestas = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    renderDashboard(respuestas);
  });
}

// --- Config de escalas / colores compartidos ---

const MAPA_5 = { Excelente: 5, "Muy bueno": 4, Bueno: 3, Regular: 2, Malo: 1 };
const ORDEN_5 = ["Excelente", "Muy bueno", "Bueno", "Regular", "Malo"];
const COLORES_5 = ["#2e9e5b", "#7fc99a", "#e8a93a", "#f0c27b", "#d9534f"];

const ORDEN_CALIBRE = ["Sí, fue ideal", "Muy pequeño", "Muy grande"];
const COLORES_CALIBRE = ["#2e9e5b", "#e8a93a", "#d9534f"];

const ORDEN_CANTIDAD = ["Muy adecuada", "Adecuada", "Poca cantidad", "Demasiada cantidad"];
const COLORES_CANTIDAD = ["#2e9e5b", "#7fc99a", "#e8a93a", "#d9534f"];

const ORDEN_PRECIO = ["Muy justo", "Justo", "Algo caro", "Muy caro"];
const COLORES_PRECIO = ["#2e9e5b", "#7fc99a", "#e8a93a", "#d9534f"];

const ORDEN_RECOMPRA = ["Sí, definitivamente", "Probablemente sí", "No estoy seguro(a)", "Probablemente no", "No"];
const COLORES_RECOMPRA = ["#2e9e5b", "#7fc99a", "#e8a93a", "#f0c27b", "#d9534f"];

const ORDEN_DONDE = ["Supermercado", "Tienda", "Pedido por WhatsApp", "Otro"];
const COLORES_DONDE = ["#0f6e8c", "#3d9bb8", "#7fc4d8", "#c8e2ea"];

const graficasActivas = {};

function contarPorCategoria(respuestas, campo, orden) {
  const conteo = Object.fromEntries(orden.map((k) => [k, 0]));
  respuestas.forEach((r) => {
    if (r[campo] && conteo[r[campo]] !== undefined) conteo[r[campo]]++;
  });
  return orden.map((k) => conteo[k]);
}

function renderBarra(canvasId, labels, data, colores) {
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;
  if (graficasActivas[canvasId]) graficasActivas[canvasId].destroy();
  graficasActivas[canvasId] = new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [{ data, backgroundColor: colores }],
    },
    options: {
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
      responsive: true,
    },
  });
}

function renderDona(canvasId, labels, data, colores) {
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;
  if (graficasActivas[canvasId]) graficasActivas[canvasId].destroy();
  graficasActivas[canvasId] = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels,
      datasets: [{ data, backgroundColor: colores }],
    },
    options: {
      plugins: { legend: { position: "bottom" } },
      responsive: true,
    },
  });
}

// --- Render principal del dashboard ---

function renderDashboard(respuestas) {
  const total = respuestas.length;

  // KPI: total
  document.getElementById("kpi-total").textContent = total;

  // KPI: satisfacción general promedio
  const valoresSatisfaccion = respuestas
    .map((r) => MAPA_5[r.satisfaccion_general])
    .filter((v) => v !== undefined);
  const promedioSatisfaccion =
    valoresSatisfaccion.length > 0
      ? (valoresSatisfaccion.reduce((a, b) => a + b, 0) / valoresSatisfaccion.length).toFixed(1)
      : "—";
  document.getElementById("kpi-satisfaccion").textContent =
    valoresSatisfaccion.length > 0 ? `${promedioSatisfaccion} / 5` : "—";

  // KPI: NPS = %promotores(9-10) - %detractores(0-6)
  const npsValores = respuestas.map((r) => r.nps).filter((v) => typeof v === "number");
  let npsTexto = "—";
  let promotores = 0, pasivos = 0, detractores = 0;
  if (npsValores.length > 0) {
    npsValores.forEach((v) => {
      if (v >= 9) promotores++;
      else if (v >= 7) pasivos++;
      else detractores++;
    });
    const nps = Math.round(((promotores - detractores) / npsValores.length) * 100);
    npsTexto = nps > 0 ? `+${nps}` : `${nps}`;
  }
  document.getElementById("kpi-nps").textContent = npsTexto;

  // KPI: % recompra positiva (Sí, definitivamente + Probablemente sí)
  const recompraValida = respuestas.filter((r) => r.recompra).length;
  const recompraPositiva = respuestas.filter(
    (r) => r.recompra === "Sí, definitivamente" || r.recompra === "Probablemente sí",
  ).length;
  document.getElementById("kpi-recompra").textContent =
    recompraValida > 0 ? `${Math.round((recompraPositiva / recompraValida) * 100)}%` : "—";

  // Gráficas de distribución
  renderBarra("chart-satisfaccion_general", ORDEN_5, contarPorCategoria(respuestas, "satisfaccion_general", ORDEN_5), COLORES_5);
  renderBarra("chart-sabor", ORDEN_5, contarPorCategoria(respuestas, "sabor", ORDEN_5), COLORES_5);
  renderBarra("chart-frescura_color", ORDEN_5, contarPorCategoria(respuestas, "frescura_color", ORDEN_5), COLORES_5);
  renderBarra("chart-empaque", ORDEN_5, contarPorCategoria(respuestas, "empaque", ORDEN_5), COLORES_5);
  renderBarra("chart-precio", ORDEN_PRECIO, contarPorCategoria(respuestas, "precio", ORDEN_PRECIO), COLORES_PRECIO);
  renderBarra("chart-calibre", ORDEN_CALIBRE, contarPorCategoria(respuestas, "calibre", ORDEN_CALIBRE), COLORES_CALIBRE);
  renderBarra("chart-cantidad_paquete", ORDEN_CANTIDAD, contarPorCategoria(respuestas, "cantidad_paquete", ORDEN_CANTIDAD), COLORES_CANTIDAD);
  renderBarra("chart-recompra", ORDEN_RECOMPRA, contarPorCategoria(respuestas, "recompra", ORDEN_RECOMPRA), COLORES_RECOMPRA);
  renderDona("chart-nps", ["Promotores (9-10)", "Pasivos (7-8)", "Detractores (0-6)"], [promotores, pasivos, detractores], ["#2e9e5b", "#e8a93a", "#d9534f"]);
  renderBarra("chart-donde_compraste", ORDEN_DONDE, contarPorCategoria(respuestas, "donde_compraste", ORDEN_DONDE), COLORES_DONDE);

  // Comentarios de mejora
  const comentarios = respuestas.filter((r) => r.mejora && r.mejora.trim() !== "");
  const listaComentarios = document.getElementById("lista-comentarios");
  if (comentarios.length === 0) {
    listaComentarios.innerHTML = '<p style="color: var(--texto-dim);">Todavía no hay comentarios.</p>';
  } else {
    listaComentarios.innerHTML = comentarios
      .map(
        (r) =>
          `<div style="padding:10px 0; border-bottom:1px solid var(--borde);">💬 ${escapeHtml(r.mejora)} <span style="color: var(--texto-dim); font-size:0.75rem;">(${formatearFecha(r.creadoEn)})</span></div>`,
      )
      .join("");
  }

  // Tabla
  const tbody = document.getElementById("tabla-respuestas-body");
  if (respuestas.length === 0) {
    tbody.innerHTML = '<tr><td colspan="13" class="estado-carga">Todavía no hay respuestas.</td></tr>';
  } else {
    tbody.innerHTML = respuestas
      .map(
        (r, i) => `
      <tr>
        <td>${respuestas.length - i}</td>
        <td>${formatearFecha(r.creadoEn)}</td>
        <td>${r.satisfaccion_general ?? ""}</td>
        <td>${r.sabor ?? ""}</td>
        <td>${r.frescura_color ?? ""}</td>
        <td>${r.calibre ?? ""}</td>
        <td>${r.cantidad_paquete ?? ""}</td>
        <td>${r.empaque ?? ""}</td>
        <td>${r.precio ?? ""}</td>
        <td>${r.recompra ?? ""}</td>
        <td>${r.nps ?? ""}</td>
        <td>${r.donde_compraste === "Otro" ? escapeHtml(r.donde_compraste_otro || "Otro") : (r.donde_compraste ?? "")}</td>
        <td>${escapeHtml(r.mejora ?? "")}</td>
      </tr>`,
      )
      .join("");
  }

  // Guarda la última data cargada para el export a Excel.
  window.__ultimasRespuestas = respuestas;
}

function formatearFecha(timestamp) {
  if (!timestamp || !timestamp.toDate) return "—";
  const d = timestamp.toDate();
  return d.toLocaleDateString("es-SV", { day: "2-digit", month: "2-digit", year: "numeric" }) +
    " " + d.toLocaleTimeString("es-SV", { hour: "2-digit", minute: "2-digit" });
}

function escapeHtml(texto) {
  const div = document.createElement("div");
  div.textContent = texto ?? "";
  return div.innerHTML;
}

// --- Exportar a Excel ---

document.getElementById("btn-exportar").addEventListener("click", () => {
  const respuestas = window.__ultimasRespuestas || [];
  const filas = respuestas.map((r) => ({
    Fecha: formatearFecha(r.creadoEn),
    "Satisfacción general": r.satisfaccion_general ?? "",
    Sabor: r.sabor ?? "",
    "Frescura y color": r.frescura_color ?? "",
    Calibre: r.calibre ?? "",
    "Cantidad por paquete": r.cantidad_paquete ?? "",
    Empaque: r.empaque ?? "",
    Precio: r.precio ?? "",
    Recompra: r.recompra ?? "",
    NPS: r.nps ?? "",
    "Dónde compró": r.donde_compraste === "Otro" ? r.donde_compraste_otro || "Otro" : r.donde_compraste ?? "",
    "Qué podríamos mejorar": r.mejora ?? "",
  }));
  const hoja = XLSX.utils.json_to_sheet(filas);
  const libro = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(libro, hoja, "Respuestas");
  const fechaArchivo = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(libro, `encuesta-tilapia-${fechaArchivo}.xlsx`);
});

// --- Modal QR ---

const qrModal = document.getElementById("qr-modal");
const linkFormulario = new URL("index.html", window.location.href).href;

document.getElementById("btn-qr").addEventListener("click", () => {
  qrModal.style.display = "flex";
  document.getElementById("qr-link").textContent = linkFormulario;
  QRCode.toCanvas(document.getElementById("qr-canvas"), linkFormulario, { width: 200 });
});

document.getElementById("btn-cerrar-qr").addEventListener("click", () => {
  qrModal.style.display = "none";
});

document.getElementById("btn-copiar-link").addEventListener("click", async () => {
  await navigator.clipboard.writeText(linkFormulario);
  const btn = document.getElementById("btn-copiar-link");
  const textoOriginal = btn.textContent;
  btn.textContent = "✅ Copiado";
  setTimeout(() => (btn.textContent = textoOriginal), 1500);
});

// home.js

// ==============================
// 🔐 VERIFICA LOGIN
// ==============================
const logado = localStorage.getItem("logado");

if (!logado) {
  window.location.href = "./index.html";
} else {
  const nome = localStorage.getItem("nomeUsuario") || "Usuário";

  const nomeSpan = document.getElementById("nomeUsuario");
  if (nomeSpan) {
    nomeSpan.innerText = `Olá, ${nome}`;
  }

  console.log("👤 Usuário logado:", nome);
}

// ==============================
// 🚀 FUNÇÕES DE NAVEGAÇÃO
// ==============================
function abrirPonto() {
  window.open(
    "https://script.google.com/macros/s/AKfycbytE42oO-0rt4IKOIPEZBGnYGIlxo1Lje0rBk6PY5nfewXSkO8iZjcyRvxtK9uSsUVY/exec",
    "_blank"
  );
}

function irParaRDO() {
  window.location.href = "../04_RDO/RDO.html";
}

function irParaNota() {
  window.location.href = "../05_NOTA/nota.html";
}

// ==============================
// 🧾 LOG
// ==============================
console.log("✅ Home.js carregado");

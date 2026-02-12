// home.js

// ==============================
// 🔐 VERIFICA LOGIN
// ==============================
const logado = localStorage.getItem("logado");

if (!logado) {
  window.location.href = ".index.html";
} else {
  const nome = localStorage.getItem("nomeUsuario") || "Usuário";

  const nomeSpan = document.getElementById("nomeUsuario");
  if (nomeSpan) {
    nomeSpan.innerText = `Olá, ${nome}`;
  }

  console.log("👤 Usuário logado:", nome);
}

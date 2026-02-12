import { auth } from "./firebase.js";
import { onAuthStateChanged } from
  "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

onAuthStateChanged(auth, (user) => {
  if (!user) {
    // Não está logado → volta pro login
    window.location.href = "./index.html";
  } else {
    // Está logado → mostra nome
    const span = document.getElementById("nomeUsuario");
    if (span) {
      span.innerText = `Olá, ${user.email}`;
    }
  }
});

import { db } from "./firebase.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { 
  getAuth, 
  signInWithEmailAndPassword 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// ===============================
// 🔐 LOGIN
// ===============================
sessionStorage.clear();

const auth = getAuth();

const btn = document.getElementById("btnLogin");
const msg = document.getElementById("msgErro");

btn.addEventListener("click", async (event) => {
  event.preventDefault();
  msg.innerText = "";

  const cpf = document.getElementById("cpf").value.replace(/\D/g, "");
  const senha = document.getElementById("senha").value.trim();
  const email = `${cpf}@cpf.sistema`;

  if (!cpf || !senha) {
    msg.innerText = "Preencha CPF e nascimento";
    return;
  }

  try {
    // 🔐 AUTENTICAÇÃO
    const cred = await signInWithEmailAndPassword(auth, email, senha);
    const uid = cred.user.uid;

    // 🔎 BUSCA DADOS DO USUÁRIO
    const ref = doc(db, "usuarios", uid);
    const snap = await getDoc(ref);

    if (!snap.exists()) {
      msg.innerText = "Usuário não encontrado no sistema";
      return;
    }

    const usuario = snap.data();

    // 🔥 FALLBACK DE NOME COMPLETO
    const nomeCompletoFinal = usuario.nomeCompleto || usuario.nome;

    // 💾 STORAGE
    localStorage.setItem("logado", "true");
    localStorage.setItem("uid", uid);
    localStorage.setItem("nomeCompleto", nomeCompletoFinal);
    localStorage.setItem("nomeUsuario", usuario.nome);
    localStorage.setItem("cpfUsuario", usuario.cpf);
    localStorage.setItem("cargo", usuario.cargo);
    localStorage.setItem("tipoUsuario", usuario.tipo);

    console.log("👤 LOGIN OK:", {
      uid,
      nome: usuario.nome,
      nomeCompleto: nomeCompletoFinal,
      tipo: usuario.tipo
    });

    // 🚦 REDIRECIONAMENTO
    if (usuario.tipo === "admin") {
      window.location.href = "./06_HOME_ADMIN/home_admin.html";
    } else {
      window.location.href = "./02_HOME/home.html";
    }

  } catch (e) {
    console.error("❌ Erro no login:", e.code);
    msg.innerText = "CPF ou nascimento incorretos";
  }
});

console.log("✅ login.js carregado");

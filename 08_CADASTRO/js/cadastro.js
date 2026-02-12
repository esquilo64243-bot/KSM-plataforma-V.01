import { db } from "../../js/firebase.js";

import {
  collection,
  query,
  where,
  getDocs,
  Timestamp,
  doc,
  setDoc
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

import {
  getAuth,
  createUserWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

const auth = getAuth();
let currentStep = 1;

// ======================
// CONTROLE DE ETAPAS
// ======================
window.nextStep = function () {
  if (currentStep === 1 && !validarEtapa1()) return;
  currentStep++;
  mostrarEtapa();
};

window.prevStep = function () {
  currentStep--;
  mostrarEtapa();
};

window.skipStep = function () {
  currentStep++;
  mostrarEtapa();
};

function mostrarEtapa() {
  document.querySelectorAll(".step").forEach(step => {
    step.classList.remove("active");
  });

  document
    .querySelector(`.step[data-step="${currentStep}"]`)
    .classList.add("active");

  // =========================
  // BOTÃO GERENCIAMENTO
  // =========================
  const btnGerenciamento = document.getElementById("acoesGerenciamento");

  if (currentStep === 1) {
    btnGerenciamento.style.display = "flex";
  } else {
    btnGerenciamento.style.display = "none";
  }
}
// ======================
// VALIDAÇÃO ETAPA 1
// ======================
function validarEtapa1() {
  const obrigatorios = [
    "nome",
    "nomeCompleto",
    "cpf",
    "rg",
    "nascimento",
    "email",
    "celular",
    "tipo"
  ];

  for (let id of obrigatorios) {
    if (!document.getElementById(id).value.trim()) {
      alert("Preencha todos os campos obrigatórios");
      return false;
    }
  }

  if (!/^\d+$/.test(cpf.value)) {
    alert("CPF deve conter apenas números");
    return false;
  }

  if (!/^\d{8}$/.test(nascimento.value)) {
    alert("Nascimento inválido");
    return false;
  }

  return true;
}

// ======================
// SUBMIT FINAL
// ======================
document.getElementById("formCadastro")
  .addEventListener("submit", async (e) => {

  e.preventDefault();
  const btn = document.getElementById("btnCadastrar");
  btn.disabled = true;
  btn.innerText = "Cadastrando...";

  const dados = {
    nome: nome.value.trim(),
    nomeCompleto: nomeCompleto.value.trim(),
    cpf: cpf.value.replace(/\D/g, ""),
    rg: rg.value.trim(),
    nascimento: nascimento.value.trim(),
    email: email.value.trim(),
    celular: celular.value.trim(),
    tipo: tipo.value,

    estadoCivil: estadoCivil.value || null,
    nomeContato: nomeContato.value || null,
    celularContato: celularContato.value || null,
    endereco: endereco.value || null,

    cargo: cargo.value.trim(),
    nivel: nivel.value.trim(),
    salario: salario.value.trim(),
    registro: registro.value.trim(),
    contrato: contrato.value.trim()
  };

  try {
    const q = query(
      collection(db, "usuarios"),
      where("cpf", "==", dados.cpf)
    );

    const snap = await getDocs(q);
    if (!snap.empty) {
      alert("CPF já cadastrado");
      btnReset(btn);
      return;
    }

    const emailAuth = `${dados.cpf}@cpf.sistema`;
    const senhaAuth = dados.nascimento;

    const cred = await createUserWithEmailAndPassword(
      auth,
      emailAuth,
      senhaAuth
    );

    const uid = cred.user.uid;

    await setDoc(doc(db, "usuarios", uid), {
      ...dados,
      idade: calcularIdade(dados.nascimento),
      ativo: true,
      criadoEm: Timestamp.now()
    });

    alert("Funcionário cadastrado com sucesso!");
    location.reload();

  } catch (err) {
    console.error(err);
    alert(err.code || err.message);
  }

  btnReset(btn);
});

function btnReset(btn) {
  btn.disabled = false;
  btn.innerText = "Cadastrar";
}

// ======================
// IDADE
// ======================
function calcularIdade(nasc) {
  const d = nasc.slice(0, 2);
  const m = nasc.slice(2, 4);
  const a = nasc.slice(4, 8);

  const data = new Date(`${a}-${m}-${d}`);
  const hoje = new Date();

  let idade = hoje.getFullYear() - data.getFullYear();
  const diff = hoje.getMonth() - data.getMonth();

  if (diff < 0 || (diff === 0 && hoje.getDate() < data.getDate())) {
    idade--;
  }

  return idade;
}

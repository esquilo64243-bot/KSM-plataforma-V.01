import { db } from "../../js/firebase.js";
import {
  collection,
  getDocs,
  doc,
  updateDoc,
  deleteDoc
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const lista = document.getElementById("listaUsuarios");

let usuarios = [];

// ========================
// FORMATADORES
// ========================
function formatCPF(cpf) {
  return cpf.replace(
    /^(\d{3})(\d{3})(\d{3})(\d{2})$/,
    "$1.$2.$3-$4"
  );
}

function formatData(d) {
  return `${d.slice(0,2)}/${d.slice(2,4)}/${d.slice(4,8)}`;
}

// ========================
// CARREGAR
// ========================
async function carregar() {
  const snap = await getDocs(collection(db, "usuarios"));
  usuarios = [];

  snap.forEach(d => {
    usuarios.push({ id: d.id, ...d.data() });
  });

  render(usuarios);
}

// ========================
// RENDER
// ========================
function render(listaDados) {
  lista.innerHTML = "";

  listaDados.forEach(u => {
    const div = document.createElement("div");
    div.className = "usuario";

    div.innerHTML = `
      <div class="usuario-header">
        <span>${u.nomeCompleto}</span>
        <span>${formatCPF(u.cpf)}</span>
        <span>${formatData(u.nascimento)}</span>
        <span>${u.cargo || "-"}</span>
        <span>${u.nivel || "-"}</span>
      </div>

      <div class="detalhes">
        ${campo("Nome", u.nome)}
        ${campo("Nome Completo", u.nomeCompleto)}
        ${campo("CPF", u.cpf)}
        ${campo("RG", u.rg)}
        ${campo("Nascimento", u.nascimento)}
        ${campo("Email", u.email)}
        ${campo("Celular", u.celular)}
        ${campo("Endereço", u.endereco)}
        ${campo("Estado Civil", u.estadoCivil)}
        ${campo("Contato", u.nomeContato)}
        ${campo("Cargo", u.cargo)}
        ${campo("Nível", u.nivel)}
        ${campo("Salário", u.salario)}
        ${campo("Registro", u.registro)}
        ${campo("Contrato", u.contrato)}

        <div class="acoes">
          <button class="salvar">Salvar</button>
          <button class="cancelar">Cancelar</button>
          <button class="excluir">Excluir</button>
        </div>
      </div>
    `;

    const detalhes = div.querySelector(".detalhes");

    div.querySelector(".usuario-header").onclick = () => {
      detalhes.style.display =
        detalhes.style.display === "block" ? "none" : "block";
    };

    // SALVAR
    div.querySelector(".salvar").onclick = async () => {
      const inputs = detalhes.querySelectorAll("input");
      const dados = {};
      inputs.forEach(i => dados[i.dataset.campo] = i.value);

      await updateDoc(doc(db, "usuarios", u.id), dados);
      alert("Atualizado!");
      carregar();
    };

    // CANCELAR
    div.querySelector(".cancelar").onclick = () => {
      detalhes.style.display = "none";
    };

    // EXCLUIR
    div.querySelector(".excluir").onclick = async () => {
      if (!confirm("Deseja excluir este funcionário?")) return;
      await deleteDoc(doc(db, "usuarios", u.id));
      carregar();
    };

    lista.appendChild(div);
  });
}

function campo(label, valor) {
  return `<input data-campo="${label.toLowerCase().replace(" ", "")}"
    value="${valor || ""}" placeholder="${label}" />`;
}

// ========================
// FILTROS (tempo real)
// ========================
const filtroNome = document.getElementById("filtroNome");
const filtroCargo = document.getElementById("filtroCargo");
const filtroNivel = document.getElementById("filtroNivel");

[filtroNome, filtroCargo, filtroNivel].forEach(input => {
  input.addEventListener("input", () => {
    const nome = filtroNome.value.toLowerCase();
    const cargo = filtroCargo.value.toLowerCase();
    const nivel = filtroNivel.value.toLowerCase();

    const filtrado = usuarios.filter(u =>
      (u.nomeCompleto || "").toLowerCase().includes(nome) &&
      (u.cargo || "").toLowerCase().includes(cargo) &&
      (u.nivel || "").toLowerCase().includes(nivel)
    );

    render(filtrado);
  });
});

carregar();

console.log("🔥 ponto_admin.js carregou");

import { db } from "../../js/firebase.js";

import {
  collection,
  getDocs,
  addDoc,
  deleteDoc,
  doc
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const lista = document.getElementById("listaLocais");
const nome = document.getElementById("nome");
const latitude = document.getElementById("latitude");
const longitude = document.getElementById("longitude");
const raio = document.getElementById("raio");

// ===============================
// 📥 LISTAR LOCAIS
// ===============================
async function carregarLocais() {
  lista.innerHTML = "";

  const snap = await getDocs(collection(db, "locais"));

  snap.forEach(d => {
    const local = d.data();

    const li = document.createElement("li");
    li.innerHTML = `
      <b>${local.nome}</b><br>
      Lat: ${local.latitude} | Lng: ${local.longitude} | Raio: ${local.raio}m
      <br>
      <button data-id="${d.id}">🗑️ Excluir</button>
      <hr>
    `;

    li.querySelector("button").onclick = async () => {
      if (!confirm("Excluir este local?")) return;
      await deleteDoc(doc(db, "locais", d.id));
      carregarLocais();
    };

    lista.appendChild(li);
  });
}

// ===============================
// 💾 SALVAR LOCAL
// ===============================
document.getElementById("btnSalvar").addEventListener("click", async () => {
  if (!nome.value || !latitude.value || !longitude.value || !raio.value) {
    alert("Preencha tudo");
    return;
  }

  await addDoc(collection(db, "locais"), {
    nome: nome.value,
    latitude: Number(latitude.value),
    longitude: Number(longitude.value),
    raio: Number(raio.value),
    ativo: true,
    criadoEm: new Date()
  });

  nome.value = "";
  latitude.value = "";
  longitude.value = "";
  raio.value = "";

  carregarLocais();
});

// ===============================
// 🚀 INIT
// ===============================
carregarLocais();

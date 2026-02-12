console.log("🔥 ponto_admin.js carregou");

// ✅ IMPORT DO DB (ESTAVA FALTANDO)
import { db } from "../../js/firebase.js";

import {
  collection,
  getDocs,
  addDoc,
  deleteDoc,
  doc
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// ===============================
// 📄 PAGINAÇÃO
// ===============================
const ITENS_POR_PAGINA = 30;
let paginaAtual = 1;
let listaAtual = [];

// ===============================
let todosPontos = [];
let locais = [];

// ===============================
// 🔹 ELEMENTOS
// ===============================
const filtroNome = document.getElementById("filtroNome");
const filtroEmpresa = document.getElementById("filtroEmpresa"); 
const filtroData = document.getElementById("filtroData");
const filtroMes = document.getElementById("filtroMes");
const tbody = document.getElementById("listaPontos");

// ===============================
// 📍 DISTÂNCIA ENTRE COORDENADAS
// ===============================
function calcularDistancia(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const toRad = v => (v * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) ** 2;

  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// ===============================
// 🏢 DESCOBRIR LOCAL
// ===============================
function descobrirLocal(ponto) {
  // 🟡 ponto manual
  if (ponto.tipo === "manual" && ponto.localManual) {
    return ponto.localManual;
  }

  // 🔵 ponto GPS
  if (!ponto.latitude || !ponto.longitude) return "-";

  for (const local of locais) {
    if (!local.ativo) continue;

    const distancia = calcularDistancia(
      Number(ponto.latitude),
      Number(ponto.longitude),
      Number(local.latitude),
      Number(local.longitude)
    );

    if (distancia <= Number(local.raio)) {
      return local.nome;
    }
  }

  return "Fora do local";
}

// ===============================
// 📥 CARREGAR LOCAIS
// ===============================
async function carregarLocais() {
  const snap = await getDocs(collection(db, "locais"));
  locais = [];
  snap.forEach(d => locais.push(d.data()));
}

// ===============================
// 📥 CARREGAR PONTOS
// ===============================
async function carregarPontos() {
  await carregarLocais();

  const snap = await getDocs(collection(db, "pontos"));
  todosPontos = [];

  snap.forEach(d => {
    const p = d.data();
    p.id = d.id; // 🔑 ID Firestore
    p.localCalculado = descobrirLocal(p);
    todosPontos.push(p);
  });

 paginaAtual = 1;
renderizarTabelaPaginada(ordenarPorData(todosPontos));
}

// ===============================
// 📋 ORDENAÇÃO POR DATA
// ===============================
function ordenarPorData(lista) {
  return lista.sort((a, b) => {
    if (!a.data || !b.data) return 0;

    const [da, ma, ya] = a.data.split("/").map(Number);
    const [db, mb, yb] = b.data.split("/").map(Number);

    const dataA = new Date(ya, ma - 1, da);
    const dataB = new Date(yb, mb - 1, db);

    return dataA - dataB;
  });
}

  // ===============================
  // ⏱️ CÁLCULO DE HORAS
  // ===============================
  function horaParaMinutos(hora) {
    if (!hora) return 0;
    const [h, m] = hora.split(":").map(Number);
    return h * 60 + m;
  }

  function minutosParaHora(min) {
    const h = Math.floor(min / 60);
    const m = min % 60;
    return `${h}:${m.toString().padStart(2, "0")}`;
  }

  function calcularHoras(p) {
    if (!p.entrada || !p.saida) {
      return { trabalhadas: "-", extras: "-" };
    }

    const entrada = horaParaMinutos(p.entrada);
    const saida = horaParaMinutos(p.saida);

    let total = saida - entrada;

    // intervalo fixo
    if (entrada < 13 * 60 && saida > 12 * 60) {
      total -= 60;
    }

    const cargaPadrao = 8 * 60 + 15;
    const extra = Math.max(0, total - cargaPadrao);

    return {
      trabalhadas: minutosParaHora(total),
      extras: minutosParaHora(extra)
    };
  }

// ===============================
// 📊 RENDER TABELA
// ===============================
function renderizarTabela(lista) {
  tbody.innerHTML = "";

  if (lista.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7">Nenhum ponto encontrado</td></tr>`;
    return;
  }

  lista.forEach(p => {
    const horas = calcularHoras(p);
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>${p.nome}</td>
      <td>${p.data}</td>
      <td>${p.entrada || "-"}</td>
      <td>${p.saida || "-"}</td>
      <td>${horas.trabalhadas}</td>
      <td>${horas.extras}</td>
      <td>${p.localCalculado}</td>
    `;

    
    // 🗑️ EXCLUIR AO CLICAR
    tr.addEventListener("click", async () => {
      const confirmar = confirm("Deseja mesmo excluir esse item?");
      if (!confirmar) return;

      await deleteDoc(doc(db, "pontos", p.id));
      alert("✅ Ponto excluído");
      carregarPontos();
    });

    tbody.appendChild(tr);
  });
}

// ===============================
// 🔍 FILTROS EM TEMPO REAL
// ===============================
function aplicarFiltrosTempoReal() {
  const nome = filtroNome.value.toLowerCase();
  const empresa = filtroEmpresa.value.toLowerCase();
  const data = filtroData.value;
  const mes = filtroMes.value;

  const filtrados = todosPontos.filter(p => {
    const dataISO = (p.data || "")
      .split("/")
      .reverse()
      .join("-");

    return (
      (!nome || (p.nome || "").toLowerCase().includes(nome)) &&
      (!empresa || (p.localCalculado || "").toLowerCase().includes(empresa)) &&
      (!data || dataISO === data) &&
      (!mes || dataISO.startsWith(mes))
    );
  });

  paginaAtual = 1;
  renderizarTabelaPaginada(filtrados);
}

// 👂 eventos em tempo real
[filtroNome, filtroEmpresa, filtroData, filtroMes].forEach(el => {
  el.addEventListener("input", aplicarFiltrosTempoReal);
  el.addEventListener("change", aplicarFiltrosTempoReal);
});

// ===============================
// ➕ ADD PONTO MANUAL
// ===============================
document.getElementById("btnAdd").addEventListener("click", async () => {
  const nome = prompt("Funcionário:");
  const data = prompt("Data (DD/MM/AAAA):");
  const entrada = prompt("Entrada (HH:MM):");
  const saida = prompt("Saída (opcional):");
  const localManual = prompt("Empresa / Local:");

  if (!nome || !data || !entrada || !localManual) {
    alert("❌ Preencha tudo");
    return;
  }

  await addDoc(collection(db, "pontos"), {
    nome,
    data,
    entrada,
    saida: saida || null,
    localManual,
    tipo: "manual",
    latitude: null,
    longitude: null,
    criadoEm: new Date()
  });

  alert("✅ Ponto manual adicionado");
  carregarPontos();
});

//LOCAIS

 document.getElementById("btnAddLocal").addEventListener("click", () => {
  window.location.href = "../09_LOCAIS/locais.html";
});

// ===============================
// 📄 PDF 
// ===============================
document.getElementById("btnPdf").addEventListener("click", () => {
  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF("landscape", "mm", "a4");

  let pageWidth = pdf.internal.pageSize.getWidth();
  let y = 15;

  // ===============================
  // 🧾 CABEÇALHO
  // ===============================
  pdf.setFontSize(16);
  pdf.setFont("helvetica", "bold");
  pdf.text("RELATÓRIO DE PONTO", pageWidth / 2, y, { align: "center" });

  y += 6;
  pdf.setFontSize(9);
  pdf.setFont("helvetica", "normal");
  pdf.text("Controle de jornada de trabalho", pageWidth / 2, y, { align: "center" });

  // Linha divisória
  y += 4;
  pdf.setLineWidth(0.5);
  pdf.line(10, y, pageWidth - 10, y);

  y += 8;

  // ===============================
  // 📊 TABELA
  // ===============================
  pdf.setFontSize(9);
  pdf.setFont("helvetica", "bold");

  const headers = ["Funcionário", "Data", "Entrada", "Intervalo", "Retorno", "Saída", "Horas", "Extra"];
  const colX = [10, 50, 75, 95, 115, 135, 155, 175];

  headers.forEach((h, i) => pdf.text(h, colX[i], y));

  y += 5;
  pdf.setFont("helvetica", "normal");

  document.querySelectorAll("#listaPontos tr").forEach(tr => {
    const tds = tr.querySelectorAll("td");
    if (!tds.length) return;

    const row = [
      tds[0].innerText,
      tds[1].innerText,
      tds[2].innerText,
      "12:00",
      "13:00",
      tds[3].innerText,
      tds[4].innerText,
      tds[5].innerText
    ];

    row.forEach((txt, i) => pdf.text(txt, colX[i], y));
    y += 4;

    // Quebra de página
    if (y > 180) {
      pdf.addPage();
      y = 20;
    }
  });

  // ===============================
  // ✍️ ASSINATURAS
  // ===============================
  y += 15;

  pdf.line(20, y, 90, y);
  pdf.line(120, y, 190, y);

  y += 5;
  pdf.setFontSize(9);
  pdf.text("Assinatura do Funcionário", 55, y, { align: "center" });
  pdf.text("Responsável / RH", 155, y, { align: "center" });

  // ===============================
  // 📅 RODAPÉ
  // ===============================
  const dataGeracao = new Date().toLocaleDateString("pt-BR");
  pdf.setFontSize(8);
  pdf.text(`Documento gerado em: ${dataGeracao}`, 10, 200);

  pdf.save("relatorio_ponto.pdf");
});

// ===============================
// 📄 PAGINAÇÃO
// ===============================
function renderizarTabelaPaginada(lista) {
  listaAtual = lista;

  const inicio = (paginaAtual - 1) * ITENS_POR_PAGINA;
  const fim = inicio + ITENS_POR_PAGINA;

  renderizarTabela(lista.slice(inicio, fim));

  const totalPaginas = Math.ceil(lista.length / ITENS_POR_PAGINA) || 1;
  document.getElementById("infoPagina").innerText =
    `Página ${paginaAtual} de ${totalPaginas}`;

  document.getElementById("btnPrev").disabled = paginaAtual === 1;
  document.getElementById("btnNext").disabled = paginaAtual >= totalPaginas;
}

// ===============================
// 🔘 BOTÕES PAGINA
// ===============================
document.getElementById("btnPrev").onclick = () => {
  if (paginaAtual > 1) {
    paginaAtual--;
    renderizarTabelaPaginada(listaAtual);
  }
};

document.getElementById("btnNext").onclick = () => {
  paginaAtual++;
  renderizarTabelaPaginada(listaAtual);
};


// ===============================
// 🚀 INIT
// ===============================
carregarPontos();

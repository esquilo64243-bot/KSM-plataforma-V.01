import { db } from "../../js/firebase.js";
import { collection, query, where, getDocs, addDoc, updateDoc, doc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// ===============================
// 📍 DISTÂNCIA ENTRE COORDENADAS
// ===============================
function calcularDistancia(lat1, lon1, lat2, lon2) {
  const R = 6371000; // metros
  const toRad = v => (v * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// ===============================
// 🏢 VERIFICA LOCAL
// ===============================
async function verificarLocal(lat, lon) {
  const snap = await getDocs(collection(db, "locais"));
  for (const d of snap.docs) {
    const local = d.data();
    if (!local.ativo) continue;
    const distancia = calcularDistancia(
      lat,
      lon,
      Number(local.latitude),
      Number(local.longitude)
    );
    if (distancia <= Number(local.raio)) {
      return local;
    }
  }
  return null;
}

// ===============================
// 🔘 ELEMENTOS
// ===============================
const btn = document.getElementById("btnPonto");
const msg = document.getElementById("mensagem");
const chkComprovante = document.getElementById("chkComprovante");
const nomeCompleto = localStorage.getItem("nomeCompleto");

console.log("👤 nomeCompleto carregado:", nomeCompleto);

// ===============================
// 🟢 REGISTRAR PONTO
// ===============================
btn.addEventListener("click", () => {
  if (!nomeCompleto) {
    msg.innerText = "❌ Usuário não identificado";
    return;
  }

  btn.disabled = true;
  msg.innerText = "Registrando ponto...";

  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      try {
        const hoje = new Date().toLocaleDateString("pt-BR");
        const agora = new Date().toLocaleTimeString("pt-BR");
        const latitude = pos.coords.latitude;
        const longitude = pos.coords.longitude;

        console.log("📡 GPS FUNCIONÁRIO");
        console.log("Latitude:", latitude);
        console.log("Longitude:", longitude);
        console.log("Precisão (m):", pos.coords.accuracy);

        // 📍 VERIFICA LOCAL
        const local = await verificarLocal(latitude, longitude);
        if (!local) {
          msg.innerText = "❌ Local não cadastrado. Fora do local de trabalho.";
          btn.disabled = false;
          return;
        }

        const confirmar = confirm(`Você está em ${local.nome}?`);
        if (!confirmar) {
          msg.innerText = "❌ Ponto não registrado.";
          btn.disabled = false;
          return;
        }

        console.log("✅ Confirmado, continuando registro...");

        // 🔎 BUSCA PONTO DO DIA
        const q = query(
          collection(db, "pontos"),
          where("nomeCompleto", "==", nomeCompleto),
          where("data", "==", hoje)
        );
        const snap = await getDocs(q);

        // 🟢 PRIMEIRO PONTO DO DIA → ENTRADA
        if (snap.empty) {
          await addDoc(collection(db, "pontos"), {
            nomeCompleto: nomeCompleto,
            data: hoje,
            entrada: agora,
            saida: null,
            latitude,
            longitude,
            localConfirmado: local.nome,
            criadoEm: new Date(),
          });

          if (chkComprovante.checked) {
            gerarComprovantePDF({
              nomeCompleto: nomeCompleto,
              cpf: localStorage.getItem("cpfUsuario"),
              tipo: "Entrada",
              data: hoje,
              hora: agora,
              local: local.nome,
              latitude,
              longitude,
            });
          }

          msg.innerText = "✅ Entrada registrada com sucesso!";
        }
        // 🟡 SEGUNDO PONTO → SAÍDA
        else {
          const pontoDoc = snap.docs[0];
          const dados = pontoDoc.data();

          if (!dados.saida) {
            await updateDoc(doc(db, "pontos", pontoDoc.id), {
              saida: agora,
            });

            if (chkComprovante.checked) {
              gerarComprovantePDF({
                nome: nomeCompleto,
                cpf: localStorage.getItem("cpfUsuario"),
                tipo: "Saída",
                data: hoje,
                hora: agora,
                local: local.nome,
                latitude,
                longitude,
              });
            }

            msg.innerText = "🟡 Saída registrada com sucesso!";
          } else {
            msg.innerText = "❌ Ponto do dia já finalizado";
          }
        }
      } catch (err) {
        console.error(err);
        msg.innerText = "❌ Erro ao registrar ponto";
      } finally {
        btn.disabled = false;
      }
    },
    () => {
      msg.innerText = "❌ Localização não permitida";
      btn.disabled = false;
    }
  );
});

// ===============================
// 📝 GERAR PDF DE COMPROVANTE
// ===============================
function gerarComprovantePDF(dados) {
  if (!window.jspdf || !window.jspdf.jsPDF) {
    console.warn("⚠️ jsPDF não carregado, pulando PDF");
    return;
  }

  const jsPDF = window.jspdf.jsPDF;
  const pdf = new jsPDF();
  let y = 20;

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(16);
  pdf.text("COMPROVANTE DE REGISTRO DE PONTO", 105, y, { align: "center" });

  y += 10;
  pdf.line(20, y, 190, y);
  y += 10;

  pdf.setFontSize(11);
  pdf.setFont("helvetica", "normal");
  pdf.text(`Funcionário: ${dados.nome}`, 20, y);
  y += 7;

  if (dados.cpf) {
    pdf.text(`CPF: ${dados.cpf}`, 20, y);
    y += 7;
  }

  pdf.text(`Tipo: ${dados.tipo}`, 20, y);
  y += 7;
  pdf.text(`Data: ${dados.data}`, 20, y);
  y += 7;
  pdf.text(`Hora: ${dados.hora}`, 20, y);
  y += 7;
  pdf.text(`Local: ${dados.local}`, 20, y);
  y += 7;
  pdf.text(`Latitude: ${dados.latitude}`, 20, y);
  y += 7;
  pdf.text(`Longitude: ${dados.longitude}`, 20, y);

  pdf.save(`comprovante_${dados.nome.replaceAll(" ", "_")}_${dados.data.replaceAll("/", "-")}.pdf`);
}

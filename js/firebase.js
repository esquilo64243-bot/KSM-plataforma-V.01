// firebase.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyBV7OfFaO7a0P5fyn69bbD2JaiqkyebDQw",
    authDomain: "ksm-plataforma.firebaseapp.com",
    projectId: "ksm-plataforma",
    storageBucket: "ksm-plataforma.firebasestorage.app",
    messagingSenderId: "39760842553",
    appId: "1:39760842553:web:ff1f140a4cedbced6fe2e8",
    measurementId: "G-7294CNR0Q3"
  };

// Inicializa o Firebase
const app = initializeApp(firebaseConfig);

// Exporta autenticação e Firestore
export const auth = getAuth(app);
export const db = getFirestore(app);

console.log("🔥 Firebase iniciado ao projeto NOVO");

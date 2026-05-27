// ======================================
// FIREBASE
// ======================================
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

// ======================================
// CONFIG
// ======================================
const firebaseConfig = {
  apiKey: "AIzaSyC5cwL3wb-ticm2VtzO7fi_ByBBYFfFYNU",
  authDomain: "sicae-c8ce6.firebaseapp.com",
  projectId: "sicae-c8ce6",
  storageBucket: "sicae-c8ce6.firebasestorage.app",
  messagingSenderId: "201162628022",
  appId: "1:201162628022:web:6baaa65bc4898d063fff17",
  measurementId: "G-NENW2RJBHB"
};

// ======================================
// INICIAR
// ======================================
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// ======================================
// LOGIN
// ======================================
window.login = async function(){
  let correo = document.getElementById("usuario").value;
  let password = document.getElementById("password").value;

  try {
    await signInWithEmailAndPassword(auth, correo, password);
    window.location.href = "dashboard.html";
  } catch(error) {
    alert(error.message);
  }
}

// ======================================
// REGISTRO
// ======================================
window.registrar = async function(){
  let inputs = document.querySelectorAll("input");
  let correo = inputs[1].value;
  let password = inputs[2].value;

  try {
    await createUserWithEmailAndPassword(auth, correo, password);
    alert("Registro exitoso ✅");
    window.location.href = "index.html";
  } catch(error) {
    alert(error.message);
  }
}

// ======================================
// USUARIO (Manejo del Estado de la Sesión)
// ======================================
onAuthStateChanged(auth, (user) => {
  if(user) {
    const correo = user.email;
    const nombre = correo.split("@")[0];

    const nombreUsuario = document.getElementById("nombreUsuario");
    const usuarioTexto = document.getElementById("usuarioTexto");
    const correoTexto = document.getElementById("correoTexto");

    if(nombreUsuario) {
      nombreUsuario.innerText = nombre;
    }
    if(usuarioTexto) {
      usuarioTexto.innerText = "👤 Usuario: " + nombre;
    }
    if(correoTexto) {
      correoTexto.innerText = "✉️ Email: " + correo;
    }
  }
});

// ======================================
// MAPA GPS REAL (Leaflet)
// ======================================
navigator.geolocation.getCurrentPosition(
  (position) => {
    const lat = position.coords.latitude;
    const lng = position.coords.longitude;

    const map = L.map('map').setView([lat, lng], 16);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap'
    }).addTo(map);

    const marker = L.marker([lat, lng]).addTo(map);
    marker.bindPopup("Tu ubicación").openPopup();
  },
  () => {
    alert("No se pudo obtener tu ubicación");
  }
);

// ======================================
// WEB BLUETOOTH DIRECTO (Navegador Celular)
// ======================================
let dispositivoBluetooth = null;
let caracteristicaTxRx = null;

// FUNCIÓN INTEGRADA PARA INICIAR VIAJE Y ENVIAR COMANDO 'F'
window.iniciarViaje = async function() {
  try {
    const lat = document.getElementById("latitud").value;
    const lng = document.getElementById("longitud").value;

    if(!lat || !lng) {
      alert("Debes ingresar coordenadas 📍");
      return;
    }

    document.getElementById("destinoTexto").innerText = "Destino: " + lat + ", " + lng;

    // Si no está conectado el Bluetooth, iniciamos el emparejamiento nativo
    if (!caracteristicaTxRx) {
      alert("Selecciona tu carrito en la lista que aparecerá a continuación...");
      
      // Filtramos por el servicio FFE0 que maneja tu HC-05 (ANALIZADORAGUA)
      dispositivoBluetooth = await navigator.bluetooth.requestDevice({
        filters: [{ services: ['0000ffe0-0000-1000-8000-00805f9b34fb'] }]
      });

      const servidorGatt = await dispositivoBluetooth.gatt.connect();
      const servicio = await servidorGatt.getPrimaryService('0000ffe0-0000-1000-8000-00805f9b34fb');
      caracteristicaTxRx = await servicio.getCharacteristic('0000ffe1-0000-1000-8000-00805f9b34fb');
    }

    // MANDAR LA 'F' EN TEXTO PLANO AL ARDUINO PARA AVANZAR
    const encoder = new TextEncoder();
    await caracteristicaTxRx.writeValue(encoder.encode("F"));

    alert("¡Viaje iniciado y comando enviado al carrito! 🚗");

  } catch(error) {
    console.log(error);
    alert("Error de conexión Bluetooth: " + error);
  }
}

// FUNCIÓN PARA DETENER EL VIAJE Y ENVIAR COMANDO 'S'
window.detenerViaje = async function() {
  try {
    if (!caracteristicaTxRx) {
      alert("El carro no está conectado");
      return;
    }

    // MANDAR LA 'S' EN TEXTO PLANO AL ARDUINO PARA DETENER
    const encoder = new TextEncoder();
    await caracteristicaTxRx.writeValue(encoder.encode("S"));

    alert("Carro detenido ⏹");

  } catch(error) {
    alert("No se pudo enviar la orden de detener");
  }
}
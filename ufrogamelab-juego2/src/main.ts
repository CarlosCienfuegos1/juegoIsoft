import { createApp } from 'vue';
import './style.css';
import App from './App.vue';
import { GamePlatformAPI } from './api-connetion/GamePlatformAPI'; // Asegúrate de la ruta correcta

// 1. Leer parámetros de la URL
const params = new URLSearchParams(window.location.search);
const token = params.get('token');
const gameId = params.get('gameId');
// Si no viene URL del backend, usamos localhost por defecto (útil para pruebas)
const apiUrl = params.get('apiUrl') || 'http://localhost:8080/v1'; 

// Función para bloquear acceso
function showAccessDenied() {
    document.body.innerHTML = `
        <div style="
            display: flex; 
            justify-content: center; 
            align-items: center; 
            height: 100vh; 
            background-color: #000; 
            color: white; 
            text-align: center; 
            font-family: sans-serif;
        ">
            <div>
                <h1 style="color: #ff4d4d;">🚫 Acceso Denegado</h1>
                <p>Inicia el juego desde la biblioteca de UFROGameLab.</p>
            </div>
        </div>
    `;
}

async function init() {
    // 2. Validación básica
    if (!token || !gameId) {
        showAccessDenied();
        return;
    }

    // 3. Inicializar API y validar token con el backend
    const api = new GamePlatformAPI(token, gameId, apiUrl);
    const isValid = await api.validateSession();

    if (isValid) {
        console.log("Sesión validada. Iniciando Escape The Dungeon...");
        // 4. Guardar API globalmente para que las escenas la usen
        (window as any).gameApi = api;
        
        // 5. Iniciar Vue / Phaser
        createApp(App).mount('#app');
    } else {
        showAccessDenied();
    }
}

init();
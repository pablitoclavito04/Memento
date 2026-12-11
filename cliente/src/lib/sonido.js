// Sonido de los recordatorios: dos notas que suben (sol y do), hechas con el
// propio navegador (Web Audio), sin archivos de audio. Se activa o desactiva
// con la campana de la cabecera o en Ajustes; se guarda en la cuenta (ajuste
// "sonido") y en el navegador ("memento-sonido").
const CLAVE = 'memento-sonido';
let contexto = null;

export function sonidoActivo() {
    try {
        return localStorage.getItem(CLAVE) !== 'desactivado'; // Activado por defecto.
    } catch (error) {
        return true;
    }
}

export function guardarSonido(valor) {
    try {
        localStorage.setItem(CLAVE, valor ? 'activado' : 'desactivado');
    } catch (error) {
        // Si no se puede guardar, vale solo mientras la página esté abierta.
    }
}

// Una nota: empieza al momento y se apaga poco a poco, como una campanita.
function nota(frecuencia, inicio, duracion) {
    const oscilador = contexto.createOscillator();
    const volumen = contexto.createGain();
    oscilador.type = 'sine';
    oscilador.frequency.value = frecuencia;
    volumen.gain.setValueAtTime(0.0001, inicio);
    volumen.gain.exponentialRampToValueAtTime(0.25, inicio + 0.015);
    volumen.gain.exponentialRampToValueAtTime(0.0001, inicio + duracion);
    oscilador.connect(volumen).connect(contexto.destination);
    oscilador.start(inicio);
    oscilador.stop(inicio + duracion);
}

export function sonar() {
    const Contexto = window.AudioContext || window.webkitAudioContext;
    if (!Contexto) {
        return; // Navegador sin Web Audio: sin sonido.
    }
    contexto = contexto || new Contexto();
    // Los navegadores pausan el audio hasta que la persona toca la página.
    if (contexto.state === 'suspended') {
        contexto.resume();
    }
    const ahora = contexto.currentTime;
    nota(783.99, ahora, 0.35); // Sol
    nota(1046.5, ahora + 0.12, 0.6); // Do, más agudo y más largo
}

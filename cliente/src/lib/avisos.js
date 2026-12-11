// Notificaciones push: los recordatorios los envía el servidor y llegan aunque
// Memento esté cerrado. Aquí se apunta este navegador para recibirlos: con los
// recordatorios activados y permiso del navegador, se registra el service
// worker (/sw.js) y se envía la suscripción al servidor. Se repite al abrir la
// aplicación: si ya estaba apuntado, no cambia nada.
import { pedir } from './api.js';
import { sonar, sonidoActivo } from './sonido.js';

function claveEnBytes(base64) {
    const relleno = '='.repeat((4 - base64.length % 4) % 4);
    const texto = atob((base64 + relleno).replace(/-/g, '+').replace(/_/g, '/'));
    return Uint8Array.from(texto, function (letra) {
        return letra.charCodeAt(0);
    });
}

export async function activarAvisos(recordatoriosActivos) {
    // Navegador sin avisos (o un iPhone sin Memento en la pantalla de inicio): nada que hacer.
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window) || !window.isSecureContext) {
        return false;
    }
    if (Notification.permission !== 'granted' || !recordatoriosActivos) {
        return false;
    }
    try {
        const registro = await navigator.serviceWorker.register('/sw.js');
        await navigator.serviceWorker.ready;
        let suscripcion = await registro.pushManager.getSubscription();
        if (!suscripcion) {
            const clave = await pedir('GET', '/api/push/clave');
            suscripcion = await registro.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: claveEnBytes(clave.datos.clave)
            });
        }
        const respuesta = await pedir('POST', '/api/push/suscripciones', suscripcion.toJSON());
        return respuesta.ok;
    } catch (error) {
        console.warn('No se han podido activar las notificaciones push:', error);
        return false;
    }
}

// Con Memento a la vista, la notificación llega en silencio y el service
// worker pide a la página que toque el sonido de Memento (si está activado).
export function escucharSonidoDeAvisos() {
    if (!('serviceWorker' in navigator)) {
        return function () {};
    }
    function alRecibir(evento) {
        if (evento.data && evento.data.tipo === 'memento-sonar' && sonidoActivo()) {
            sonar();
        }
    }
    navigator.serviceWorker.addEventListener('message', alRecibir);
    return function () {
        navigator.serviceWorker.removeEventListener('message', alRecibir);
    };
}

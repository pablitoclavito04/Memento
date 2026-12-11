// Peticiones a la API del servidor (servidor/index.js). Todas pasan por aquí:
//   const r = await MementoApi.pedir('POST', '/api/tareas', { nombre: ... });
//   r.ok, r.estado (código HTTP) y r.datos (respuesta, o { error } si falla).
// La sesión va en una cookie que pone el servidor; el navegador la envía sola.
// Si la sesión ha caducado en una página de la aplicación, lleva al inicio de sesión.
(function () {
    // Traducción (js/idioma.js): si no está cargado, el texto se queda en español.
    const I = window.MementoIdioma || { t: function (texto) { return texto; } };

    async function pedir(metodo, ruta, datos) {
        const opciones = { method: metodo, headers: {}, credentials: 'same-origin' };
        if (datos !== undefined) {
            opciones.headers['Content-Type'] = 'application/json';
            opciones.body = JSON.stringify(datos);
        }
        let respuesta;
        try {
            respuesta = await fetch(ruta, opciones);
        } catch (error) {
            return { ok: false, estado: 0, datos: { error: I.t('No se puede conectar con el servidor. Comprueba tu conexión y vuelve a probar.') } };
        }
        let cuerpo = {};
        if (respuesta.status !== 204) {
            try {
                cuerpo = await respuesta.json();
            } catch (error) {
                cuerpo = {};
            }
        }
        if (cuerpo.error) {
            cuerpo.error = I.t(cuerpo.error); // Los mensajes del servidor, en el idioma elegido.
        }
        if (respuesta.status === 401 && document.documentElement.dataset.pagina === 'privada') {
            window.location.href = 'login.html';
        }
        return { ok: respuesta.ok, estado: respuesta.status, datos: cuerpo };
    }

    window.MementoApi = { pedir: pedir };
})();

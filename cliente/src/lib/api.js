// Peticiones a la API del servidor (servidor/index.js):
//   const r = await pedir('POST', '/api/tareas', { nombre: ... });
//   r.ok, r.estado (código HTTP) y r.datos (respuesta, o { error } si falla).
// La sesión va en una cookie que pone el servidor; el navegador la envía sola.
// Los mensajes de error del servidor llegan en español; quien los muestra los
// pasa por t() para traducirlos.

export async function pedir(metodo, ruta, datos) {
    const opciones = { method: metodo, headers: {}, credentials: 'same-origin' };
    if (datos !== undefined) {
        opciones.headers['Content-Type'] = 'application/json';
        opciones.body = JSON.stringify(datos);
    }
    let respuesta;
    try {
        respuesta = await fetch(ruta, opciones);
    } catch (error) {
        return { ok: false, estado: 0, datos: { error: 'No se puede conectar con el servidor. Comprueba tu conexión y vuelve a probar.' } };
    }
    let cuerpo = {};
    if (respuesta.status !== 204) {
        try {
            cuerpo = await respuesta.json();
        } catch (error) {
            cuerpo = {};
        }
    }
    return { ok: respuesta.ok, estado: respuesta.status, datos: cuerpo };
}

// Para usar con await: devuelve los datos o lanza un Error con el mensaje
// del servidor (y error.campo, si el servidor dice qué campo falla).
export async function pedirOFallar(metodo, ruta, datos) {
    const respuesta = await pedir(metodo, ruta, datos);
    if (!respuesta.ok) {
        const error = new Error(respuesta.datos.error || 'Algo ha fallado en el servidor. Vuelve a probar.');
        error.campo = respuesta.datos.campo;
        error.estado = respuesta.estado;
        throw error;
    }
    return respuesta.datos;
}

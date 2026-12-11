// Cerrar sesión. Que las páginas de la aplicación pidan haber iniciado sesión
// (y que Iniciar sesión y Registro lleven dentro si ya la tienes) lo hace el
// servidor (servidor/index.js), con una cookie que JavaScript no puede leer.
//
// "Cerrar sesión" (.cerrar-sesion) abre una ventana que explica qué va a
// pasar, con "Volver" y "Cerrar sesión"; solo al confirmar se cierra la
// sesión en el servidor, se borra la copia de los datos de este navegador
// (js/preferencias.js) y se vuelve a la bienvenida.
(function () {
    // Ventana de confirmación (mismo aspecto que las demás, components/_dialogo.scss).
    // Se crea la primera vez que se pulsa "Cerrar sesión".
    let dialogo = null;

    function crearDialogo() {
        dialogo = document.createElement('dialog');
        dialogo.className = 'dialogo';
        dialogo.setAttribute('aria-labelledby', 'cerrar-sesion-titulo');
        dialogo.innerHTML =
            '<form class="dialogo__contenido" method="dialog">' +
                '<header class="dialogo__cabecera">' +
                    '<h2 id="cerrar-sesion-titulo">Cerrar sesión</h2>' +
                    '<button class="boton-utilidad dialogo__cerrar" type="submit" value="volver">' +
                        '<i class="icon-x" aria-hidden="true"></i><span class="u-visualmente-oculto">Volver</span>' +
                    '</button>' +
                '</header>' +
                '<div class="dialogo__cuerpo stack stack--sm">' +
                    '<p>¿Seguro que quieres cerrar la sesión?</p>' +
                    '<p class="u-texto-secundario">Tus tareas y tus ajustes se quedan guardados. Para volver a entrar tendrás que iniciar sesión con tu nombre de usuario y tu contraseña.</p>' +
                '</div>' +
                '<footer class="dialogo__pie">' +
                    '<button class="boton boton--secundario" type="submit" value="volver" autofocus>Volver</button>' +
                    '<button class="boton" type="submit" value="cerrar">Cerrar sesión</button>' +
                '</footer>' +
            '</form>';
        // Pulsar fuera de la ventana es como "Volver".
        dialogo.addEventListener('click', function (evento) {
            if (evento.target === dialogo) {
                dialogo.close();
            }
        });
        dialogo.addEventListener('close', async function () {
            if (dialogo.returnValue !== 'cerrar') {
                return;
            }
            if (window.MementoApi) {
                await window.MementoApi.pedir('DELETE', '/api/sesion');
            }
            if (window.MementoPreferencias) {
                window.MementoPreferencias.borrarCopia(false);
            }
            window.location.href = dialogo.dataset.destino || 'index.html';
        });
        document.body.append(dialogo);
    }

    // Sin JavaScript el enlace lleva a la bienvenida sin preguntar.
    document.addEventListener('click', function (evento) {
        const enlace = evento.target.closest('.cerrar-sesion');
        if (!enlace) {
            return;
        }
        evento.preventDefault();
        if (!dialogo) {
            crearDialogo();
        }
        dialogo.dataset.destino = enlace.getAttribute('href') || 'index.html';
        dialogo.returnValue = '';
        dialogo.showModal();
    });
})();

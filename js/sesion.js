// Sesión: si has iniciado sesión o no (se guarda en el navegador como
// "memento-sesion" hasta que pulses "Cerrar sesión").
//
// Cada página dice qué es con <html data-pagina="...">:
// - "privada" (Hoy, Mis tareas, Nueva tarea, Editar tarea, Perfil, Ajustes):
//   sin sesión, te lleva al inicio de sesión.
// - "acceso" (Iniciar sesión, Registro): con la sesión ya iniciada, te lleva
//   directamente a la aplicación.
// "Cerrar sesión" (.cerrar-sesion) abre una ventana que explica qué va a
// pasar, con "Volver" y "Cerrar sesión"; solo al confirmar se borra la sesión
// y se vuelve a la bienvenida.
//
// Va en el <head> y sin defer, para salir de la página antes de que se vea.
// La sesión no protege nada de verdad (todo está en este navegador); sirve
// para que la aplicación se comporte como una con cuenta.
(function () {
    const CLAVE = 'memento-sesion';
    const raiz = document.documentElement;

    function activa() {
        try {
            return Boolean(localStorage.getItem(CLAVE));
        } catch (error) {
            return false;
        }
    }

    // Página a la que se entra: la "Vista por defecto" de Ajustes.
    function paginaInicial() {
        try {
            const ajustes = JSON.parse(localStorage.getItem('memento-ajustes')) || {};
            return ajustes.vista === 'mis-tareas' ? 'mis-tareas.html' : 'pagina-princiapl.html';
        } catch (error) {
            return 'pagina-princiapl.html';
        }
    }

    window.MementoSesion = {
        activa: activa,
        paginaInicial: paginaInicial,
        iniciar: function (nombre) {
            try {
                localStorage.setItem(CLAVE, JSON.stringify({ usuario: nombre, desde: new Date().toISOString() }));
            } catch (error) {
                // Sin localStorage no se puede recordar la sesión.
            }
        },
        cerrar: function () {
            try {
                localStorage.removeItem(CLAVE);
            } catch (error) {
                // Nada que borrar.
            }
        }
    };

    // Mientras se va a otra página, esta no se ve (mismo estilo que al traducir).
    function irA(pagina) {
        raiz.dataset.traduciendo = '';
        window.location.replace(pagina);
    }

    if (raiz.dataset.pagina === 'privada' && !activa()) {
        irA('login.html');
        return;
    }
    if (raiz.dataset.pagina === 'acceso' && activa()) {
        irA(paginaInicial());
        return;
    }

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
        dialogo.addEventListener('close', function () {
            if (dialogo.returnValue === 'cerrar') {
                window.MementoSesion.cerrar();
                window.location.href = dialogo.dataset.destino || 'index.html';
            }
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

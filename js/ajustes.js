// Página de Ajustes. Cada cambio se guarda al momento en el navegador (con
// js/preferencias.js) y se avisa debajo del título con un mensaje que también
// leen los lectores de pantalla. Los botones de la sección Cuenta abren
// ventanas con el mismo aspecto que las del pie (components/_dialogo.scss).
(function () {
    const P = window.MementoPreferencias;

    // Avisos para lo que se guarda pero aún no puede tener efecto sin servidor.
    const AVISOS = {
        email: 'Guardado. Los correos se enviarán cuando Memento tenga servidor; por ahora no se envía ninguno.',
        idioma: 'Guardado. La traducción al inglés todavía no está disponible: Memento se sigue viendo en español.'
    };

    let estado;

    function avisar(texto) {
        estado.textContent = texto;
    }

    // --- Interruptores y desplegables ---------------------------------------

    function prepararControles() {
        const ajustes = P.leerAjustes();

        ['recordatorios', 'email', 'completadas'].forEach(function (nombre) {
            const casilla = document.getElementById(nombre);
            casilla.checked = ajustes[nombre];
            casilla.addEventListener('change', function () {
                if (nombre === 'recordatorios' && casilla.checked) {
                    activarRecordatorios(casilla);
                    return;
                }
                P.guardarAjuste(nombre, casilla.checked);
                avisar(nombre === 'email' && casilla.checked ? AVISOS.email : 'Guardado.');
            });
        });

        ['vista', 'orden', 'idioma'].forEach(function (nombre) {
            const desplegable = document.getElementById(nombre);
            desplegable.value = ajustes[nombre];
            desplegable.addEventListener('change', function () {
                P.guardarAjuste(nombre, desplegable.value);
                avisar(nombre === 'idioma' && desplegable.value !== 'es' ? AVISOS.idioma : 'Guardado.');
            });
        });
    }

    // Los recordatorios son avisos del navegador: hay que pedir permiso.
    function activarRecordatorios(casilla) {
        if (!('Notification' in window)) {
            casilla.checked = false;
            avisar('Este navegador no permite mostrar avisos, así que no se pueden activar los recordatorios.');
            return;
        }
        Notification.requestPermission().then(function (permiso) {
            if (permiso === 'granted') {
                P.guardarAjuste('recordatorios', true);
                avisar('Guardado. Recibirás un aviso 10 minutos antes de cada tarea pendiente, mientras tengas Memento abierto.');
            } else {
                casilla.checked = false;
                P.guardarAjuste('recordatorios', false);
                avisar('No se han activado: el navegador no tiene permiso para mostrar avisos. Puedes darlo en la configuración del sitio.');
            }
        });
    }

    // --- Ventanas de la sección Cuenta --------------------------------------

    // Crea una ventana con un formulario. "campos" es el HTML del cuerpo; al
    // pulsar el botón principal (y si el formulario es válido) se llama a
    // alEnviar(formulario), que devuelve el mensaje que se muestra en la página.
    function crearVentana(opciones) {
        const id = 'ventana-' + opciones.clave;
        const dialogo = document.createElement('dialog');
        dialogo.className = 'dialogo';
        dialogo.setAttribute('aria-labelledby', id + '-titulo');
        dialogo.innerHTML =
            '<form class="dialogo__contenido" method="dialog">' +
                '<header class="dialogo__cabecera">' +
                    '<h2 id="' + id + '-titulo">' + opciones.titulo + '</h2>' +
                    '<button class="boton-utilidad dialogo__cerrar" type="submit" value="cancelar" formnovalidate>' +
                        '<i class="icon-x" aria-hidden="true"></i><span class="u-visualmente-oculto">Cerrar</span>' +
                    '</button>' +
                '</header>' +
                '<div class="dialogo__cuerpo stack">' + opciones.campos + '</div>' +
                '<footer class="dialogo__pie">' +
                    '<button class="boton boton--secundario" type="submit" value="cancelar" formnovalidate>Cancelar</button>' +
                    '<button class="boton' + (opciones.peligro ? ' boton--peligro' : '') + '" type="submit" value="aceptar">' + opciones.boton + '</button>' +
                '</footer>' +
            '</form>';

        const formulario = dialogo.querySelector('form');
        formulario.addEventListener('submit', function (evento) {
            if (evento.submitter && evento.submitter.value === 'aceptar') {
                const mensaje = opciones.alEnviar(formulario);
                if (mensaje) {
                    avisar(mensaje);
                }
            }
        });

        // Pulsar fuera de la ventana la cierra sin guardar.
        dialogo.addEventListener('click', function (evento) {
            if (evento.target === dialogo) {
                dialogo.close();
            }
        });

        // Al cerrarla, el formulario vuelve a empezar para la próxima vez.
        dialogo.addEventListener('close', function () {
            formulario.reset();
        });

        document.body.append(dialogo);
        return dialogo;
    }

    function campo(id, etiqueta, atributos) {
        return '<p class="stack stack--sm">' +
            '<label for="' + id + '">' + etiqueta + '</label>' +
            '<input id="' + id + '" name="' + id + '" ' + atributos + ' required>' +
            '</p>';
    }

    const VENTANAS = {
        nombre: function () {
            return crearVentana({
                clave: 'nombre',
                titulo: 'Cambiar nombre de usuario',
                boton: 'Guardar',
                campos: campo('nuevo-nombre', 'Nuevo nombre de usuario', 'type="text" autocomplete="username" maxlength="40"'),
                alEnviar: function (formulario) {
                    P.guardarUsuario({ nombre: formulario.elements['nuevo-nombre'].value.trim() });
                    return 'Nombre de usuario guardado.';
                }
            });
        },
        correo: function () {
            return crearVentana({
                clave: 'correo',
                titulo: 'Cambiar correo electrónico',
                boton: 'Guardar',
                campos: campo('nuevo-correo', 'Nuevo correo electrónico', 'type="email" autocomplete="email"'),
                alEnviar: function (formulario) {
                    P.guardarUsuario({ correo: formulario.elements['nuevo-correo'].value.trim() });
                    return 'Correo electrónico guardado.';
                }
            });
        },
        contrasena: function () {
            const dialogo = crearVentana({
                clave: 'contrasena',
                titulo: 'Cambiar contraseña',
                boton: 'Cambiar contraseña',
                campos:
                    campo('contrasena-actual', 'Contraseña actual', 'type="password" autocomplete="current-password"') +
                    campo('contrasena-nueva', 'Nueva contraseña', 'type="password" autocomplete="new-password" minlength="8"') +
                    campo('contrasena-repetida', 'Repite la nueva contraseña', 'type="password" autocomplete="new-password" minlength="8"') +
                    '<p class="u-texto-secundario u-texto-pequeno">Mínimo 8 caracteres.</p>',
                alEnviar: function () {
                    // Una contraseña no se debe guardar en el navegador: sin
                    // servidor, el cambio solo se comprueba y no se guarda.
                    return 'La contraseña es válida, pero no se ha guardado: Memento todavía no tiene servidor donde guardarla de forma segura.';
                }
            });
            const nueva = dialogo.querySelector('#contrasena-nueva');
            const repetida = dialogo.querySelector('#contrasena-repetida');
            const comprobar = function () {
                repetida.setCustomValidity(
                    repetida.value && repetida.value !== nueva.value ? 'Las contraseñas no coinciden.' : ''
                );
            };
            nueva.addEventListener('input', comprobar);
            repetida.addEventListener('input', comprobar);
            return dialogo;
        },
        eliminar: function () {
            const dialogo = crearVentana({
                clave: 'eliminar',
                titulo: 'Eliminar cuenta',
                boton: 'Eliminar cuenta',
                peligro: true,
                campos:
                    '<p>Se borrarán tus datos guardados en este navegador: nombre, correo, foto de perfil y ajustes. Esta acción no se puede deshacer.</p>',
                alEnviar: function () {
                    P.borrarTodo();
                    window.location.href = 'index.html';
                    return '';
                }
            });
            // Para evitar errores, el foco empieza en "Cancelar" y no en "Eliminar".
            dialogo.querySelector('.dialogo__pie [value="cancelar"]').autofocus = true;
            return dialogo;
        }
    };

    function prepararVentanas() {
        const creadas = {};
        document.querySelectorAll('[data-ventana-ajustes]').forEach(function (boton) {
            const clave = boton.dataset.ventanaAjustes;
            boton.addEventListener('click', function () {
                creadas[clave] = creadas[clave] || VENTANAS[clave]();
                // Rellena los campos con lo guardado justo antes de abrir.
                const dialogo = creadas[clave];
                if (clave === 'nombre') {
                    dialogo.querySelector('#nuevo-nombre').value = P.leerUsuario().nombre;
                } else if (clave === 'correo') {
                    dialogo.querySelector('#nuevo-correo').value = P.leerUsuario().correo;
                }
                dialogo.showModal();
            });
        });
    }

    document.addEventListener('DOMContentLoaded', function () {
        estado = document.querySelector('[data-estado-ajustes]');
        if (!estado || !P) {
            return;
        }
        prepararControles();
        prepararVentanas();
    });
})();

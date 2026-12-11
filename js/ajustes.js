// Página de Ajustes. Cada cambio se guarda al momento en el navegador (con
// js/preferencias.js) y se avisa debajo del título con un mensaje que también
// leen los lectores de pantalla. Los botones de la sección Cuenta abren
// ventanas con el mismo aspecto que las del pie (components/_dialogo.scss).
(function () {
    const P = window.MementoPreferencias;
    // Traducción (js/idioma.js): si no está cargado, el texto se queda en español.
    const I = window.MementoIdioma || { idioma: 'es', locale: 'es-ES', t: function (texto) { return texto; }, formato: function (p, v) { return p.replace(/\{(\d)\}/g, function (h, i) { return v[Number(i)]; }); } };

    // Avisos para lo que se guarda pero aún no puede tener efecto sin servidor.
    const AVISOS = {
        email: 'Guardado. Recibirás cada mañana un correo con tus tareas del día.',
        emailSinConfigurar: 'Guardado. Este servidor todavía no tiene correo configurado, así que por ahora no se envía ninguno.'
    };

    let estado;
    let correoDisponible = false;

    // ¿El servidor puede enviar correos? (para el aviso del interruptor del email)
    if (window.MementoApi) {
        window.MementoApi.pedir('GET', '/api/estado').then(function (respuesta) {
            correoDisponible = Boolean(respuesta.ok && respuesta.datos.correo);
        });
    }

    function avisar(texto) {
        estado.textContent = texto;
    }

    // Si el servidor no guarda un cambio, se dice en el mismo sitio.
    function fallo(error) {
        avisar(error.message);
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
                P.guardarAjuste(nombre, casilla.checked).catch(fallo);
                if (nombre === 'recordatorios') {
                    actualizarSonido();
                }
                if (nombre === 'email' && casilla.checked) {
                    avisar(correoDisponible ? AVISOS.email : AVISOS.emailSinConfigurar);
                } else {
                    avisar('Guardado.');
                }
            });
        });

        // Sonido de los recordatorios: el mismo ajuste que la campana de la
        // cabecera (js/sonido.js). Solo se puede tocar con los recordatorios activados.
        const sonido = document.getElementById('sonido');
        if (sonido && window.MementoSonido) {
            sonido.checked = window.MementoSonido.activo();
            sonido.addEventListener('change', function () {
                window.MementoSonido.cambiar(sonido.checked);
                avisar(sonido.checked ? 'Guardado. Así suena cada recordatorio.' : 'Guardado. Los recordatorios llegarán sin sonido.');
            });
        }
        actualizarSonido();

        ['vista', 'orden', 'idioma'].forEach(function (nombre) {
            const desplegable = document.getElementById(nombre);
            desplegable.value = ajustes[nombre];
            desplegable.addEventListener('change', function () {
                P.guardarAjuste(nombre, desplegable.value).catch(fallo);
                // El idioma cambia toda la página: se recarga ya traducida (js/idioma.js).
                if (nombre === 'idioma') {
                    window.location.reload();
                    return;
                }
                avisar('Guardado.');
            });
        });
    }

    // Sin recordatorios no hay nada que pueda sonar: el interruptor del sonido
    // se deshabilita y la campana de la cabecera lo refleja.
    function actualizarSonido() {
        const sonido = document.getElementById('sonido');
        if (sonido) {
            sonido.disabled = !document.getElementById('recordatorios').checked;
        }
        if (window.MementoSonido) {
            window.MementoSonido.actualizarBotones();
        }
    }

    // Los recordatorios son avisos del navegador: hay que pedir permiso.
    function activarRecordatorios(casilla) {
        if (!('Notification' in window)) {
            casilla.checked = false;
            actualizarSonido();
            avisar('Este navegador no permite mostrar avisos, así que no se pueden activar los recordatorios.');
            return;
        }
        Notification.requestPermission().then(function (permiso) {
            if (permiso === 'granted') {
                P.guardarAjuste('recordatorios', true).catch(fallo);
                actualizarSonido();
                // Este navegador se apunta para recibir los avisos push (js/tareas.js).
                if (window.MementoTareas) {
                    window.MementoTareas.activarAvisos();
                }
                avisar('Guardado. Recibirás un aviso de cada tarea pendiente según el recordatorio que elijas en ella, aunque tengas Memento cerrado.');
            } else {
                casilla.checked = false;
                P.guardarAjuste('recordatorios', false).catch(fallo);
                actualizarSonido();
                avisar('No se han activado: el navegador no tiene permiso para mostrar avisos. Puedes darlo en la configuración del sitio.');
            }
        });
    }

    // --- Ventanas de la sección Cuenta --------------------------------------

    // Crea una ventana con un formulario. "campos" es el HTML del cuerpo; al
    // pulsar el botón principal (y si el formulario es válido) se llama a
    // alEnviar(formulario, dialogo). Devuelve (o promete) el mensaje que se
    // muestra en la página y la ventana se cierra; si devuelve false, la
    // ventana se queda abierta (por ejemplo, para mostrar un error).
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
            // "Cancelar" y la X cierran la ventana solos (method="dialog").
            if (!evento.submitter || evento.submitter.value !== 'aceptar') {
                return;
            }
            evento.preventDefault();
            Promise.resolve(opciones.alEnviar(formulario, dialogo)).then(function (mensaje) {
                if (mensaje === false) {
                    return;
                }
                dialogo.close();
                if (mensaje) {
                    avisar(mensaje);
                }
            });
        });

        // Al escribir de nuevo, desaparece el mensaje de error.
        formulario.addEventListener('input', function () {
            limpiarErrores(formulario);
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
            limpiarErrores(formulario);
            formulario.querySelectorAll('input').forEach(function (entrada) {
                entrada.setCustomValidity('');
            });
        });

        document.body.append(dialogo);
        return dialogo;
    }

    // Mensaje de error en rojo debajo de un campo. Con role="alert", el lector
    // de pantalla lo lee en cuanto aparece; aria-invalid pone el borde en rojo.
    function error(id) {
        return '<p class="u-texto-error" id="' + id + '-error" role="alert"></p>';
    }

    function mostrarError(formulario, id, texto) {
        const entrada = formulario.elements[id];
        entrada.setAttribute('aria-invalid', 'true');
        entrada.setAttribute('aria-describedby', id + '-error');
        formulario.querySelector('#' + id + '-error').textContent = texto;
        entrada.value = '';
        entrada.focus();
    }

    function limpiarErrores(formulario) {
        formulario.querySelectorAll('.u-texto-error').forEach(function (mensaje) {
            mensaje.textContent = '';
        });
        formulario.querySelectorAll('[aria-invalid]').forEach(function (entrada) {
            entrada.removeAttribute('aria-invalid');
        });
    }

    function campo(id, etiqueta, atributos) {
        return '<p class="stack stack--sm">' +
            '<label for="' + id + '">' + etiqueta + '</label>' +
            '<input id="' + id + '" name="' + id + '" ' + atributos + ' required>' +
            '</p>';
    }

    // Contraseña actual comprobada en el primer paso de "Cambiar contraseña";
    // solo vive en memoria mientras dura el cambio.
    let contrasenaActual = '';

    const VENTANAS = {
        nombre: function () {
            return crearVentana({
                clave: 'nombre',
                titulo: 'Cambiar nombre de usuario',
                boton: 'Guardar',
                campos: campo('nuevo-nombre', 'Nuevo nombre de usuario', 'type="text" autocomplete="username" maxlength="24" pattern="[\\p{L}\\p{N}_.]+"') +
                    error('nuevo-nombre'),
                // Si otra cuenta ya usa ese nombre, se dice debajo del campo.
                alEnviar: function (formulario) {
                    return P.cambiarDatos({ nombre: formulario.elements['nuevo-nombre'].value.trim() }).then(function () {
                        return 'Nombre de usuario guardado.';
                    }, function (fallo) {
                        mostrarError(formulario, 'nuevo-nombre', fallo.message);
                        return false;
                    });
                }
            });
        },
        correo: function () {
            return crearVentana({
                clave: 'correo',
                titulo: 'Cambiar correo electrónico',
                boton: 'Guardar',
                campos: campo('nuevo-correo', 'Nuevo correo electrónico', 'type="email" autocomplete="email" pattern="[^\\s@]+@[^\\s@.]+(\\.[^\\s@.]+)+" title="Un correo completo, como nombre@gmail.com"') +
                    error('nuevo-correo'),
                alEnviar: function (formulario) {
                    return P.cambiarDatos({ correo: formulario.elements['nuevo-correo'].value.trim() }).then(function () {
                        return 'Correo electrónico guardado.';
                    }, function (fallo) {
                        mostrarError(formulario, 'nuevo-correo', fallo.message);
                        return false;
                    });
                }
            });
        },
        // Cambiar contraseña, en dos pasos: primero se pide la contraseña
        // actual y, solo si es correcta, se abre la ventana para la nueva.
        contrasena: function () {
            return crearVentana({
                clave: 'contrasena',
                titulo: 'Cambiar contraseña',
                boton: 'Continuar',
                campos:
                    '<p class="u-texto-secundario">Para continuar, introduce tu contraseña actual.</p>' +
                    campo('contrasena-actual', 'Contraseña actual', 'type="password" autocomplete="current-password"') +
                    error('contrasena-actual'),
                alEnviar: function (formulario, dialogo) {
                    const actual = formulario.elements['contrasena-actual'].value;
                    return P.comprobarContrasena(actual).then(function (correcta) {
                        if (!correcta) {
                            mostrarError(formulario, 'contrasena-actual', 'La contraseña es incorrecta.');
                            return false;
                        }
                        // El servidor la vuelve a pedir al guardar la nueva.
                        contrasenaActual = actual;
                        dialogo.close();
                        abrirVentana('contrasena-nueva');
                        return false;
                    }, function (fallo) {
                        mostrarError(formulario, 'contrasena-actual', fallo.message);
                        return false;
                    });
                }
            });
        },
        'contrasena-nueva': function () {
            const dialogo = crearVentana({
                clave: 'contrasena-nueva',
                titulo: 'Nueva contraseña',
                boton: 'Guardar contraseña',
                campos:
                    campo('contrasena-nueva', 'Nueva contraseña', 'type="password" autocomplete="new-password" maxlength="50" aria-describedby="contrasena-nueva-ayuda"') +
                    '<p class="u-texto-secundario u-texto-pequeno" id="contrasena-nueva-ayuda">De 8 a 50 caracteres, con una mayúscula, una minúscula, un número y un carácter especial.</p>' +
                    campo('contrasena-repetida', 'Confirma la nueva contraseña', 'type="password" autocomplete="new-password" maxlength="50"') +
                    error('contrasena-repetida'),
                alEnviar: function (formulario) {
                    return P.cambiarContrasena(contrasenaActual, formulario.elements['contrasena-nueva'].value).then(function () {
                        contrasenaActual = '';
                        return 'Contraseña actualizada.';
                    }, function (fallo) {
                        mostrarError(formulario, 'contrasena-repetida', fallo.message);
                        return false;
                    });
                }
            });
            const nueva = dialogo.querySelector('#contrasena-nueva');
            const repetida = dialogo.querySelector('#contrasena-repetida');
            const comprobar = function () {
                nueva.setCustomValidity(P.errorContrasena(nueva.value)); // Mismos requisitos que en el registro.
                repetida.setCustomValidity(
                    repetida.value && repetida.value !== nueva.value ? I.t('Las contraseñas no coinciden.') : ''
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
                    '<p>Se borrarán tu cuenta y todos tus datos: tareas, perfil, foto y ajustes. Esta acción no se puede deshacer.</p>' +
                    '<p class="u-texto-error" id="eliminar-error" role="alert"></p>',
                alEnviar: function (formulario) {
                    return P.eliminarCuenta().then(function () {
                        window.location.href = 'index.html';
                        return false;
                    }, function (fallo) {
                        formulario.querySelector('#eliminar-error').textContent = fallo.message;
                        return false;
                    });
                }
            });
            // Para evitar errores, el foco empieza en "Cancelar" y no en "Eliminar".
            dialogo.querySelector('.dialogo__pie [value="cancelar"]').autofocus = true;
            return dialogo;
        }
    };

    const creadas = {};

    function abrirVentana(clave) {
        creadas[clave] = creadas[clave] || VENTANAS[clave]();
        const dialogo = creadas[clave];
        // Rellena los campos con lo guardado justo antes de abrir.
        if (clave === 'nombre') {
            dialogo.querySelector('#nuevo-nombre').value = P.leerUsuario().nombre;
        } else if (clave === 'correo') {
            dialogo.querySelector('#nuevo-correo').value = P.leerUsuario().correo;
        }
        dialogo.showModal();
    }

    function prepararVentanas() {
        document.querySelectorAll('[data-ventana-ajustes]').forEach(function (boton) {
            boton.addEventListener('click', function () {
                abrirVentana(boton.dataset.ventanaAjustes);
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

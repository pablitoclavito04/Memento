// Datos de la cuenta y ajustes de Memento. Se guardan en el servidor
// (/api/yo); en el navegador queda una copia ("memento-usuario",
// "memento-ajustes", "memento-foto-perfil") para leerlos al momento, sin
// esperar, y para que el idioma y el tema se apliquen antes de pintar la página.
//
// - Cada página de la aplicación pide sus datos al servidor al cargar y
//   actualiza la copia (por si cambiaron desde otro equipo).
// - Cada cambio se envía al servidor y se guarda también en la copia.
// - Inicio de sesión: comprueba el nombre y la contraseña en el servidor y
//   lleva a la "Vista por defecto". (El registro está en js/registro.js.)
// Ajustes, Perfil, Registro y las tablas usan window.MementoPreferencias.
(function () {
    // Traducción (js/idioma.js): si no está cargado, el texto se queda en español.
    const I = window.MementoIdioma || { idioma: 'es', locale: 'es-ES', t: function (texto) { return texto; }, formato: function (p, v) { return p.replace(/\{(\d)\}/g, function (h, i) { return v[Number(i)]; }); } };
    const API = window.MementoApi;
    const CLAVE_AJUSTES = 'memento-ajustes';
    const CLAVE_USUARIO = 'memento-usuario';
    const CLAVE_FOTO = 'memento-foto-perfil';

    // Valores de fábrica: los mismos que vienen marcados en ajustes.html.
    const AJUSTES_INICIALES = {
        recordatorios: true,
        email: true,
        vista: 'hoy',
        orden: 'fecha',
        completadas: true,
        idioma: 'es'
    };

    const REQUISITOS = [
        { clave: 'longitud', texto: 'De 8 a 50 caracteres', prueba: function (c) { return c.length >= 8 && c.length <= 50; } },
        { clave: 'mayuscula', texto: 'Una letra mayúscula', prueba: function (c) { return /\p{Lu}/u.test(c); } },
        { clave: 'minuscula', texto: 'Una letra minúscula', prueba: function (c) { return /\p{Ll}/u.test(c); } },
        { clave: 'numero', texto: 'Un número', prueba: function (c) { return /\p{N}/u.test(c); } },
        { clave: 'especial', texto: 'Un carácter especial (!, &, %…)', prueba: function (c) { return /[^\p{L}\p{N}\s]/u.test(c); } }
    ];

    const PAGINAS_VISTA = {
        'hoy': 'pagina-princiapl.html',
        'mis-tareas': 'mis-tareas.html'
    };

    function leerJSON(clave) {
        try {
            return JSON.parse(localStorage.getItem(clave)) || {};
        } catch (error) {
            return {};
        }
    }

    function guardarJSON(clave, valor) {
        try {
            localStorage.setItem(clave, JSON.stringify(valor));
        } catch (error) {
            // Sin localStorage la copia no se guarda; el servidor sí.
        }
    }

    function zonaHoraria() {
        try {
            return Intl.DateTimeFormat().resolvedOptions().timeZone;
        } catch (error) {
            return 'Europe/Madrid';
        }
    }

    // Guarda en la copia del navegador lo que devuelve el servidor
    // ({ usuario, ajustes }). La foto va aparte: es lo que más ocupa.
    function guardarCopia(datos) {
        if (!datos || !datos.usuario) {
            return;
        }
        const usuario = Object.assign({}, datos.usuario);
        const foto = usuario.foto;
        delete usuario.foto;
        guardarJSON(CLAVE_USUARIO, usuario);
        guardarJSON(CLAVE_AJUSTES, Object.assign({}, AJUSTES_INICIALES, datos.ajustes || {}));
        try {
            if (foto) {
                localStorage.setItem(CLAVE_FOTO, foto);
            } else {
                localStorage.removeItem(CLAVE_FOTO);
            }
            // La campana (js/sonido.js) lee su propia clave.
            localStorage.setItem('memento-sonido', (datos.ajustes || {}).sonido === false ? 'desactivado' : 'activado');
        } catch (error) {
            // Sin localStorage no hay copia.
        }
    }

    // Borra la copia del navegador. Al cerrar sesión se conservan el tema y el
    // idioma (la página de bienvenida sigue en el idioma elegido); al
    // eliminar la cuenta se borra todo.
    function borrarCopia(todo) {
        const idioma = leerJSON(CLAVE_AJUSTES).idioma || 'es';
        try {
            Object.keys(localStorage).forEach(function (clave) {
                if (clave.indexOf('memento-') === 0 && (todo || clave !== 'memento-tema')) {
                    localStorage.removeItem(clave);
                }
            });
        } catch (error) {
            // Nada que borrar.
        }
        if (!todo) {
            guardarJSON(CLAVE_AJUSTES, { idioma: idioma });
        }
    }

    function comprobar(respuesta) {
        if (!respuesta.ok) {
            const error = new Error(respuesta.datos.error || 'Error');
            error.campo = respuesta.datos.campo;
            throw error;
        }
        return respuesta.datos;
    }

    const MementoPreferencias = {
        zonaHoraria: zonaHoraria,
        guardarCopia: guardarCopia,
        borrarCopia: borrarCopia,
        leerAjustes: function () {
            return Object.assign({}, AJUSTES_INICIALES, leerJSON(CLAVE_AJUSTES));
        },
        // Guarda un ajuste: al momento en la copia y, después, en el servidor.
        guardarAjuste: function (nombre, valor) {
            const ajustes = MementoPreferencias.leerAjustes();
            ajustes[nombre] = valor;
            guardarJSON(CLAVE_AJUSTES, ajustes);
            const cambio = {};
            cambio[nombre] = valor;
            return API.pedir('PUT', '/api/yo/ajustes', cambio).then(comprobar);
        },
        leerUsuario: function () {
            return Object.assign({ nombre: '', correo: '' }, leerJSON(CLAVE_USUARIO));
        },
        // Cambia el nombre o el correo en el servidor ({ nombre } o { correo }).
        // Si ya lo usa otra cuenta, la promesa se rechaza con el mensaje.
        cambiarDatos: async function (cambios) {
            guardarCopia(comprobar(await API.pedir('PATCH', '/api/yo', cambios)));
        },
        guardarFoto: async function (foto) {
            comprobar(await API.pedir('PUT', '/api/yo/foto', { foto: foto }));
            try {
                localStorage.setItem(CLAVE_FOTO, foto);
            } catch (error) {
                // Sin copia: la foto sigue en el servidor.
            }
        },
        quitarFoto: async function () {
            comprobar(await API.pedir('DELETE', '/api/yo/foto'));
            try {
                localStorage.removeItem(CLAVE_FOTO);
            } catch (error) {
                // Nada que borrar.
            }
        },
        paginaInicial: function () {
            return PAGINAS_VISTA[MementoPreferencias.leerAjustes().vista] || PAGINAS_VISTA.hoy;
        },
        // Comprueba la contraseña actual en el servidor: true o false.
        comprobarContrasena: async function (contrasena) {
            return comprobar(await API.pedir('POST', '/api/yo/contrasena/comprobar', { contrasena: contrasena })).correcta === true;
        },
        cambiarContrasena: async function (actual, nueva) {
            comprobar(await API.pedir('PUT', '/api/yo/contrasena', { actual: actual, nueva: nueva }));
        },
        // Elimina la cuenta y todos sus datos en el servidor, y la copia.
        eliminarCuenta: async function () {
            comprobar(await API.pedir('DELETE', '/api/yo'));
            borrarCopia(true);
        },
        // Requisitos de una contraseña nueva (registro y Ajustes). Devuelve
        // cada requisito con "cumplido" true o false.
        requisitosContrasena: function (contrasena) {
            return REQUISITOS.map(function (requisito) {
                return { clave: requisito.clave, texto: requisito.texto, cumplido: requisito.prueba(contrasena) };
            });
        },
        // Mensaje para setCustomValidity: vacío si cumple todos los requisitos.
        errorContrasena: function (contrasena) {
            const pendientes = MementoPreferencias.requisitosContrasena(contrasena).filter(function (requisito) {
                return !requisito.cumplido;
            });
            if (!pendientes.length) {
                return '';
            }
            return I.formato('A la contraseña le falta: {0}.', [pendientes.map(function (requisito) {
                const texto = I.t(requisito.texto);
                return texto.charAt(0).toLowerCase() + texto.slice(1);
            }).join(', ')]);
        }
    };

    window.MementoPreferencias = MementoPreferencias;

    // --- Al cargar una página de la aplicación: datos al día ----------------------
    // Si desde otro equipo se cambió el idioma, se recarga ya traducida.

    if (document.documentElement.dataset.pagina === 'privada') {
        const idiomaAntes = MementoPreferencias.leerAjustes().idioma;
        API.pedir('GET', '/api/yo').then(function (respuesta) {
            if (!respuesta.ok) {
                return;
            }
            guardarCopia(respuesta.datos);
            if (MementoPreferencias.leerAjustes().idioma !== idiomaAntes) {
                window.location.reload();
                return;
            }
            // La zona horaria del equipo, para que los avisos lleguen a su hora.
            if (respuesta.datos.usuario.zona !== zonaHoraria()) {
                API.pedir('PATCH', '/api/yo', { zona: zonaHoraria() }).then(function (cambio) {
                    if (cambio.ok) {
                        guardarCopia(cambio.datos);
                    }
                });
            }
            window.dispatchEvent(new Event('memento:usuario'));
        });
    }

    // --- Inicio de sesión ---------------------------------------------------

    // Mensaje de error en rojo, justo encima del botón del formulario. Con
    // role="alert", el lector de pantalla lo lee en cuanto aparece.
    function mostrarError(formulario, texto) {
        let error = formulario.querySelector('.u-texto-error');
        if (!error) {
            error = document.createElement('p');
            error.className = 'u-texto-error';
            error.setAttribute('role', 'alert');
            formulario.querySelector('button[type="submit"]').before(error);
        }
        error.textContent = texto;
    }

    function prepararInicioSesion() {
        const formulario = document.querySelector('.pagina-acceso form:not([data-registro])');
        if (!formulario) {
            return;
        }
        const usuario = formulario.querySelector('#usuario');
        const contrasena = formulario.querySelector('#contrasena');
        const boton = formulario.querySelector('button[type="submit"]');

        formulario.addEventListener('submit', async function (evento) {
            evento.preventDefault();
            boton.disabled = true; // Para no enviarlo dos veces mientras se comprueba.
            const respuesta = await API.pedir('POST', '/api/sesion', {
                nombre: usuario.value.trim(),
                contrasena: contrasena.value,
                zona: zonaHoraria()
            });
            boton.disabled = false;
            if (!respuesta.ok) {
                mostrarError(formulario, respuesta.datos.error);
                contrasena.value = '';
                contrasena.focus();
                return;
            }
            guardarCopia(respuesta.datos);
            window.location.href = MementoPreferencias.paginaInicial();
        });
    }

    document.addEventListener('DOMContentLoaded', prepararInicioSesion);
})();

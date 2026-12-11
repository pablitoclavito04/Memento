// Preferencias de Memento guardadas en el navegador (localStorage), y lo que
// hacen en cada página. No hay servidor: todo vive en este navegador.
//
// - Ajustes ("memento-ajustes"): los interruptores y desplegables de Ajustes.
// - Usuario ("memento-usuario"): nombre y correo (Ajustes, Perfil y Registro).
// - Contraseña ("memento-contrasena"): nunca la contraseña en sí, sino una
//   huella (PBKDF2 con sal) que permite comprobarla sin poder recuperarla.
//
// Al iniciar sesión comprueba la contraseña, inicia la sesión (js/sesion.js)
// y lleva a la "Vista por defecto". Las tareas y sus recordatorios están en
// js/tareas.js. Ajustes, Perfil y Registro usan window.MementoPreferencias.
(function () {
    // Traducción (js/idioma.js): si no está cargado, el texto se queda en español.
    const I = window.MementoIdioma || { idioma: 'es', locale: 'es-ES', t: function (texto) { return texto; }, formato: function (p, v) { return p.replace(/\{(\d)\}/g, function (h, i) { return v[Number(i)]; }); } };
    const CLAVE_AJUSTES = 'memento-ajustes';
    const CLAVE_USUARIO = 'memento-usuario';
    const CLAVE_CONTRASENA = 'memento-contrasena';
    const ITERACIONES = 210000; // Las que recomienda OWASP para PBKDF2 con SHA-256.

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
            return true;
        } catch (error) {
            return false; // Sin acceso a localStorage (modo privado, por ejemplo).
        }
    }

    const MementoPreferencias = {
        leerAjustes: function () {
            return Object.assign({}, AJUSTES_INICIALES, leerJSON(CLAVE_AJUSTES));
        },
        guardarAjuste: function (nombre, valor) {
            const ajustes = MementoPreferencias.leerAjustes();
            ajustes[nombre] = valor;
            return guardarJSON(CLAVE_AJUSTES, ajustes);
        },
        leerUsuario: function () {
            return Object.assign({ nombre: '', correo: '' }, leerJSON(CLAVE_USUARIO));
        },
        guardarUsuario: function (cambios) {
            return guardarJSON(CLAVE_USUARIO, Object.assign(MementoPreferencias.leerUsuario(), cambios));
        },
        paginaInicial: function () {
            return PAGINAS_VISTA[MementoPreferencias.leerAjustes().vista] || PAGINAS_VISTA.hoy;
        },
        // Guarda la huella de una contraseña nueva (en el registro o al cambiarla).
        guardarContrasena: function (contrasena) {
            const sal = crypto.getRandomValues(new Uint8Array(16));
            return huella(contrasena, sal).then(function (resultado) {
                return guardarJSON(CLAVE_CONTRASENA, { sal: aTexto(sal), huella: resultado });
            });
        },
        // Comprueba una contraseña: true si es la guardada, false si no, y
        // null si en este navegador todavía no hay ninguna (nadie se ha registrado).
        comprobarContrasena: function (contrasena) {
            const guardada = leerJSON(CLAVE_CONTRASENA);
            if (!guardada.sal || !guardada.huella) {
                return Promise.resolve(null);
            }
            return huella(contrasena, deTexto(guardada.sal)).then(function (resultado) {
                return resultado === guardada.huella;
            });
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
        },
        // Borra todo lo que Memento guarda en este navegador (ajustes, usuario,
        // foto de perfil, tema...): todas las claves que empiezan por "memento-".
        borrarTodo: function () {
            try {
                Object.keys(localStorage).forEach(function (clave) {
                    if (clave.indexOf('memento-') === 0) {
                        localStorage.removeItem(clave);
                    }
                });
            } catch (error) {
                // Nada que borrar si no hay acceso a localStorage.
            }
        }
    };

    // --- Huella de la contraseña ----------------------------------------
    // PBKDF2 del propio navegador (Web Crypto): de la huella no se puede sacar
    // la contraseña, y la sal hace que dos contraseñas iguales den huellas distintas.

    function aTexto(bytes) {
        return btoa(String.fromCharCode.apply(null, new Uint8Array(bytes)));
    }

    function deTexto(texto) {
        return Uint8Array.from(atob(texto), function (letra) {
            return letra.charCodeAt(0);
        });
    }

    function huella(contrasena, sal) {
        return crypto.subtle.importKey('raw', new TextEncoder().encode(contrasena), 'PBKDF2', false, ['deriveBits'])
            .then(function (clave) {
                return crypto.subtle.deriveBits(
                    { name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: ITERACIONES },
                    clave,
                    256
                );
            })
            .then(aTexto);
    }

    window.MementoPreferencias = MementoPreferencias;

    // --- Inicio de sesión ---------------------------------------------------
    // Comprueba el nombre y la contraseña con lo guardado y, si son
    // incorrectos, lo dice en rojo encima del botón. Después de entrar, lleva
    // a la vista por defecto elegida en Ajustes. (El registro está en js/registro.js.)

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

        formulario.addEventListener('submit', function (evento) {
            evento.preventDefault();
            MementoPreferencias.comprobarContrasena(contrasena.value).then(function (correcta) {
                if (correcta === null) {
                    mostrarError(formulario, I.t('No hay ninguna cuenta en este navegador. Crea una cuenta para empezar.'));
                } else if (!correcta || usuario.value.trim() !== MementoPreferencias.leerUsuario().nombre) {
                    mostrarError(formulario, I.t('El nombre de usuario o la contraseña son incorrectos.'));
                    contrasena.value = '';
                    contrasena.focus();
                } else {
                    if (window.MementoSesion) {
                        window.MementoSesion.iniciar(usuario.value.trim());
                    }
                    window.location.href = MementoPreferencias.paginaInicial();
                }
            });
        });
    }

    document.addEventListener('DOMContentLoaded', function () {
        prepararInicioSesion();
    });
})();

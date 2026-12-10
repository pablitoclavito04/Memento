// Preferencias de Memento guardadas en el navegador (localStorage), y lo que
// hacen en cada página. No hay servidor: todo vive en este navegador.
//
// - Ajustes ("memento-ajustes"): los interruptores y desplegables de Ajustes.
// - Usuario ("memento-usuario"): nombre y correo (Ajustes, Perfil y Registro).
//
// En las páginas con tablas de tareas aplica "Orden de tareas" y "Mostrar
// tareas completadas", y programa los recordatorios. En inicio de sesión y
// registro lleva a la "Vista por defecto". Ajustes usa window.MementoPreferencias.
(function () {
    const CLAVE_AJUSTES = 'memento-ajustes';
    const CLAVE_USUARIO = 'memento-usuario';
    const MINUTOS_ANTES = 10; // El recordatorio salta 10 minutos antes de la tarea.

    // Valores de fábrica: los mismos que vienen marcados en ajustes.html.
    const AJUSTES_INICIALES = {
        recordatorios: true,
        email: true,
        vista: 'hoy',
        orden: 'fecha',
        completadas: true,
        idioma: 'es'
    };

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

    window.MementoPreferencias = MementoPreferencias;

    // --- Tablas de tareas -------------------------------------------------

    function datosFila(fila) {
        const casilla = fila.querySelector('.casilla-tarea');
        const tiempos = fila.querySelectorAll('time[datetime]');
        let fecha = '';
        let hora = '';
        tiempos.forEach(function (tiempo) {
            const valor = tiempo.getAttribute('datetime');
            if (valor.indexOf(':') !== -1) {
                hora = valor;
            } else {
                fecha = valor;
            }
        });
        const nombre = fila.querySelector('.fila-tarea__nombre');
        return {
            realizada: Boolean(casilla && casilla.checked),
            fecha: fecha,
            hora: hora,
            nombre: nombre ? nombre.textContent.trim() : ''
        };
    }

    function comparar(orden) {
        return function (a, b) {
            const da = datosFila(a);
            const db = datosFila(b);
            if (orden === 'nombre') {
                return da.nombre.localeCompare(db.nombre, 'es');
            }
            if (orden === 'estado' && da.realizada !== db.realizada) {
                return da.realizada ? 1 : -1; // Pendientes primero.
            }
            // Por fecha y hora (también desempata "Por estado"). Las fechas y
            // horas de datetime (2026-11-24, 10:00) se ordenan bien como texto.
            return (da.fecha + 'T' + da.hora).localeCompare(db.fecha + 'T' + db.hora);
        };
    }

    function aplicarATablas(ajustes) {
        document.querySelectorAll('.panel-tareas tbody').forEach(function (cuerpo) {
            const filas = Array.from(cuerpo.querySelectorAll('.fila-tarea'));
            filas.sort(comparar(ajustes.orden)).forEach(function (fila) {
                cuerpo.append(fila);
            });
            filas.forEach(function (fila) {
                fila.hidden = !ajustes.completadas && datosFila(fila).realizada;
            });
        });
    }

    // --- Recordatorios ----------------------------------------------------
    // Aviso del navegador 10 minutos antes de cada tarea pendiente de hoy.
    // Solo funciona con Memento abierto en alguna pestaña: sin servidor, no hay
    // nadie que pueda avisar con la página cerrada.

    function programarRecordatorios() {
        if (!('Notification' in window) || Notification.permission !== 'granted') {
            return;
        }
        const ahora = new Date();
        const vistas = {};
        document.querySelectorAll('.panel-tareas .fila-tarea').forEach(function (fila) {
            const datos = datosFila(fila);
            if (datos.realizada || !datos.hora || vistas[datos.nombre + datos.hora]) {
                return;
            }
            vistas[datos.nombre + datos.hora] = true;

            // Las tablas son las tareas de hoy: se usa la hora de cada una en el día de hoy.
            const partes = datos.hora.split(':');
            const momento = new Date(ahora);
            momento.setHours(Number(partes[0]), Number(partes[1]) - MINUTOS_ANTES, 0, 0);
            const espera = momento - ahora;
            if (espera < 0) {
                return;
            }
            setTimeout(function () {
                new Notification('Memento', {
                    body: datos.nombre + ' a las ' + datos.hora + '.',
                    tag: 'memento-' + datos.nombre + '-' + datos.hora
                });
            }, espera);
        });
    }

    // --- Inicio de sesión y registro ---------------------------------------
    // Sin servidor no se comprueba la contraseña: al enviar el formulario se
    // guarda el nombre (y el correo en el registro) y se va a la vista por defecto.

    function prepararAcceso() {
        const formulario = document.querySelector('.pagina-acceso form');
        if (!formulario) {
            return;
        }

        // Registro: las dos contraseñas tienen que coincidir. El navegador
        // muestra el aviso y no deja enviar el formulario hasta que coincidan.
        const contrasena = formulario.querySelector('#contrasena');
        const confirmacion = formulario.querySelector('#contrasena-confirmacion');
        if (contrasena && confirmacion) {
            const comprobar = function () {
                confirmacion.setCustomValidity(
                    confirmacion.value && confirmacion.value !== contrasena.value
                        ? 'Las contraseñas no coinciden.'
                        : ''
                );
            };
            contrasena.addEventListener('input', comprobar);
            confirmacion.addEventListener('input', comprobar);
        }

        formulario.addEventListener('submit', function (evento) {
            evento.preventDefault();
            const usuario = formulario.querySelector('#usuario');
            const correo = formulario.querySelector('#correo');
            const cambios = {};
            if (usuario && usuario.value.trim()) {
                cambios.nombre = usuario.value.trim();
            }
            if (correo && correo.value.trim()) {
                cambios.correo = correo.value.trim();
            }
            MementoPreferencias.guardarUsuario(cambios);
            window.location.href = MementoPreferencias.paginaInicial();
        });
    }

    document.addEventListener('DOMContentLoaded', function () {
        const ajustes = MementoPreferencias.leerAjustes();
        aplicarATablas(ajustes);
        if (ajustes.recordatorios) {
            programarRecordatorios();
        }
        prepararAcceso();
    });
})();

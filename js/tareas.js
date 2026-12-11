// Tareas de Memento, guardadas en el servidor (/api/tareas). Lo usan Hoy,
// Mis tareas, Nueva tarea y Editar tarea (window.MementoTareas).
//
// Al cargar la página se piden todas las tareas una vez y se guardan en
// memoria; las tablas leen de ahí (MementoTareas.listo avisa de que ya están).
// Cada cambio se envía al servidor y, al guardarse, se avisa a la página con
// el evento "memento:tareas" para que se repinte.
//
// Una tarea:
//   { id, nombre, descripcion, fecha: "2026-12-11", hora: "20:00",
//     repeticion: "ninguna" | "diaria" | "semanal" | "mensual",
//     recordatorio: "ninguno" | "0" | "15" | "60" | "1440" (minutos antes),
//     hechas: ["2026-12-11", ...] }
// Las que se repiten aparecen en varios días; "hechas" guarda en qué días se
// marcaron, así cada día empieza pendiente.
//
// Recordatorios: los envía el servidor como notificaciones push (llegan aunque
// Memento esté cerrado). Aquí solo se apunta este navegador para recibirlos.
(function () {
    const API = window.MementoApi;
    let tareas = [];

    // --- Fechas ("2026-12-11", en la hora del equipo) -------------------------

    function fechaTexto(fecha) {
        return fecha.getFullYear() + '-' + String(fecha.getMonth() + 1).padStart(2, '0') + '-' + String(fecha.getDate()).padStart(2, '0');
    }

    function deTexto(texto) {
        const partes = texto.split('-').map(Number);
        return new Date(partes[0], partes[1] - 1, partes[2]);
    }

    function sumarDias(texto, dias) {
        const fecha = deTexto(texto);
        fecha.setDate(fecha.getDate() + dias);
        return fechaTexto(fecha);
    }

    function hoy() {
        return fechaTexto(new Date());
    }

    // --- Repeticiones (igual que en el servidor, servidor/fechas.js) ----------

    function ocurreEl(tarea, fecha) {
        if (fecha < tarea.fecha) {
            return false;
        }
        if (tarea.repeticion === 'diaria') {
            return true;
        }
        if (tarea.repeticion === 'semanal') {
            return deTexto(fecha).getDay() === deTexto(tarea.fecha).getDay();
        }
        if (tarea.repeticion === 'mensual') {
            return deTexto(fecha).getDate() === deTexto(tarea.fecha).getDate();
        }
        return fecha === tarea.fecha;
    }

    // El próximo día en que toca, a partir de "desde". Una tarea sin
    // repetición siempre tiene su fecha.
    function proxima(tarea, desde) {
        if (tarea.repeticion === 'ninguna') {
            return tarea.fecha;
        }
        let fecha = desde > tarea.fecha ? desde : tarea.fecha;
        for (let i = 0; i < 400; i++) {
            if (ocurreEl(tarea, fecha)) {
                return fecha;
            }
            fecha = sumarDias(fecha, 1);
        }
        return tarea.fecha;
    }

    function hecha(tarea, fecha) {
        return (tarea.hechas || []).indexOf(fecha) !== -1;
    }

    function avisarCambio() {
        window.dispatchEvent(new Event('memento:tareas'));
    }

    function reemplazar(tarea) {
        tareas = tareas.map(function (t) {
            return t.id === tarea.id ? tarea : t;
        });
    }

    // Si algo falla, la promesa se rechaza con el mensaje para mostrar.
    function comprobar(respuesta) {
        if (!respuesta.ok) {
            throw new Error(respuesta.datos.error || 'Error');
        }
        return respuesta.datos;
    }

    const listo = API.pedir('GET', '/api/tareas').then(function (respuesta) {
        tareas = respuesta.ok ? respuesta.datos.tareas : [];
    });

    const MementoTareas = {
        listo: listo,
        hoy: hoy,
        fechaTexto: fechaTexto,
        deTexto: deTexto,
        proxima: proxima,
        hecha: hecha,
        todas: function () {
            return tareas.slice();
        },
        obtener: function (id) {
            return tareas.find(function (tarea) {
                return tarea.id === id;
            }) || null;
        },
        crear: async function (datos) {
            const tarea = comprobar(await API.pedir('POST', '/api/tareas', datos)).tarea;
            tareas.push(tarea);
            avisarCambio();
            return tarea;
        },
        actualizar: async function (id, datos) {
            reemplazar(comprobar(await API.pedir('PUT', '/api/tareas/' + encodeURIComponent(id), datos)).tarea);
            avisarCambio();
        },
        eliminar: async function (id) {
            comprobar(await API.pedir('DELETE', '/api/tareas/' + encodeURIComponent(id)));
            tareas = tareas.filter(function (tarea) {
                return tarea.id !== id;
            });
            avisarCambio();
        },
        // Marca o desmarca la tarea en un día. Se cambia al momento en la página
        // y, si el servidor no lo guarda, se deshace.
        marcar: function (id, fecha, valor) {
            const anterior = MementoTareas.obtener(id);
            if (!anterior) {
                return Promise.resolve();
            }
            const hechas = (anterior.hechas || []).filter(function (dia) {
                return dia !== fecha;
            });
            if (valor) {
                hechas.push(fecha);
            }
            reemplazar(Object.assign({}, anterior, { hechas: hechas }));
            avisarCambio();
            return API.pedir('PUT', '/api/tareas/' + encodeURIComponent(id) + '/hecha', { fecha: fecha, hecha: valor })
                .then(comprobar)
                .catch(function (error) {
                    reemplazar(anterior);
                    avisarCambio();
                    throw error;
                });
        },
        // Las tareas de un día: { tarea, fecha, hecha } por cada una que toca.
        delDia: function (fecha) {
            return tareas.filter(function (tarea) {
                return ocurreEl(tarea, fecha);
            }).map(function (tarea) {
                return { tarea: tarea, fecha: fecha, hecha: hecha(tarea, fecha) };
            });
        },
        activarAvisos: activarAvisos
    };

    window.MementoTareas = MementoTareas;

    // --- Notificaciones push ----------------------------------------------------
    // Con los recordatorios activados y permiso del navegador, se registra el
    // service worker (/sw.js) y se apunta este navegador en el servidor. Se
    // repite en cada página: si ya estaba apuntado, no cambia nada.

    function recordatoriosActivos() {
        try {
            const ajustes = JSON.parse(localStorage.getItem('memento-ajustes')) || {};
            return ajustes.recordatorios !== false;
        } catch (error) {
            return true;
        }
    }

    function claveEnBytes(base64) {
        const relleno = '='.repeat((4 - base64.length % 4) % 4);
        const texto = atob((base64 + relleno).replace(/-/g, '+').replace(/_/g, '/'));
        return Uint8Array.from(texto, function (letra) {
            return letra.charCodeAt(0);
        });
    }

    async function activarAvisos() {
        if (!('serviceWorker' in navigator) || !('PushManager' in window) || !window.isSecureContext) {
            return false;
        }
        if (Notification.permission !== 'granted' || !recordatoriosActivos()) {
            return false;
        }
        try {
            const registro = await navigator.serviceWorker.register('/sw.js');
            await navigator.serviceWorker.ready;
            let suscripcion = await registro.pushManager.getSubscription();
            if (!suscripcion) {
                const clave = await API.pedir('GET', '/api/push/clave');
                suscripcion = await registro.pushManager.subscribe({
                    userVisibleOnly: true,
                    applicationServerKey: claveEnBytes(clave.datos.clave)
                });
            }
            const respuesta = await API.pedir('POST', '/api/push/suscripciones', suscripcion.toJSON());
            return respuesta.ok;
        } catch (error) {
            console.warn('No se han podido activar las notificaciones push:', error);
            return false;
        }
    }

    // Con Memento a la vista, el sonido lo pone la página (el service worker
    // lo pide), y solo si la campana está activada (js/sonido.js).
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.addEventListener('message', function (evento) {
            if (evento.data && evento.data.tipo === 'memento-sonar' && window.MementoSonido) {
                window.MementoSonido.avisar();
            }
        });
    }

    document.addEventListener('DOMContentLoaded', activarAvisos);
})();

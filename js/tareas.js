// Tareas de Memento, guardadas en el navegador ("memento-tareas"), y sus
// recordatorios. Lo usan Hoy, Mis tareas, Nueva tarea y Editar tarea
// (window.MementoTareas). Si algún día hay servidor, solo cambia este archivo.
//
// Una tarea:
//   { id, nombre, descripcion, fecha: "2026-12-11", hora: "20:00",
//     repeticion: "ninguna" | "diaria" | "semanal" | "mensual",
//     recordatorio: "ninguno" | "0" | "15" | "60" | "1440" (minutos antes),
//     hechas: ["2026-12-11", ...] }
// Las tareas que se repiten aparecen en varios días; "hechas" guarda en qué
// días se marcaron, así cada día empieza pendiente.
//
// Recordatorios: en todas las páginas de la aplicación, un aviso del navegador
// según el recordatorio de cada tarea pendiente, si los recordatorios están
// activados en Ajustes y el navegador tiene permiso. Solo con Memento abierto
// en alguna pestaña: con la página cerrada haría falta un servidor.
(function () {
    // Traducción (js/idioma.js): si no está cargado, el texto se queda en español.
    const I = window.MementoIdioma || { idioma: 'es', locale: 'es-ES', t: function (texto) { return texto; }, formato: function (p, v) { return p.replace(/\{(\d)\}/g, function (h, i) { return v[Number(i)]; }); } };
    const CLAVE = 'memento-tareas';
    const CLAVE_AVISADOS = 'memento-avisados';
    const DIA = 24 * 60 * 60 * 1000;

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

    // --- Guardar y leer -------------------------------------------------------

    function leer() {
        try {
            const lista = JSON.parse(localStorage.getItem(CLAVE));
            return Array.isArray(lista) ? lista : [];
        } catch (error) {
            return [];
        }
    }

    // Guarda y avisa a la página (evento "memento:tareas") para que se repinte.
    function guardar(lista) {
        try {
            localStorage.setItem(CLAVE, JSON.stringify(lista));
        } catch (error) {
            return false;
        }
        window.dispatchEvent(new Event('memento:tareas'));
        return true;
    }

    function nuevoId() {
        return window.crypto && crypto.randomUUID
            ? crypto.randomUUID()
            : Date.now().toString(36) + Math.random().toString(36).slice(2);
    }

    // Solo los campos que se guardan, limpios.
    function limpiar(datos) {
        return {
            nombre: String(datos.nombre || '').trim(),
            descripcion: String(datos.descripcion || '').trim(),
            fecha: datos.fecha,
            hora: datos.hora,
            repeticion: ['diaria', 'semanal', 'mensual'].indexOf(datos.repeticion) !== -1 ? datos.repeticion : 'ninguna',
            recordatorio: ['0', '15', '60', '1440'].indexOf(String(datos.recordatorio)) !== -1 ? String(datos.recordatorio) : 'ninguno'
        };
    }

    // --- Repeticiones ---------------------------------------------------------

    // ¿La tarea toca ese día? Desde su fecha en adelante, según se repita:
    // cada día, el mismo día de la semana o el mismo día del mes.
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

    // El próximo día en que toca, a partir de "desde" (o su fecha, si es
    // posterior). Una tarea sin repetición siempre tiene su fecha.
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

    const MementoTareas = {
        hoy: hoy,
        fechaTexto: fechaTexto,
        deTexto: deTexto,
        proxima: proxima,
        hecha: hecha,
        todas: leer,
        obtener: function (id) {
            return leer().find(function (tarea) {
                return tarea.id === id;
            }) || null;
        },
        crear: function (datos) {
            const tarea = Object.assign({ id: nuevoId(), hechas: [] }, limpiar(datos));
            const lista = leer();
            lista.push(tarea);
            guardar(lista);
            return tarea;
        },
        actualizar: function (id, datos) {
            const lista = leer().map(function (tarea) {
                return tarea.id === id ? Object.assign({}, tarea, limpiar(datos)) : tarea;
            });
            return guardar(lista);
        },
        eliminar: function (id) {
            return guardar(leer().filter(function (tarea) {
                return tarea.id !== id;
            }));
        },
        // Marca o desmarca la tarea como hecha en un día concreto.
        marcar: function (id, fecha, valor) {
            const lista = leer().map(function (tarea) {
                if (tarea.id !== id) {
                    return tarea;
                }
                const hechas = (tarea.hechas || []).filter(function (dia) {
                    return dia !== fecha;
                });
                if (valor) {
                    hechas.push(fecha);
                }
                return Object.assign({}, tarea, { hechas: hechas });
            });
            return guardar(lista);
        },
        // Las tareas de un día: { tarea, fecha, hecha } por cada una que toca.
        delDia: function (fecha) {
            return leer().filter(function (tarea) {
                return ocurreEl(tarea, fecha);
            }).map(function (tarea) {
                return { tarea: tarea, fecha: fecha, hecha: hecha(tarea, fecha) };
            });
        },
        // Borra todas las tareas (al crear una cuenta nueva en este navegador).
        borrarTodas: function () {
            try {
                localStorage.removeItem(CLAVE);
                localStorage.removeItem(CLAVE_AVISADOS);
            } catch (error) {
                // Nada que borrar.
            }
        }
    };

    window.MementoTareas = MementoTareas;

    // Si otra pestaña cambia las tareas, esta también se repinta.
    window.addEventListener('storage', function (evento) {
        if (evento.key === CLAVE) {
            window.dispatchEvent(new Event('memento:tareas'));
        }
    });

    // --- Recordatorios --------------------------------------------------------

    let temporizadores = [];

    function recordatoriosActivos() {
        try {
            const ajustes = JSON.parse(localStorage.getItem('memento-ajustes')) || {};
            return ajustes.recordatorios !== false;
        } catch (error) {
            return true;
        }
    }

    // Cada aviso se da una sola vez, aunque Memento esté abierto en varias
    // pestañas: se apunta en el navegador (y se olvidan los de hace días).
    function marcarAvisado(clave) {
        let avisados = {};
        try {
            avisados = JSON.parse(localStorage.getItem(CLAVE_AVISADOS)) || {};
        } catch (error) {
            avisados = {};
        }
        if (avisados[clave]) {
            return false;
        }
        const limite = sumarDias(hoy(), -3);
        Object.keys(avisados).forEach(function (otra) {
            if (avisados[otra] < limite) {
                delete avisados[otra];
            }
        });
        avisados[clave] = hoy();
        try {
            localStorage.setItem(CLAVE_AVISADOS, JSON.stringify(avisados));
        } catch (error) {
            // Si no se puede apuntar, se avisa igualmente.
        }
        return true;
    }

    function avisar(id, fecha) {
        const tarea = MementoTareas.obtener(id);
        // Se comprueba de nuevo: puede haberse marcado, cambiado o borrado.
        if (!tarea || !ocurreEl(tarea, fecha) || hecha(tarea, fecha) || tarea.recordatorio === 'ninguno' || !recordatoriosActivos()) {
            return;
        }
        if (!marcarAvisado(id + '|' + fecha + '|' + tarea.hora)) {
            return;
        }
        const texto = fecha === hoy()
            ? I.formato('{0} a las {1}.', [tarea.nombre, tarea.hora])
            : I.formato('Mañana: {0} a las {1}.', [tarea.nombre, tarea.hora]);
        // silent: sin el sonido del sistema. Suena el de Memento, y solo si
        // la campana de la cabecera está activada (js/sonido.js).
        new Notification('Memento', { body: texto, tag: 'memento-' + id + '-' + fecha, silent: true });
        if (window.MementoSonido) {
            window.MementoSonido.avisar();
        }
    }

    // Programa los avisos de las próximas 48 horas (se vuelve a hacer cada
    // hora y cada vez que cambian las tareas).
    function programar() {
        temporizadores.forEach(clearTimeout);
        temporizadores = [];
        if (!recordatoriosActivos() || !('Notification' in window) || Notification.permission !== 'granted') {
            return;
        }
        const ahora = new Date();
        [hoy(), sumarDias(hoy(), 1), sumarDias(hoy(), 2)].forEach(function (fecha) {
            MementoTareas.delDia(fecha).forEach(function (dia) {
                if (dia.hecha || dia.tarea.recordatorio === 'ninguno' || !dia.tarea.hora) {
                    return;
                }
                const partes = dia.tarea.hora.split(':').map(Number);
                const momento = deTexto(fecha);
                momento.setHours(partes[0], partes[1], 0, 0);
                const espera = momento - ahora - Number(dia.tarea.recordatorio) * 60 * 1000;
                if (espera >= 0 && espera <= 2 * DIA) {
                    temporizadores.push(setTimeout(function () {
                        avisar(dia.tarea.id, fecha);
                    }, espera));
                }
            });
        });
    }

    window.addEventListener('memento:tareas', programar);
    document.addEventListener('DOMContentLoaded', function () {
        programar();
        setInterval(programar, 60 * 60 * 1000);
    });
})();

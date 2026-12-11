// Hoy y Mis tareas: datos que salen de las tareas de la página y de la fecha
// del equipo, en lugar de estar escritos a mano.
// - Fecha de hoy bajo el saludo ("Jueves, 11 de diciembre de 2026"), que
//   cambia sola cada día.
// - Tarjeta "Progreso del día": tareas completadas, porcentaje, barra y una
//   nota según cómo vayas.
// - Número de tareas en el título "Tareas de hoy (3)".
// - Al marcar o desmarcar una tarea, su etiqueta (Realizada / Pendiente) y el
//   progreso se actualizan al momento.
(function () {
    // Traducción (js/idioma.js): si no está cargado, el texto se queda en español.
    const I = window.MementoIdioma || { idioma: 'es', locale: 'es-ES', t: function (texto) { return texto; }, formato: function (p, v) { return p.replace(/\{(\d)\}/g, function (h, i) { return v[Number(i)]; }); } };

    function hoyEnTexto(fecha) {
        return fecha.getFullYear() + '-' + String(fecha.getMonth() + 1).padStart(2, '0') + '-' + String(fecha.getDate()).padStart(2, '0');
    }

    // --- Fecha de hoy -------------------------------------------------------

    function pintarFecha() {
        const tiempo = document.querySelector('[data-fecha-hoy]');
        if (!tiempo) {
            return;
        }
        const hoy = new Date();
        const texto = hoy.toLocaleDateString(I.locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
        tiempo.dateTime = hoyEnTexto(hoy);
        tiempo.textContent = texto.charAt(0).toUpperCase() + texto.slice(1);
    }

    // --- Progreso y número de tareas ----------------------------------------

    function nota(hechas, total) {
        const quedan = total - hechas;
        if (total === 0) {
            return I.t('No tienes tareas para hoy.');
        }
        if (quedan === 0) {
            return I.t('¡Has completado todas las tareas de hoy!');
        }
        if (hechas === 0) {
            return I.t('Empieza por tu primera tarea del día.');
        }
        if (quedan === 1) {
            return I.t('Un paso más para completar tu día.');
        }
        return I.formato('Te quedan {0} tareas para completar tu día.', [quedan]);
    }

    function actualizar() {
        // Cuentan todas las tareas de la tabla, también las ocultas por
        // "Mostrar tareas completadas" o por la búsqueda.
        const casillas = Array.from(document.querySelectorAll('.panel-tareas .fila-tarea .casilla-tarea'));
        const total = casillas.length;
        const hechas = casillas.filter(function (casilla) {
            return casilla.checked;
        }).length;
        const porcentaje = total ? Math.round(hechas / total * 100) : 0;

        document.querySelectorAll('[data-titulo-tareas]').forEach(function (titulo) {
            titulo.textContent = I.formato('Tareas de hoy ({0})', [total]);
        });

        const cifra = document.querySelector('.tarjeta__cifra');
        if (!cifra) {
            return; // Mis tareas no tiene la tarjeta de progreso.
        }
        cifra.textContent = hechas + '/' + total;
        document.querySelector('.tarjeta__porcentaje').textContent = porcentaje + '%';
        const barra = document.querySelector('.tarjeta__barra');
        barra.max = Math.max(total, 1);
        barra.value = hechas;
        barra.textContent = I.formato('{0} de {1}', [hechas, total]);
        document.querySelector('.tarjeta__nota').textContent = nota(hechas, total);
    }

    // Al marcar una tarea, su etiqueta pasa a "Realizada" (y al revés).
    function actualizarEtiqueta(casilla) {
        const etiqueta = casilla.closest('.fila-tarea').querySelector('.etiqueta-estado');
        if (!etiqueta) {
            return;
        }
        etiqueta.classList.toggle('etiqueta-estado--realizada', casilla.checked);
        etiqueta.classList.toggle('etiqueta-estado--pendiente', !casilla.checked);
        etiqueta.textContent = I.t(casilla.checked ? 'Realizada' : 'Pendiente');
    }

    document.addEventListener('change', function (evento) {
        if (evento.target.matches('.panel-tareas .casilla-tarea')) {
            actualizarEtiqueta(evento.target);
            actualizar();
        }
    });

    document.addEventListener('DOMContentLoaded', function () {
        pintarFecha();
        actualizar();
    });
})();

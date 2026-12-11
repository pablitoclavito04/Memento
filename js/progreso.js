// Hoy: saludo con tu nombre, fecha de hoy (cambia sola cada día) y tarjeta
// "Progreso del día" con las tareas de hoy guardadas (js/tareas.js): hechas,
// porcentaje, barra y una nota según cómo vayas. Se actualiza al marcar una
// tarea o al cambiar las tareas.
(function () {
    // Traducción (js/idioma.js): si no está cargado, el texto se queda en español.
    const I = window.MementoIdioma || { idioma: 'es', locale: 'es-ES', t: function (texto) { return texto; }, formato: function (p, v) { return p.replace(/\{(\d)\}/g, function (h, i) { return v[Number(i)]; }); } };
    const T = window.MementoTareas;

    function pintarSaludo() {
        const saludo = document.querySelector('[data-saludo]');
        if (!saludo || !window.MementoPreferencias) {
            return;
        }
        const nombre = window.MementoPreferencias.leerUsuario().nombre;
        saludo.textContent = nombre
            ? I.formato('Hola, {0}. ¿Qué tal tu día?', [nombre])
            : I.t('Hola. ¿Qué tal tu día?');
    }

    function pintarFecha() {
        const tiempo = document.querySelector('[data-fecha-hoy]');
        if (!tiempo) {
            return;
        }
        const hoy = new Date();
        const texto = hoy.toLocaleDateString(I.locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
        tiempo.dateTime = T ? T.hoy() : hoy.toISOString().slice(0, 10);
        tiempo.textContent = texto.charAt(0).toUpperCase() + texto.slice(1);
    }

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

    function pintarProgreso() {
        const cifra = document.querySelector('.tarjeta__cifra');
        if (!cifra || !T) {
            return;
        }
        const delDia = T.delDia(T.hoy());
        const total = delDia.length;
        const hechas = delDia.filter(function (dia) {
            return dia.hecha;
        }).length;

        cifra.textContent = hechas + '/' + total;
        document.querySelector('.tarjeta__porcentaje').textContent = (total ? Math.round(hechas / total * 100) : 0) + '%';
        const barra = document.querySelector('.tarjeta__barra');
        barra.max = Math.max(total, 1);
        barra.value = hechas;
        barra.textContent = I.formato('{0} de {1}', [hechas, total]);
        document.querySelector('.tarjeta__nota').textContent = nota(hechas, total);
    }

    window.addEventListener('memento:tareas', pintarProgreso);

    window.addEventListener('memento:usuario', pintarSaludo);

    pintarSaludo();
    pintarFecha();
    if (T) {
        T.listo.then(pintarProgreso);
    }
})();

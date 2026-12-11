// Fechas y repeticiones en el servidor. Las tareas guardan su fecha y hora tal
// como las ve el usuario ("2026-12-11", "20:00"), en su zona horaria; aquí se
// calcula qué día y qué hora es para él en cada momento.

function dos(numero) {
    return String(numero).padStart(2, '0');
}

// Fecha y hora actuales en una zona horaria: { fecha: "2026-12-11", hora: "20:18" }.
function ahoraEn(zona, momento) {
    const partes = {};
    new Intl.DateTimeFormat('en-GB', {
        timeZone: zona,
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).formatToParts(momento || new Date()).forEach(function (parte) {
        partes[parte.type] = parte.value;
    });
    return { fecha: partes.year + '-' + partes.month + '-' + partes.day, hora: partes.hour + ':' + partes.minute };
}

// Sumar días o minutos a una fecha y hora "de reloj" (sin zona): se hacen las
// cuentas como si fuera UTC, que no tiene cambios de hora.
function sumarDias(fecha, dias) {
    const [a, m, d] = fecha.split('-').map(Number);
    const resultado = new Date(Date.UTC(a, m - 1, d + dias));
    return resultado.getUTCFullYear() + '-' + dos(resultado.getUTCMonth() + 1) + '-' + dos(resultado.getUTCDate());
}

function restarMinutos(fecha, hora, minutos) {
    const [a, m, d] = fecha.split('-').map(Number);
    const [h, min] = hora.split(':').map(Number);
    const resultado = new Date(Date.UTC(a, m - 1, d, h, min - minutos));
    return resultado.getUTCFullYear() + '-' + dos(resultado.getUTCMonth() + 1) + '-' + dos(resultado.getUTCDate()) +
        'T' + dos(resultado.getUTCHours()) + ':' + dos(resultado.getUTCMinutes());
}

function diaSemana(fecha) {
    const [a, m, d] = fecha.split('-').map(Number);
    return new Date(Date.UTC(a, m - 1, d)).getUTCDay();
}

// ¿La tarea toca ese día? Igual que en el navegador (cliente/src/lib/fechas.js).
function ocurreEl(tarea, fecha) {
    if (fecha < tarea.fecha) {
        return false;
    }
    if (tarea.repeticion === 'diaria') {
        return true;
    }
    if (tarea.repeticion === 'semanal') {
        return diaSemana(fecha) === diaSemana(tarea.fecha);
    }
    if (tarea.repeticion === 'mensual') {
        return fecha.slice(8) === tarea.fecha.slice(8);
    }
    return fecha === tarea.fecha;
}

module.exports = { ahoraEn, sumarDias, restarMinutos, ocurreEl };

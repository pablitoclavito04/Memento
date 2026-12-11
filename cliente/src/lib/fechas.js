// Fechas ("2026-12-11", en la hora del equipo) y repeticiones de las tareas.
// La misma lógica que en el servidor (servidor/fechas.js), para que la página
// y los avisos coincidan.

export function fechaTexto(fecha) {
    return fecha.getFullYear() + '-' + String(fecha.getMonth() + 1).padStart(2, '0') + '-' + String(fecha.getDate()).padStart(2, '0');
}

export function deTexto(texto) {
    const partes = texto.split('-').map(Number);
    return new Date(partes[0], partes[1] - 1, partes[2]);
}

export function sumarDias(texto, dias) {
    const fecha = deTexto(texto);
    fecha.setDate(fecha.getDate() + dias);
    return fechaTexto(fecha);
}

export function hoy() {
    return fechaTexto(new Date());
}

// ¿La tarea toca ese día? Desde su fecha en adelante, según se repita: cada
// día, el mismo día de la semana o el mismo día del mes.
export function ocurreEl(tarea, fecha) {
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

// El próximo día en que toca, a partir de "desde". Una tarea sin repetición
// siempre tiene su fecha.
export function proxima(tarea, desde) {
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

// ¿Está marcada como hecha ese día? (Las que se repiten, cada día por separado.)
export function hecha(tarea, fecha) {
    return (tarea.hechas || []).includes(fecha);
}

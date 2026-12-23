// Tabla de tareas (Figma: "Panel de tareas del día" y "Fila de tarea").
// - lista="hoy": columnas Hecha (la casilla), Hora, Tarea y Estado (la etiqueta).
// - lista="todas": además Fecha y Acción (el botón Editar).
// Cada cabecera dice lo que hay debajo: el lector de pantalla la lee al
// entrar en cada celda.
// Recibe ya las filas que se ven ({ tarea, fecha, hecha }), filtradas y
// ordenadas, y el mensaje para cuando no hay ninguna (sin mensaje, vacía). Al marcar una casilla, se guarda (y si falla, se deshace).
import { Link } from 'react-router';
import { useIdioma } from '../contextos/Idioma.jsx';
import { useTareas } from '../contextos/Tareas.jsx';
import { deTexto } from '../lib/fechas.js';

function EtiquetaEstado({ hecha }) {
    const { t } = useIdioma();
    return (
        <span className={'etiqueta-estado etiqueta-estado--' + (hecha ? 'realizada' : 'pendiente')}>
            {t(hecha ? 'Realizada' : 'Pendiente')}
        </span>
    );
}

export default function TablaTareas({ lista, filas, vacia, etiqueta }) {
    const { t, formato, locale } = useIdioma();
    const { marcar } = useTareas();
    const todas = lista === 'todas';
    const columnas = todas
        ? ['Hecha', 'Fecha', 'Hora', 'Tarea', 'Estado', 'Acción']
        : ['Hecha', 'Hora', 'Tarea', 'Estado'];

    return (
        <table className="panel-tareas tarjeta__desplazable" tabIndex="0">
            {/* Título de la tabla para el lector de pantalla (también le da
                nombre al recibir el foco). Oculto porque ya se ve el título de
                la tarjeta justo encima. */}
            <caption className="u-visualmente-oculto">{etiqueta}</caption>
            <thead>
                <tr>
                    {columnas.map(function (columna) {
                        return <th className="panel-tareas__titulo-columna" scope="col" key={columna}>{t(columna)}</th>;
                    })}
                </tr>
            </thead>
            <tbody>
                {filas.length === 0 && vacia && (
                    <tr><td className="panel-tareas__vacio" colSpan={columnas.length}>{vacia}</td></tr>
                )}
                {filas.map(function ({ tarea, fecha, hecha }) {
                    return (
                        <tr className="fila-tarea" key={tarea.id + fecha}>
                            <td className="fila-tarea__celda">
                                {/* El <label> agranda la zona que se puede pulsar a 44 × 44. */}
                                <label className="fila-tarea__casilla">
                                    <input className="casilla-tarea" type="checkbox" checked={hecha}
                                        aria-label={formato('Marcar {0} como realizada', [tarea.nombre])}
                                        onChange={function (evento) { marcar(tarea, fecha, evento.target.checked).catch(function () {}); }} />
                                </label>
                            </td>
                            {todas && <td className="fila-tarea__celda"><time dateTime={fecha}>{deTexto(fecha).toLocaleDateString(locale)}</time></td>}
                            <td className="fila-tarea__celda"><time dateTime={tarea.hora}>{tarea.hora}</time></td>
                            <th className="fila-tarea__nombre" scope="row">{tarea.nombre}</th>
                            <td className="fila-tarea__celda"><EtiquetaEstado hecha={hecha} /></td>
                            {todas && (
                                <td className="fila-tarea__celda">
                                    <Link className="boton boton--secundario" to={'/tareas/' + encodeURIComponent(tarea.id) + '/editar'}
                                        aria-label={formato('Editar {0}', [tarea.nombre])}>{t('Editar')}</Link>
                                </td>
                            )}
                        </tr>
                    );
                })}
            </tbody>
        </table>
    );
}

// Orden de las filas según el ajuste "Orden de tareas".
export function ordenar(filas, orden, locale) {
    return filas.slice().sort(function (a, b) {
        if (orden === 'nombre') {
            return a.tarea.nombre.localeCompare(b.tarea.nombre, locale);
        }
        if (orden === 'estado' && a.hecha !== b.hecha) {
            return a.hecha ? 1 : -1; // Pendientes primero.
        }
        // Por fecha y hora (también desempata "Por estado").
        return (a.fecha + 'T' + a.tarea.hora).localeCompare(b.fecha + 'T' + b.tarea.hora);
    });
}

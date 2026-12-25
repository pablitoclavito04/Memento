// Nueva tarea (/tareas/nueva) y Editar tarea (/tareas/:id/editar): el mismo
// formulario en los dos modos.
// - Nueva: todos los campos empiezan vacíos. Al crearla, vas a Hoy si es de
//   hoy, o a Mis tareas si es de otro día.
// - Editar: se rellena con la tarea; "Guardar cambios" guarda y vuelve a Mis
//   tareas, y "Eliminar tarea" pide confirmación en una ventana.
// Si el servidor falla, se dice en rojo encima de los botones.
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useIdioma } from '../contextos/Idioma.jsx';
import { useTareas } from '../contextos/Tareas.jsx';
import useClasesPagina from '../hooks/useClasesPagina.js';
import { hoy } from '../lib/fechas.js';
import Dialogo from '../componentes/Dialogo.jsx';

const VACIA = { nombre: '', descripcion: '', fecha: '', hora: '', repeticion: 'ninguna', recordatorio: 'ninguno' };

export default function FormularioTarea({ modo }) {
    const { t, formato } = useIdioma();
    const { tareas, cargando, crear, actualizar, eliminar } = useTareas();
    const { id } = useParams();
    const navegar = useNavigate();
    const editar = modo === 'editar';
    const tarea = editar ? tareas.find(function (x) { return x.id === id; }) : null;
    useClasesPagina({ titulo: t(editar ? 'Editar tarea · Memento' : 'Nueva tarea · Memento') });

    const [datos, setDatos] = useState(VACIA);
    const [error, setError] = useState('');
    const [enviando, setEnviando] = useState(false);
    const [confirmar, setConfirmar] = useState(false);
    // Si ya se ha intentado guardar. Chromium da los campos de fecha y hora
    // vacíos por inválidos desde el principio, y el lector de pantalla decía
    // "entrada inválida" nada más llegar, sin haber escrito nada. Con
    // aria-invalid solo se anuncian así después de intentar guardar.
    const [intentado, setIntentado] = useState(false);
    const nombre = useRef(null);

    // Al editar, se rellena en cuanto llega la tarea del servidor.
    useEffect(function () {
        if (tarea) {
            setDatos({
                nombre: tarea.nombre, descripcion: tarea.descripcion || '', fecha: tarea.fecha, hora: tarea.hora,
                repeticion: tarea.repeticion, recordatorio: tarea.recordatorio
            });
        }
    }, [tarea && tarea.id]); // eslint-disable-line react-hooks/exhaustive-deps

    // Un nombre hecho solo de espacios no vale (required sí lo aceptaría).
    // (Si se está mostrando "Esta tarea no existe", no hay campo.)
    useEffect(function () {
        if (nombre.current) {
            nombre.current.setCustomValidity(datos.nombre && !datos.nombre.trim() ? t('Escribe el nombre de la tarea.') : '');
        }
    }, [datos.nombre, t]);

    function cambiar(evento) {
        setDatos(Object.assign({}, datos, { [evento.target.name]: evento.target.value }));
        setError('');
    }

    async function alEnviar(evento) {
        evento.preventDefault();
        if (!evento.currentTarget.reportValidity()) {
            return;
        }
        setEnviando(true); // Para no guardar dos veces mientras se envía.
        try {
            if (editar) {
                await actualizar(tarea.id, datos);
                navegar('/mis-tareas');
            } else {
                const nueva = await crear(datos);
                navegar(nueva.fecha === hoy() ? '/hoy' : '/mis-tareas');
            }
        } catch (fallo) {
            setError(t(fallo.message));
            setEnviando(false);
        }
    }

    async function alCerrarConfirmacion(valor) {
        setConfirmar(false);
        if (valor !== 'aceptar') {
            return;
        }
        try {
            await eliminar(tarea.id);
            navegar('/mis-tareas');
        } catch (fallo) {
            setError(t(fallo.message));
        }
    }

    // Editar una tarea que no existe (dirección inventada o tarea borrada).
    if (editar && !cargando && !tarea) {
        return (
            <div className="tarjeta stack">
                <h1 className="tarjeta__titulo">{t('Tarea no encontrada')}</h1>
                <p>{t('Esta tarea no existe o se ha eliminado.')}</p>
                <p><Link className="boton" to="/mis-tareas">{t('Volver a Mis tareas')}</Link></p>
            </div>
        );
    }

    return (
        <>
            <header className="cluster cluster--between">
                <hgroup className="stack stack--sm">
                    <h1 className="u-titulo-lg">{t(editar ? 'Editar esta tarea' : 'Nueva tarea')}</h1>
                    <p className="u-texto-secundario">{t(editar ? 'Aquí puedes hacer cualquier cambio a la tarea seleccionada.' : 'Rellena los datos de la tarea para añadirla a tu lista.')}</p>
                </hgroup>
                {editar
                    ? <Link className="boton boton--secundario" to="/mis-tareas">{t('Cancelar y volver')}</Link>
                    : (
                        <Link className="boton boton--secundario" to="/hoy">
                            <i className="icon-undo-2" aria-hidden="true"></i>
                            {t('Atrás')}
                        </Link>
                    )}
            </header>

            {/* Si un campo obligatorio está vacío, el navegador no llega a enviar el
                formulario: avisa con su globo y lanza "invalid" en cada campo, que
                se recoge aquí (en captura, porque ese evento no sube). */}
            <form className="tarjeta" method="post" onSubmit={alEnviar} onInvalidCapture={function () { setIntentado(true); }}>
                <fieldset className="grid grid--2">
                    {/* El título del grupo de campos, para el lector de pantalla. */}
                    <legend className="u-visualmente-oculto">{t('Datos de la tarea')}</legend>
                    <p className="stack stack--sm">
                        <label htmlFor="nombre">{t('Nombre de la tarea')}</label>
                        <input type="text" id="nombre" name="nombre" ref={nombre} placeholder={t('Escribe el nombre de la tarea')} maxLength="80" required
                            value={datos.nombre} onChange={cambiar} />
                    </p>
                    <p className="stack stack--sm">
                        <label htmlFor="descripcion">{t('Descripción (Opcional)')}</label>
                        <textarea id="descripcion" name="descripcion" rows="4" maxLength="500" placeholder={t('Agrega detalles o notas adicionales')}
                            value={datos.descripcion} onChange={cambiar}></textarea>
                    </p>
                    <p className="stack stack--sm">
                        <label htmlFor="fecha">{t('Fecha')}</label>
                        <input type="date" id="fecha" name="fecha" required value={datos.fecha} onChange={cambiar}
                            aria-invalid={intentado && !datos.fecha} />
                    </p>
                    <p className="stack stack--sm">
                        <label htmlFor="hora">{t('Hora')}</label>
                        <input type="time" id="hora" name="hora" required value={datos.hora} onChange={cambiar}
                            aria-invalid={intentado && !datos.hora} />
                    </p>
                    <p className="stack stack--sm">
                        <label htmlFor="repeticion">{t('Repetición')}</label>
                        <select id="repeticion" name="repeticion" value={datos.repeticion} onChange={cambiar}>
                            <option value="ninguna">{t('Sin repetición')}</option>
                            <option value="diaria">{t('Cada día')}</option>
                            <option value="semanal">{t('Cada semana')}</option>
                            <option value="mensual">{t('Cada mes')}</option>
                        </select>
                    </p>
                    <p className="stack stack--sm">
                        <label htmlFor="recordatorio">{t('Recordatorio')}</label>
                        <select id="recordatorio" name="recordatorio" value={datos.recordatorio} onChange={cambiar}>
                            <option value="ninguno">{t('Sin recordatorio')}</option>
                            <option value="0">{t('A la hora de la tarea')}</option>
                            <option value="15">{t('15 minutos antes')}</option>
                            <option value="60">{t('1 hora antes')}</option>
                            <option value="1440">{t('1 día antes')}</option>
                        </select>
                    </p>
                </fieldset>

                {/* role="alert": el lector de pantalla lo lee en cuanto aparece. */}
                {error && <p className="u-texto-error" role="alert">{error}</p>}

                <p className="cluster cluster--end">
                    {editar ? (
                        <>
                            <button className="boton" type="submit" disabled={enviando}>{t('Guardar cambios')}</button>
                            <button className="boton boton--peligro" type="button" aria-haspopup="dialog" onClick={function () { setConfirmar(true); }}>{t('Eliminar tarea')}</button>
                        </>
                    ) : (
                        <>
                            <button className="boton" type="submit" disabled={enviando}>{t('Crear tarea')}</button>
                            <Link className="boton boton--secundario" to="/hoy">{t('Cancelar')}</Link>
                        </>
                    )}
                </p>
            </form>

            {editar && (
                <Dialogo
                    abierto={confirmar}
                    titulo={t('Eliminar tarea')}
                    alCerrar={alCerrarConfirmacion}
                    pie={<>
                        {/* El foco empieza en "Cancelar", para no borrar sin querer. */}
                        <button className="boton boton--secundario" type="submit" value="cancelar" data-autofocus>{t('Cancelar')}</button>
                        <button className="boton boton--peligro" type="submit" value="aceptar">{t('Eliminar tarea')}</button>
                    </>}
                >
                    <p>{tarea ? formato('Se eliminará la tarea «{0}». Esta acción no se puede deshacer.', [tarea.nombre]) : ''}</p>
                </Dialogo>
            )}
        </>
    );
}

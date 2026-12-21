// Hoy (/hoy): saludo con tu nombre, fecha de hoy, progreso del día y las
// tareas que tocan hoy. Respeta los ajustes "Orden de tareas" y "Mostrar
// tareas completadas".
import { Link } from 'react-router';
import { useIdioma } from '../contextos/Idioma.jsx';
import { useSesion } from '../contextos/Sesion.jsx';
import { useTareas } from '../contextos/Tareas.jsx';
import useClasesPagina from '../hooks/useClasesPagina.js';
import { hoy } from '../lib/fechas.js';
import TablaTareas, { ordenar } from '../componentes/TablaTareas.jsx';

function nota(hechas, total, t, formato) {
    const quedan = total - hechas;
    if (total === 0) {
        return t('No tienes tareas para hoy.');
    }
    if (quedan === 0) {
        return t('¡Has completado todas las tareas de hoy!');
    }
    if (hechas === 0) {
        return t('Empieza por tu primera tarea del día.');
    }
    if (quedan === 1) {
        return t('Un paso más para completar tu día.');
    }
    return formato('Te quedan {0} tareas para completar tu día.', [quedan]);
}

export default function Hoy() {
    const { t, formato, locale } = useIdioma();
    const { usuario, ajustes } = useSesion();
    const { delDia, cargando } = useTareas();
    useClasesPagina({ titulo: t('Hoy · Memento') });

    const fecha = hoy();
    const delDiaDeHoy = delDia(fecha);
    const total = delDiaDeHoy.length;
    const hechas = delDiaDeHoy.filter(function (d) { return d.hecha; }).length;
    const porcentaje = total ? Math.round(hechas / total * 100) : 0;
    const visibles = ordenar(delDiaDeHoy.filter(function (d) {
        return ajustes.completadas !== false || !d.hecha;
    }), ajustes.orden, locale);

    const textoFecha = new Date().toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

    let vacia = t('No tienes tareas para hoy. Crea una con «Nueva tarea».');
    if (total > 0) {
        vacia = t('Todas tus tareas están completadas y ocultas. Puedes mostrarlas en Ajustes.');
    }

    return (
        <>
            <header className="stack stack--sm">
                <h1 className="u-titulo-lg">{usuario && usuario.nombre ? formato('Hola, {0}. ¿Qué tal tu día?', [usuario.nombre]) : t('Hola. ¿Qué tal tu día?')}</h1>
                <p className="u-texto-secundario"><time dateTime={fecha}>{textoFecha.charAt(0).toUpperCase() + textoFecha.slice(1)}</time></p>
            </header>

            <article className="tarjeta tarjeta--progreso-diario">
                <header className="tarjeta__cabecera">
                    <h2 className="tarjeta__titulo">{t('Progreso del día')}</h2>
                    <i className="icon-circle-check tarjeta__icono-estado" aria-hidden="true"></i>
                </header>
                <p className="tarjeta__resumen">
                    <strong className="tarjeta__cifra">{hechas}/{total}</strong>
                    <span className="tarjeta__etiqueta">{t('Tareas completadas hoy')}</span>
                    <strong className="tarjeta__porcentaje">{porcentaje}%</strong>
                </p>
                <progress className="tarjeta__barra" value={hechas} max={Math.max(total, 1)} aria-label={t('Tareas completadas hoy')}>
                    {formato('{0} de {1}', [hechas, total])}
                </progress>
                <p className="tarjeta__nota">{nota(hechas, total, t, formato)}</p>
            </article>

            <section className="tarjeta">
                <header className="tarjeta__cabecera">
                    <h2 className="tarjeta__titulo">{formato('Tareas de hoy ({0})', [total])}</h2>
                    <Link className="boton tarjeta__boton" to="/tareas/nueva">
                        <i className="icon-plus" aria-hidden="true"></i>
                        {t('Nueva tarea')}
                    </Link>
                </header>
                {!cargando && <TablaTareas lista="hoy" filas={visibles} vacia={vacia} etiqueta={t('Tareas de hoy')} />}
            </section>
        </>
    );
}

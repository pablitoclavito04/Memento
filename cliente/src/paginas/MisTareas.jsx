// Mis tareas (/mis-tareas): todas las tareas, cada una con su próximo día
// (las que se repiten) o su fecha. Con búsqueda (sin distinguir mayúsculas ni
// tildes, en todas las páginas) y páginas de 5, 10 o 20 tareas (se recuerda).
import { useState } from 'react';
import { Link } from 'react-router';
import { useIdioma } from '../contextos/Idioma.jsx';
import { useSesion } from '../contextos/Sesion.jsx';
import { useTareas } from '../contextos/Tareas.jsx';
import useClasesPagina from '../hooks/useClasesPagina.js';
import { hecha, hoy, proxima } from '../lib/fechas.js';
import TablaTareas, { ordenar } from '../componentes/TablaTareas.jsx';

function sinTildes(texto) {
    return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

export default function MisTareas() {
    const { t, formato, locale } = useIdioma();
    const { ajustes, guardarAjuste } = useSesion();
    const { tareas, cargando } = useTareas();
    const [busqueda, setBusqueda] = useState('');
    const [pagina, setPagina] = useState(1);
    useClasesPagina({ titulo: t('Mis tareas · Memento') });

    const desde = hoy();
    const todas = tareas.map(function (tarea) {
        const fecha = proxima(tarea, desde);
        return { tarea: tarea, fecha: fecha, hecha: hecha(tarea, fecha) };
    });
    let visibles = todas.filter(function (d) {
        return ajustes.completadas !== false || !d.hecha;
    });
    const texto = sinTildes(busqueda);
    if (texto) {
        visibles = visibles.filter(function (d) {
            return sinTildes(d.tarea.nombre).includes(texto);
        });
    }
    visibles = ordenar(visibles, ajustes.orden, locale);

    const porPagina = Number(ajustes.porPagina) || 5;
    const paginas = Math.max(1, Math.ceil(visibles.length / porPagina));
    const actual = Math.min(pagina, paginas);
    const enPagina = visibles.slice((actual - 1) * porPagina, actual * porPagina);

    let vacia = t('Todavía no tienes tareas. Crea la primera con «Nueva tarea».');
    if (todas.length && !texto) {
        vacia = t('Todas tus tareas están completadas y ocultas. Puedes mostrarlas en Ajustes.');
    } else if (texto) {
        vacia = null; // Lo dice el mensaje de debajo de la tabla.
    }

    return (
        <>
            <header className="cluster cluster--between">
                <hgroup className="stack stack--sm">
                    <h1 className="u-titulo-lg">{t('Mis tareas')}</h1>
                    <p className="u-texto-secundario">{t('Aquí puedes ver y gestionar todas tus tareas.')}</p>
                </hgroup>
                <Link className="boton" to="/tareas/nueva">
                    <i className="icon-plus" aria-hidden="true"></i>
                    {t('Nueva tarea')}
                </Link>
            </header>

            <section className="tarjeta">
                <h2 className="tarjeta__titulo">{formato('Todas tus tareas ({0})', [todas.length])}</h2>

                {!cargando && <TablaTareas lista="todas" filas={enPagina} vacia={vacia} etiqueta={t('Todas tus tareas')} />}

                {/* También lo lee el lector de pantalla al buscar. */}
                <p className="u-texto-secundario busqueda-sin-resultados" role="status">
                    {texto && !visibles.length ? formato('No hay ninguna tarea que coincida con «{0}».', [busqueda.trim()]) : ''}
                </p>

                {paginas > 1 && (
                    <nav className="paginacion" aria-label={t('Páginas de tareas')}>
                        <button className="boton boton--secundario boton--pequeno" type="button" disabled={actual <= 1}
                            onClick={function () { setPagina(actual - 1); }}>
                            <i className="icon-chevron-left" aria-hidden="true"></i>
                            {t('Anterior')}
                        </button>
                        <span className="u-texto-secundario" aria-live="polite">{formato('Página {0} de {1}', [actual, paginas])}</span>
                        <button className="boton boton--secundario boton--pequeno" type="button" disabled={actual >= paginas}
                            onClick={function () { setPagina(actual + 1); }}>
                            {t('Siguiente')}
                            <i className="icon-chevron-right" aria-hidden="true"></i>
                        </button>
                    </nav>
                )}

                {/* La búsqueda es al momento: Intro no envía el formulario. */}
                <form className="cluster cluster--between" role="search" onSubmit={function (e) { e.preventDefault(); }}>
                    {/* Etiqueta visible, como la de "Tareas por página": el placeholder desaparece al escribir. */}
                    <p className="campo-busqueda cluster cluster--sm">
                        <label htmlFor="buscar">{t('Buscar tarea:')}</label>
                        <span className="campo-busqueda__caja">
                            <i className="icon-search campo-busqueda__icono" aria-hidden="true"></i>
                            <input className="campo-busqueda__entrada" type="search" id="buscar" name="buscar" placeholder={t('Nombre de la tarea')} autoComplete="off"
                                value={busqueda} onChange={function (e) { setBusqueda(e.target.value); setPagina(1); }} />
                        </span>
                    </p>
                    <p className="cluster cluster--sm">
                        <label htmlFor="por-pagina">{t('Tareas por página:')}</label>
                        <select id="por-pagina" value={String(porPagina)}
                            onChange={function (e) { setPagina(1); guardarAjuste('porPagina', e.target.value).catch(function () {}); }}>
                            <option value="5">5</option>
                            <option value="10">10</option>
                            <option value="20">20</option>
                        </select>
                    </p>
                </form>
            </section>
        </>
    );
}

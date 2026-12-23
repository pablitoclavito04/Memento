// Página de bienvenida (/): qué es Memento y cómo funciona, con enlaces para
// iniciar sesión o crear una cuenta. Siempre en modo claro.
import { Link } from 'react-router';
import { useIdioma } from '../contextos/Idioma.jsx';
import useClasesPagina from '../hooks/useClasesPagina.js';
import Pie from '../componentes/Pie.jsx';

function BotonesAcceso({ clase }) {
    const { t } = useIdioma();
    return (
        <p className={clase}>
            <Link className="boton" to="/iniciar-sesion">{t('Iniciar sesión')}</Link>
            <Link className="boton boton--secundario" to="/registro">{t('Crear cuenta')}</Link>
        </p>
    );
}

const PASOS = [
    { icono: 'icon-plus', titulo: 'Crea tus tareas', texto: 'Indica qué tienes que hacer y cuándo. Añade la tarea y Memento la guarda.' },
    { icono: 'icon-bell', titulo: 'Recibe recordatorios', texto: 'Memento te avisa cuando se acerca el momento de realizar cada tarea.' },
    { icono: 'icon-check', titulo: 'Haz seguimiento', texto: 'Marca las tareas como realizadas y consulta su estado en cualquier momento.' }
];

export default function Bienvenida() {
    const { t } = useIdioma();
    useClasesPagina({ titulo: t('Bienvenida · Memento'), html: 'u-solo-claro' });

    return (
        <>
            <header className="cabecera cabecera--bienvenida">
                <p className="cabecera__logo">
                    <Link className="cabecera__enlace-logo" to="/" aria-current="page" data-tooltip={t('Ir a la página de bienvenida')}>
                        MEMENTO<span className="u-visualmente-oculto">{t('(página de bienvenida)')}</span>
                    </Link>
                </p>
                <nav aria-label={t('Acceso')}>
                    <ul className="cabecera__acciones">
                        <li><Link className="boton boton--secundario" to="/registro">{t('Crear cuenta')}</Link></li>
                        <li><Link className="boton" to="/iniciar-sesion">{t('Iniciar sesión')}</Link></li>
                    </ul>
                </nav>
            </header>

            <main id="contenido">
                <section className="seccion seccion--destacada seccion--hero seccion--ilustrada grid grid--2">
                    <header className="stack stack--lg">
                        <h1 className="seccion__titulo seccion__titulo--grande">{t('Organiza tus tareas. No vuelvas a olvidarlas.')}</h1>
                        <p className="u-texto-secundario">{t('Gestiona tus tareas, recibe recordatorios y lleva un seguimiento de lo que tienes que hacer. Memento te ayuda a recordar lo importante.')}</p>
                        <BotonesAcceso clase="cluster" />
                    </header>
                    <figure>
                        <img className="seccion__imagen" src="/img/hero-tareas.png" width="958" height="502" fetchPriority="high" alt={t('Ejemplo de la lista de tareas de hoy en Memento: dos tareas realizadas y una pendiente')} />
                    </figure>
                </section>

                <section className="seccion stack stack--xl">
                    <header className="seccion__encabezado stack stack--sm">
                        <h2 className="seccion__titulo">{t('¿Cómo funciona?')}</h2>
                        <p className="u-texto-secundario">{t('Tres pasos para no olvidar nada importante.')}</p>
                    </header>
                    <ol className="grid grid--3">
                        {PASOS.map(function (paso) {
                            return (
                                <li className="tarjeta tarjeta--funcion" key={paso.titulo}>
                                    <span className="tarjeta__icono"><i className={paso.icono} aria-hidden="true"></i></span>
                                    <h3>{t(paso.titulo)}</h3>
                                    <p className="u-texto-secundario">{t(paso.texto)}</p>
                                </li>
                            );
                        })}
                    </ol>
                </section>

                <section className="seccion stack stack--xl">
                    <header className="seccion__encabezado stack stack--sm">
                        <h2 className="seccion__titulo">{t('Así se ven tus tareas en Memento')}</h2>
                        <p className="u-texto-secundario">{t('Una vista clara de lo que tienes que hacer y de lo que ya has hecho.')}</p>
                    </header>
                    <figure>
                        <img className="seccion__imagen" src="/img/vista-tareas.png" width="1231" height="362" alt={t('Tabla de las tareas de hoy con las columnas Hecha, Hora, Tarea y Estado: dos tareas realizadas y una pendiente')} loading="lazy" />
                    </figure>
                </section>

                <section className="seccion seccion--destacada seccion--llamada seccion--ilustrada stack stack--lg">
                    <header className="seccion__encabezado stack stack--sm">
                        <h2 className="seccion__titulo">{t('Empieza a organizar tus tareas')}</h2>
                        <p className="u-texto-secundario">{t('Crea tu cuenta y deja de depender de la memoria. Memento se encarga de recordarte lo importante.')}</p>
                    </header>
                    <BotonesAcceso clase="cluster cluster--center" />
                </section>
            </main>

            <Pie variante="bienvenida" />
        </>
    );
}

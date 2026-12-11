// Menú lateral de la aplicación: Hoy, Mis tareas, Perfil y Cerrar sesión. En
// el móvil es un popover que abre el botón de menú de la cabecera.
//
// La sección actual se marca con aria-current: "page" en su página y "true"
// en sus subpáginas (Nueva tarea y Editar tarea son de Mis tareas).
// "Cerrar sesión" pide confirmación en una ventana antes de cerrarla.
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { useIdioma } from '../contextos/Idioma.jsx';
import { useSesion } from '../contextos/Sesion.jsx';
import Dialogo from './Dialogo.jsx';

// En el móvil, el menú se cierra al elegir una sección.
function cerrarMenu() {
    const menu = document.getElementById('menu-principal');
    if (menu && menu.matches(':popover-open')) {
        menu.hidePopover();
    }
}

function Elemento({ a, icono, actual, children }) {
    return (
        <li>
            <Link className="elemento-navegacion" to={a} aria-current={actual || undefined} onClick={cerrarMenu}>
                <i className={icono} aria-hidden="true"></i>
                {children}
            </Link>
        </li>
    );
}

export default function MenuLateral() {
    const { t } = useIdioma();
    const { cerrarSesion } = useSesion();
    const ruta = useLocation().pathname;
    const navegar = useNavigate();
    const [confirmar, setConfirmar] = useState(false);

    async function alCerrarVentana(valor) {
        setConfirmar(false);
        if (valor === 'cerrar') {
            await cerrarSesion();
            navegar('/');
        }
    }

    return (
        <nav className="navegacion-lateral" id="menu-principal" popover="" aria-label={t('Menú principal')}>
            <ul className="navegacion-lateral__lista">
                <Elemento a="/hoy" icono="icon-house" actual={ruta === '/hoy' && 'page'}>{t('Hoy')}</Elemento>
                <Elemento a="/mis-tareas" icono="icon-list" actual={ruta === '/mis-tareas' ? 'page' : (ruta.startsWith('/tareas') && 'true')}>{t('Mis tareas')}</Elemento>
                {/* Perfil todavía es una página antigua. */}
                <li>
                    <a className="elemento-navegacion" href="/perfil.html">
                        <i className="icon-user" aria-hidden="true"></i>
                        {t('Perfil')}
                    </a>
                </li>
            </ul>

            <a className="cerrar-sesion" href="/" aria-haspopup="dialog"
                onClick={function (evento) { evento.preventDefault(); cerrarMenu(); setConfirmar(true); }}>
                <i className="icon-log-out" aria-hidden="true"></i>
                {t('Cerrar sesión')}
            </a>

            <Dialogo
                abierto={confirmar}
                titulo={t('Cerrar sesión')}
                alCerrar={alCerrarVentana}
                claseCuerpo="stack stack--sm"
                pie={<>
                    <button className="boton boton--secundario" type="submit" value="volver" data-autofocus>{t('Volver')}</button>
                    <button className="boton" type="submit" value="cerrar">{t('Cerrar sesión')}</button>
                </>}
            >
                <p>{t('¿Seguro que quieres cerrar la sesión?')}</p>
                <p className="u-texto-secundario">{t('Tus tareas y tus ajustes se quedan guardados. Para volver a entrar tendrás que iniciar sesión con tu nombre de usuario y tu contraseña.')}</p>
            </Dialogo>
        </nav>
    );
}

// Menú lateral de la aplicación: Hoy, Mis tareas, Perfil y Cerrar sesión. En
// el móvil es un popover que abre el botón de menú de la cabecera.
//
// La sección actual se marca con aria-current: "page" en su página y "true"
// en sus subpáginas (Nueva tarea y Editar tarea son de Mis tareas; Ajustes,
// de Perfil).
// "Cerrar sesión" pide confirmación en una ventana antes de cerrarla. La
// ventana va fuera del <nav>: en el móvil el menú se cierra al pulsar el botón,
// y una ventana dentro de un menú oculto no se ve (y bloquearía la página).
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

// En el móvil, el menú también se cierra cuando el foco sale de él con el
// teclado (Tab después de Cerrar sesión, o Mayús+Tab antes de Hoy): si no, el
// foco iría a elementos que quedan tapados por el panel. Solo si el foco pasa a
// otro elemento; un clic fuera ya lo cierra el propio popover.
function alSalirDelMenu(evento) {
    const menu = evento.currentTarget;
    const destino = evento.relatedTarget;
    if (menu.matches(':popover-open') && destino && !menu.contains(destino)) {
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
            return;
        }
        // Al volver, el navegador devuelve el foco a "Cerrar sesión". En el
        // móvil ese botón está dentro del menú, que ya se ha cerrado: el foco
        // va entonces al botón que abre el menú, para no perderse.
        const boton = document.querySelector('.cerrar-sesion');
        if (boton && !boton.checkVisibility()) {
            const abrirMenu = document.querySelector('.boton-utilidad--menu');
            if (abrirMenu) {
                abrirMenu.focus();
            }
        }
    }

    return (
        <>
            <nav className="navegacion-lateral with-sidebar__lateral" id="menu-principal" popover="" aria-label={t('Menú principal')}
                onBlur={alSalirDelMenu}>
                <ul className="navegacion-lateral__lista">
                    <Elemento a="/hoy" icono="icon-house" actual={ruta === '/hoy' && 'page'}>{t('Hoy')}</Elemento>
                    <Elemento a="/mis-tareas" icono="icon-list" actual={ruta === '/mis-tareas' ? 'page' : (ruta.startsWith('/tareas') && 'true')}>{t('Mis tareas')}</Elemento>
                    <Elemento a="/perfil" icono="icon-user" actual={ruta === '/perfil' ? 'page' : (ruta === '/ajustes' && 'true')}>{t('Perfil')}</Elemento>
                </ul>

                {/* Botón y no enlace: no lleva a otra página, abre una ventana. */}
                <button className="cerrar-sesion" type="button" aria-haspopup="dialog"
                    onClick={function () { cerrarMenu(); setConfirmar(true); }}>
                    <i className="icon-log-out" aria-hidden="true"></i>
                    {t('Cerrar sesión')}
                </button>
            </nav>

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
        </>
    );
}

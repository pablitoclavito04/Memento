// Cabecera de la aplicación: logotipo (lleva a la bienvenida) y tres botones:
// - Luna/sol: modo claro u oscuro. Se guarda en el navegador ("memento-tema")
//   y se aplica antes de pintar (public/tema-inicial.js).
// - Campana: sonido de los recordatorios (el mismo ajuste "sonido" que el
//   interruptor de Ajustes). Si los recordatorios están desactivados, se ve
//   tachada y lleva a Ajustes.
// - Menú (solo en el móvil): abre el menú lateral (popover).
import { useState } from 'react';
import { Link } from 'react-router';
import { useIdioma } from '../contextos/Idioma.jsx';
import { useSesion } from '../contextos/Sesion.jsx';
import { guardarSonido, sonar } from '../lib/sonido.js';

function temaActual() {
    const raiz = document.documentElement;
    if (raiz.dataset.tema) {
        return raiz.dataset.tema;
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro';
}

function BotonTema() {
    const { t } = useIdioma();
    const [tema, setTema] = useState(temaActual);
    const oscuro = tema === 'oscuro';

    function cambiar() {
        const nuevo = oscuro ? 'claro' : 'oscuro';
        document.documentElement.dataset.tema = nuevo;
        try {
            localStorage.setItem('memento-tema', nuevo);
        } catch (error) {
            // Si no se puede guardar, vale solo mientras la página esté abierta.
        }
        setTema(nuevo);
    }

    // El icono y el texto dicen a qué modo vas a cambiar.
    return (
        <button className="boton-utilidad" type="button" onClick={cambiar}>
            <i className={oscuro ? 'icon-sun' : 'icon-moon'} aria-hidden="true"></i>
            <span className="u-visualmente-oculto">{t(oscuro ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro')}</span>
        </button>
    );
}

function BotonSonido() {
    const { t } = useIdioma();
    const { ajustes, guardarAjuste } = useSesion();
    const activo = ajustes.sonido !== false;
    const recordatorios = ajustes.recordatorios !== false;

    // Sin recordatorios no hay nada que silenciar: deja de ser un interruptor
    // y pasa a ser un acceso a Ajustes.
    if (!recordatorios) {
        const texto = t('Recordatorios desactivados: actívalos en Ajustes para recibir avisos');
        return (
            <Link className="boton-utilidad" to="/ajustes" data-tooltip={texto}>
                <i className="icon-bell-off" aria-hidden="true"></i>
                <span className="u-visualmente-oculto">{t('Recordatorios desactivados: actívalos en Ajustes')}</span>
            </Link>
        );
    }

    function cambiar() {
        const nuevo = !activo;
        // También en el navegador: ahí lo lee el aviso cuando llega (lib/avisos.js).
        guardarSonido(nuevo);
        if (nuevo) {
            sonar(); // Una vez de muestra.
        }
        guardarAjuste('sonido', nuevo).catch(function () {});
    }

    return (
        <button className="boton-utilidad" type="button" aria-pressed={activo} onClick={cambiar}
            data-tooltip={t(activo ? 'Sonido de los recordatorios: activado' : 'Sonido de los recordatorios: desactivado')}>
            <i className={activo ? 'icon-bell' : 'icon-bell-off'} aria-hidden="true"></i>
            <span className="u-visualmente-oculto">{t('Sonido de los recordatorios')}</span>
        </button>
    );
}

export default function Cabecera() {
    const { t } = useIdioma();
    return (
        <header className="cabecera">
            {/* El logotipo no es un encabezado: el <h1> de cada pantalla es su título. */}
            <p className="cabecera__logo">
                <Link className="cabecera__enlace-logo" to="/" data-tooltip={t('Ir a la página de bienvenida')}>
                    MEMENTO<span className="u-visualmente-oculto">{t('(página de bienvenida)')}</span>
                </Link>
            </p>
            <nav aria-label={t('Opciones de usuario')}>
                <ul className="cabecera__acciones">
                    <li><BotonTema /></li>
                    <li><BotonSonido /></li>
                    <li>
                        <button className="boton-utilidad boton-utilidad--menu" type="button" popoverTarget="menu-principal">
                            <i className="icon-menu" aria-hidden="true"></i><span className="u-visualmente-oculto">{t('Abrir menú')}</span>
                        </button>
                    </li>
                </ul>
            </nav>
        </header>
    );
}

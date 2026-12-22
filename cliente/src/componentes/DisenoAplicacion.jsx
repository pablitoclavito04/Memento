// Estructura de las páginas de la aplicación (Hoy, Mis tareas, formularios,
// Perfil y Ajustes):
// cabecera, menú lateral, la página que toque (<Outlet />) y el pie.
// Al entrar, apunta este navegador a los avisos push y escucha al service
// worker para tocar el sonido de Memento con la página a la vista.
import { useEffect } from 'react';
import { Link, Outlet } from 'react-router';
import { useSesion } from '../contextos/Sesion.jsx';
import { activarAvisos, escucharSonidoDeAvisos } from '../lib/avisos.js';
import useClasesPagina from '../hooks/useClasesPagina.js';
import Cabecera from './Cabecera.jsx';
import MenuLateral from './MenuLateral.jsx';
import Pie from './Pie.jsx';

// Enlaces de la columna "Secciones" del pie.
const SECCIONES = { 'nueva-tarea': '/tareas/nueva', 'mis-tareas': '/mis-tareas', 'ajustes': '/ajustes' };

function EnlaceSeccion({ a, className, children }) {
    return <Link className={className} to={SECCIONES[a]}>{children}</Link>;
}

export default function DisenoAplicacion() {
    const { ajustes } = useSesion();
    const recordatorios = ajustes.recordatorios !== false;

    useEffect(function () {
        activarAvisos(recordatorios);
    }, [recordatorios]);

    useEffect(escucharSonidoDeAvisos, []);

    // El menú lateral va fuera del <main>: el <main> es solo el contenido de
    // la pantalla. Las dos columnas las coloca el objeto with-sidebar (en el
    // <body>), sin añadir ningún contenedor.
    useClasesPagina({ body: 'with-sidebar' });

    return (
        <>
            <Cabecera />
            <MenuLateral />
            <main id="contenido" className="with-sidebar__principal stack stack--xl">
                <Outlet />
            </main>
            <Pie variante="aplicacion" enlaceSecciones={EnlaceSeccion} />
        </>
    );
}

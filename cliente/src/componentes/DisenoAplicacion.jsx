// Estructura de las páginas de la aplicación (Hoy, Mis tareas, formularios):
// cabecera, menú lateral, la página que toque (<Outlet />) y el pie.
// Al entrar, apunta este navegador a los avisos push y escucha al service
// worker para tocar el sonido de Memento con la página a la vista.
import { useEffect } from 'react';
import { Link, Outlet } from 'react-router';
import { useSesion } from '../contextos/Sesion.jsx';
import { activarAvisos, escucharSonidoDeAvisos } from '../lib/avisos.js';
import Cabecera from './Cabecera.jsx';
import MenuLateral from './MenuLateral.jsx';
import Pie from './Pie.jsx';

// Enlaces de la columna "Secciones" del pie. Ajustes aún es una página antigua.
const SECCIONES = { 'nueva-tarea': '/tareas/nueva', 'mis-tareas': '/mis-tareas' };

function EnlaceSeccion({ a, className, children }) {
    if (SECCIONES[a]) {
        return <Link className={className} to={SECCIONES[a]}>{children}</Link>;
    }
    return <a className={className} href="/ajustes.html">{children}</a>;
}

export default function DisenoAplicacion() {
    const { ajustes } = useSesion();
    const recordatorios = ajustes.recordatorios !== false;

    useEffect(function () {
        activarAvisos(recordatorios);
    }, [recordatorios]);

    useEffect(escucharSonidoDeAvisos, []);

    return (
        <>
            <Cabecera />
            <main className="with-sidebar">
                <MenuLateral />
                <section className="with-sidebar__principal stack stack--xl">
                    <Outlet />
                </section>
            </main>
            <Pie variante="aplicacion" enlaceSecciones={EnlaceSeccion} />
        </>
    );
}

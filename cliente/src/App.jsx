// Aplicación React de Memento: proveedores compartidos (sesión e idioma) y
// rutas de cada página.
//
// Las páginas de la aplicación (Hoy, Mis tareas, Perfil, Ajustes...) se van
// pasando a React por partes; mientras tanto siguen siendo las páginas
// antiguas (*.html), que comparten la misma sesión del servidor.
import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { ProveedorIdioma } from './contextos/Idioma.jsx';
import { ProveedorSesion, useSesion } from './contextos/Sesion.jsx';
import Tooltips from './componentes/Tooltips.jsx';
import Bienvenida from './paginas/Bienvenida.jsx';
import IniciarSesion from './paginas/IniciarSesion.jsx';
import Registro from './paginas/Registro.jsx';

// Iniciar sesión y Registro: si ya has iniciado sesión, a la aplicación.
function RutaAcceso({ children }) {
    const { usuario, paginaInicial } = useSesion();
    useEffect(function () {
        if (usuario) {
            window.location.replace(paginaInicial);
        }
    }, [usuario, paginaInicial]);
    return usuario ? null : children;
}

// El idioma sale de los ajustes de la sesión.
function ConIdioma({ children }) {
    const { ajustes } = useSesion();
    return <ProveedorIdioma idioma={ajustes.idioma === 'en' ? 'en' : 'es'}>{children}</ProveedorIdioma>;
}

export default function App() {
    return (
        <BrowserRouter>
            <ProveedorSesion>
                <ConIdioma>
                    <Tooltips />
                    <Routes>
                        <Route path="/" element={<Bienvenida />} />
                        <Route path="/iniciar-sesion" element={<RutaAcceso><IniciarSesion /></RutaAcceso>} />
                        <Route path="/registro" element={<RutaAcceso><Registro /></RutaAcceso>} />
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </ConIdioma>
            </ProveedorSesion>
        </BrowserRouter>
    );
}

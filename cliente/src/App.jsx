// Aplicación React de Memento: proveedores compartidos (sesión e idioma) y
// rutas de cada página.
//
// Perfil y Ajustes todavía son páginas antiguas (perfil.html, ajustes.html),
// que comparten la misma sesión del servidor; se pasarán en la siguiente parte.
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router';
import { ProveedorIdioma } from './contextos/Idioma.jsx';
import { ProveedorSesion, useSesion } from './contextos/Sesion.jsx';
import { ProveedorTareas } from './contextos/Tareas.jsx';
import Tooltips from './componentes/Tooltips.jsx';
import DisenoAplicacion from './componentes/DisenoAplicacion.jsx';
import Bienvenida from './paginas/Bienvenida.jsx';
import IniciarSesion from './paginas/IniciarSesion.jsx';
import Registro from './paginas/Registro.jsx';
import Hoy from './paginas/Hoy.jsx';
import MisTareas from './paginas/MisTareas.jsx';
import FormularioTarea from './paginas/FormularioTarea.jsx';

// Iniciar sesión y Registro: si ya has iniciado sesión, a la aplicación.
function RutaAcceso({ children }) {
    const { usuario, paginaInicial } = useSesion();
    return usuario ? <Navigate to={paginaInicial} replace /> : children;
}

// Páginas de la aplicación: sin sesión, al inicio de sesión. Mientras se
// pregunta al servidor, no se pinta nada (es un instante).
function RutaPrivada() {
    const { usuario, cargando } = useSesion();
    if (cargando) {
        return null;
    }
    if (!usuario) {
        return <Navigate to="/iniciar-sesion" replace />;
    }
    return <ProveedorTareas><Outlet /></ProveedorTareas>;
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
                        <Route element={<RutaPrivada />}>
                            <Route element={<DisenoAplicacion />}>
                                <Route path="/hoy" element={<Hoy />} />
                                <Route path="/mis-tareas" element={<MisTareas />} />
                                <Route path="/tareas/nueva" element={<FormularioTarea modo="nueva" />} />
                                <Route path="/tareas/:id/editar" element={<FormularioTarea modo="editar" />} />
                            </Route>
                        </Route>
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </ConIdioma>
            </ProveedorSesion>
        </BrowserRouter>
    );
}

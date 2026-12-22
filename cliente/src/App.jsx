// Aplicación React de Memento: proveedores compartidos (sesión e idioma) y
// rutas de cada página.
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router';
import { ProveedorIdioma } from './contextos/Idioma.jsx';
import { ProveedorSesion, useSesion } from './contextos/Sesion.jsx';
import { ProveedorTareas } from './contextos/Tareas.jsx';
import SaltarAlContenido from './componentes/SaltarAlContenido.jsx';
import Tooltips from './componentes/Tooltips.jsx';
import Desplegables from './componentes/Desplegables.jsx';
import DisenoAplicacion from './componentes/DisenoAplicacion.jsx';
import Bienvenida from './paginas/Bienvenida.jsx';
import IniciarSesion from './paginas/IniciarSesion.jsx';
import Registro from './paginas/Registro.jsx';
import Hoy from './paginas/Hoy.jsx';
import MisTareas from './paginas/MisTareas.jsx';
import FormularioTarea from './paginas/FormularioTarea.jsx';
import Perfil from './paginas/Perfil.jsx';
import Ajustes from './paginas/Ajustes.jsx';

// Iniciar sesión y Registro: si ya has iniciado sesión, a la aplicación.
function RutaAcceso({ children }) {
    const { usuario, paginaInicial } = useSesion();
    return usuario ? <Navigate to={paginaInicial} replace /> : children;
}

// Páginas de la aplicación: sin sesión, al inicio de sesión. Mientras se
// pregunta al servidor, no se pinta nada (es un instante).
// Si acabas de cerrar la sesión o de eliminar la cuenta, a la bienvenida. (La
// navegación de React Router va en una transición y llega después de que la
// sesión se vacíe: sin esto, acabarías en Iniciar sesión.)
function RutaPrivada() {
    const { usuario, cargando, salida } = useSesion();
    if (cargando) {
        return null;
    }
    if (!usuario) {
        return <Navigate to={salida ? '/' : '/iniciar-sesion'} replace />;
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
                    {/* Lo primero de cada pantalla: el primer Tab llega aquí. */}
                    <SaltarAlContenido />
                    <Tooltips />
                    <Desplegables />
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
                                <Route path="/perfil" element={<Perfil />} />
                                <Route path="/ajustes" element={<Ajustes />} />
                            </Route>
                        </Route>
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </ConIdioma>
            </ProveedorSesion>
        </BrowserRouter>
    );
}

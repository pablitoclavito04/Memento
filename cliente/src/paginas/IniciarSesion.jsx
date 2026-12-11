// Iniciar sesión (/iniciar-sesion): nombre de usuario y contraseña. Si son
// incorrectos, lo dice en rojo encima del botón; si son correctos, lleva a
// la "Vista por defecto" de Ajustes.
import { useState } from 'react';
import { Link } from 'react-router';
import { useIdioma } from '../contextos/Idioma.jsx';
import { useSesion } from '../contextos/Sesion.jsx';
import useClasesPagina from '../hooks/useClasesPagina.js';
import { leerAjustes } from '../lib/copia.js';

export default function IniciarSesion() {
    const { t } = useIdioma();
    const { iniciarSesion } = useSesion();
    const [nombre, setNombre] = useState('');
    const [contrasena, setContrasena] = useState('');
    const [error, setError] = useState('');
    const [enviando, setEnviando] = useState(false);
    useClasesPagina({ titulo: t('Inicia sesión · Memento'), html: 'u-solo-claro', body: 'pagina-acceso' });

    async function alEnviar(evento) {
        evento.preventDefault();
        setEnviando(true); // Para no enviarlo dos veces mientras se comprueba.
        try {
            await iniciarSesion(nombre.trim(), contrasena);
            // Hoy y Mis tareas aún son páginas antiguas: se va con una carga completa.
            window.location.href = leerAjustes().vista === 'mis-tareas' ? '/mis-tareas.html' : '/pagina-princiapl.html';
        } catch (fallo) {
            setError(t(fallo.message));
            setContrasena('');
            setEnviando(false);
            document.getElementById('contrasena').focus();
        }
    }

    return (
        <main className="center container container--narrow">
            <section className="tarjeta">
                <header className="tarjeta__cabecera">
                    <h1>MEMENTO</h1>
                    <Link className="boton-utilidad" to="/">
                        <i className="icon-x" aria-hidden="true"></i><span className="u-visualmente-oculto">{t('Cerrar y volver a la página de bienvenida')}</span>
                    </Link>
                </header>

                <h2 className="tarjeta__titulo">{t('Inicia sesión en tu cuenta')}</h2>

                <form className="stack stack--lg" method="post" onSubmit={alEnviar}>
                    <fieldset className="stack">
                        <legend className="u-visualmente-oculto">{t('Datos de acceso')}</legend>
                        <p className="stack stack--sm">
                            <label htmlFor="usuario">{t('Nombre de usuario')}</label>
                            <input type="text" id="usuario" name="usuario" placeholder={t('Nombre de usuario')} autoComplete="username" required
                                value={nombre} onChange={function (e) { setNombre(e.target.value); }} />
                        </p>
                        <p className="stack stack--sm">
                            <label htmlFor="contrasena">{t('Contraseña')}</label>
                            <input type="password" id="contrasena" name="contrasena" placeholder={t('Contraseña')} autoComplete="current-password" required
                                value={contrasena} onChange={function (e) { setContrasena(e.target.value); }} />
                        </p>
                    </fieldset>

                    {/* role="alert": el lector de pantalla lo lee en cuanto aparece. */}
                    {error && <p className="u-texto-error" role="alert">{error}</p>}

                    <button className="boton boton--ancho" type="submit" disabled={enviando}>{t('Iniciar sesión')}</button>
                </form>

                <p className="u-texto-secundario u-texto-centrado">{t('¿No tienes cuenta?')} <Link to="/registro">{t('Crear cuenta')}</Link></p>
            </section>
        </main>
    );
}

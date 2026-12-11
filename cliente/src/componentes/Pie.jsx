// Pie de página. Dos variantes:
// - "bienvenida": columnas Enlaces (ventanas de información y guía de estilos) y Legal.
// - "aplicacion": columnas Secciones (Nueva tarea, Mis tareas, Ajustes) y Legal.
// Los enlaces de información abren una ventana (Dialogo) con los textos de
// lib/contenidos.js.
import { useState } from 'react';
import { useIdioma } from '../contextos/Idioma.jsx';
import CONTENIDOS from '../lib/contenidos.js';
import Dialogo from './Dialogo.jsx';
import EnlacesSociales from './EnlacesSociales.jsx';

function BotonInformacion({ clave, alAbrir, children }) {
    const { t } = useIdioma();
    return (
        <li>
            <button className="footer__link" type="button" aria-haspopup="dialog" data-tooltip={t('Se abre en una ventana')} onClick={function () { alAbrir(clave); }}>
                {children}
            </button>
        </li>
    );
}

export default function Pie({ variante, enlaceSecciones }) {
    const { t } = useIdioma();
    const [abierta, setAbierta] = useState(null);
    const contenido = abierta && CONTENIDOS[abierta];
    // Las secciones de la aplicación, con el componente de enlace que le pase
    // el diseño de la aplicación (DisenoAplicacion, con Link de React Router).
    const Enlace = enlaceSecciones;

    return (
        <footer className="footer">
            <div className="footer__brand">
                <h2 className="footer__logo">MEMENTO</h2>
                <p className="footer__text">{t('Organiza tus tareas y recibe recordatorios en un solo lugar.')}</p>
            </div>

            {variante === 'bienvenida' ? (
                <nav aria-label={t('Enlaces de información')}>
                    <h3 className="footer__heading">{t('Enlaces')}</h3>
                    <ul className="footer__list">
                        <BotonInformacion clave="sobre-nosotros" alAbrir={setAbierta}>{t('Sobre nosotros')}</BotonInformacion>
                        <BotonInformacion clave="caracteristicas" alAbrir={setAbierta}>{t('Características')}</BotonInformacion>
                        <BotonInformacion clave="como-funciona" alAbrir={setAbierta}>{t('Cómo funciona')}</BotonInformacion>
                        <BotonInformacion clave="contacto" alAbrir={setAbierta}>{t('Contacto')}</BotonInformacion>
                        <li><a className="footer__link" href="/componentes.html">{t('Guía de estilos')}</a></li>
                    </ul>
                </nav>
            ) : (
                <nav aria-label={t('Secciones de la aplicación')}>
                    <h3 className="footer__heading">{t('Secciones')}</h3>
                    <ul className="footer__list">
                        <li><Enlace className="footer__link" a="nueva-tarea">{t('Nueva tarea')}</Enlace></li>
                        <li><Enlace className="footer__link" a="mis-tareas">{t('Mis tareas')}</Enlace></li>
                        <li><Enlace className="footer__link" a="ajustes">{t('Ajustes')}</Enlace></li>
                    </ul>
                </nav>
            )}

            <nav aria-label={t('Información legal')}>
                <h3 className="footer__heading">{t('Legal')}</h3>
                <ul className="footer__list">
                    <BotonInformacion clave="privacidad" alAbrir={setAbierta}>{t('Política de privacidad')}</BotonInformacion>
                    <BotonInformacion clave="terminos" alAbrir={setAbierta}>{t('Términos de servicio')}</BotonInformacion>
                    <BotonInformacion clave="cookies" alAbrir={setAbierta}>{t('Configuración de cookies')}</BotonInformacion>
                </ul>
            </nav>

            <p className="footer__copy">{t('© 2026. Todos los derechos reservados')}</p>

            <EnlacesSociales />

            <Dialogo
                abierto={Boolean(contenido)}
                titulo={contenido ? t(contenido.titulo) : ''}
                alCerrar={function () { setAbierta(null); }}
                pie={<button className="boton" type="submit">{t('Cerrar')}</button>}
            >
                {contenido && contenido.apartados.map(function (apartado) {
                    return (
                        <section className="dialogo__apartado stack stack--sm" key={apartado[0]}>
                            <h3>{t(apartado[0])}</h3>
                            <p className="u-texto-secundario">{t(apartado[1])}</p>
                        </section>
                    );
                })}
            </Dialogo>
        </footer>
    );
}

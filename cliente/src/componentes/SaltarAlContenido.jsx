// Enlace "Saltar al contenido" (components/_skip-link.scss). Va una sola vez,
// lo primero de la aplicación (App.jsx), así que es lo primero que alcanza el
// tabulador en todas las pantallas. Lleva al <main id="contenido"> de cada una
// y se salta la cabecera y el menú.
// Es un <a> normal y no un Link de React Router: no cambia de página, solo
// mueve la lectura y el tabulador al principio del contenido.
import { useIdioma } from '../contextos/Idioma.jsx';

export default function SaltarAlContenido() {
    const { t } = useIdioma();
    return <a className="skip-link" href="#contenido">{t('Saltar al contenido')}</a>;
}

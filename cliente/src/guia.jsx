// Guía de estilos (componentes.html): una página aparte, escrita en HTML, que
// enseña los componentes de Memento. Aquí se cargan los mismos estilos que en
// la aplicación y los comportamientos que necesita la guía, reutilizando los
// componentes de React: tooltips, flecha de los desplegables y las ventanas
// de información de los botones con data-dialogo="clave" del pie de ejemplo.
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../../scss/main.scss';
import { ProveedorIdioma, useIdioma } from './contextos/Idioma.jsx';
import CONTENIDOS from './lib/contenidos.js';
import Dialogo from './componentes/Dialogo.jsx';
import Desplegables from './componentes/Desplegables.jsx';
import Tooltips from './componentes/Tooltips.jsx';

// Al pulsar un botón con data-dialogo, abre su ventana con los textos de
// lib/contenidos.js (los mismos que el pie de la aplicación).
function VentanasInformacion() {
    const { t } = useIdioma();
    const [abierta, setAbierta] = useState(null);
    const contenido = abierta && CONTENIDOS[abierta];

    useEffect(function () {
        function alPulsar(evento) {
            const boton = evento.target.closest('[data-dialogo]');
            if (boton && CONTENIDOS[boton.dataset.dialogo]) {
                setAbierta(boton.dataset.dialogo);
            }
        }
        document.addEventListener('click', alPulsar);
        return function () {
            document.removeEventListener('click', alPulsar);
        };
    }, []);

    return (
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
    );
}

// La guía está en español. Lo de React se pinta en un hueco al final de la página.
const hueco = document.createElement('div');
document.body.append(hueco);
createRoot(hueco).render(
    <StrictMode>
        <ProveedorIdioma idioma="es">
            <Tooltips />
            <Desplegables />
            <VentanasInformacion />
        </ProveedorIdioma>
    </StrictMode>
);

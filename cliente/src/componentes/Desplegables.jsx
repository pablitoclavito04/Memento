// Flecha de los desplegables (<select>): apunta a la derecha mientras está abierto.
// Los navegadores nuevos lo hacen solo con CSS (:open, en elements/_base.scss).
// Para los que no entienden :open, este componente pone data-abierto en el
// <select> mientras su lista está desplegada. Va una sola vez (App.jsx y la
// guía de estilos) y vigila toda la página, también los <select> que aparecen
// después; no pinta nada.
import { useEffect } from 'react';

function entiendeOpen() {
    try {
        return CSS.supports('selector(:open)');
    } catch (error) {
        return false; // Navegador sin CSS.supports: se usa el apaño.
    }
}

function abrir(select, abierto) {
    if (abierto) {
        select.dataset.abierto = '';
    } else {
        delete select.dataset.abierto;
    }
}

export default function Desplegables() {
    useEffect(function () {
        if (entiendeOpen()) {
            return undefined;
        }

        // El <select> del evento, si lo es.
        function selectDe(evento) {
            return evento.target instanceof HTMLSelectElement ? evento.target : null;
        }

        // Con el ratón: cada clic abre o cierra la lista.
        function alPulsar(evento) {
            const select = selectDe(evento);
            if (select) {
                abrir(select, !('abierto' in select.dataset));
            }
        }

        // Con el teclado: Alt+flecha, Espacio o Intro la abren o cierran;
        // Escape y Tab la cierran.
        function alTeclear(evento) {
            const select = selectDe(evento);
            if (!select) {
                return;
            }
            if (evento.key === 'Escape' || evento.key === 'Tab') {
                abrir(select, false);
            } else if (evento.key === ' ' || evento.key === 'Enter' ||
                       (evento.altKey && (evento.key === 'ArrowDown' || evento.key === 'ArrowUp'))) {
                abrir(select, !('abierto' in select.dataset));
            }
        }

        // Al elegir una opción o salir del campo, la lista ya está cerrada.
        function alCerrar(evento) {
            const select = selectDe(evento);
            if (select) {
                abrir(select, false);
            }
        }

        document.addEventListener('mousedown', alPulsar);
        document.addEventListener('keydown', alTeclear);
        document.addEventListener('change', alCerrar);
        document.addEventListener('focusout', alCerrar);
        return function () {
            document.removeEventListener('mousedown', alPulsar);
            document.removeEventListener('keydown', alTeclear);
            document.removeEventListener('change', alCerrar);
            document.removeEventListener('focusout', alCerrar);
        };
    }, []);

    return null;
}

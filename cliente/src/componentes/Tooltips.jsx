// Tooltips: un cuadrito con un texto que aparece al pasar el cursor por
// encima de un elemento o al llegar a él con el tabulador. Va una sola vez en
// la aplicación (App.jsx) y vigila toda la página.
//
// Qué elementos lo tienen y qué texto muestran:
// - Cualquier elemento con data-tooltip="texto" (ya traducido).
// - Botones de solo icono (.boton-utilidad) y redes sociales (.enlace-social):
//   su texto oculto para lectores de pantalla. Se lee al mostrarlo, así que si
//   el botón cambia (luna/sol), cambia también.
//
// Solo es una ayuda visual (aria-hidden): los lectores de pantalla ya leen el
// nombre de cada botón. Se cierra con Escape, se puede pasar el cursor por
// encima sin que se vaya y no desaparece mientras el cursor o el foco sigan
// en el elemento.
import { useEffect } from 'react';

const SELECTOR = '[data-tooltip], .boton-utilidad, .enlace-social';
const MARGEN = 8; // px de separación con el elemento y con los bordes de la pantalla
const RETRASO = 250; // ms antes de mostrarlo con el cursor (para no molestar al moverlo)

export default function Tooltips() {
    useEffect(function () {
        let tooltip = null;
        let actual = null;
        let temporizador = null;

        function textoDe(elemento) {
            if (elemento.dataset.tooltip) {
                return elemento.dataset.tooltip;
            }
            const oculto = elemento.querySelector('.u-visualmente-oculto');
            return oculto ? oculto.textContent.trim() : elemento.getAttribute('aria-label') || '';
        }

        function crear() {
            tooltip = document.createElement('div');
            tooltip.className = 'tooltip';
            tooltip.setAttribute('aria-hidden', 'true');
            // Como popover, se pinta por encima de todo, también de las
            // ventanas (<dialog>) abiertas. Si el navegador no lo entiende, hidden.
            if ('popover' in HTMLElement.prototype) {
                tooltip.popover = 'manual';
            } else {
                tooltip.hidden = true;
            }
            tooltip.addEventListener('pointerleave', function (evento) {
                if (!actual || !actual.contains(evento.relatedTarget)) {
                    ocultar();
                }
            });
            document.body.append(tooltip);
        }

        // Debajo del elemento y centrado; si abajo no cabe, encima. Nunca se
        // sale por los lados, y la flechita sigue apuntando al elemento.
        function colocar(elemento) {
            const caja = elemento.getBoundingClientRect();
            const ancho = tooltip.offsetWidth;
            const alto = tooltip.offsetHeight;
            const centro = caja.left + caja.width / 2;
            const izquierda = Math.max(MARGEN, Math.min(centro - ancho / 2, window.innerWidth - ancho - MARGEN));
            let arriba = caja.bottom + MARGEN;
            let posicion = 'abajo';
            if (arriba + alto > window.innerHeight - MARGEN && caja.top - MARGEN - alto >= MARGEN) {
                arriba = caja.top - MARGEN - alto;
                posicion = 'arriba';
            }
            tooltip.style.left = izquierda + 'px';
            tooltip.style.top = arriba + 'px';
            tooltip.dataset.posicion = posicion;
            tooltip.style.setProperty('--tooltip-flecha', (centro - izquierda) + 'px');
        }

        function mostrar(elemento) {
            const texto = textoDe(elemento);
            if (!texto) {
                return;
            }
            if (!tooltip) {
                crear();
            }
            actual = elemento;
            tooltip.textContent = texto;
            if (tooltip.popover) {
                // Se vuelve a abrir para que quede por encima de lo último abierto.
                if (tooltip.matches(':popover-open')) {
                    tooltip.hidePopover();
                }
                tooltip.showPopover();
            } else {
                tooltip.hidden = false;
            }
            colocar(elemento);
        }

        function ocultar() {
            clearTimeout(temporizador);
            actual = null;
            if (!tooltip) {
                return;
            }
            if (tooltip.popover) {
                if (tooltip.matches(':popover-open')) {
                    tooltip.hidePopover();
                }
            } else {
                tooltip.hidden = true;
            }
        }

        // Cursor (no en pantallas táctiles: allí no hay "pasar por encima").
        function alEntrar(evento) {
            if (evento.pointerType === 'touch') {
                return;
            }
            const elemento = evento.target.closest(SELECTOR);
            if (!elemento || elemento === actual) {
                return;
            }
            clearTimeout(temporizador);
            temporizador = setTimeout(function () {
                mostrar(elemento);
            }, RETRASO);
        }

        function alSalir(evento) {
            const elemento = evento.target.closest(SELECTOR);
            if (!elemento) {
                return;
            }
            const destino = evento.relatedTarget;
            if (destino && (elemento.contains(destino) || (tooltip && tooltip.contains(destino)))) {
                return;
            }
            clearTimeout(temporizador);
            if (elemento === actual && document.activeElement !== elemento) {
                ocultar();
            }
        }

        // Teclado: al llegar con el tabulador (no al hacer clic).
        function alEnfocar(evento) {
            const elemento = evento.target.closest(SELECTOR);
            if (elemento && elemento.matches(':focus-visible')) {
                mostrar(elemento);
            }
        }

        function alDesenfocar(evento) {
            if (evento.target.closest(SELECTOR) === actual) {
                ocultar();
            }
        }

        function alPulsarTecla(evento) {
            if (evento.key === 'Escape' && actual) {
                ocultar();
            }
        }

        const oyentes = [
            [document, 'pointerover', alEntrar],
            [document, 'pointerout', alSalir],
            [document, 'focusin', alEnfocar],
            [document, 'focusout', alDesenfocar],
            [document, 'keydown', alPulsarTecla, true],
            [document, 'pointerdown', ocultar],
            [window, 'scroll', ocultar, true],
            [window, 'resize', ocultar]
        ];
        oyentes.forEach(function (o) {
            o[0].addEventListener(o[1], o[2], o[3]);
        });
        return function () {
            oyentes.forEach(function (o) {
                o[0].removeEventListener(o[1], o[2], o[3]);
            });
            clearTimeout(temporizador);
            if (tooltip) {
                tooltip.remove();
            }
        };
    }, []);

    return null;
}

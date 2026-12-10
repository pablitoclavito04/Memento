// Tooltips: un cuadrito con un texto que aparece al pasar el cursor por
// encima de un elemento o al llegar a él con el tabulador.
//
// Qué elementos lo tienen y qué texto muestran:
// - Cualquier elemento con data-tooltip="texto".
// - Botones de solo icono (.boton-utilidad) y redes sociales (.enlace-social):
//   su texto oculto para lectores de pantalla ("Cambiar a modo oscuro"...).
//   Se lee al mostrarlo, así que si el botón cambia (luna/sol), cambia también.
// - Enlaces del pie que abren una ventana de información (data-dialogo).
// - El logotipo de la cabecera.
//
// Solo es una ayuda visual (aria-hidden): los lectores de pantalla ya leen el
// nombre de cada botón. Cumple las pautas de accesibilidad para estos avisos:
// se cierra con Escape, se puede pasar el cursor por encima sin que se vaya,
// y no desaparece mientras el cursor o el foco sigan en el elemento.
(function () {
    const SELECTOR = '[data-tooltip], .boton-utilidad, .enlace-social, [data-dialogo], .cabecera__enlace-logo';
    const MARGEN = 8; // px de separación con el elemento y con los bordes de la pantalla
    const RETRASO = 250; // ms antes de mostrarlo con el cursor (para no molestar al moverlo)

    let tooltip = null;
    let actual = null; // Elemento cuyo tooltip se está mostrando
    let temporizador = null;

    function textoDe(elemento) {
        if (elemento.dataset.tooltip) {
            return elemento.dataset.tooltip;
        }
        if (elemento.matches('[data-dialogo]')) {
            return 'Se abre en una ventana';
        }
        if (elemento.matches('.cabecera__enlace-logo')) {
            return 'Ir a la página de bienvenida';
        }
        const oculto = elemento.querySelector('.u-visualmente-oculto');
        return oculto ? oculto.textContent.trim() : elemento.getAttribute('aria-label') || '';
    }

    function crear() {
        tooltip = document.createElement('div');
        tooltip.className = 'tooltip';
        tooltip.setAttribute('aria-hidden', 'true');
        // Como popover, se pinta por encima de todo, también de las ventanas
        // (<dialog>) abiertas. Si el navegador no lo entiende, se usa hidden.
        if ('popover' in HTMLElement.prototype) {
            tooltip.popover = 'manual';
        } else {
            tooltip.hidden = true;
        }
        // Al salir el cursor del propio tooltip, se cierra.
        tooltip.addEventListener('pointerleave', function (evento) {
            if (!actual || !actual.contains(evento.relatedTarget)) {
                ocultar();
            }
        });
        document.body.append(tooltip);
    }

    // Debajo del elemento y centrado; si abajo no cabe, encima. Nunca se sale
    // por los lados: se desplaza, y la flechita sigue apuntando al elemento.
    function colocar(elemento) {
        const caja = elemento.getBoundingClientRect();
        const ancho = tooltip.offsetWidth;
        const alto = tooltip.offsetHeight;
        const centro = caja.left + caja.width / 2;

        let izquierda = centro - ancho / 2;
        izquierda = Math.max(MARGEN, Math.min(izquierda, window.innerWidth - ancho - MARGEN));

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

    // --- Cursor (no en pantallas táctiles: allí no hay "pasar por encima") ---

    document.addEventListener('pointerover', function (evento) {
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
    });

    document.addEventListener('pointerout', function (evento) {
        const elemento = evento.target.closest(SELECTOR);
        if (!elemento) {
            return;
        }
        const destino = evento.relatedTarget;
        // Sigue dentro del elemento o pasa al propio tooltip: no se cierra.
        if (destino && (elemento.contains(destino) || (tooltip && tooltip.contains(destino)))) {
            return;
        }
        clearTimeout(temporizador);
        if (elemento === actual && document.activeElement !== elemento) {
            ocultar();
        }
    });

    // --- Teclado: al llegar con el tabulador (no al hacer clic) ---------------

    document.addEventListener('focusin', function (evento) {
        const elemento = evento.target.closest(SELECTOR);
        if (elemento && elemento.matches(':focus-visible')) {
            mostrar(elemento);
        }
    });

    document.addEventListener('focusout', function (evento) {
        if (evento.target.closest(SELECTOR) === actual) {
            ocultar();
        }
    });

    // Escape lo cierra (si hay una ventana abierta, se cierra también).
    document.addEventListener('keydown', function (evento) {
        if (evento.key === 'Escape' && actual) {
            ocultar();
        }
    }, true);

    // Al pulsar el elemento, al deslizar o al cambiar el tamaño de la ventana,
    // el tooltip se quitaría de su sitio: se cierra.
    document.addEventListener('pointerdown', ocultar);
    window.addEventListener('scroll', ocultar, true);
    window.addEventListener('resize', ocultar);
})();

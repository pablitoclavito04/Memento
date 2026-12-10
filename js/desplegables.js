// Flecha de los desplegables (<select>): apunta a la derecha mientras está abierto.
// Los navegadores nuevos lo hacen solo con CSS (:open, en elements/_base.scss).
// Para los que no entienden :open, este script pone data-abierto en el <select>
// mientras su lista está desplegada.
(function () {
    try {
        if (CSS.supports('selector(:open)')) {
            return;
        }
    } catch (error) {
        // Navegador sin CSS.supports: se usa el script.
    }

    function abrir(select, abierto) {
        if (abierto) {
            select.dataset.abierto = '';
        } else {
            delete select.dataset.abierto;
        }
    }

    document.addEventListener('DOMContentLoaded', function () {
        document.querySelectorAll('select').forEach(function (select) {
            // Con el ratón: cada clic abre o cierra la lista.
            select.addEventListener('mousedown', function () {
                abrir(select, !('abierto' in select.dataset));
            });

            // Con el teclado: Alt+flecha, Espacio o Intro la abren o cierran;
            // Escape y Tab la cierran.
            select.addEventListener('keydown', function (evento) {
                if (evento.key === 'Escape' || evento.key === 'Tab') {
                    abrir(select, false);
                } else if (evento.key === ' ' || evento.key === 'Enter' ||
                           (evento.altKey && (evento.key === 'ArrowDown' || evento.key === 'ArrowUp'))) {
                    abrir(select, !('abierto' in select.dataset));
                }
            });

            // Al elegir una opción o salir del campo, la lista ya está cerrada.
            select.addEventListener('change', function () {
                abrir(select, false);
            });
            select.addEventListener('blur', function () {
                abrir(select, false);
            });
        });
    });
})();

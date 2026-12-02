// Botón de la luna: cambia entre modo claro y oscuro y recuerda la elección.
// Solo pone data-tema="claro" u "oscuro" en <html>; los colores los cambia el CSS
// (settings/_tema.scss), porque todos usan light-dark().
(function () {
    const raiz = document.documentElement;
    const CLAVE = 'memento-tema';

    // Se ejecuta en el <head>, antes de pintar la página, para que no se vea
    // un parpadeo del otro modo al cargar.
    try {
        const guardado = localStorage.getItem(CLAVE);
        if (guardado === 'claro' || guardado === 'oscuro') {
            raiz.dataset.tema = guardado;
        }
    } catch (error) {
        // Sin acceso a localStorage (modo privado, por ejemplo): se usa el del sistema.
    }

    function temaActual() {
        if (raiz.dataset.tema) {
            return raiz.dataset.tema;
        }
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro';
    }

    // El icono y el texto del botón dicen a qué modo vas a cambiar. El texto
    // está oculto a la vista, pero lo leen los lectores de pantalla y se ve sin CSS.
    function actualizarBoton(boton) {
        const oscuro = temaActual() === 'oscuro';
        boton.querySelector('.u-visualmente-oculto').textContent = oscuro ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro';
        boton.querySelector('i').className = oscuro ? 'icon-sun' : 'icon-moon';
    }

    document.addEventListener('DOMContentLoaded', function () {
        const boton = document.querySelector('[data-cambiar-tema]');
        if (!boton) {
            return;
        }

        actualizarBoton(boton);

        boton.addEventListener('click', function () {
            const nuevo = temaActual() === 'oscuro' ? 'claro' : 'oscuro';
            raiz.dataset.tema = nuevo;
            try {
                localStorage.setItem(CLAVE, nuevo);
            } catch (error) {
                // Si no se puede guardar, el cambio vale solo para esta página.
            }
            actualizarBoton(boton);
        });
    });
})();

// Clases de <html> y <body> que dependen de la página, y título de la pestaña.
//   useClasesPagina({ titulo: 'Inicia sesión · Memento', html: 'u-solo-claro', body: 'pagina-acceso' });
// Al salir de la página se quitan, para que no se queden en la siguiente.
import { useEffect } from 'react';

export default function useClasesPagina({ titulo, html, body }) {
    useEffect(function () {
        const clasesHtml = html ? html.split(' ') : [];
        const clasesBody = body ? body.split(' ') : [];
        document.documentElement.classList.add(...clasesHtml);
        document.body.classList.add(...clasesBody);
        if (titulo) {
            document.title = titulo;
        }
        return function () {
            document.documentElement.classList.remove(...clasesHtml);
            document.body.classList.remove(...clasesBody);
        };
    }, [titulo, html, body]);
}

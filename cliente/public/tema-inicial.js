// Se ejecuta en el <head>, antes de pintar nada: pone en <html> el tema
// (claro u oscuro) y el idioma guardados, para que la página no se vea un
// momento con otros. Después, React se encarga de cambiarlos.
(function () {
    const raiz = document.documentElement;
    try {
        const tema = localStorage.getItem('memento-tema');
        if (tema === 'claro' || tema === 'oscuro') {
            raiz.dataset.tema = tema;
        }
        const ajustes = JSON.parse(localStorage.getItem('memento-ajustes')) || {};
        raiz.lang = ajustes.idioma === 'en' ? 'en' : 'es';
    } catch (error) {
        // Sin localStorage: el tema del sistema y español.
    }
})();

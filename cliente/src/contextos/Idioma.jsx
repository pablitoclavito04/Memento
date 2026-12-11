// Idioma de Memento (español o inglés). Los componentes escriben sus textos
// en español y los pasan por t(), que los devuelve en el idioma elegido:
//   const { t, formato } = useIdioma();
//   <h2>{t('Mis tareas')}</h2>
//   {formato('Tareas de hoy ({0})', [3])}
// El idioma sale de los ajustes de la cuenta (o de la copia del navegador en
// las páginas públicas) y se cambia en Ajustes.
import { createContext, useContext, useEffect, useMemo } from 'react';
import EN from '../i18n/en.js';

const ContextoIdioma = createContext(null);

function normalizar(texto) {
    return String(texto).replace(/\s+/g, ' ').trim();
}

export function ProveedorIdioma({ idioma, children }) {
    // <html lang>: para que el lector de pantalla pronuncie bien.
    useEffect(function () {
        document.documentElement.lang = idioma;
    }, [idioma]);

    const valor = useMemo(function () {
        function t(texto) {
            if (idioma !== 'en') {
                return texto;
            }
            const traduccion = EN[normalizar(texto)];
            return traduccion === undefined ? texto : traduccion;
        }
        function formato(plantilla, valores) {
            return t(plantilla).replace(/\{(\d)\}/g, function (hueco, i) {
                return valores[Number(i)];
            });
        }
        return {
            idioma: idioma,
            // Para fechas y nombres de países (Intl).
            locale: idioma === 'en' ? 'en-GB' : 'es-ES',
            t: t,
            formato: formato
        };
    }, [idioma]);

    return <ContextoIdioma.Provider value={valor}>{children}</ContextoIdioma.Provider>;
}

export function useIdioma() {
    return useContext(ContextoIdioma);
}

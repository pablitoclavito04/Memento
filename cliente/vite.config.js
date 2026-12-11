// Configuración de Vite: la herramienta que sirve la aplicación React mientras
// se desarrolla (npm run dev) y la compila para producción (npm run build).
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Carpeta cliente/, donde están las dos páginas.
const CLIENTE = path.dirname(fileURLToPath(import.meta.url));

// La API la atiende el servidor Express, en su puerto (PORT, 3000 por defecto).
const EXPRESS = 'http://localhost:' + (process.env.PORT || 3000);

export default defineConfig({
    root: 'cliente',
    plugins: [react()],
    build: {
        outDir: 'dist',
        emptyOutDir: true,
        // Dos páginas: la aplicación React (index.html) y la guía de estilos
        // (componentes.html), que usa los mismos estilos.
        rolldownOptions: {
            input: {
                aplicacion: path.join(CLIENTE, 'index.html'),
                guia: path.join(CLIENTE, 'componentes.html')
            }
        },
        // Navegadores que ya entienden light-dark(), :has() o @layer: así el
        // CSS sale tal cual, sin parches para navegadores antiguos.
        cssTarget: ['chrome123', 'edge123', 'firefox120', 'safari17.5']
    },
    server: {
        port: 5173,
        proxy: {
            '/api': EXPRESS,
            '/favicon.ico': EXPRESS
        }
    }
});

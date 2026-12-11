// Configuración de Vite: la herramienta que sirve la aplicación React mientras
// se desarrolla (npm run dev) y la compila para producción (npm run build).
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Lo que no es de React (la API y, mientras se pasan a React, las páginas
// antiguas) lo atiende el servidor Express, en su puerto (PORT, 3000 por defecto).
const EXPRESS = 'http://localhost:' + (process.env.PORT || 3000);

export default defineConfig({
    root: 'cliente',
    plugins: [react()],
    build: {
        outDir: 'dist',
        emptyOutDir: true,
        // Navegadores que ya entienden light-dark(), :has() o @layer: así el
        // CSS sale tal cual, sin parches para navegadores antiguos.
        cssTarget: ['chrome123', 'edge123', 'firefox120', 'safari17.5']
    },
    server: {
        port: 5173,
        proxy: {
            '/api': EXPRESS,
            '/favicon.ico': EXPRESS,
            // Páginas antiguas y sus archivos (hasta que estén todas en React).
            '^/[^/]+\\.html$': EXPRESS,
            '/css': EXPRESS,
            '/js': EXPRESS
        }
    }
});

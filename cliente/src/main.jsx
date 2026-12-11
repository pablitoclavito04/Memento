// Punto de entrada de la aplicación React: carga los estilos de Memento (los
// mismos SCSS de siempre, que Vite compila) y pinta <App /> en #raiz.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../../scss/main.scss';
import App from './App.jsx';

createRoot(document.getElementById('raiz')).render(
    <StrictMode>
        <App />
    </StrictMode>
);

# Auditoría de accesibilidad de Memento.

**Aplicación publicada:**
**Nivel objetivo:** WCAG 2.2 AA
**Pantallas revisadas:**
**Navegadores y anchos:**


## Barreras.

Qué barreras podrían encontrarse las personas que usan tu aplicación (permanentes, temporales y de situación). 


## Revisión manual.

| Pantalla | Problema | Criterio WCAG | Nivel | Cómo lo detecté |
|---|---|---|---|---|
| Todas las de la aplicación (menú lateral) | El botón Cerrar sesión es un enlace (`<a href="/">`), pero no lleva a ninguna página: abre la ventana de confirmación. | 4.1.2 Nombre, función y valor | A | Revisando el HTML del menú lateral: es un `<a>` que cancela su `href` con JavaScript para abrir una ventana. |


## Herramientas automáticas.

| Herramienta | Pantalla y modo | Errores | Avisos revisados | Falsos positivos (y por qué) |
|---|---|---|---|---|


## Navegadores y preferencias.

Qué has comprobado en cada navegador, a 320 píxeles, con zoom al 200 %, con la letra grande y con el movimiento reducido, y qué ha fallado.


## Registro de correcciones.

| Problema | Qué cambié y dónde | Commit | Por qué |
|---|---|---|---|
| El botón Cerrar sesión era un enlace que abría una ventana | Lo he cambiado a `<button type="button">` con la misma clase `cerrar-sesion`, en `cliente/src/componentes/MenuLateral.jsx` y en la guía de estilos (`cliente/componentes.html`). Se ve igual: el reset ya quita al botón el fondo y el borde del navegador. |  | Un lector de pantalla lo anunciaba como enlace, así que la persona esperaba ir a otra página y se encontraba con una ventana. Además, un enlace no se activa con la barra espaciadora, y quien usa el teclado espera poder pulsar un botón con ella. |


## Web real.

**Web analizada:**

| Problema | Criterio WCAG | Nivel | Cómo lo detecté |
|---|---|---|---|

Comparación con tu aplicación.


## Pendiente.

Lo que no has podido corregir y por qué.
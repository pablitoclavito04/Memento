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
| Mis tareas | El campo de búsqueda no tiene etiqueta visible: solo un `aria-label` (que no se ve) y el texto de ejemplo Buscar tarea..., que desaparece en cuanto se empieza a escribir. | 3.3.2 Etiquetas o instrucciones | A | Revisando el formulario de Mis tareas: el `<input type="search">` no tiene ningún `<label>` unido con `for`, a diferencia del desplegable Tareas por página, que está al lado. |
| Registro (paso 1) | Los campos de Correo electrónico y Confirmación de correo electrónico tienen su `<label>`, pero oculta con la clase `u-visualmente-oculto`: en pantalla solo se ve el texto de ejemplo, que desaparece al escribir. | 3.3.2 Etiquetas o instrucciones | A | Revisando el HTML del paso 1 del registro y comparándolo con los pasos 2 y 3, donde las etiquetas sí se ven. |
| Hoy | En la tabla de tareas de hoy, las cabeceras no corresponden a lo que hay debajo: la columna Estado contiene la casilla para marcar la tarea y la columna Acción contiene la etiqueta Pendiente o Realizada. | 1.3.1 Información y relaciones | A | Revisando el HTML de la tabla: comparé las cuatro cabeceras con las celdas de cada fila y con la tabla de Mis tareas, donde sí coinciden (Hecha, Fecha, Hora, Tarea, Estado y Acción). |
| Hoy y Mis tareas | Las tablas de tareas no tienen `<caption>`: su nombre solo está en un `aria-label`, y en Mis tareas ese nombre era solo Tareas, sin decir cuáles. | 1.3.1 Información y relaciones | A | Revisando el HTML de las tablas: `<table>` sin `<caption>`, con `aria-label`. |
| Bienvenida, Hoy, Mis tareas, Nueva tarea, Editar tarea, Perfil y Ajustes | Los títulos de la pestaña no siguen un mismo formato ni dicen primero en qué pantalla estás: Página principal de Memento, Página de la sección Mis tareas., Página de perfil., Página para editar una tarea., Nueva tarea - Memento... Solo Iniciar sesión y Registro ponen primero la pantalla y después el nombre de la aplicación. | 2.4.2 Titulado de páginas | A | Recorriendo las pantallas y leyendo el título de la pestaña del navegador en cada una, y revisando el título que pone cada página en su código. |
| Todas las de la aplicación | El menú lateral (`<nav>`) está dentro del `<main>`, así que la región principal no es solo el contenido de la pantalla: al saltar al `<main>` se llega primero al menú. Dentro del `<main>` había además una `<section>` sin encabezado. | 1.3.1 Información y relaciones | A | Revisando las regiones (header, nav, main y footer) en el código de la estructura común de la aplicación, al preparar el enlace para saltar al contenido. |
| Todas | El `<h1>` es el logotipo MEMENTO en casi todas las pantallas (cabecera de la aplicación, Bienvenida, Iniciar sesión y Registro): no dice en qué pantalla estás y es igual en todas. El título real de cada pantalla es un `<h2>`. Además, la pantalla Esta tarea no existe no tiene ningún encabezado. | 2.4.6 Encabezados y etiquetas | AA | Revisando los encabezados de cada pantalla en su código y comparándolos con lo que pide el tema 3: un único `<h1>` que describa la pantalla. |
| Todas (pie de página) | El logotipo del pie es un `<h2>MEMENTO</h2>`, pero no da título a ninguna sección: es solo la marca. Las columnas Enlaces, Secciones y Legal quedan como `<h3>` dentro de él. | 2.4.6 Encabezados y etiquetas | AA | Revisando los encabezados del pie en su código, después de corregir el `<h1>` de cada pantalla. |


## Herramientas automáticas.

| Herramienta | Pantalla y modo | Errores | Avisos revisados | Falsos positivos (y por qué) |
|---|---|---|---|---|


## Navegadores y preferencias.

Qué has comprobado en cada navegador, a 320 píxeles, con zoom al 200 %, con la letra grande y con el movimiento reducido, y qué ha fallado.


## Registro de correcciones.

| Problema | Qué cambié y dónde | Commit | Por qué |
|---|---|---|---|
| El botón Cerrar sesión era un enlace que abría una ventana | Lo he cambiado a `<button type="button">` con la misma clase `cerrar-sesion`, en `cliente/src/componentes/MenuLateral.jsx` y en la guía de estilos (`cliente/componentes.html`). Se ve igual: el reset ya quita al botón el fondo y el borde del navegador. | [9f95b16](https://github.com/pablitoclavito04/Memento/commit/9f95b1652649b218b7f07d0f9f3a5e8f711df2c7) | Un lector de pantalla lo anunciaba como enlace, así que la persona esperaba ir a otra página y se encontraba con una ventana. Además, un enlace no se activa con la barra espaciadora, y quien usa el teclado espera poder pulsar un botón con ella. |
| El campo de búsqueda de Mis tareas no tenía etiqueta visible | He añadido la etiqueta visible Buscar tarea:, unida al campo con `for="buscar"`, y he quitado el `aria-label`. El texto de ejemplo pasa a ser Nombre de la tarea, para no repetir la etiqueta. Como el componente ahora incluye la etiqueta, he reorganizado `scss/components/_campo-busqueda.scss`: la etiqueta y el campo van en la misma línea mientras caben y, a 320 píxeles, el campo baja debajo sin salirse de la tarjeta. Cambios en `cliente/src/paginas/MisTareas.jsx`, el componente y la traducción en `cliente/src/i18n/en.js`. | [8630f63](https://github.com/pablitoclavito04/Memento/commit/8630f63e84b7dcb5cd05f9d3bf8747a4138a5df3) | Con el texto de ejemplo como única pista, al escribir desaparecía y quien tiene problemas de memoria o de atención dejaba de saber qué estaba rellenando. Una etiqueta visible ayuda a todo el mundo, y al estar unida con `for`, un clic en ella lleva al campo y el lector de pantalla la lee al entrar. |
| Las etiquetas de los correos del registro estaban ocultas | He quitado la clase `u-visualmente-oculto` de las dos etiquetas del paso 1 en `cliente/src/paginas/Registro.jsx`. Ahora se ven encima de cada campo, con el mismo estilo que las de los pasos 2 y 3 y que las de Iniciar sesión. | [e582447](https://github.com/pablitoclavito04/Memento/commit/e5824473783cf7652d62e0bcb80c4d0c896c93ec) | Los dos campos se parecen mucho y, una vez escrito el primer correo, el texto de ejemplo ya no está: quien vuelve al formulario tras una distracción no sabe cuál es el correo y cuál la confirmación. Con la etiqueta siempre visible no hay que recordarlo, y el registro queda igual en los tres pasos. |
| Las cabeceras de la tabla de Hoy no correspondían a sus celdas | He cambiado las cabeceras a Hecha, Hora, Tarea y Estado en `cliente/src/componentes/TablaTareas.jsx`, y lo mismo en los dos ejemplos de la tabla de la guía de estilos (`cliente/componentes.html`). Ahora usan los mismos nombres que la tabla de Mis tareas. | [9d944d9](https://github.com/pablitoclavito04/Memento/commit/9d944d987fe88828ff0996613ec2141c66c35bf5) | El lector de pantalla lee la cabecera de la columna al entrar en cada celda: al llegar a la casilla decía Estado y al llegar a Pendiente decía Acción, así que quien no ve la tabla no podía entender qué estaba marcando ni qué significaba cada dato. Además, quien sí la ve encontraba la misma información con nombres distintos en Hoy y en Mis tareas. |
| Las tablas de tareas no tenían `<caption>` | He cambiado el `aria-label` de la tabla por un `<caption>` oculto visualmente (clase `u-visualmente-oculto`) en `cliente/src/componentes/TablaTareas.jsx`. Dice Tareas de hoy en Hoy y Todas tus tareas en Mis tareas (antes solo Tareas), en `cliente/src/paginas/MisTareas.jsx`. También lo he añadido a las tablas de la guía de estilos (`cliente/componentes.html`) y he quitado de `cliente/src/i18n/en.js` la traducción que ya no se usa. | [430121f](https://github.com/pablitoclavito04/Memento/commit/430121f739ae94e3a2e38aa7c5e1029f2c2f9080) | El `<caption>` es el título propio de una tabla en HTML: el lector de pantalla lo anuncia al entrar en ella y lo muestra en su lista de tablas, así que la persona sabe qué tabla es antes de recorrerla. Lo dejo oculto porque justo encima ya se ve el título de la tarjeta, y así quien ve la pantalla no lo lee dos veces. |
| Los títulos de pestaña no decían primero la pantalla | He puesto todos los títulos con el mismo formato, primero el nombre de la pantalla y después Memento: Bienvenida, Hoy, Mis tareas, Nueva tarea, Editar tarea, Perfil y Ajustes, en cada página de `cliente/src/paginas/`, y sus traducciones en `cliente/src/i18n/en.js` (Welcome, Today, My tasks...). También la guía de estilos (`cliente/componentes.html`), que pasa a empezar por Guía de estilos. | [a1cabae](https://github.com/pablitoclavito04/Memento/commit/a1cabae46dffc57d1aa84ed73db11b175178725d) | El título es lo primero que lee el lector de pantalla al abrir una página y lo que se ve en la pestaña y en el historial. Si empieza por la pantalla, quien tiene varias pestañas abiertas o vuelve a Memento después de una distracción sabe dónde está sin tener que leer la página. Con un único formato, además, todas las pantallas se reconocen igual. |
| El menú lateral estaba dentro del `<main>` | En `cliente/src/componentes/DisenoAplicacion.jsx` el `<nav>` y el `<main>` quedan como hermanos de la cabecera y el pie, y el `<main>` contiene directamente la pantalla (sin la `<section>` de antes). No he añadido ningún contenedor: las dos columnas las coloca el objeto `scss/objects/_with-sidebar.scss` con una rejilla de zonas (cabecera, lateral, principal y pie), aplicada desde una clase en el `<body>`. El menú lleva la clase `with-sidebar__lateral` en `cliente/src/componentes/MenuLateral.jsx`. En pantalla no cambia nada, en escritorio ni en móvil. |  | Quien usa un lector de pantalla salta al `<main>` para ir al contenido, y antes se encontraba el menú. Ahora cada región es lo que dice ser: navegación por un lado y contenido de la pantalla por otro. Además es necesario para el enlace Saltar al contenido, que tiene que llevar al principio de la pantalla y no al menú. |
| El `<h1>` era el logotipo y no describía la pantalla | El logotipo pasa a ser un `<p>` con su clase de siempre en la cabecera de la aplicación (`cliente/src/componentes/Cabecera.jsx`), Bienvenida, Iniciar sesión y Registro. El título de cada pantalla sube a `<h1>`: Hola, nombre (Hoy), Mis tareas, Nueva tarea, Editar esta tarea, Perfil, Ajustes, el titular de la Bienvenida e Inicia sesión en tu cuenta. Para no saltar niveles, los títulos de las tarjetas suben de `<h3>` a `<h2>`. Registro no tiene ningún título visible de pantalla (cada paso usa la leyenda de su fieldset), así que lleva un `<h1>` oculto visualmente, Crea tu cuenta. La pantalla Esta tarea no existe tiene ahora el `<h1>` Tarea no encontrada. Para que nada cambie de tamaño he separado nivel y aspecto: he creado las clases `.u-titulo-xl` y `.u-titulo-lg` en `scss/utilities/_utilities.scss` y le he dado peso propio a `.registro__logo`. Traducciones nuevas en `cliente/src/i18n/en.js`. | [3a7fd95](https://github.com/pablitoclavito04/Memento/commit/3a7fd9503584fc893c5c373b6ccb5e05263c8606) | Quien usa un lector de pantalla suele saltar directamente al `<h1>` para saber dónde está; antes oía MEMENTO en todas las pantallas. Ahora oye el título de cada una, y los encabezados forman un índice ordenado de la página. En Hoy, el `<h1>` es el saludo del diseño: la pantalla ya se identifica en el título de la pestaña y la fecha va justo debajo. En pantalla no cambia nada. |
| El logotipo del pie era un encabezado | El logotipo pasa a ser `<p class="footer__logo">`, como ya estaba en la guía de estilos, y Enlaces, Secciones y Legal suben de `<h3>` a `<h2>` en `cliente/src/componentes/Pie.jsx`. He añadido la negrita a `.footer__logo` en `scss/components/_footer.scss`, que antes la heredaba del `<h2>`, para que se vea igual. | [7e8a3ac](https://github.com/pablitoclavito04/Memento/commit/7e8a3acdebff3a7bde26265b1648c6d884428923) | Quien recorre la página por encabezados con el lector de pantalla oía MEMENTO como si fuera una sección más, y las columnas del pie parecían estar dentro de ella. Ahora el pie tiene tres encabezados al mismo nivel, uno por columna, que dicen lo que hay debajo. En pantalla no cambia nada. |


## Web real.

**Web analizada:**

| Problema | Criterio WCAG | Nivel | Cómo lo detecté |
|---|---|---|---|

Comparación con tu aplicación.


## Pendiente.

Lo que no has podido corregir y por qué.
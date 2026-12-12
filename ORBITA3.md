# Órbita 3: maquetación de Memento.

## Enlaces.

| Qué | Enlace |
|---|---|
| Aplicación publicada | https://memento-f55m.onrender.com |
| Página de componentes | https://memento-f55m.onrender.com/componentes.html (código en [cliente/componentes.html](cliente/componentes.html)) |
| Archivo de Figma (versión "Entrega Órbita 2") | https://www.figma.com/design/uZ3e3QeUTAd20Y5Rz2PAVp/Mockup?node-id=0-1&p=f&t=aF90XPZzqaCS0iGk-0 |


## Decisiones.

**Sass.** Además de los parciales, se usa:

- `@use` y `@forward` en lugar de `@import`, para que cada parcial cargue solo lo que necesita.
- Dos mixins en `tools/_mixins.scss`: `from()`, para los breakpoints, y `focus-ring`, para el anillo de foco que comparten todos los componentes.
- Los breakpoints como variables de Sass en rem (`$bp-md` y `$bp-lg`), porque las media queries no pueden leer variables de CSS.
- `meta.load-css()` en `main.scss`, para meter cada parcial en su capa de `@layer`. El orden de las capas es `iconos, settings, generic, elements, objects, components, utilities`. La fuente de iconos Lucide se importa en la primera capa, para que los componentes puedan cambiar el tamaño de los iconos.


**Del sistema al código.** Los primitivos y los semánticos de Figma están en `settings/_tokens.scss` con los mismos nombres. Los colores semánticos usan `light-dark()`.

Faltaban estos tokens, que se han creado en el código:

- **Alturas de línea sin unidad** (`_interlineado.scss`): `--interlineado-ajustado` (1.2), `--interlineado-titulo` (1.3) y `--interlineado-texto` (1.5). Las de Figma están en píxeles, así que no sirven si la persona agranda el texto. Se han calculado dividiendo la altura de Figma entre su tamaño de letra.
- **Movimiento** (`_movimiento.scss`): `--duracion-corta` y `--curva-suave`. Con `prefers-reduced-motion` la duración pasa a 0, sin `!important`.
- **Elevación** (`_elevacion.scss`): tres sombras (`--elevacion-1` a `--elevacion-3`) y `--velo`, el fondo detrás del menú móvil. Salen de `cerulean-900` con transparencia. Figma no tenía sombras.

Sobran las alturas de línea de Figma (`--altura-de-linea-*`): siguen en los tokens, pero ya no se usan.


**Componentes.** Cada uno tiene su parcial en `scss/components/`, con tokens de componente para sus variantes:

| Componente (Figma) | Clase | Variantes y estados |
|---|---|---|
| Botón | `boton` | Principal, `--secundario`, `--peligro`, `--pequeno` y `--ancho`. Hover, pulsado, foco y deshabilitado. |
| Botón de utilidad | `boton-utilidad` | Normal y `--menu` (solo en móvil). Hover, foco y deshabilitado. |
| Casilla de tarea | `casilla-tarea` | Marcada y vacía (`:checked`), hover, foco, deshabilitada y error (`:user-invalid`). |
| Etiqueta de estado | `etiqueta-estado` | `--realizada` y `--pendiente`. No es interactiva. |
| Elemento de navegación | `elemento-navegacion` | Activo con `[aria-current]`, sin clase de estado. Hover y foco. |
| Cerrar sesión | `cerrar-sesion` | Hover y foco. |
| Enlace social | `enlace-social` | Hover y foco. |
| Tarjeta de progreso diario y Tarjeta de función | `tarjeta` | `--progreso-diario` y `--funcion`. Incluye la foto del perfil (`__foto` y `__avatar`). |
| Panel de tareas del día y Fila de tarea | `panel-tareas` y `fila-tarea` | La fila pendiente se marca sola con `:has()` cuando su casilla está sin marcar. |
| Cabecera de aplicación y de bienvenida | `cabecera` | Normal y `--bienvenida`. |
| Navegación lateral | `navegacion-lateral` | Menú `popover` en móvil y columna fija desde la tableta. |
| Footer de aplicación | `footer` | Dentro de la aplicación, la columna "Secciones" sustituye a la de enlaces de presentación de la bienvenida. |
| Hero, Cómo funciona, Vista previa y Llamada a la acción | `seccion` | Normal y `--destacada`. |

Los campos de formulario no son un componente, porque Figma no tiene uno: son los estilos de `input`, `select` y `textarea` en la capa Elements.

Cambios respecto a Figma:

- Se ha quitado la tarjeta "Próxima tarea", porque repetía la tarea pendiente de la tabla.
- Se ha quitado el botón de perfil de la cabecera, porque repetía "Perfil" del menú lateral.
- La tarjeta de progreso se llama "Progreso del día", para no repetir el título de la tabla.
- Se han añadido las variantes `boton--peligro` y `boton--pequeno`.


**Diseño adaptable.** Las pantallas se diseñan primero para móvil. Hay dos breakpoints, en rem para que se muevan si la persona agranda la letra:

- **48rem (768 px), `$bp-md`:** Desde este ancho, el menú deja de ser un `popover` y pasa a ser una columna fija a la izquierda, y los formularios pasan a dos columnas.
- **64rem (1024 px), `$bp-lg`:** el escritorio. Se usan tres columnas (por ejemplo, las tarjetas de "Cómo funciona") y más margen lateral.

La container query está en la **tarjeta** (`container: tarjeta / inline-size`). Se usa porque la tarjeta aparece en sitios de distinto ancho y se adapta a su propio ancho, no al de la pantalla:

- desde 30rem, las cifras se hacen más grandes;
- por debajo de 30rem, el botón de la cabecera de la tarjeta ocupa todo el ancho;
- por debajo de 40rem, la tabla de tareas se desplaza en horizontal en vez de salirse de la tarjeta.

Comprobado con la letra al 200 % (equivale a 640 px de ancho) y al 400 % (320 px).


**Modo oscuro.** Al comprobar las pantallas en oscuro se ajustaron estos colores:

- `on-accent` sobre `accent` daba 2,01:1. Con `coral-900` en vez de `coral-100` sube a 6,7:1.
- La etiqueta "Pendiente" usaba `on-accent` sobre `accent-subtle`. Con el cambio anterior se habría quedado en 1:1, así que ahora usa `text` (15,7:1).
- El borde de los campos y de las casillas usaba `border`, que daba 1,07:1 contra la superficie. Ahora usa `text-secondary` (6,5:1), por encima del mínimo de 3:1 para controles.

Se ha comprobado el contraste de todas las parejas de texto y fondo en los dos modos, y todas pasan 4,5:1. La de menor contraste es el texto de error sobre la superficie en oscuro, con 4,83:1. Las superficies son más claras que el fondo y no se usa negro puro.

La bienvenida, el inicio de sesión y el registro se ven siempre en modo claro (`u-solo-claro`). Dentro de la aplicación, el botón de la luna cambia el modo y lo recuerda (`cliente/src/componentes/Cabecera.jsx`). Al abrir la página, `cliente/public/tema-inicial.js` aplica el modo guardado antes de pintar nada, para que no se vea un momento en el otro modo.


## Uso de IA y pendientes.

He utilizado IA como apoyo para maquetar las pantallas a partir de mis mockups, pasar los tokens de Figma a SCSS, organizar los componentes y revisar el contraste, el modo oscuro y los errores del validador. Las decisiones de diseño y la revisión de cada cambio las he hecho yo.
El detalle está en los puntos 6 a 8 del archivo [CHANGELOG.md](CHANGELOG.md).


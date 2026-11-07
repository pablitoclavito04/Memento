# Órbita 2: sistema visual de Memento.

## Enlaces:

| Qué | Enlace |
|---|---|
| Archivo de Figma (Mockup) | https://www.figma.com/design/uZ3e3QeUTAd20Y5Rz2PAVp/Mockup?node-id=0-1&p=f&t=1kL9NNRnGFXBMErF-0 |
| Archivo de Figma (Guía de estilo) | https://www.figma.com/design/vVABDLa5WE39g6ro31ITc6/WireFrame-Memento?node-id=300-22&p=f&t=enbvoDtnJetKDWCM-0 |
| Prototipo del mockup | https://www.figma.com/proto/uZ3e3QeUTAd20Y5Rz2PAVp/Mockup?node-id=59-1590&t=ho5uARPCP9kxCHPP-0&scaling=scale-down&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=59%3A1590&show-proto-sidebar=1 |



## Dónde está cada cosa en Figma:

| Entregable | Página y sección del archivo |
|---|---|
| Componentes | Se encuentra en la carpeta "Proyecto Memento" dentro del archivo Figma Design "Mockup". Enlace directo: https://www.figma.com/design/uZ3e3QeUTAd20Y5Rz2PAVp/Mockup?node-id=59-867&p=f&t=1kL9NNRnGFXBMErF-0 |
| Mockups del happy path | Se encuentra en la carpeta "Proyecto Memento" dentro del archivo Figma Design "Mockup". Enlace directo: https://www.figma.com/design/uZ3e3QeUTAd20Y5Rz2PAVp/Mockup?node-id=0-1&p=f&t=1kL9NNRnGFXBMErF-0 |
| Pantalla principal en el segundo ancho | Se encuentra entre la pantalla principal de modo escritorio en modo oscuro y la pantalla de perfil de modo escritorio en modo claro. Enlace directo: https://www.figma.com/design/uZ3e3QeUTAd20Y5Rz2PAVp/Mockup?node-id=0-1&p=f&t=1kL9NNRnGFXBMErF-0 |
| Pantallas en modo oscuro | Se encuentran justo a la derecha de las pantallas en modo claro. Enlace directo: https://www.figma.com/design/uZ3e3QeUTAd20Y5Rz2PAVp/Mockup?node-id=0-1&p=f&t=1kL9NNRnGFXBMErF-0 |
| Guía de estilo | Se encuentra en la carpeta "Proyecto Memento" dentro del archivo Figma Design "Wireframe Memento". Enlace directo: https://www.figma.com/design/vVABDLa5WE39g6ro31ITc6/WireFrame-Memento?node-id=300-22&p=f&t=enbvoDtnJetKDWCM-0 |


## Lista de comprobación de Figma:

- [ COMPLETADO] Variables en dos colecciones (primitivos y semánticos), con alias, modos claro y oscuro, ámbito, descripción y sintaxis de código.
- [COMPLETADO ] Estilos de texto, efecto y retícula vinculados a las variables.
- [COMPLETADO ] Componentes con Auto layout, variables, propiedades y variantes de estado.
- [ COMPLETADO] Mockups construidos enteros con Auto layout y espacios sacados de variables.
- [ COMPLETADO] Pantalla principal en un segundo ancho, con los mismos componentes.
- [ COMPLETADO] Modo oscuro aplicado con el selector de modo.
- [COMPLETADO ] Prototipo que recorre el happy path completo.
- [COMPLETADO ] Prueba 1 superada: al cambiar `color/primary`, cambian todas las pantallas a la vez.
- [ COMPLETADO] Prueba 2 superada: con todos los mockups en modo oscuro, nada desaparece contra el fondo.


## Resumen de decisiones:

### Rediseño de los wireframes:

El diseño final de Memento incluye nueve pantallas, cada una en modo claro y oscuro: bienvenida, inicio de sesión, registro, pantalla principal, listado de tareas, creación de tarea, edición de tarea, perfil y ajustes.

La decisión más importante del diseño es dar prioridad a las tareas del día. La pantalla principal reúne la próxima tarea, el progreso diario y el listado de tareas, y mantiene visible la acción de «Nueva tarea». Esta organización se puede justificar mediante los principios de jerarquía visual y reconocimiento: la información necesaria está a la vista y el usuario no necesita recordar dónde consultar cada dato.


### Color:

El color principal es un azul de la familia Cerulean:

Modo claro: #457B9D.
Modo oscuro: #C7D8E3.
Como color secundario de acento se utiliza el coral #EF8089. Además, el sistema incorpora verde para los estados realizados o de éxito y tonos rojizos para errores y acciones destructivas.

Como justificación de diseño, el azul aporta una identidad visual contenida para una aplicación de organización, mientras que el coral permite destacar elementos sin utilizar el mismo color que las acciones principales. Los estados también tienen etiquetas, por lo que su significado no depende únicamente del color.

- Contraste:

| Modo | Pareja con menor contraste | Relación |
|---|---|---:|
| Claro | `success` sobre `success-subtle` (`#3D6D2D` sobre `#F1FAEE`) | 5,74:1 |
| Oscuro | `on-accent` sobre `accent` (`#FBDBDE` sobre `#EF8089`) | 2,01:1 |

La pareja del modo claro supera el mínimo WCAG AA de 4,5:1 para texto normal. La pareja de acento del modo oscuro no lo cumple y se debe corregir.

En los textos visibles de los mockups revisados, el menor contraste encontrado en modo oscuro fue 6,46:1, correspondiente al texto secundario #C7D8E3 sobre la superficie #1B4D50.


### Tipografía:

Las familias utilizadas son:

Inter: para textos, formularios, botones y títulos. Se utilizan los pesos 400, 500, 600 y 700.
Space Mono: para el nombre de Memento y títulos.

Inter mantiene una apariencia uniforme en la interfaz, y sus pesos permiten destacar títulos y acciones. Space Mono aporta una identidad diferenciada al nombre de la aplicación u otros títulos sin extender ese tratamiento a todos los textos.


### Espaciado y retícula:

La escala de espaciado utiliza una base predominante de 4 px, con valores como 4, 8, 12, 16, 20, 24 y 32 px. También incluye 0, 1 y 2 px para ajustes finos.

En las pantallas de bienvenida, inicio de sesión y registro está configurada esta retícula:

Anchura del diseño: 1728 px.
Columnas: 12.
Medianil: 20 px.
Márgenes laterales: 40 px.
La pantalla principal utiliza Auto Layout y es responsive.


### Componentes:
El sistema incluye estas familias y estados. Algunas tienen varias versiones; la tabla agrupa los estados existentes, no implica que todas las versiones tengan todos ellos.

| Componentes | Variantes de estado |
|---|---|
| Botón principal | Normal, pulsado, foco y deshabilitado; otras versiones incluyen hover |
| Botón secundario y botón crear tarea | Normal, hover, foco y deshabilitado |
| Botón principal con icono | Normal, hover, pulsado, foco y deshabilitado |
| Botón secundario con icono | Normal, hover, foco y deshabilitado |
| Botones específicos de iniciar sesión y crear cuenta | Predeterminada y hover |
| Casilla de selección y casilla de tarea | Marcada, vacía y deshabilitada |
| Etiquetas de estado | Realizados |
| Botón de utilidad | Normal; la acción de tema también incluye hover, foco y deshabilitado |
| Elemento de navegación | Activo, normal, hover y foco |
| Cerrar sesión | Normal, hover y foco |
| Enlaces sociales | Normal y foco en algunas variantes |
| Tarjeta de función | Normal y hover |
| Iconos | Normal |
| Cabeceras, navegación lateral, panel de tareas, pies y bloques de bienvenida | Normal |


### Responsive y modo oscuro:

El diseño utiliza Auto Layout para organizar el contenido. He adaptado la pantalla principal de 1728 px a una versión móvil de 414 px en modo claro y oscuro. La navegación lateral se representa mediante un icono de menú hamburguesa en la cabecera, las tarjetas de resumen se apilan en una columna y se ajustan los márgenes y el listado de tareas al ancho disponible. Se conservan los contenidos, las horas, los estados y las cifras de progreso del escritorio. La apertura del menú queda pendiente de configurar en el prototipo.

En las versiones de escritorio, el modo oscuro se gestiona mediante la colección Semánticos, cuyos alias apuntan a distintos valores de Primitivos según el modo. Esto permite adaptar fondos, superficies, textos y bordes sin cambiar la estructura del diseño.

- Modo oscuro:

El sistema separa los valores base en Primitivos y sus funciones en Semánticos. Las 16 variables semánticas utilizan alias y tienen modos claro y oscuro, lo que permite cambiar fondos, superficies, textos, bordes y estados sin duplicar los valores primitivos.

También se corrigió visualmente la navegación lateral de la pantalla de creación de tarea en modo oscuro para que señalara «Hoy», igual que en el modo claro.


## Uso de IA:

He utilizado IA como apoyo para organizar componentes y realizar varios ajustes visuales.
El detalle está en el punto 5, «Revisión del diseño y organización de componentes», del archivo [CHANGELOG.md](CHANGELOG.md#5-revisión-del-diseño-y-organización-de-componentes).


## Lo que ha quedado pendiente:

- Corregir el contraste de on-accent sobre accent en modo oscuro.

- Unificar los nombres de algunas variantes, ya que conviven «Normal», «Predeterminada» y nombres poco descriptivos como «Segundo estado» y «Tercer estado».

- En algunas pantallas el responsive no funciona del todo bien.

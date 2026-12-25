# CHANGELOG — Memento

Registro del uso de herramientas de inteligencia artificial durante el desarrollo del proyecto.


### 1. Síntesis de la entrevista y definición de la persona:

- **Qué pedí:** ayuda para organizar la información de la entrevista realizada a Inmaculada Aznar y organizar de manera coherente sus necesidades, objetivos y frustraciones.

- **Qué devolvió la IA:** propuestas de redacción y organización de la ficha de persona a partir de la información facilitada.

- **Qué conservé:** la estructura de la ficha y la organización de los hallazgos en contexto de uso, objetivos y frustraciones.

- **Qué cambié y por qué:** mantuve como base las respuestas de la entrevistada. La necesidad de organizar tareas se amplió más allá de la medicación porque la entrevista también identificó el olvido de alimentar a su mascota. No se consideraron hechos los aspectos que no estaban respaldados por la entrevista.


### 2. Generación de referencias visuales para los wireframes:

- **Qué pedí:** generación de imágenes de referencia para los wireframes de Memento, tanto para ordenador como para móvil.

- **Qué devolvió la IA:** propuestas visuales de la página principal, listado y creación de tareas.

- **Qué conservé:** los listados, los formularios y la navegación lateral en escritorio.

- **Qué cambié y por qué:** pedí simplificar las propuestas para mantener una baja fidelidad, eliminar datos concretos innecesarios, utilizar textos descriptivos en lugar de líneas sin significado y adaptar las pantallas a las dimensiones de cada dispositivo. Las imágenes se utilizaron como referencias para orientar el diseño, no como sustituto de las decisiones de diseño del proyecto.


### 3. Ayuda con la redacción del README.md principal del repositorio:

- **Qué pedí:** ayuda para redactar la presentación inicial del repositorio, incluyendo la descripción, los objetivos, las tecnologías y la documentación del proyecto.

- **Qué devolvió la IA:** un borrador de README en Markdown con los apartados que pedí.

- **Qué conservé:** la descripción general de Memento, sus objetivos, el stack MERN y la explicación del proceso de diseño.

- **Qué cambié y por qué:** mantuve el README como presentación general del proyecto y dejé la investigación, el alcance detallado y los criterios de éxito para el BRIEF.md, con el fin de evitar duplicaciones.


### 4. Redacción del BRIEF.md

- **Qué pedí:** ayuda para redactar el brief final siguiendo los cinco apartados exigidos en la actividad: problema, alcance, personas, criterios de éxito y restricciones.

- **Qué devolvió la IA:** un borrador completo basado en la información de la entrevista, el MVP definido y las decisiones de diseño.

- **Qué conservé:** la estructura de cinco apartados, el enlace a la persona y a los archivos de Figma, los criterios de éxito propuestos y la inclusión de restricciones tecnológicas, temporales y ambientales.

- **Qué cambié y por qué:** el borrador distingue los hallazgos de la entrevista de los objetivos que aún deben validarse. Los tiempos de realización de tareas y el límite de peso de la página se plantearon como objetivos para futuras pruebas y mediciones, no como resultados ya obtenidos.


### 5. Revisión del diseño y organización de componentes:

- **Qué pedí:** ayuda para revisar el sistema de diseño de Memento, organizar componentes.

- **Qué devolvió la IA:** ajustes en el diseño y una lista completa de componentes basados en los ya hechos.

- **Qué conservé:** la identidad visual de Memento, los componentes existentes y el contenido de las tareas.

- **Qué cambié y por qué:** pedí mantener intactos los diseños de escritorio. También solicité distinguir los datos comprobados de los aspectos para no presentar propuestas como resultados ya validados.


### 6. Ayuda en la maquetación en HTML de las pantallas de la aplicación:

- **Qué pedí:** ayuda para escribir el HTML de las pantallas a partir de los mockups de Figma, sin usar `div` en el contenido principal, y explicaciones sobre las etiquetas y los atributos de ARIA que se usaban.

- **Qué devolvió la IA:** el HTML semántico de cada pantalla, con `section`, `article`, `table`, `dl`, `fieldset`, `time` y `progress`, y la explicación de cada etiqueta y atributo.

- **Qué conservé:** la estructura semántica, la cabecera y el pie comunes a todas las pantallas, y los enlaces entre páginas.

- **Qué cambié y por qué:** pedí quitar los iconos SVG dibujados con coordenadas por una fuente de iconos (Lucide), que quedaba más limpia.


### 7. Paso de los tokens de Figma a SCSS y organización de los estilos:

- **Qué pedí:** ayuda para pasar las variables de Figma a propiedades personalizadas y organizar los estilos en capas de ITCSS, con componentes en BEM, breakpoints en rem y una container query.

- **Qué devolvió la IA:** los tokens primitivos y semánticos con `light-dark()`, el reset, los estilos de las etiquetas, los objetos y un parcial por cada componente con sus estados.

- **Qué conservé:** los mismos nombres que en Figma para los tokens y los componentes, la estructura de capas y los tokens de componente para las variantes.

- **Qué cambié y por qué:** rellené la sintaxis de código de las variables en Figma para que coincidieran con el código.



### 8. Modo oscuro, contraste y movimiento:

- **Qué pedí:** ayuda para corregir el contraste del color de acento en modo oscuro (2,01:1), que revisé, revisar el contraste del resto de pantallas y hacer las transiciones respetando `prefers-reduced-motion`.

- **Qué devolvió la IA:** el cálculo del contraste de todas las parejas de colores en los dos modos, el cambio de `on-accent` a `coral-900`, el borde de los campos con más contraste y unos tokens de duración que pasan a 0 cuando se pide menos movimiento.

- **Qué conservé:** los cambios de color y la regla de movimiento sin `!important`.

- **Qué cambié y por qué:** pedí que me explicara la parte del movimiento antes de darla por buena, porque no la había entendido.


### 9. Búsqueda y corrección de los fallos de accesibilidad:

- **Qué pedí:** ayuda para revisar las pantallas del happy path con los criterios WCAG 2.2 AA y  encontrar los fallos.

- **Qué devolvió la IA:** la lista de fallos de cada pantalla con su criterio, su nivel y las correcciones del código.

- **Qué conservé:** el orden de prioridad: primero lo que impedía el happy path y los fallos de nivel A, después los AA y luego los AAA.

- **Qué cambié y por qué:** Pedí deshacer los cambios que no había pedido, dejé el contorno de foco en 2 píxeles y no usé las imágenes de pago que salían en la búsqueda, sino fotos gratuitas de Unsplash y Pexels.


### 10. Redacción de ACCESIBILIDAD.md:

- **Qué pedí:** ayuda para redactar el informe de accesibilidad siguiendo la plantilla.

- **Qué devolvió la IA:** los borradores de cada sección, con el criterio, el nivel y el motivo de cada cambio.

- **Qué conservé:** la estructura de la plantilla, las tablas de fallos y de correcciones y el resumen por principios.

- **Qué cambié y por qué:** pedí quitar los datos que no se habían comprobado de verdad, quitar las tablas donde la plantilla no las pedía y ordenar los fallos de nivel A antes que los AA.


### 11. Uso de NVDA y comprobaciones en el navegador:

- **Qué pedí:** que me explicara cómo usar el lector de pantalla NVDA y cómo hacer las comprobaciones en el navegador: WAVE, Lighthouse y axe DevTools, los colores forzados, el zoom, el tamaño de la letra y el movimiento reducido.

- **Qué devolvió la IA:** los pasos para instalar y usar NVDA (moverse con Tab y por regiones y copiar lo que anuncia desde el Visualizador de voz) y cómo activar cada comprobación en Edge y en Firefox.

- **Qué conservé:** el orden de las pruebas y la forma de anotar lo que anuncia NVDA en el informe.

- **Qué cambié y por qué:** hice yo las pruebas y pasé las herramientas, y solo anoté en el informe lo que vi en ellas.



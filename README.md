# Memento

## Descripción:

Memento es una aplicación web diseñada para ayudar a las personas a organizar sus tareas cotidianas, recordar cuándo deben realizarlas y llevar un seguimiento de su estado.

La aplicación permite centralizar las tareas en un mismo lugar, consultar cuáles están pendientes y cuáles se han completado, y programar recordatorios para reducir los olvidos en el día a día.

Memento nace de la necesidad de facilitar la organización de las responsabilidades cotidianas, desde tareas domésticas hasta otras actividades que requieren cumplir determinados horarios o rutinas.

## Objetivos del proyecto:

- Facilitar la creación y organización de tareas.
- Permitir programar fechas, horas y repeticiones.
- Ayudar a recordar las tareas mediante recordatorios.
- Permitir marcar las tareas como realizadas y consultar su estado.
- Ofrecer una interfaz clara, intuitiva y adaptable a dispositivos móviles y ordenadores.

## Tecnologías:

El proyecto está desarrollado con el stack MERN:

- **MongoDB:** base de datos.
- **Express.js:** framework para desarrollar la API del servidor.
- **React:** biblioteca para construir la interfaz de usuario.
- **Node.js:** entorno de ejecución del servidor.

Además, **Vite** para desarrollar y compilar la interfaz, **SCSS** para los estilos y **Mongoose** para trabajar con MongoDB desde Node.js. El control de versiones se lleva con Git y GitHub.

## Cómo arrancarlo:

Hace falta **Node.js 20.19 o posterior** (o 22.12 o posterior) y **MongoDB** (en el propio equipo, o una base de datos en la nube como MongoDB Atlas).

La primera vez, instala las dependencias:

```bash
npm install
```

**Para desarrollar** (los cambios se ven al momento):

```bash
npm run dev
```

Arranca a la vez el servidor Express y Vite. Abre **http://localhost:5173**.

**Para usarlo como en producción**:

```bash
npm run build
npm start
```

`npm run build` compila la aplicación React en `cliente/dist/` y `npm start` la sirve con Express. Abre **http://localhost:3000**.

- La interfaz está hecha con **React** (en `cliente/`) y el servidor con **Express** (en `servidor/`). Los estilos son los SCSS de `scss/`, que Vite compila solo.
- La guía de estilos con todos los componentes está en **/componentes.html** (también enlazada en el pie de la página de bienvenida).
- Por defecto se conecta al MongoDB del equipo (`mongodb://127.0.0.1:27017/memento`); para otro, pon `MONGODB_URI` en `.env`. Las colecciones se crean solas.
- Las claves de las notificaciones push se crean solas en `servidor/datos/` (no se suben al repositorio).
- Opciones (puerto, correo para el resumen diario, producción con HTTPS…): copia `.env.example` como `.env` y rellénalo.

## Despliegue:

Memento está preparado para publicarse gratis con tres servicios:

- **[Render](https://render.com)** (plan gratuito): ejecuta el servidor. El archivo [`render.yaml`](render.yaml) tiene toda la configuración: en Render, *New → Blueprint* y elegir este repositorio. Pide a mano las variables secretas: `MONGODB_URI`, `VAPID_PUBLICA` y `VAPID_PRIVADA`. Cada commit subido a GitHub se publica solo.
- **[MongoDB Atlas](https://www.mongodb.com/cloud/atlas)** (plan gratuito): la base de datos. Su dirección va en `MONGODB_URI`, con `/memento` al final para el nombre de la base de datos.
- **[cron-job.org](https://cron-job.org)**: el plan gratuito de Render duerme el servidor si nadie lo visita en 15 minutos, y dormido no enviaría los recordatorios. Por eso cron-job.org llama cada minuto a `POST /api/avisos/revisar` con la cabecera `Authorization: Bearer <AVISOS_CLAVE>` (la clave la genera Render). Así el servidor no se duerme y revisa los avisos.

Las notificaciones push necesitan HTTPS (Render lo da solo) y unas claves fijas (`npx web-push generate-vapid-keys`). En el iPhone y el iPad, además, Memento tiene que estar añadido a la pantalla de inicio.

## Estructura:

```
cliente/            Interfaz (React + Vite)
  index.html        Página de la aplicación React
  componentes.html  Guía de estilos
  public/           Imágenes, service worker de los avisos (sw.js)
  src/
    paginas/        Una por pantalla: Bienvenida, Iniciar sesión, Registro, Hoy,
                    Mis tareas, Nueva/Editar tarea, Perfil y Ajustes
    componentes/    Piezas compartidas: cabecera, menú, pie, ventanas, tabla...
    contextos/      Sesión, idioma y tareas, compartidos por toda la aplicación
    lib/            Peticiones a la API, avisos, sonido, validación, fechas...
    i18n/           Traducción al inglés
scss/               Estilos (ITCSS: settings, tools, generic, elements, objects,
                    components, utilities)
servidor/           API (Express), base de datos (Mongoose), avisos y correo
```

## Diseño:

La interfaz de Memento se diseñará teniendo en cuenta la facilidad de uso, la claridad de la información y la adaptación a diferentes tamaños de pantalla.

El proceso de diseño incluirá investigación de usuarios, definición del alcance del proyecto, creación de flujos de usuario, sitemap, wireframes y prototipos navegables.

## Documentación:

La documentación del proyecto incluirá los siguientes archivos:

- [`BRIEF.md`](BRIEF.md): definición del problema, alcance, personas, criterios de éxito y restricciones del proyecto.

- [`CHANGELOG.md`](CHANGELOG.md): registro de los cambios y del uso de herramientas de inteligencia artificial durante el desarrollo.

- [`ORBITA2.md`](ORBITA2.md): Mockup, variables, guía de estilo y componentes.

- [`ORBITA3.md`](ORBITA3.md): Maquetar para dar forma.

- [`ACCESIBILIDAD.md`](ACCESIBILIDAD.md): Auditar la accesibilidad.

## Estado del proyecto:

La primera versión de Memento está terminada y funciona de principio a fin:

- Registro en tres pasos, inicio y cierre de sesión (sesión guardada en una cookie segura).
- Tareas con fecha, hora, repetición y recordatorio: crear, editar, eliminar, marcar como realizadas y buscar.
- Página de hoy con el progreso del día y listado de todas las tareas.
- Recordatorios con notificaciones push (llegan aunque Memento esté cerrado) y resumen diario por correo opcional.
- Perfil con foto y Ajustes: notificaciones, sonido, vista por defecto, orden, cambiar nombre, correo y contraseña, y eliminar la cuenta.
- Modo claro y oscuro, español e inglés, y diseño adaptado al móvil.

Queda pendiente publicarla en internet (con la base de datos en MongoDB Atlas).

## Créditos y licencias:

De dónde sale cada imagen, fuente e icono que usa Memento, quién es su autor y con qué licencia se usa.

| Archivo | Origen | Autor | Licencia |
|---|---|---|---|
| `cliente/public/img/hero-tareas.png` y `vista-tareas.png` | Capturas de la propia aplicación | Pablo Sanz Aznar | Propias |
| `cliente/public/img/icono-192.png`, `icono-512.png` y `icono-apple.png` | Iconos de la aplicación, hechos para Memento con la M del logotipo | Pablo Sanz Aznar | Propios |
| `cliente/public/img/hero-fondo.webp` | [Cuaderno en espiral con lista de tareas manuscrita](https://unsplash.com/es/fotos/un-bloc-de-notas-con-un-boligrafo-encima-pcpsVsyFp_s) (Unsplash) | [Thomas Bormans](https://unsplash.com/es/@thomasbormans) | [Licencia de Unsplash](https://unsplash.com/es/licencia) |
| `cliente/public/img/llamada-fondo.webp` | [Marca de verificación roja en una caja](https://www.pexels.com/es-es/foto/cajas-rotulador-eleccion-cheque-8850721/) (Pexels) | [Tara Winstead](https://www.pexels.com/es-es/@tara-winstead/) | [Licencia de Pexels](https://www.pexels.com/es-es/license/) |
| `cliente/public/img/login-fondo.webp` | [Un gradiente de color azul](https://www.pexels.com/es-es/foto/ligero-azul-colorido-de-colores-7135020/) (Pexels) | [Codioful (antes Gradienta)](https://www.pexels.com/es-es/@codioful/) | [Licencia de Pexels](https://www.pexels.com/es-es/license/) |
| `cliente/public/img/registro-fondo.webp` | [Degradado azul a blanco](https://www.pexels.com/es-es/foto/ligero-arte-creativo-azul-7130505/) (Pexels) | [Codioful (antes Gradienta)](https://www.pexels.com/es-es/@codioful/) | [Licencia de Pexels](https://www.pexels.com/es-es/license/) |
| Fuentes Inter y Space Mono | [Google Fonts](https://fonts.google.com/) | Rasmus Andersson (Inter) y Colophon Foundry (Space Mono) | [SIL Open Font License 1.1](https://openfontlicense.org/) |
| Iconos | [Lucide](https://lucide.dev/) | Colaboradores de Lucide | [ISC](https://lucide.dev/license) |
| Logotipos de X, GitHub y LinkedIn del pie | Trazados de [Simple Icons](https://simpleicons.org/) | Colaboradores de Simple Icons | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/); las marcas pertenecen a sus empresas |

Las fotos de Unsplash y Pexels se pueden usar gratis y modificar sin pedir permiso; se citan aquí igualmente. Ninguna imagen se ha generado con inteligencia artificial.

## Autor:

Realizado por Pablo Sanz Aznar - Proyecto desarrollado como parte del Ciclo Formativo de Grado Superior de Desarrollo de Aplicaciones Web (DAW).
// Idioma de Memento: español (el de las páginas) o inglés (el que se elige
// en Ajustes > Cambiar idioma, guardado en "memento-ajustes").
//
// Las páginas están escritas en español. Si el idioma es el inglés, este
// script traduce con el diccionario de abajo:
// - Los textos y los atributos que se leen (placeholder, aria-label, title,
//   alt y data-tooltip) de toda la página.
// - Todo lo que los demás scripts añadan después (ventanas, avisos, tooltips,
//   mensajes de error...): un MutationObserver lo traduce en cuanto aparece.
// Los mensajes que no están en la página (los avisos de los campos con
// setCustomValidity y las notificaciones) los traducen sus scripts con
// window.MementoIdioma.t().
//
// Va el primero en el <head> y sin defer, para traducir mientras la página se
// carga. Mientras tanto la página no se ve (data-traduciendo), para que no se
// vea un momento en español.
(function () {
    const raiz = document.documentElement;

    function idiomaGuardado() {
        try {
            const ajustes = JSON.parse(localStorage.getItem('memento-ajustes')) || {};
            return ajustes.idioma === 'en' ? 'en' : 'es';
        } catch (error) {
            return 'es';
        }
    }

    const idioma = idiomaGuardado();

    // Español → inglés. Las claves son el texto tal cual (con los espacios
    // seguidos convertidos en uno). {0} y {1} se rellenan con formato().
    const EN = {
        // --- Cabecera, menú y pie ---
        'Opciones de usuario': 'User options',
        'Cambiar a modo oscuro': 'Switch to dark mode',
        'Cambiar a modo claro': 'Switch to light mode',
        'Abrir menú': 'Open menu',
        'Menú principal': 'Main menu',
        'Hoy': 'Today',
        'Mis tareas': 'My tasks',
        'Perfil': 'Profile',
        'Ajustes': 'Settings',
        'Cerrar sesión': 'Log out',
        'Volver': 'Go back',
        '¿Seguro que quieres cerrar la sesión?': 'Are you sure you want to log out?',
        'Tus tareas y tus ajustes se quedan guardados. Para volver a entrar tendrás que iniciar sesión con tu nombre de usuario y tu contraseña.': 'Your tasks and settings stay saved. To get back in, you’ll need to log in with your username and password.',
        'Acceso': 'Access',
        'Organiza tus tareas y recibe recordatorios en un solo lugar.': 'Organize your tasks and get reminders in one place.',
        'Secciones de la aplicación': 'App sections',
        'Secciones': 'Sections',
        'Nueva tarea': 'New task',
        'Información legal': 'Legal information',
        'Política de privacidad': 'Privacy policy',
        'Términos de servicio': 'Terms of service',
        'Configuración de cookies': 'Cookie settings',
        '© 2026. Todos los derechos reservados': '© 2026. All rights reserved',
        'Guía de estilos': 'Style guide',
        'Redes sociales': 'Social media',
        'X (se abre en una pestaña nueva)': 'X (opens in a new tab)',
        'GitHub (se abre en una pestaña nueva)': 'GitHub (opens in a new tab)',
        'LinkedIn (se abre en una pestaña nueva)': 'LinkedIn (opens in a new tab)',
        'Enlaces de información': 'Information links',
        'Enlaces': 'Links',
        'Sobre nosotros': 'About us',
        'Características': 'Features',
        'Cómo funciona': 'How it works',
        'Contacto': 'Contact',
        'Sonido de los recordatorios': 'Reminder sound',
        'Sonido de los recordatorios: activado': 'Reminder sound: on',
        'Sonido de los recordatorios: desactivado': 'Reminder sound: off',
        'Recordatorios desactivados: actívalos en Ajustes': 'Reminders are off: turn them on in Settings',
        'Recordatorios desactivados: actívalos en Ajustes para recibir avisos': 'Reminders are off: turn them on in Settings to get alerts',
        'Se abre en una ventana': 'Opens in a window',
        'Ir a la página de bienvenida': 'Go to the welcome page',
        'Cerrar': 'Close',

        // --- Títulos de las pestañas ---
        'Página de bienvenida de Memento': 'Memento welcome page',
        'Página principal de Memento': 'Memento home page',
        'Página de la sección Mis tareas.': 'My tasks page.',
        'Nueva tarea - Memento': 'New task - Memento',
        'Página para editar una tarea.': 'Edit task page.',
        'Página de perfil.': 'Profile page.',
        'Página de ajustes.': 'Settings page.',
        'Inicia sesión · Memento': 'Log in · Memento',
        'Crea tu cuenta · Memento': 'Create your account · Memento',

        // --- Bienvenida ---
        'Crear cuenta': 'Create account',
        'Iniciar sesión': 'Log in',
        'Organiza tus tareas. No vuelvas a olvidarlas.': 'Organize your tasks. Never forget them again.',
        'Gestiona tus tareas, recibe recordatorios y lleva un seguimiento de lo que tienes que hacer. Memento te ayuda a recordar lo importante.': 'Manage your tasks, get reminders and keep track of what you need to do. Memento helps you remember what matters.',
        'Ejemplo de la lista de tareas de hoy en Memento: dos tareas realizadas y una pendiente': 'Example of today’s task list in Memento: two tasks done and one pending',
        '¿Cómo funciona?': 'How does it work?',
        'Tres pasos para no olvidar nada importante.': 'Three steps so you never forget anything important.',
        'Crea tus tareas': 'Create your tasks',
        'Indica qué tienes que hacer y cuándo. Añade la tarea y Memento la guarda.': 'Say what you need to do and when. Add the task and Memento saves it.',
        'Recibe recordatorios': 'Get reminders',
        'Memento te avisa cuando se acerca el momento de realizar cada tarea.': 'Memento lets you know when it’s almost time for each task.',
        'Haz seguimiento': 'Keep track',
        'Marca las tareas como realizadas y consulta su estado en cualquier momento.': 'Mark tasks as done and check their status at any time.',
        'Así se ven tus tareas en Memento': 'This is how your tasks look in Memento',
        'Una vista clara de lo que tienes que hacer y de lo que ya has hecho.': 'A clear view of what you need to do and what you’ve already done.',
        'Tabla de tareas de hoy con estado, hora, nombre de la tarea y acción': 'Table of today’s tasks with status, time, task name and action',
        'Empieza a organizar tus tareas': 'Start organizing your tasks',
        'Crea tu cuenta y deja de depender de la memoria. Memento se encarga de recordarte lo importante.': 'Create your account and stop relying on your memory. Memento takes care of reminding you what matters.',

        // --- Inicio de sesión ---
        'Cerrar y volver a la página de bienvenida': 'Close and go back to the welcome page',
        'Inicia sesión en tu cuenta': 'Log in to your account',
        'Datos de acceso': 'Login details',
        'Nombre de usuario': 'Username',
        'Contraseña': 'Password',
        '¿No tienes cuenta?': 'Don’t have an account?',
        'No hay ninguna cuenta en este navegador. Crea una cuenta para empezar.': 'There is no account in this browser. Create an account to get started.',
        'El nombre de usuario o la contraseña son incorrectos.': 'The username or password is incorrect.',

        // --- Registro ---
        'Volver al paso anterior': 'Go back to the previous step',
        'Pasos del registro': 'Sign-up steps',
        'Paso 1: correo electrónico': 'Step 1: email',
        'Paso 2: país y fecha de nacimiento': 'Step 2: country and date of birth',
        'Paso 3: nombre de usuario y contraseña': 'Step 3: username and password',
        'Introduce el correo electrónico que usarás para tu cuenta': 'Enter the email you’ll use for your account',
        'Correo electrónico': 'Email',
        'Confirmación de correo electrónico': 'Confirm email',
        'No uses un correo al que puedas perder el acceso, como uno del trabajo o de clase.': 'Don’t use an email you could lose access to, such as a work or school one.',
        'Podrás cambiarlo más adelante en Ajustes.': 'You can change it later in Settings.',
        'Continuar': 'Continue',
        'Introduce tu país o región y tu fecha de nacimiento': 'Enter your country or region and your date of birth',
        'Estos datos aparecerán en tu perfil.': 'This information will appear on your profile.',
        'País o región': 'Country or region',
        'Fecha de nacimiento': 'Date of birth',
        'Día': 'Day',
        'Mes': 'Month',
        'Año': 'Year',
        'Enero': 'January',
        'Febrero': 'February',
        'Marzo': 'March',
        'Abril': 'April',
        'Mayo': 'May',
        'Junio': 'June',
        'Julio': 'July',
        'Agosto': 'August',
        'Septiembre': 'September',
        'Octubre': 'October',
        'Noviembre': 'November',
        'Diciembre': 'December',
        'Elige tu nombre de usuario y tu contraseña': 'Choose your username and password',
        'Solo letras, números, guiones bajos y puntos. Máximo 24 caracteres.': 'Only letters, numbers, underscores and dots. 24 characters max.',
        'Mostrar contraseña': 'Show password',
        'Ocultar contraseña': 'Hide password',
        'Requisitos de la contraseña': 'Password requirements',
        'De 8 a 50 caracteres': '8 to 50 characters',
        'Un número': 'A number',
        'Una letra mayúscula': 'An uppercase letter',
        'Un carácter especial (!, &, %…)': 'A special character (!, &, %…)',
        'Una letra minúscula': 'A lowercase letter',
        '(cumplido)': '(met)',
        '(pendiente)': '(missing)',
        '¿Ya tienes cuenta?': 'Already have an account?',
        'Escribe un correo completo, como nombre@gmail.com.': 'Enter a complete email, like name@gmail.com.',
        'Los correos electrónicos no coinciden.': 'The emails don’t match.',
        'Esa fecha no existe: {0} no tiene {1} días.': 'That date doesn’t exist: {0} doesn’t have {1} days.',
        'La fecha de nacimiento no puede ser futura.': 'The date of birth can’t be in the future.',
        'Solo se pueden usar letras, números, guiones bajos (_) y puntos (.).': 'Only letters, numbers, underscores (_) and dots (.) are allowed.',
        'A la contraseña le falta: {0}.': 'Your password needs: {0}.',

        // --- Hoy (página principal) ---
        'Saludos ¿Qué tal tu día?': 'Hello! How’s your day going?',
        'Martes, 24 de noviembre de 2026': 'Tuesday, 24 November 2026',
        'Progreso del día': 'Today’s progress',
        'Tareas completadas hoy': 'Tasks completed today',
        '2 de 3': '2 of 3',
        'Un paso más para completar tu día.': 'One more step to complete your day.',
        'No tienes tareas para hoy.': 'You have no tasks for today.',
        '¡Has completado todas las tareas de hoy!': 'You’ve completed all of today’s tasks!',
        'Empieza por tu primera tarea del día.': 'Start with your first task of the day.',
        'Te quedan {0} tareas para completar tu día.': 'You have {0} tasks left to complete your day.',
        'Tareas de hoy ({0})': 'Today’s tasks ({0})',
        'Hola, {0}. ¿Qué tal tu día?': 'Hi, {0}. How’s your day going?',
        'Hola. ¿Qué tal tu día?': 'Hi. How’s your day going?',
        'Todas tus tareas': 'All your tasks',
        'Todas tus tareas ({0})': 'All your tasks ({0})',
        'Marcar {0} como realizada': 'Mark {0} as done',
        'Editar {0}': 'Edit {0}',
        'No tienes tareas para hoy. Crea una con «Nueva tarea».': 'You have no tasks for today. Create one with “New task”.',
        'Todavía no tienes tareas. Crea la primera con «Nueva tarea».': 'You don’t have any tasks yet. Create the first one with “New task”.',
        'Todas tus tareas están completadas y ocultas. Puedes mostrarlas en Ajustes.': 'All your tasks are done and hidden. You can show them in Settings.',
        'Páginas de tareas': 'Task pages',
        'Anterior': 'Previous',
        'Siguiente': 'Next',
        'Página {0} de {1}': 'Page {0} of {1}',
        'Página 1 de 1': 'Page 1 of 1',
        'Mañana: {0} a las {1}.': 'Tomorrow: {0} at {1}.',
        'Escribe el nombre de la tarea.': 'Type the task name.',
        'Esta tarea no existe o se ha eliminado.': 'This task doesn’t exist or has been deleted.',
        'Volver a Mis tareas': 'Back to My tasks',
        'Se eliminará la tarea. Esta acción no se puede deshacer.': 'The task will be deleted. This can’t be undone.',
        'Se eliminará la tarea «{0}». Esta acción no se puede deshacer.': 'The task “{0}” will be deleted. This can’t be undone.',
        'Guardado. Recibirás un aviso de cada tarea pendiente según el recordatorio que elijas en ella, mientras tengas Memento abierto.': 'Saved. You’ll get an alert for each pending task according to the reminder you choose for it, while Memento is open.',
        '{0} de {1}': '{0} of {1}',
        'Tareas de hoy (3)': 'Today’s tasks (3)',
        'Tareas de hoy': 'Today’s tasks',
        'Estado': 'Status',
        'Hora': 'Time',
        'Tarea': 'Task',
        'Acción': 'Action',
        'Sacar al perro': 'Walk the dog',
        'Comprar el pan': 'Buy bread',
        'Partido de padel': 'Padel match',
        'Marcar Sacar al perro como realizada': 'Mark Walk the dog as done',
        'Marcar Comprar el pan como realizada': 'Mark Buy bread as done',
        'Marcar Partido de padel como realizada': 'Mark Padel match as done',
        'Realizada': 'Done',
        'Pendiente': 'Pending',
        'Ver tarea': 'View task',
        '{0} a las {1}.': '{0} at {1}.',

        // --- Mis tareas ---
        'Aquí puedes ver y gestionar todas tus tareas.': 'Here you can see and manage all your tasks.',
        'Tareas': 'Tasks',
        'Hecha': 'Done',
        'Fecha': 'Date',
        'Editar': 'Edit',
        'Editar Sacar al perro': 'Edit Walk the dog',
        'Editar Comprar el pan': 'Edit Buy bread',
        'Editar Partido de padel': 'Edit Padel match',
        'Buscar tarea': 'Search task',
        'Buscar tarea...': 'Search task...',
        'Tareas por página:': 'Tasks per page:',
        'No hay ninguna tarea que coincida con «{0}».': 'No task matches “{0}”.',

        // --- Nueva tarea y Editar tarea ---
        'Rellena los datos de la tarea para añadirla a tu lista.': 'Fill in the task details to add it to your list.',
        'Aquí puedes hacer cualquier cambio a la tarea seleccionada.': 'Here you can make any change to the selected task.',
        'Atrás': 'Back',
        'Cancelar': 'Cancel',
        'Cancelar y volver': 'Cancel and go back',
        'Nombre de la tarea': 'Task name',
        'Escribe el nombre de la tarea': 'Type the task name',
        'Descripción (Opcional)': 'Description (optional)',
        'Agrega detalles o notas adicionales': 'Add details or extra notes',
        'Indica qué tienes que hacer y cuándo.': 'Say what you need to do and when.',
        'Recordatorio': 'Reminder',
        'Sin recordatorio': 'No reminder',
        'A la hora de la tarea': 'At the time of the task',
        '15 minutos antes': '15 minutes before',
        '1 hora antes': '1 hour before',
        '1 día antes': '1 day before',
        'Memento te avisa antes de cada tarea.': 'Memento reminds you before each task.',
        'Repetición': 'Repeat',
        'Sin repetición': 'Doesn’t repeat',
        'Cada día': 'Every day',
        'Cada semana': 'Every week',
        'Cada mes': 'Every month',
        'Crear tarea': 'Create task',
        'Guardar cambios': 'Save changes',
        'Eliminar tarea': 'Delete task',
        'Editar esta tarea': 'Edit this task',

        // --- Perfil ---
        'Aquí puedes ver tu información personal y cambiar tu foto.': 'Here you can see your personal information and change your photo.',
        'Datos personales': 'Personal details',
        'Cambiar foto': 'Change photo',
        'Quitar foto': 'Remove photo',
        'Tu foto de perfil': 'Your profile photo',
        'Foto de perfil': 'Profile photo',
        'Sin indicar': 'Not set',
        'Información de la cuenta': 'Account information',
        'Fecha de registro': 'Sign-up date',
        'Idioma': 'Language',
        'Zona horaria': 'Time zone',
        'Sin datos': 'No data',

        // --- Ajustes ---
        'Configura y personaliza tu experiencia. Los cambios se guardan solos.': 'Set up and customize your experience. Changes are saved automatically.',
        'Notificaciones': 'Notifications',
        'Recordatorios de tareas': 'Task reminders',
        'Recibe un aviso cuando se acerca la hora de una tarea.': 'Get an alert when it’s almost time for a task.',
        'Suena con cada recordatorio. También puedes cambiarlo con la campana de arriba.': 'Plays with every reminder. You can also change it with the bell at the top.',
        'Notificaciones por email': 'Email notifications',
        'Recibe un resumen de tus tareas por email.': 'Get a summary of your tasks by email.',
        'Preferencias de tareas': 'Task preferences',
        'Vista por defecto': 'Default view',
        'Elige qué vista mostrar al iniciar sesión.': 'Choose which view to show when you log in.',
        'Orden de tareas': 'Task order',
        'Elige cómo se ordenan las tareas en los listados.': 'Choose how tasks are sorted in lists.',
        'Por fecha y hora': 'By date and time',
        'Por nombre': 'By name',
        'Por estado': 'By status',
        'Mostrar tareas completadas': 'Show completed tasks',
        'Muestra las tareas realizadas en los listados.': 'Show tasks that are done in lists.',
        'Cuenta': 'Account',
        'Cambiar nombre de usuario': 'Change username',
        'Actualiza tu nombre en la app.': 'Update your name in the app.',
        'Cambiar': 'Change',
        'Cambiar correo electrónico': 'Change email',
        'Actualiza tu email.': 'Update your email.',
        'Cambiar contraseña': 'Change password',
        'Actualiza tu contraseña de acceso.': 'Update your login password.',
        'Cambiar idioma': 'Change language',
        'Cambia el idioma de la app.': 'Change the app language.',
        'Eliminar cuenta': 'Delete account',
        'Elimina tu cuenta junto a todos tus datos.': 'Delete your account along with all your data.',
        'Guardado.': 'Saved.',
        'Guardado. Los correos se enviarán cuando Memento tenga servidor; por ahora no se envía ninguno.': 'Saved. Emails will be sent once Memento has a server; for now none are sent.',
        'Guardado. Así suena cada recordatorio.': 'Saved. This is how every reminder sounds.',
        'Guardado. Los recordatorios llegarán sin sonido.': 'Saved. Reminders will arrive without sound.',
        'Activa los recordatorios para poder usar el sonido.': 'Turn on reminders to use the sound.',
        'Este navegador no permite mostrar avisos, así que no se pueden activar los recordatorios.': 'This browser can’t show alerts, so reminders can’t be turned on.',
        'Guardado. Recibirás un aviso 10 minutos antes de cada tarea pendiente, mientras tengas Memento abierto.': 'Saved. You’ll get an alert 10 minutes before each pending task, while Memento is open.',
        'No se han activado: el navegador no tiene permiso para mostrar avisos. Puedes darlo en la configuración del sitio.': 'Not turned on: the browser doesn’t have permission to show alerts. You can allow it in the site settings.',
        'Guardar': 'Save',
        'Nuevo nombre de usuario': 'New username',
        'Nombre de usuario guardado.': 'Username saved.',
        'Nuevo correo electrónico': 'New email',
        'Un correo completo, como nombre@gmail.com': 'A complete email, like name@gmail.com',
        'Correo electrónico guardado.': 'Email saved.',
        'Para continuar, introduce tu contraseña actual.': 'To continue, enter your current password.',
        'Contraseña actual': 'Current password',
        'No hay ninguna contraseña guardada en este navegador. Crea una cuenta para poder cambiarla.': 'There is no password saved in this browser. Create an account to be able to change it.',
        'La contraseña es incorrecta.': 'The password is incorrect.',
        'Nueva contraseña': 'New password',
        'De 8 a 50 caracteres, con una mayúscula, una minúscula, un número y un carácter especial.': '8 to 50 characters, with an uppercase letter, a lowercase letter, a number and a special character.',
        'Confirma la nueva contraseña': 'Confirm the new password',
        'Guardar contraseña': 'Save password',
        'Contraseña actualizada.': 'Password updated.',
        'Las contraseñas no coinciden.': 'The passwords don’t match.',
        'Se borrarán tus datos guardados en este navegador: nombre, correo, contraseña, foto de perfil y ajustes. Esta acción no se puede deshacer.': 'Your data saved in this browser will be deleted: name, email, password, profile photo and settings. This can’t be undone.',

        // --- Ventanas del pie ---
        'Quiénes somos': 'Who we are',
        'Memento es una aplicación web para organizar las tareas del día a día y no olvidar ninguna.': 'Memento is a web app to organize your everyday tasks and never forget any of them.',
        'Nuestro objetivo': 'Our goal',
        'Queremos que recordar lo importante no dependa de tu memoria: tú apuntas la tarea y Memento se encarga del resto.': 'We want remembering what matters not to depend on your memory: you write the task down and Memento takes care of the rest.',
        'Para quién es': 'Who it’s for',
        'Para cualquier persona que quiera llevar un orden sencillo de lo que tiene que hacer, sin aplicaciones complicadas.': 'For anyone who wants a simple way to keep track of what they need to do, without complicated apps.',
        'Crea, edita y elimina tareas indicando qué tienes que hacer y cuándo.': 'Create, edit and delete tasks, saying what you need to do and when.',
        'Recordatorios': 'Reminders',
        'Recibe un aviso cuando se acerca el momento de realizar cada tarea.': 'Get an alert when it’s almost time for each task.',
        'Seguimiento': 'Tracking',
        'Marca tus tareas como realizadas y consulta en cualquier momento cuáles tienes pendientes.': 'Mark your tasks as done and check which ones are pending at any time.',
        'Modo oscuro': 'Dark mode',
        'Cambia entre modo claro y oscuro con el botón de la luna. Memento recuerda tu elección.': 'Switch between light and dark mode with the moon button. Memento remembers your choice.',
        '1. Crea tus tareas': '1. Create your tasks',
        '2. Recibe recordatorios': '2. Get reminders',
        '3. Haz seguimiento': '3. Keep track',
        'Escríbenos a contactomemento@gmail.com y te responderemos lo antes posible.': 'Write to us at contactomemento@gmail.com and we’ll get back to you as soon as possible.',
        'También puedes encontrarnos en X, GitHub y LinkedIn desde los enlaces del pie de página.': 'You can also find us on X, GitHub and LinkedIn through the links in the footer.',
        'Sugerencias': 'Suggestions',
        '¿Echas algo en falta? Cuéntanoslo: tus ideas nos ayudan a mejorar Memento.': 'Missing something? Let us know: your ideas help us improve Memento.',
        'Qué datos guardamos': 'What data we keep',
        'Tu nombre de usuario, tu correo electrónico y las tareas que creas.': 'Your username, your email and the tasks you create.',
        'Para qué los usamos': 'What we use it for',
        'Solo para que puedas usar Memento: mostrarte tus tareas y enviarte los recordatorios. No los compartimos con nadie.': 'Only so you can use Memento: to show you your tasks and send you reminders. We don’t share it with anyone.',
        'Datos en tu navegador': 'Data in your browser',
        'Tu foto de perfil y el modo claro u oscuro se guardan solo en tu navegador. Puedes borrarlos desde la configuración del navegador.': 'Your profile photo and light or dark mode are saved only in your browser. You can delete them from your browser settings.',
        'Tus derechos': 'Your rights',
        'Puedes consultar, corregir o eliminar tus datos cuando quieras desde tu perfil o escribiéndonos.': 'You can view, correct or delete your data whenever you want from your profile or by writing to us.',
        'Uso del servicio': 'Use of the service',
        'Memento es para uso personal. Te pedimos que no lo uses para nada ilegal ni que perjudique a otras personas.': 'Memento is for personal use. Please don’t use it for anything illegal or harmful to others.',
        'Tu cuenta': 'Your account',
        'Eres responsable de mantener tu contraseña en secreto y de lo que se haga con tu cuenta.': 'You are responsible for keeping your password secret and for what is done with your account.',
        'Cambios': 'Changes',
        'Podemos actualizar estos términos. Si hay cambios importantes, te avisaremos antes de que entren en vigor.': 'We may update these terms. If there are important changes, we’ll let you know before they take effect.',
        'Sin cookies de seguimiento': 'No tracking cookies',
        'Memento no usa cookies de publicidad ni de seguimiento.': 'Memento doesn’t use advertising or tracking cookies.',
        'Qué guardamos': 'What we keep',
        'Solo guardamos en tu navegador tus preferencias: el modo claro u oscuro y tu foto de perfil.': 'We only keep your preferences in your browser: light or dark mode and your profile photo.',
        'Cómo borrarlo': 'How to delete it',
        'Tu nombre de usuario, tu correo electrónico, tu país, tu fecha de nacimiento, tu foto de perfil, tus ajustes y las tareas que creas. Tu contraseña nunca se guarda: solo una huella cifrada para comprobarla.': 'Your username, email, country, date of birth, profile photo, settings and the tasks you create. Your password is never stored: only an encrypted fingerprint to check it.',
        'El modo claro u oscuro se guarda solo en tu navegador. Además, se guarda una copia de tus datos para que Memento cargue más rápido; se borra al cerrar sesión.': 'Light or dark mode is saved only in your browser. A copy of your data is also kept there so Memento loads faster; it’s deleted when you log out.',
        'Cookie de sesión': 'Session cookie',
        'Usamos una sola cookie, necesaria para mantener tu sesión iniciada. Se borra al cerrar sesión y no se puede leer desde otras webs.': 'We use a single cookie, needed to keep you logged in. It’s deleted when you log out and can’t be read by other websites.',
        'Puedes borrar la cookie y los datos del navegador en cualquier momento desde su configuración. Si lo haces, tendrás que volver a iniciar sesión.': 'You can delete the cookie and the browser data at any time from its settings. If you do, you’ll need to log in again.',

        // --- Mensajes del servidor y de la conexión ---
        'No se puede conectar con el servidor. Comprueba tu conexión y vuelve a probar.': 'Can’t connect to the server. Check your connection and try again.',
        'Algo ha fallado en el servidor. Vuelve a probar.': 'Something went wrong on the server. Please try again.',
        'Tienes que iniciar sesión.': 'You need to log in.',
        'Demasiados intentos. Espera unos minutos y vuelve a probar.': 'Too many attempts. Wait a few minutes and try again.',
        'Ya hay una cuenta con ese correo electrónico.': 'There’s already an account with that email.',
        'Ese nombre de usuario ya está en uso.': 'That username is already taken.',
        'El nombre de usuario solo puede tener letras, números, guiones bajos y puntos, y como mucho 24 caracteres.': 'The username can only have letters, numbers, underscores and dots, and 24 characters max.',
        'La contraseña tiene que tener de 8 a 50 caracteres, una mayúscula, una minúscula, un número y un carácter especial.': 'The password must have 8 to 50 characters, an uppercase letter, a lowercase letter, a number and a special character.',
        'Elige un país o región.': 'Choose a country or region.',
        'Esa fecha de nacimiento no existe.': 'That date of birth doesn’t exist.',
        'El nombre de la tarea tiene que tener entre 1 y 80 caracteres.': 'The task name must be between 1 and 80 characters.',
        'La descripción puede tener como mucho 500 caracteres.': 'The description can be 500 characters max.',
        'Elige una fecha válida.': 'Choose a valid date.',
        'Elige una hora válida.': 'Choose a valid time.',
        'La foto tiene que ser una imagen.': 'The photo must be an image.',
        'La foto es demasiado grande.': 'The photo is too large.',
        'Guardado. Recibirás cada mañana un correo con tus tareas del día.': 'Saved. Every morning you’ll get an email with your tasks for the day.',
        'Guardado. Este servidor todavía no tiene correo configurado, así que por ahora no se envía ninguno.': 'Saved. This server doesn’t have email set up yet, so no emails are sent for now.',
        'Guardado. Recibirás un aviso de cada tarea pendiente según el recordatorio que elijas en ella, aunque tengas Memento cerrado.': 'Saved. You’ll get an alert for each pending task according to the reminder you choose for it, even with Memento closed.',
        'Se borrarán tu cuenta y todos tus datos: tareas, perfil, foto y ajustes. Esta acción no se puede deshacer.': 'Your account and all your data will be deleted: tasks, profile, photo and settings. This can’t be undone.',
        'Puedes eliminar estos datos en cualquier momento desde la configuración de tu navegador.': 'You can delete this data at any time from your browser settings.'
    };

    function normalizar(texto) {
        return texto.replace(/\s+/g, ' ').trim();
    }

    // Traduce un texto si el idioma es el inglés y está en el diccionario.
    function t(texto) {
        if (idioma !== 'en') {
            return texto;
        }
        const traduccion = EN[normalizar(texto)];
        return traduccion === undefined ? texto : traduccion;
    }

    // Texto con huecos: formato('{0} a las {1}.', ['Sacar al perro', '10:00']).
    function formato(plantilla, valores) {
        return t(plantilla).replace(/\{(\d)\}/g, function (hueco, i) {
            return valores[Number(i)];
        });
    }

    window.MementoIdioma = {
        idioma: idioma,
        // Para fechas y nombres de países (Intl).
        locale: idioma === 'en' ? 'en-GB' : 'es-ES',
        t: t,
        formato: formato
    };

    if (idioma !== 'en') {
        return;
    }

    // --- Traducir la página -------------------------------------------------

    const ATRIBUTOS = ['placeholder', 'aria-label', 'title', 'alt', 'data-tooltip'];

    raiz.lang = 'en';

    function traducirTexto(nodo) {
        const padre = nodo.parentElement;
        if (!padre || padre.closest('script, style, [translate="no"]')) {
            return;
        }
        const original = nodo.nodeValue;
        const clave = normalizar(original);
        // Si no hay traducción o es igual ("Legal"), no se toca: reescribirlo
        // avisaría otra vez al MutationObserver y no pararía nunca.
        if (!clave || EN[clave] === undefined || EN[clave] === clave) {
            return;
        }
        // Se conservan los espacios de alrededor ("¿Ya tienes cuenta? " + enlace).
        const inicio = original.match(/^\s*/)[0];
        const fin = original.match(/\s*$/)[0];
        nodo.nodeValue = inicio + EN[clave] + fin;
    }

    function traducirAtributos(elemento) {
        ATRIBUTOS.forEach(function (atributo) {
            const valor = elemento.getAttribute(atributo);
            if (!valor) {
                return;
            }
            const traduccion = EN[normalizar(valor)];
            if (traduccion !== undefined && traduccion !== normalizar(valor)) {
                elemento.setAttribute(atributo, traduccion);
            }
        });
    }

    function traducir(nodo) {
        if (nodo.nodeType === Node.TEXT_NODE) {
            traducirTexto(nodo);
            return;
        }
        if (nodo.nodeType !== Node.ELEMENT_NODE) {
            return;
        }
        traducirAtributos(nodo);
        nodo.querySelectorAll('*').forEach(traducirAtributos);
        const recorrido = document.createTreeWalker(nodo, NodeFilter.SHOW_TEXT);
        while (recorrido.nextNode()) {
            traducirTexto(recorrido.currentNode);
        }
    }

    // Todo lo que se añada o cambie a partir de ahora (también mientras se
    // carga la página) se traduce. Lo ya traducido está en inglés y no está en
    // el diccionario, así que no se vuelve a tocar.
    new MutationObserver(function (cambios) {
        cambios.forEach(function (cambio) {
            if (cambio.type === 'childList') {
                cambio.addedNodes.forEach(traducir);
            } else if (cambio.type === 'characterData') {
                traducirTexto(cambio.target);
            } else if (cambio.type === 'attributes') {
                traducirAtributos(cambio.target);
            }
        });
    }).observe(raiz, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ATRIBUTOS
    });

    // Mientras se carga, la página no se ve; al terminar, una pasada completa
    // por si acaso y se muestra.
    raiz.dataset.traduciendo = '';
    document.addEventListener('DOMContentLoaded', function () {
        try {
            traducir(document.documentElement);
        } finally {
            delete raiz.dataset.traduciendo;
        }
    });
})();

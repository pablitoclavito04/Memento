// Textos de las ventanas de información del pie ("Sobre nosotros",
// "Política de privacidad"...). Cada una tiene un título y varios apartados
// [subtítulo, texto]. Se escriben en español y se traducen con t().
const CONTENIDOS = {
    'sobre-nosotros': {
        titulo: 'Sobre nosotros',
        apartados: [
            ['Quiénes somos', 'Memento es una aplicación web para organizar las tareas del día a día y no olvidar ninguna.'],
            ['Nuestro objetivo', 'Queremos que recordar lo importante no dependa de tu memoria: tú apuntas la tarea y Memento se encarga del resto.'],
            ['Para quién es', 'Para cualquier persona que quiera llevar un orden sencillo de lo que tiene que hacer, sin aplicaciones complicadas.']
        ]
    },
    'caracteristicas': {
        titulo: 'Características',
        apartados: [
            ['Tareas', 'Crea, edita y elimina tareas indicando qué tienes que hacer y cuándo.'],
            ['Recordatorios', 'Recibe un aviso cuando se acerca el momento de realizar cada tarea.'],
            ['Seguimiento', 'Marca tus tareas como realizadas y consulta en cualquier momento cuáles tienes pendientes.'],
            ['Modo oscuro', 'Cambia entre modo claro y oscuro con el botón de la luna. Memento recuerda tu elección.']
        ]
    },
    'como-funciona': {
        titulo: 'Cómo funciona',
        apartados: [
            ['1. Crea tus tareas', 'Indica qué tienes que hacer y cuándo. Añade la tarea y Memento la guarda.'],
            ['2. Recibe recordatorios', 'Memento te avisa cuando se acerca el momento de realizar cada tarea.'],
            ['3. Haz seguimiento', 'Marca las tareas como realizadas y consulta su estado en cualquier momento.']
        ]
    },
    'contacto': {
        titulo: 'Contacto',
        apartados: [
            ['Correo electrónico', 'Escríbenos a contactomemento@gmail.com y te responderemos lo antes posible.'],
            ['Redes sociales', 'También puedes encontrarnos en X, GitHub y LinkedIn desde los enlaces del pie de página.'],
            ['Sugerencias', '¿Echas algo en falta? Cuéntanoslo: tus ideas nos ayudan a mejorar Memento.']
        ]
    },
    'privacidad': {
        titulo: 'Política de privacidad',
        apartados: [
            ['Qué datos guardamos', 'Tu nombre de usuario, tu correo electrónico, tu país, tu fecha de nacimiento, tu foto de perfil, tus ajustes y las tareas que creas. Tu contraseña nunca se guarda: solo una huella cifrada para comprobarla.'],
            ['Para qué los usamos', 'Solo para que puedas usar Memento: mostrarte tus tareas y enviarte los recordatorios. No los compartimos con nadie.'],
            ['Datos en tu navegador', 'El modo claro u oscuro se guarda solo en tu navegador. Además, se guarda una copia de tus datos para que Memento cargue más rápido; se borra al cerrar sesión.'],
            ['Tus derechos', 'Puedes consultar, corregir o eliminar tus datos cuando quieras desde tu perfil o escribiéndonos.']
        ]
    },
    'terminos': {
        titulo: 'Términos de servicio',
        apartados: [
            ['Uso del servicio', 'Memento es para uso personal. Te pedimos que no lo uses para nada ilegal ni que perjudique a otras personas.'],
            ['Tu cuenta', 'Eres responsable de mantener tu contraseña en secreto y de lo que se haga con tu cuenta.'],
            ['Cambios', 'Podemos actualizar estos términos. Si hay cambios importantes, te avisaremos antes de que entren en vigor.']
        ]
    },
    'cookies': {
        titulo: 'Configuración de cookies',
        apartados: [
            ['Sin cookies de seguimiento', 'Memento no usa cookies de publicidad ni de seguimiento.'],
            ['Cookie de sesión', 'Usamos una sola cookie, necesaria para mantener tu sesión iniciada. Se borra al cerrar sesión y no se puede leer desde otras webs.'],
            ['Cómo borrarlo', 'Puedes borrar la cookie y los datos del navegador en cualquier momento desde su configuración. Si lo haces, tendrás que volver a iniciar sesión.']
        ]
    }
};

export default CONTENIDOS;

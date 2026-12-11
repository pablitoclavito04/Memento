// Ventanas de información del pie ("Sobre nosotros", "Política de privacidad"...).
// Los botones del pie llevan data-dialogo="clave"; al pulsarlos se abre un
// <dialog> modal con el contenido de CONTENIDOS[clave]. El contenido está aquí
// y no en cada página para no repetir los mismos textos en todas.
//
// Mientras la ventana está abierta, la página de detrás no se desliza (lo hace
// el CSS en components/_dialogo.scss). Se cierra con la X, con "Cerrar", con
// Escape o pulsando fuera de la ventana.
(function () {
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

    const creados = {};

    function crearDialogo(clave) {
        const contenido = CONTENIDOS[clave];
        const idTitulo = 'dialogo-' + clave + '-titulo';

        const dialogo = document.createElement('dialog');
        dialogo.className = 'dialogo';
        dialogo.setAttribute('aria-labelledby', idTitulo);

        const apartados = contenido.apartados.map(function (apartado) {
            return '<section class="dialogo__apartado stack stack--sm">' +
                '<h3>' + apartado[0] + '</h3>' +
                '<p class="u-texto-secundario">' + apartado[1] + '</p>' +
                '</section>';
        }).join('');

        // Los dos botones están en un <form method="dialog">: al pulsarlos, el
        // navegador cierra la ventana sin necesidad de más JavaScript.
        dialogo.innerHTML =
            '<form class="dialogo__contenido" method="dialog">' +
                '<header class="dialogo__cabecera">' +
                    '<h2 id="' + idTitulo + '">' + contenido.titulo + '</h2>' +
                    '<button class="boton-utilidad dialogo__cerrar" type="submit">' +
                        '<i class="icon-x" aria-hidden="true"></i><span class="u-visualmente-oculto">Cerrar</span>' +
                    '</button>' +
                '</header>' +
                '<div class="dialogo__cuerpo">' + apartados + '</div>' +
                '<footer class="dialogo__pie">' +
                    '<button class="boton" type="submit">Cerrar</button>' +
                '</footer>' +
            '</form>';

        // Pulsar fuera de la ventana (en el fondo oscuro) también la cierra.
        // El <dialog> no tiene relleno, así que un clic en él mismo y no en su
        // contenido solo puede ser en el fondo.
        dialogo.addEventListener('click', function (evento) {
            if (evento.target === dialogo) {
                dialogo.close();
            }
        });

        document.body.append(dialogo);
        return dialogo;
    }

    document.addEventListener('DOMContentLoaded', function () {
        document.querySelectorAll('[data-dialogo]').forEach(function (boton) {
            const clave = boton.dataset.dialogo;
            if (!CONTENIDOS[clave]) {
                return;
            }

            boton.addEventListener('click', function () {
                creados[clave] = creados[clave] || crearDialogo(clave);
                creados[clave].showModal();
            });
        });
    });
})();

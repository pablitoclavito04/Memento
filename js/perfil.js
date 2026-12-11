// Página de Perfil. Todo sale de tu cuenta (servidor, con una copia en el navegador):
// - Foto: "Cambiar foto" la recorta, la reduce y la guarda en la cuenta
//   (servidor); "Quitar foto" la borra. Sin foto, el cuadro muestra la inicial del nombre
//   (o el icono, si no hay nombre).
// - Datos personales: nombre y correo, solo para ver (se cambian en Ajustes).
// - Información de la cuenta: fecha de registro, país, fecha de nacimiento,
//   idioma elegido en Ajustes y la zona horaria del equipo.
(function () {
    const CLAVE = 'memento-foto-perfil';
    const LADO = 240; // px: el doble del cuadro (120px), para pantallas de alta densidad.
    const IDIOMAS = { es: 'Español', en: 'English' };

    const P = window.MementoPreferencias;
    // Traducción (js/idioma.js): si no está cargado, el texto se queda en español.
    const I = window.MementoIdioma || { idioma: 'es', locale: 'es-ES', t: function (texto) { return texto; }, formato: function (p, v) { return p.replace(/\{(\d)\}/g, function (h, i) { return v[Number(i)]; }); } };
    const campo = document.getElementById('foto');
    const avatar = document.querySelector('.tarjeta__avatar');
    const quitar = document.querySelector('[data-quitar-foto]');
    if (!campo || !avatar || !P) {
        return;
    }

    // --- Foto -------------------------------------------------------------

    function leerFoto() {
        try {
            return localStorage.getItem(CLAVE);
        } catch (error) {
            return null; // Sin acceso a localStorage: no hay foto.
        }
    }

    // Pinta el cuadro: la foto si la hay; si no, la inicial del nombre; y si
    // tampoco hay nombre, el icono de siempre.
    function pintarAvatar() {
        const foto = leerFoto();
        const nombre = P.leerUsuario().nombre;

        if (foto) {
            const imagen = document.createElement('img');
            imagen.src = foto;
            imagen.alt = 'Tu foto de perfil';
            avatar.replaceChildren(imagen);
        } else if (nombre) {
            const inicial = document.createElement('span');
            inicial.className = 'tarjeta__inicial';
            inicial.setAttribute('aria-hidden', 'true');
            inicial.textContent = nombre.charAt(0).toUpperCase();
            avatar.replaceChildren(inicial);
        } else {
            avatar.innerHTML = '<i class="icon-circle-user" aria-hidden="true"></i>';
        }

        if (quitar) {
            quitar.hidden = !foto;
        }
    }

    // Recorta la imagen a un cuadrado centrado y la reduce, para que quepa de
    // sobra en localStorage (tiene un límite de unos 5 MB).
    function reducir(imagen) {
        const lienzo = document.createElement('canvas');
        lienzo.width = LADO;
        lienzo.height = LADO;
        const lado = Math.min(imagen.naturalWidth, imagen.naturalHeight);
        const x = (imagen.naturalWidth - lado) / 2;
        const y = (imagen.naturalHeight - lado) / 2;
        lienzo.getContext('2d').drawImage(imagen, x, y, lado, lado, 0, 0, LADO, LADO);
        return lienzo.toDataURL('image/jpeg', 0.85);
    }

    campo.addEventListener('change', function () {
        const archivo = campo.files[0];
        if (!archivo || !archivo.type.startsWith('image/')) {
            return;
        }

        const urlTemporal = URL.createObjectURL(archivo);
        const imagen = new Image();
        imagen.onload = function () {
            const foto = reducir(imagen);
            URL.revokeObjectURL(urlTemporal);
            campo.value = ''; // Para poder volver a elegir la misma imagen.
            // Se guarda en la cuenta (servidor); si falla, se dice y no cambia.
            P.guardarFoto(foto).then(pintarAvatar, function (error) {
                avisar(error.message);
            });
        };
        imagen.src = urlTemporal;
    });

    if (quitar) {
        quitar.addEventListener('click', function () {
            P.quitarFoto().then(function () {
                pintarAvatar();
                campo.focus(); // El botón desaparece: el foco pasa a "Cambiar foto".
            }, function (error) {
                avisar(error.message);
            });
        });
    }

    function avisar(texto) {
        const estado = document.querySelector('[data-estado-perfil]');
        if (estado) {
            estado.textContent = texto;
        }
    }

    // --- Datos personales e información de la cuenta ------------------------

    // Escribe un dato de la cuenta; si no lo hay, pone el texto de "vacio".
    function escribir(selector, texto, vacio) {
        const elemento = document.querySelector(selector);
        if (elemento) {
            elemento.textContent = texto || vacio;
        }
    }

    // Nombre y correo: los campos son solo de lectura (se cambian en Ajustes)
    // y se rellenan con lo guardado.
    function rellenarCampos() {
        const usuario = P.leerUsuario();
        document.getElementById('usuario').value = usuario.nombre;
        document.getElementById('correo').value = usuario.correo;
    }

    // Fecha guardada como 2026-12-10 → <time datetime="2026-12-10">10 de diciembre de 2026</time>.
    // Sirve para la fecha de registro y para la de nacimiento.
    function pintarFecha(clave, fecha) {
        const elemento = document.querySelector('[data-dato-cuenta="' + clave + '"]');
        if (!elemento || !fecha) {
            return;
        }
        const partes = fecha.split('-').map(Number);
        const tiempo = document.createElement('time');
        tiempo.dateTime = fecha;
        tiempo.textContent = new Date(partes[0], partes[1] - 1, partes[2])
            .toLocaleDateString(I.locale, { day: 'numeric', month: 'long', year: 'numeric' });
        elemento.replaceChildren(tiempo);
    }

    // Zona horaria del equipo, con el mismo formato de antes: "(UTC+01:00) Madrid".
    function zonaHoraria() {
        try {
            const zona = Intl.DateTimeFormat().resolvedOptions().timeZone; // "Europe/Madrid"
            const parte = new Intl.DateTimeFormat('en-US', { timeZone: zona, timeZoneName: 'longOffset' })
                .formatToParts(new Date())
                .find(function (trozo) {
                    return trozo.type === 'timeZoneName';
                });
            let desfase = parte ? parte.value.replace('GMT', 'UTC') : 'UTC';
            if (desfase === 'UTC') {
                desfase = 'UTC+00:00';
            }
            const ciudad = zona.split('/').pop().replace(/_/g, ' ');
            return '(' + desfase + ') ' + ciudad;
        } catch (error) {
            return '';
        }
    }

    function pintarTodo() {
        const usuario = P.leerUsuario();
        rellenarCampos();
        pintarFecha('registro', usuario.registro);
        pintarFecha('nacimiento', usuario.nacimiento);
        // País guardado como código (ES) → nombre en español (España).
        if (usuario.pais && window.Intl && Intl.DisplayNames) {
            escribir('[data-dato-cuenta="pais"]', new Intl.DisplayNames([I.locale], { type: 'region' }).of(usuario.pais), 'Sin datos');
        }
        escribir('[data-dato-cuenta="idioma"]', IDIOMAS[P.leerAjustes().idioma], 'Español');
        escribir('[data-dato-cuenta="zona"]', zonaHoraria(), 'Sin datos');
        pintarAvatar();
    }

    // Se pinta con la copia del navegador y otra vez cuando llegan los datos
    // al día del servidor (js/preferencias.js).
    document.addEventListener('DOMContentLoaded', pintarTodo);
    window.addEventListener('memento:usuario', pintarTodo);
})();

// Botón "Cambiar foto": al elegir una imagen, la muestra en el cuadro de la foto
// en lugar del icono y la guarda en el navegador (localStorage) para que siga
// ahí al recargar. Sin servidor, la foto solo existe en este navegador.
(function () {
    const CLAVE = 'memento-foto-perfil';
    const LADO = 240; // px: el doble del cuadro (120px), para pantallas de alta densidad.

    const campo = document.getElementById('foto');
    const avatar = document.querySelector('.tarjeta__avatar');
    if (!campo || !avatar) {
        return;
    }

    function mostrar(url) {
        const imagen = document.createElement('img');
        imagen.src = url;
        imagen.alt = 'Tu foto de perfil';
        avatar.replaceChildren(imagen);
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

    // Al cargar la página, si hay una foto guardada, se muestra.
    try {
        const guardada = localStorage.getItem(CLAVE);
        if (guardada) {
            mostrar(guardada);
        }
    } catch (error) {
        // Sin acceso a localStorage: se queda el icono.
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
            mostrar(foto);
            try {
                localStorage.setItem(CLAVE, foto);
            } catch (error) {
                // Si no se puede guardar, la foto se ve solo hasta recargar.
            }
        };
        imagen.src = urlTemporal;
    });

    // Nombre de usuario y correo: se rellenan con lo guardado (en Ajustes, en
    // el registro o aquí mismo) y se guardan al escribir.
    const P = window.MementoPreferencias;
    if (P) {
        document.addEventListener('DOMContentLoaded', function () {
            const usuario = P.leerUsuario();
            [['usuario', 'nombre'], ['correo', 'correo']].forEach(function (par) {
                const entrada = document.getElementById(par[0]);
                if (!entrada) {
                    return;
                }
                entrada.value = usuario[par[1]];
                entrada.addEventListener('change', function () {
                    if (entrada.checkValidity()) {
                        const cambio = {};
                        cambio[par[1]] = entrada.value.trim();
                        P.guardarUsuario(cambio);
                    }
                });
            });
        });
    }
})();

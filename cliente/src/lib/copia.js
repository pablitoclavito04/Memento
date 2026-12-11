// Copia en el navegador (localStorage) de los datos de la cuenta, para leerlos
// al momento sin esperar al servidor. El servidor sigue siendo quien manda.
// Las mismas claves que usan las páginas antiguas, mientras se pasan a React.
//   "memento-usuario"     nombre, correo, país, fecha de nacimiento...
//   "memento-ajustes"     ajustes (idioma, orden, recordatorios...)
//   "memento-foto-perfil" foto (va aparte: es lo que más ocupa)
//   "memento-sonido"      sonido de los recordatorios (la campana)
//   "memento-tema"        modo claro u oscuro (solo de este navegador)

export const AJUSTES_INICIALES = {
    recordatorios: true,
    email: true,
    vista: 'hoy',
    orden: 'fecha',
    completadas: true,
    idioma: 'es'
};

function leerJSON(clave) {
    try {
        return JSON.parse(localStorage.getItem(clave)) || {};
    } catch (error) {
        return {};
    }
}

function guardarJSON(clave, valor) {
    try {
        localStorage.setItem(clave, JSON.stringify(valor));
    } catch (error) {
        // Sin localStorage no hay copia; el servidor sí lo tiene.
    }
}

export function leerUsuario() {
    return leerJSON('memento-usuario');
}

export function leerAjustes() {
    return Object.assign({}, AJUSTES_INICIALES, leerJSON('memento-ajustes'));
}

export function guardarAjustes(ajustes) {
    guardarJSON('memento-ajustes', ajustes);
}

// Guarda lo que devuelve el servidor ({ usuario, ajustes }).
export function guardarCopia(datos) {
    if (!datos || !datos.usuario) {
        return;
    }
    const usuario = Object.assign({}, datos.usuario);
    const foto = usuario.foto;
    delete usuario.foto;
    guardarJSON('memento-usuario', usuario);
    guardarAjustes(Object.assign({}, AJUSTES_INICIALES, datos.ajustes || {}));
    try {
        if (foto) {
            localStorage.setItem('memento-foto-perfil', foto);
        } else {
            localStorage.removeItem('memento-foto-perfil');
        }
        localStorage.setItem('memento-sonido', (datos.ajustes || {}).sonido === false ? 'desactivado' : 'activado');
    } catch (error) {
        // Sin localStorage no hay copia.
    }
}

// Borra la copia. Al cerrar sesión se conservan el tema y el idioma (la
// bienvenida sigue en el idioma elegido); al eliminar la cuenta, todo.
export function borrarCopia(todo) {
    const idioma = leerAjustes().idioma;
    try {
        Object.keys(localStorage).forEach(function (clave) {
            if (clave.indexOf('memento-') === 0 && (todo || clave !== 'memento-tema')) {
                localStorage.removeItem(clave);
            }
        });
    } catch (error) {
        // Nada que borrar.
    }
    if (!todo) {
        guardarAjustes({ idioma: idioma });
    }
}

export function zonaHoraria() {
    try {
        return Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch (error) {
        return 'Europe/Madrid';
    }
}

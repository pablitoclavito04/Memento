// Comprobaciones de los datos que llegan del navegador. El navegador ya los
// comprueba, pero el servidor no se fía: cualquiera puede enviar peticiones a
// mano. Cada función devuelve un mensaje de error o '' si todo está bien.

const NOMBRE = /^[\p{L}\p{N}_.]{1,24}$/u;
const CORREO = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;
const FECHA = /^\d{4}-\d{2}-\d{2}$/;
const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
const PAIS = /^[A-Z]{2}$/;

const REPETICIONES = ['ninguna', 'diaria', 'semanal', 'mensual'];
const RECORDATORIOS = ['ninguno', '0', '15', '60', '1440'];

function fechaValida(texto) {
    if (!FECHA.test(String(texto))) {
        return false;
    }
    const [anio, mes, dia] = texto.split('-').map(Number);
    const fecha = new Date(Date.UTC(anio, mes - 1, dia));
    return fecha.getUTCFullYear() === anio && fecha.getUTCMonth() === mes - 1 && fecha.getUTCDate() === dia;
}

function nombreUsuario(valor) {
    return NOMBRE.test(String(valor || '')) ? '' : 'El nombre de usuario solo puede tener letras, números, guiones bajos y puntos, y como mucho 24 caracteres.';
}

function correo(valor) {
    const texto = String(valor || '');
    return texto.length <= 254 && CORREO.test(texto) ? '' : 'Escribe un correo completo, como nombre@gmail.com.';
}

// Los mismos cinco requisitos que en el registro y en Ajustes.
function contrasena(valor) {
    const c = String(valor || '');
    const cumple = c.length >= 8 && c.length <= 50 &&
        /\p{Lu}/u.test(c) && /\p{Ll}/u.test(c) && /\p{N}/u.test(c) && /[^\p{L}\p{N}\s]/u.test(c);
    return cumple ? '' : 'La contraseña tiene que tener de 8 a 50 caracteres, una mayúscula, una minúscula, un número y un carácter especial.';
}

function pais(valor) {
    return PAIS.test(String(valor || '')) ? '' : 'Elige un país o región.';
}

function nacimiento(valor) {
    if (!fechaValida(valor)) {
        return 'Esa fecha de nacimiento no existe.';
    }
    return valor > new Date().toISOString().slice(0, 10) ? 'La fecha de nacimiento no puede ser futura.' : '';
}

function zona(valor) {
    try {
        new Intl.DateTimeFormat('en-US', { timeZone: String(valor) });
        return '';
    } catch (error) {
        return 'Zona horaria desconocida.';
    }
}

// Una tarea completa. Devuelve { error, tarea } con los campos limpios.
function tarea(datos) {
    const t = {
        nombre: String(datos.nombre || '').trim(),
        descripcion: String(datos.descripcion || '').trim(),
        fecha: String(datos.fecha || ''),
        hora: String(datos.hora || ''),
        repeticion: String(datos.repeticion || 'ninguna'),
        recordatorio: String(datos.recordatorio === undefined ? 'ninguno' : datos.recordatorio)
    };
    let error = '';
    if (!t.nombre || t.nombre.length > 80) {
        error = 'El nombre de la tarea tiene que tener entre 1 y 80 caracteres.';
    } else if (t.descripcion.length > 500) {
        error = 'La descripción puede tener como mucho 500 caracteres.';
    } else if (!fechaValida(t.fecha)) {
        error = 'Elige una fecha válida.';
    } else if (!HORA.test(t.hora)) {
        error = 'Elige una hora válida.';
    } else if (!REPETICIONES.includes(t.repeticion)) {
        error = 'Repetición no válida.';
    } else if (!RECORDATORIOS.includes(t.recordatorio)) {
        error = 'Recordatorio no válido.';
    }
    return { error, tarea: t };
}

// Ajustes que se pueden guardar, con el tipo de cada uno. Lo demás se ignora.
const AJUSTES = {
    recordatorios: 'boolean',
    email: 'boolean',
    completadas: 'boolean',
    sonido: 'boolean',
    vista: ['hoy', 'mis-tareas'],
    orden: ['fecha', 'nombre', 'estado'],
    idioma: ['es', 'en'],
    porPagina: ['5', '10', '20']
};

function ajustes(datos) {
    const limpios = {};
    Object.keys(AJUSTES).forEach(function (clave) {
        if (!(clave in (datos || {}))) {
            return;
        }
        const valor = datos[clave];
        const tipo = AJUSTES[clave];
        if (tipo === 'boolean' && typeof valor === 'boolean') {
            limpios[clave] = valor;
        } else if (Array.isArray(tipo) && tipo.includes(String(valor))) {
            limpios[clave] = String(valor);
        }
    });
    return limpios;
}

// Foto de perfil: una imagen JPEG o PNG en data URL, de 300 KB como mucho
// (el navegador la reduce a 240 px antes de enviarla).
function foto(valor) {
    const texto = String(valor || '');
    if (!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(texto)) {
        return 'La foto tiene que ser una imagen.';
    }
    return texto.length <= 300 * 1024 ? '' : 'La foto es demasiado grande.';
}

module.exports = {
    fechaValida,
    nombreUsuario,
    correo,
    contrasena,
    pais,
    nacimiento,
    zona,
    tarea,
    ajustes,
    foto
};

// Contraseñas, sesiones y límites de intentos.
const crypto = require('node:crypto');

// --- Contraseñas: scrypt (incluido en Node) con una sal al azar ----------------
// Se guarda "scrypt$sal$huella" en base64. De la huella no se puede sacar la
// contraseña, y la sal hace que dos contraseñas iguales den huellas distintas.

const SCRYPT = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

function scrypt(contrasena, sal) {
    return new Promise(function (resolver, rechazar) {
        crypto.scrypt(contrasena, sal, 32, SCRYPT, function (error, clave) {
            if (error) {
                rechazar(error);
            } else {
                resolver(clave);
            }
        });
    });
}

async function huellaContrasena(contrasena) {
    const sal = crypto.randomBytes(16);
    const clave = await scrypt(contrasena, sal);
    return 'scrypt$' + sal.toString('base64') + '$' + clave.toString('base64');
}

async function comprobarContrasena(contrasena, guardada) {
    const partes = String(guardada).split('$');
    if (partes.length !== 3 || partes[0] !== 'scrypt') {
        return false;
    }
    const esperada = Buffer.from(partes[2], 'base64');
    const clave = await scrypt(contrasena, Buffer.from(partes[1], 'base64'));
    // Comparación en tiempo constante: no da pistas por lo que tarda.
    return esperada.length === clave.length && crypto.timingSafeEqual(esperada, clave);
}

// Para cuando el usuario no existe: se hace el mismo trabajo que con una
// contraseña real, y así no se nota por el tiempo qué nombres existen.
const HUELLA_FALSA = 'scrypt$' + crypto.randomBytes(16).toString('base64') + '$' + crypto.randomBytes(32).toString('base64');

// --- Sesiones ------------------------------------------------------------------

function nuevoToken() {
    return crypto.randomBytes(32).toString('base64url');
}

function huellaToken(token) {
    return crypto.createHash('sha256').update(String(token)).digest('hex');
}

// --- Límite de intentos (en memoria) -------------------------------------------
// Como mucho "maximo" intentos fallidos por clave (IP + nombre) cada "ventana" ms.

function crearLimite(maximo, ventana) {
    const intentos = new Map();
    return {
        bloqueado: function (clave) {
            const registro = intentos.get(clave);
            if (!registro || Date.now() - registro.desde > ventana) {
                intentos.delete(clave);
                return false;
            }
            return registro.fallos >= maximo;
        },
        fallo: function (clave) {
            const registro = intentos.get(clave);
            if (!registro || Date.now() - registro.desde > ventana) {
                intentos.set(clave, { fallos: 1, desde: Date.now() });
            } else {
                registro.fallos++;
            }
        },
        limpiar: function (clave) {
            intentos.delete(clave);
        }
    };
}

// Compara dos textos secretos (como la clave del despertador) tardando lo
// mismo aunque difieran: así nadie puede adivinarlos midiendo el tiempo.
function mismoSecreto(a, b) {
    const x = crypto.createHash('sha256').update(String(a)).digest();
    const y = crypto.createHash('sha256').update(String(b)).digest();
    return crypto.timingSafeEqual(x, y);
}

module.exports = {
    mismoSecreto,
    huellaContrasena,
    comprobarContrasena,
    HUELLA_FALSA,
    nuevoToken,
    huellaToken,
    crearLimite
};

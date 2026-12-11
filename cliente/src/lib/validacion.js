// Reglas de los formularios que se usan en varias páginas (registro y
// Ajustes). Son las mismas que comprueba el servidor (servidor/validar.js).

// Un correo completo: algo antes de la @, un nombre después y una terminación.
export const PATRON_CORREO = '[^\\s@]+@[^\\s@.]+(\\.[^\\s@.]+)+';

// Nombre de usuario: letras, números, guiones bajos y puntos.
export const PATRON_NOMBRE = '[\\p{L}\\p{N}_.]+';

// Requisitos de una contraseña nueva.
export const REQUISITOS = [
    { clave: 'longitud', texto: 'De 8 a 50 caracteres', prueba: function (c) { return c.length >= 8 && c.length <= 50; } },
    { clave: 'numero', texto: 'Un número', prueba: function (c) { return /\p{N}/u.test(c); } },
    { clave: 'mayuscula', texto: 'Una letra mayúscula', prueba: function (c) { return /\p{Lu}/u.test(c); } },
    { clave: 'especial', texto: 'Un carácter especial (!, &, %…)', prueba: function (c) { return /[^\p{L}\p{N}\s]/u.test(c); } },
    { clave: 'minuscula', texto: 'Una letra minúscula', prueba: function (c) { return /\p{Ll}/u.test(c); } }
];

// Mensaje para setCustomValidity con lo que le falta: vacío si cumple todo.
export function errorContrasena(contrasena, t, formato) {
    const pendientes = REQUISITOS.filter(function (requisito) {
        return !requisito.prueba(contrasena);
    });
    if (!pendientes.length) {
        return '';
    }
    return formato('A la contraseña le falta: {0}.', [pendientes.map(function (requisito) {
        const texto = t(requisito.texto);
        return texto.charAt(0).toLowerCase() + texto.slice(1);
    }).join(', ')]);
}

// Lista de países y regiones con los nombres del navegador, en el idioma de
// la página y ordenada. Se prueban todos los códigos de dos letras y se
// quedan los que son un país: sin grupos ("Unión Europea") ni códigos
// antiguos que repetirían uno (DD y DE son los dos Alemania).
const NO_PAISES = ['AC', 'CP', 'DG', 'EA', 'EU', 'EZ', 'IC', 'QO', 'TA', 'UN', 'XA', 'XB', 'ZZ'];

export function listaPaises(locale) {
    if (!window.Intl || !Intl.DisplayNames) {
        return [{ codigo: 'ES', nombre: 'España' }];
    }
    const nombres = new Intl.DisplayNames([locale], { type: 'region', fallback: 'none' });
    const letras = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const paises = [];
    for (const a of letras) {
        for (const b of letras) {
            const codigo = a + b;
            const nombre = nombres.of(codigo);
            const vigente = Intl.getCanonicalLocales('und-' + codigo)[0].split('-')[1] === codigo;
            if (nombre && nombre !== codigo && vigente && !NO_PAISES.includes(codigo)) {
                paises.push({ codigo: codigo, nombre: nombre });
            }
        }
    }
    return paises.sort(function (x, y) {
        return x.nombre.localeCompare(y.nombre, locale);
    });
}

// País del navegador (es-ES → ES), para marcarlo de entrada.
export function paisDelNavegador() {
    return (navigator.language.split('-')[1] || '').toUpperCase();
}

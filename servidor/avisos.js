// Avisos que el servidor envía solo, cada minuto (y cada vez que llama el
// despertador externo, POST /api/avisos/revisar, para que en un alojamiento
// gratuito que se duerme el servidor siga despierto y revisando):
// - Recordatorios de tareas como notificaciones push, que llegan aunque
//   Memento esté cerrado (mientras el navegador esté abierto o en segundo plano).
// - Resumen de las tareas del día por correo, a las 8:00 de cada usuario, si
//   tiene activadas las notificaciones por email y hay correo configurado.
//
// Las claves VAPID (con las que el navegador sabe que los avisos son de este
// servidor) se crean solas la primera vez y se guardan en servidor/datos/,
// o se toman de VAPID_PUBLICA y VAPID_PRIVADA si existen.
const fs = require('node:fs');
const path = require('node:path');
const webpush = require('web-push');
const { CARPETA, Usuario, Tarea, Suscripcion, Enviado } = require('./bd');
const { ahoraEn, sumarDias, restarMinutos, ocurreEl } = require('./fechas');
const correo = require('./correo');

// --- Claves VAPID ----------------------------------------------------------------

function clavesVapid() {
    if (process.env.VAPID_PUBLICA && process.env.VAPID_PRIVADA) {
        return { publicKey: process.env.VAPID_PUBLICA, privateKey: process.env.VAPID_PRIVADA };
    }
    const archivo = path.join(CARPETA, 'vapid.json');
    if (fs.existsSync(archivo)) {
        return JSON.parse(fs.readFileSync(archivo, 'utf8'));
    }
    const claves = webpush.generateVAPIDKeys();
    fs.writeFileSync(archivo, JSON.stringify(claves, null, 2));
    return claves;
}

const VAPID = clavesVapid();
webpush.setVapidDetails(process.env.VAPID_CONTACTO || 'mailto:contactomemento@gmail.com', VAPID.publicKey, VAPID.privateKey);

// --- Textos en el idioma de cada usuario -------------------------------------------

const TEXTOS = {
    es: {
        hoy: '{0} a las {1}.',
        manana: 'Mañana: {0} a las {1}.',
        asunto: 'Tus tareas de hoy en Memento',
        saludo: 'Hola, {0}. Estas son tus tareas de hoy:',
        linea: '- {1}  {0}',
        despedida: 'Puedes desactivar este correo en Ajustes > Notificaciones por email.'
    },
    en: {
        hoy: '{0} at {1}.',
        manana: 'Tomorrow: {0} at {1}.',
        asunto: 'Your tasks for today in Memento',
        saludo: 'Hi, {0}. These are your tasks for today:',
        linea: '- {1}  {0}',
        despedida: 'You can turn off this email in Settings > Email notifications.'
    }
};

function texto(idioma, clave, valores) {
    const plantilla = (TEXTOS[idioma] || TEXTOS.es)[clave];
    return plantilla.replace(/\{(\d)\}/g, function (hueco, i) {
        return valores[Number(i)];
    });
}

// --- Envío -------------------------------------------------------------------------

// Apunta un aviso como enviado. Devuelve false si ya lo estaba (el índice
// único de "clave" lo impide): así no se repite aunque haya dos servidores.
async function apuntarEnviado(clave) {
    try {
        await Enviado.create({ clave: clave });
        return true;
    } catch (error) {
        if (error.code === 11000) {
            return false;
        }
        throw error;
    }
}

async function enviarPush(usuarioId, aviso) {
    const suscripciones = await Suscripcion.find({ usuario: usuarioId });
    await Promise.all(suscripciones.map(async function (s) {
        try {
            await webpush.sendNotification(
                { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
                JSON.stringify(aviso),
                { TTL: 60 * 60 }
            );
        } catch (error) {
            // 404/410: el navegador ya no acepta avisos (se dio de baja).
            if (error.statusCode === 404 || error.statusCode === 410) {
                await Suscripcion.deleteOne({ endpoint: s.endpoint });
            } else {
                console.error('No se pudo enviar un aviso push:', error.statusCode || error.message);
            }
        }
    }));
}

// --- Revisión de cada minuto ------------------------------------------------------

async function revisar() {
    const ahora = new Date();
    const usuarios = await Usuario.find({}, { nombre: 1, correo: 1, zona: 1, ajustes: 1 });
    for (const usuario of usuarios) {
        const ajustes = usuario.ajustes || {};
        const idioma = ajustes.idioma === 'en' ? 'en' : 'es';
        const local = ahoraEn(usuario.zona, ahora);
        const momento = local.fecha + 'T' + local.hora;
        // Un recordatorio se envía si su momento ya ha llegado y fue hace menos
        // de 10 minutos (por si el servidor estuvo parado un rato).
        const limite = restarMinutos(local.fecha, local.hora, 10);
        const tareas = await Tarea.find({ usuario: usuario._id }).lean();

        if (ajustes.recordatorios !== false) {
            for (const fecha of [local.fecha, sumarDias(local.fecha, 1)]) {
                for (const tarea of tareas) {
                    if (tarea.recordatorio === 'ninguno' || !ocurreEl(tarea, fecha) || tarea.hechas.includes(fecha)) {
                        continue;
                    }
                    const objetivo = restarMinutos(fecha, tarea.hora, Number(tarea.recordatorio));
                    if (objetivo > momento || objetivo <= limite) {
                        continue;
                    }
                    const clave = ['r', tarea._id, fecha, tarea.hora, tarea.recordatorio].join('|');
                    if (!await apuntarEnviado(clave)) {
                        continue;
                    }
                    await enviarPush(usuario._id, {
                        titulo: 'Memento',
                        cuerpo: texto(idioma, fecha === local.fecha ? 'hoy' : 'manana', [tarea.nombre, tarea.hora]),
                        // La etiqueta lleva la hora y el recordatorio, igual que la
                        // clave: si se cambia la hora de una tarea, el aviso nuevo
                        // no sustituye en silencio al anterior, sale como uno nuevo.
                        etiqueta: 'memento-' + tarea._id + '-' + fecha + '-' + tarea.hora.replace(':', '') + '-' + tarea.recordatorio,
                        url: '/hoy',
                        sonido: ajustes.sonido !== false
                    });
                }
            }
        }

        // Resumen por correo: una vez al día, a partir de las 8:00.
        const clave = ['c', usuario._id, local.fecha].join('|');
        if (correo.configurado && ajustes.email !== false && local.hora >= '08:00' && await apuntarEnviado(clave)) {
            const deHoy = tareas.filter(function (t) {
                return ocurreEl(t, local.fecha);
            }).sort(function (a, b) {
                return a.hora.localeCompare(b.hora);
            });
            if (deHoy.length) {
                try {
                    await correo.enviar({
                        para: usuario.correo,
                        asunto: texto(idioma, 'asunto', []),
                        texto: [texto(idioma, 'saludo', [usuario.nombre]), '']
                            .concat(deHoy.map(function (t) {
                                return texto(idioma, 'linea', [t.nombre, t.hora]);
                            }))
                            .concat(['', texto(idioma, 'despedida', [])])
                            .join('\n')
                    });
                } catch (error) {
                    console.error('No se pudo enviar el resumen por correo:', error.message);
                }
            }
        }
    }
    // Los avisos de hace más de una semana los borra MongoDB solo (índice TTL).
}

// Si ya hay una revisión en marcha (por ejemplo, la del minuto y la del
// despertador a la vez), se espera a esa en lugar de empezar otra. De todas
// formas, ningún aviso se envía dos veces (apuntarEnviado).
let enCurso = null;

function revisarSinRepetir() {
    if (!enCurso) {
        enCurso = revisar().finally(function () {
            enCurso = null;
        });
    }
    return enCurso;
}

function empezar() {
    const ejecutar = function () {
        revisarSinRepetir().catch(function (error) {
            console.error('Error al revisar los avisos:', error);
        });
    };
    ejecutar();
    return setInterval(ejecutar, 60 * 1000);
}

module.exports = { empezar, revisar, revisarSinRepetir, clavePublica: VAPID.publicKey, enviarPush };

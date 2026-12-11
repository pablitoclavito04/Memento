// Base de datos de Memento: MongoDB, con Mongoose.
// Se conecta a MONGODB_URI (por defecto, el MongoDB del propio equipo:
// mongodb://127.0.0.1:27017/memento). Las colecciones y sus índices se crean
// solos la primera vez.
const fs = require('node:fs');
const path = require('node:path');
const mongoose = require('mongoose');

const URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/memento';

// Carpeta para las claves de las notificaciones push (si no van en variables
// de entorno). No se sube al repositorio (.gitignore).
const CARPETA = process.env.MEMENTO_DATOS || path.join(__dirname, 'datos');
fs.mkdirSync(CARPETA, { recursive: true });

const { Schema } = mongoose;

// Cuentas. La contraseña nunca se guarda: solo su huella (scrypt con sal).
// El nombre y el correo se guardan también en minúsculas para que no puedan
// repetirse cambiando mayúsculas ("Pablo" y "pablo" son el mismo).
const Usuario = mongoose.model('Usuario', new Schema({
    nombre: { type: String, required: true },
    nombreClave: { type: String, required: true, unique: true },
    correo: { type: String, required: true },
    correoClave: { type: String, required: true, unique: true },
    huella: { type: String, required: true },
    pais: { type: String, default: '' },
    nacimiento: { type: String, default: '' },
    registro: { type: String, required: true },
    zona: { type: String, default: 'Europe/Madrid' },
    foto: { type: String, default: '' },
    ajustes: { type: Schema.Types.Mixed, default: {} }
}, { collection: 'usuarios', minimize: false }));

// Sesiones abiertas. En la cookie va un token al azar; aquí, su huella
// (SHA-256), para que robar la base de datos no dé sesiones válidas.
// MongoDB borra solas las caducadas (índice TTL sobre "expira").
const Sesion = mongoose.model('Sesion', new Schema({
    huella: { type: String, required: true, unique: true },
    usuario: { type: Schema.Types.ObjectId, ref: 'Usuario', required: true, index: true },
    expira: { type: Date, required: true, index: { expires: 0 } }
}, { collection: 'sesiones' }));

const Tarea = mongoose.model('Tarea', new Schema({
    usuario: { type: Schema.Types.ObjectId, ref: 'Usuario', required: true, index: true },
    nombre: { type: String, required: true },
    descripcion: { type: String, default: '' },
    fecha: { type: String, required: true },
    hora: { type: String, required: true },
    repeticion: { type: String, default: 'ninguna' },
    recordatorio: { type: String, default: 'ninguno' },
    hechas: { type: [String], default: [] }
}, { collection: 'tareas', timestamps: { createdAt: 'creada', updatedAt: false } }));

// Navegadores apuntados a las notificaciones push de cada usuario.
const Suscripcion = mongoose.model('Suscripcion', new Schema({
    endpoint: { type: String, required: true, unique: true },
    usuario: { type: Schema.Types.ObjectId, ref: 'Usuario', required: true, index: true },
    p256dh: { type: String, required: true },
    auth: { type: String, required: true }
}, { collection: 'suscripciones' }));

// Avisos ya enviados (recordatorios y resúmenes por correo), para no
// repetirlos. MongoDB los borra solos a los 7 días.
const Enviado = mongoose.model('Enviado', new Schema({
    clave: { type: String, required: true, unique: true },
    enviado: { type: Date, default: Date.now, index: { expires: 7 * 24 * 60 * 60 } }
}, { collection: 'enviados' }));

async function conectar(uri) {
    await mongoose.connect(uri || URI);
    // Que existan los índices (únicos y de caducidad) antes de empezar.
    await Promise.all([Usuario, Sesion, Tarea, Suscripcion, Enviado].map(function (modelo) {
        return modelo.syncIndexes();
    }));
}

module.exports = { mongoose, conectar, CARPETA, Usuario, Sesion, Tarea, Suscripcion, Enviado };

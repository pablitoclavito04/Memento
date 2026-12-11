// Servidor de Memento: sirve las páginas y la API (/api/...). Node.js +
// Express, con los datos en MongoDB (servidor/bd.js).
//   npm start            → http://localhost:3000
// Variables de entorno opcionales: ver .env.example.
const path = require('node:path');
const express = require('express');
const { conectar, Usuario, Sesion, Tarea, Suscripcion } = require('./bd');
const seguridad = require('./seguridad');
const validar = require('./validar');
const avisos = require('./avisos');
const correo = require('./correo');

const fs = require('node:fs');

const RAIZ = path.join(__dirname, '..');
// Aplicación React: compilada con "npm run build" en cliente/dist.
const DIST = path.join(RAIZ, 'cliente', 'dist');
const PUBLICO = path.join(RAIZ, 'cliente', 'public');
const PUERTO = Number(process.env.PORT || 3000);
const PRODUCCION = process.env.NODE_ENV === 'production';
const COOKIE = 'memento_sesion';
const DURACION_SESION = 30 * 24 * 60 * 60 * 1000; // 30 días, y se renueva al usarla

const app = express();
app.disable('x-powered-by');
// Detrás de un proxy (Render, Railway...): para saber la IP real y que es HTTPS.
if (process.env.DETRAS_DE_PROXY) {
    app.set('trust proxy', 1);
}

// --- Cabeceras de seguridad --------------------------------------------------------
// Solo se cargan scripts propios; estilos y fuentes, también de Google Fonts y
// de unpkg (iconos Lucide). Ninguna otra web puede meter Memento en un marco.
app.use(function (req, res, next) {
    res.set({
        'Content-Security-Policy': [
            "default-src 'self'",
            "script-src 'self'",
            "style-src 'self' https://fonts.googleapis.com https://unpkg.com",
            "font-src 'self' https://fonts.gstatic.com https://unpkg.com",
            "img-src 'self' data: blob:",
            "connect-src 'self'",
            "frame-ancestors 'none'",
            "base-uri 'self'",
            "form-action 'self'"
        ].join('; '),
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'same-origin',
        'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
    });
    if (PRODUCCION) {
        res.set('Strict-Transport-Security', 'max-age=31536000');
    }
    next();
});

app.use(express.json({ limit: '400kb' }));

// --- Sesión: cookie con un token al azar -------------------------------------------

function leerCookie(req, nombre) {
    const cabecera = req.headers.cookie || '';
    for (const trozo of cabecera.split(';')) {
        const [clave, ...valor] = trozo.trim().split('=');
        if (clave === nombre) {
            return decodeURIComponent(valor.join('='));
        }
    }
    return '';
}

function ponerCookie(res, token) {
    res.cookie(COOKIE, token, {
        httpOnly: true, // JavaScript no puede leerla
        sameSite: 'lax', // no se envía en peticiones desde otras webs
        secure: PRODUCCION, // solo por HTTPS en producción
        maxAge: DURACION_SESION,
        path: '/'
    });
}

app.use(async function (req, res, next) {
    const token = leerCookie(req, COOKIE);
    if (!token) {
        return next();
    }
    const huella = seguridad.huellaToken(token);
    const sesion = await Sesion.findOne({ huella: huella, expira: { $gt: new Date() } });
    const usuario = sesion && await Usuario.findById(sesion.usuario);
    if (usuario) {
        req.usuario = usuario;
        req.huellaSesion = huella;
        // Si falta menos de la mitad, se alarga otros 30 días.
        if (sesion.expira - Date.now() < DURACION_SESION / 2) {
            sesion.expira = new Date(Date.now() + DURACION_SESION);
            await sesion.save();
            ponerCookie(res, token);
        }
    }
    next();
});

async function iniciarSesion(res, usuarioId) {
    const token = seguridad.nuevoToken();
    await Sesion.create({ huella: seguridad.huellaToken(token), usuario: usuarioId, expira: new Date(Date.now() + DURACION_SESION) });
    ponerCookie(res, token);
}

// --- Páginas ---------------------------------------------------------------------
// La aplicación React es una sola página: el servidor envía siempre
// cliente/dist/index.html y React pinta la ruta que toque. Perfil y Ajustes
// aún son los *.html de siempre, hasta pasarlos a React.

const PRIVADAS = ['perfil.html', 'ajustes.html'];
const RUTAS_PUBLICAS = ['/'];
const RUTAS_ACCESO = ['/iniciar-sesion', '/registro'];
const RUTAS_PRIVADAS = ['/hoy', '/mis-tareas', '/tareas/nueva', '/tareas/:id/editar'];
// Direcciones antiguas de las páginas que ya están en React.
const ANTIGUAS = {
    '/index.html': '/',
    '/login.html': '/iniciar-sesion',
    '/registro.html': '/registro',
    '/pagina-princiapl.html': '/hoy',
    '/mis-tareas.html': '/mis-tareas',
    '/pagina-nueva-tarea.html': '/tareas/nueva',
    '/editar-tarea.html': '/mis-tareas'
};

function paginaInicial(usuario) {
    return (usuario.ajustes || {}).vista === 'mis-tareas' ? '/mis-tareas' : '/hoy';
}

function enviarReact(res) {
    const indice = path.join(DIST, 'index.html');
    if (!fs.existsSync(indice)) {
        return res.status(503).type('text').send('Falta compilar la aplicación React: ejecuta "npm run build" (o usa "npm run dev" para desarrollar).');
    }
    res.set('Cache-Control', 'no-store');
    res.sendFile(indice);
}

Object.keys(ANTIGUAS).forEach(function (antigua) {
    app.get(antigua, function (req, res) {
        res.redirect(301, ANTIGUAS[antigua]);
    });
});

app.get(RUTAS_PUBLICAS, function (req, res) {
    enviarReact(res);
});

// Iniciar sesión y Registro: si ya hay sesión, directamente dentro.
app.get(RUTAS_ACCESO, function (req, res) {
    if (req.usuario) {
        return res.redirect(paginaInicial(req.usuario));
    }
    enviarReact(res);
});

// Páginas de la aplicación: sin sesión, al inicio de sesión. (React también
// lo comprueba al navegar dentro de la aplicación.)
app.get(RUTAS_PRIVADAS, function (req, res) {
    if (!req.usuario) {
        return res.redirect('/iniciar-sesion');
    }
    enviarReact(res);
});

PRIVADAS.concat(['componentes.html']).forEach(function (pagina) {
    app.get('/' + pagina, function (req, res) {
        if (PRIVADAS.includes(pagina) && !req.usuario) {
            return res.redirect('/iniciar-sesion');
        }
        res.set('Cache-Control', 'no-store');
        res.sendFile(path.join(RAIZ, pagina));
    });
});

// Memento no tiene icono de pestaña: se responde "sin contenido" en lugar de un error.
app.get('/favicon.ico', function (req, res) {
    res.status(204).end();
});

// Archivos públicos: la aplicación compilada (assets/, sw.js...), las
// imágenes y, para las páginas antiguas, css/ y js/. Nunca servidor/,
// node_modules/ ni .git/.
app.use(express.static(DIST, { index: false, maxAge: PRODUCCION ? '1h' : 0 }));
app.use(express.static(PUBLICO, { index: false, maxAge: PRODUCCION ? '1h' : 0 }));
['css', 'js'].forEach(function (carpeta) {
    app.use('/' + carpeta, express.static(path.join(RAIZ, carpeta), { maxAge: PRODUCCION ? '1h' : 0 }));
});

// --- API: comprobaciones comunes ---------------------------------------------------

// Contra peticiones falsas desde otras webs (CSRF): las que cambian algo
// tienen que ser JSON y, si dicen de dónde vienen, venir de esta misma web.
app.use('/api', function (req, res, next) {
    if (req.method === 'GET') {
        return next();
    }
    if (req.method !== 'DELETE' && !req.is('application/json')) {
        return res.status(415).json({ error: 'Las peticiones tienen que ser JSON.' });
    }
    const origen = req.headers.origin;
    if (origen && origen !== req.protocol + '://' + req.get('host')) {
        return res.status(403).json({ error: 'Petición desde otra web.' });
    }
    next();
});

function conSesion(req, res, next) {
    if (!req.usuario) {
        return res.status(401).json({ error: 'Tienes que iniciar sesión.' });
    }
    next();
}

// Los datos del usuario que ve el navegador (nunca la huella de la contraseña).
function usuarioPublico(u) {
    return {
        usuario: {
            nombre: u.nombre,
            correo: u.correo,
            pais: u.pais,
            nacimiento: u.nacimiento,
            registro: u.registro,
            zona: u.zona,
            foto: u.foto
        },
        ajustes: u.ajustes || {}
    };
}

// Los textos que llegan se convierten siempre en texto: así nadie puede
// colar un objeto de MongoDB ({ "$gt": "" }) en una búsqueda.
function texto(valor) {
    return typeof valor === 'string' ? valor : '';
}

function clave(valor) {
    return texto(valor).trim().toLowerCase();
}

function hoyEn(zona) {
    return new Intl.DateTimeFormat('en-CA', { timeZone: zona, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}

// Estado del servidor, para que la página sepa qué está disponible.
app.get('/api/estado', function (req, res) {
    res.json({ correo: correo.configurado, push: true, sesion: Boolean(req.usuario) });
});

// --- Cuenta: registro, inicio y cierre de sesión ----------------------------------

const limiteInicio = seguridad.crearLimite(5, 15 * 60 * 1000); // 5 fallos cada 15 minutos
const limiteContrasena = seguridad.crearLimite(5, 15 * 60 * 1000);

app.post('/api/registro', async function (req, res) {
    const b = req.body || {};
    const d = {
        correo: texto(b.correo).trim(),
        pais: texto(b.pais),
        nacimiento: texto(b.nacimiento),
        nombre: texto(b.nombre).trim(),
        contrasena: texto(b.contrasena),
        zona: texto(b.zona)
    };
    const errores = [
        ['correo', validar.correo(d.correo)],
        ['pais', validar.pais(d.pais)],
        ['nacimiento', validar.nacimiento(d.nacimiento)],
        ['nombre', validar.nombreUsuario(d.nombre)],
        ['contrasena', validar.contrasena(d.contrasena)]
    ].filter(function (e) {
        return e[1];
    });
    if (errores.length) {
        return res.status(400).json({ campo: errores[0][0], error: errores[0][1] });
    }
    if (await Usuario.exists({ correoClave: clave(d.correo) })) {
        return res.status(409).json({ campo: 'correo', error: 'Ya hay una cuenta con ese correo electrónico.' });
    }
    if (await Usuario.exists({ nombreClave: clave(d.nombre) })) {
        return res.status(409).json({ campo: 'nombre', error: 'Ese nombre de usuario ya está en uso.' });
    }
    const zona = validar.zona(d.zona) ? 'Europe/Madrid' : d.zona;
    const usuario = await Usuario.create({
        nombre: d.nombre,
        nombreClave: clave(d.nombre),
        correo: d.correo,
        correoClave: clave(d.correo),
        huella: await seguridad.huellaContrasena(d.contrasena),
        pais: d.pais,
        nacimiento: d.nacimiento,
        registro: hoyEn(zona),
        zona: zona,
        ajustes: validar.ajustes(b.ajustes || {})
    });
    await iniciarSesion(res, usuario._id);
    res.status(201).json(usuarioPublico(usuario));
});

app.post('/api/sesion', async function (req, res) {
    const b = req.body || {};
    const nombre = texto(b.nombre).trim();
    const intento = req.ip + '|' + nombre.toLowerCase();
    if (limiteInicio.bloqueado(intento)) {
        return res.status(429).json({ error: 'Demasiados intentos. Espera unos minutos y vuelve a probar.' });
    }
    const usuario = await Usuario.findOne({ nombreClave: clave(nombre) });
    // Si el usuario no existe se comprueba igual, para tardar lo mismo.
    const correcta = await seguridad.comprobarContrasena(texto(b.contrasena), usuario ? usuario.huella : seguridad.HUELLA_FALSA);
    if (!usuario || !correcta) {
        limiteInicio.fallo(intento);
        return res.status(401).json({ error: 'El nombre de usuario o la contraseña son incorrectos.' });
    }
    limiteInicio.limpiar(intento);
    if (!validar.zona(b.zona) && b.zona !== usuario.zona) {
        usuario.zona = b.zona;
        await usuario.save();
    }
    await iniciarSesion(res, usuario._id);
    res.json(usuarioPublico(usuario));
});

app.delete('/api/sesion', async function (req, res) {
    if (req.huellaSesion) {
        await Sesion.deleteOne({ huella: req.huellaSesion });
    }
    res.clearCookie(COOKIE, { path: '/' });
    res.status(204).end();
});

// --- Mi cuenta: datos, ajustes, foto, contraseña y eliminar -----------------------

app.get('/api/yo', conSesion, function (req, res) {
    res.json(usuarioPublico(req.usuario));
});

app.patch('/api/yo', conSesion, async function (req, res) {
    const b = req.body || {};
    const u = req.usuario;
    if ('nombre' in b) {
        const nombre = texto(b.nombre).trim();
        const error = validar.nombreUsuario(nombre);
        if (error) {
            return res.status(400).json({ campo: 'nombre', error });
        }
        if (await Usuario.exists({ nombreClave: clave(nombre), _id: { $ne: u._id } })) {
            return res.status(409).json({ campo: 'nombre', error: 'Ese nombre de usuario ya está en uso.' });
        }
        u.nombre = nombre;
        u.nombreClave = clave(nombre);
    }
    if ('correo' in b) {
        const nuevo = texto(b.correo).trim();
        const error = validar.correo(nuevo);
        if (error) {
            return res.status(400).json({ campo: 'correo', error });
        }
        if (await Usuario.exists({ correoClave: clave(nuevo), _id: { $ne: u._id } })) {
            return res.status(409).json({ campo: 'correo', error: 'Ya hay una cuenta con ese correo electrónico.' });
        }
        u.correo = nuevo;
        u.correoClave = clave(nuevo);
    }
    if ('zona' in b && !validar.zona(b.zona)) {
        u.zona = b.zona;
    }
    await u.save();
    res.json(usuarioPublico(u));
});

app.put('/api/yo/ajustes', conSesion, async function (req, res) {
    const u = req.usuario;
    u.ajustes = Object.assign({}, u.ajustes || {}, validar.ajustes(req.body || {}));
    u.markModified('ajustes');
    await u.save();
    res.json({ ajustes: u.ajustes });
});

app.put('/api/yo/foto', conSesion, async function (req, res) {
    const foto = texto((req.body || {}).foto);
    const error = validar.foto(foto);
    if (error) {
        return res.status(400).json({ error });
    }
    req.usuario.foto = foto;
    await req.usuario.save();
    res.status(204).end();
});

app.delete('/api/yo/foto', conSesion, async function (req, res) {
    req.usuario.foto = '';
    await req.usuario.save();
    res.status(204).end();
});

// Primer paso de "Cambiar contraseña": comprobar la actual.
app.post('/api/yo/contrasena/comprobar', conSesion, async function (req, res) {
    const intento = 'c|' + req.usuario.id;
    if (limiteContrasena.bloqueado(intento)) {
        return res.status(429).json({ error: 'Demasiados intentos. Espera unos minutos y vuelve a probar.' });
    }
    const correcta = await seguridad.comprobarContrasena(texto((req.body || {}).contrasena), req.usuario.huella);
    if (!correcta) {
        limiteContrasena.fallo(intento);
    }
    res.json({ correcta });
});

// Segundo paso: guardar la nueva (se vuelve a pedir la actual, por seguridad).
app.put('/api/yo/contrasena', conSesion, async function (req, res) {
    const b = req.body || {};
    const intento = 'c|' + req.usuario.id;
    if (limiteContrasena.bloqueado(intento)) {
        return res.status(429).json({ error: 'Demasiados intentos. Espera unos minutos y vuelve a probar.' });
    }
    if (!await seguridad.comprobarContrasena(texto(b.actual), req.usuario.huella)) {
        limiteContrasena.fallo(intento);
        return res.status(403).json({ error: 'La contraseña es incorrecta.' });
    }
    const error = validar.contrasena(texto(b.nueva));
    if (error) {
        return res.status(400).json({ error });
    }
    req.usuario.huella = await seguridad.huellaContrasena(b.nueva);
    await req.usuario.save();
    // Se cierran las demás sesiones abiertas con la contraseña antigua.
    await Sesion.deleteMany({ usuario: req.usuario._id, huella: { $ne: req.huellaSesion } });
    res.status(204).end();
});

// Eliminar la cuenta: el usuario, sus sesiones, tareas y suscripciones.
app.delete('/api/yo', conSesion, async function (req, res) {
    const id = req.usuario._id;
    await Promise.all([
        Tarea.deleteMany({ usuario: id }),
        Sesion.deleteMany({ usuario: id }),
        Suscripcion.deleteMany({ usuario: id })
    ]);
    await Usuario.deleteOne({ _id: id });
    res.clearCookie(COOKIE, { path: '/' });
    res.status(204).end();
});

// --- Tareas ------------------------------------------------------------------------

function tareaPublica(t) {
    return {
        id: t.id,
        nombre: t.nombre,
        descripcion: t.descripcion,
        fecha: t.fecha,
        hora: t.hora,
        repeticion: t.repeticion,
        recordatorio: t.recordatorio,
        hechas: t.hechas
    };
}

// Busca una tarea del usuario. Un id que no sea de MongoDB no existe.
function tareaDe(req) {
    if (!/^[a-f0-9]{24}$/.test(req.params.id)) {
        return null;
    }
    return Tarea.findOne({ _id: req.params.id, usuario: req.usuario._id });
}

app.get('/api/tareas', conSesion, async function (req, res) {
    const tareas = await Tarea.find({ usuario: req.usuario._id }).sort({ fecha: 1, hora: 1 });
    res.json({ tareas: tareas.map(tareaPublica) });
});

app.post('/api/tareas', conSesion, async function (req, res) {
    const { error, tarea } = validar.tarea(req.body || {});
    if (error) {
        return res.status(400).json({ error });
    }
    const nueva = await Tarea.create(Object.assign({ usuario: req.usuario._id }, tarea));
    res.status(201).json({ tarea: tareaPublica(nueva) });
});

app.put('/api/tareas/:id', conSesion, async function (req, res) {
    const existente = await tareaDe(req);
    if (!existente) {
        return res.status(404).json({ error: 'Esta tarea no existe o se ha eliminado.' });
    }
    const { error, tarea } = validar.tarea(req.body || {});
    if (error) {
        return res.status(400).json({ error });
    }
    Object.assign(existente, tarea);
    await existente.save();
    res.json({ tarea: tareaPublica(existente) });
});

// Marcar o desmarcar como hecha en un día: { fecha, hecha }.
app.put('/api/tareas/:id/hecha', conSesion, async function (req, res) {
    const tarea = await tareaDe(req);
    if (!tarea) {
        return res.status(404).json({ error: 'Esta tarea no existe o se ha eliminado.' });
    }
    const fecha = texto((req.body || {}).fecha);
    if (!validar.fechaValida(fecha)) {
        return res.status(400).json({ error: 'Fecha no válida.' });
    }
    const hechas = tarea.hechas.filter(function (dia) {
        return dia !== fecha;
    });
    if (req.body.hecha === true) {
        hechas.push(fecha);
    }
    tarea.hechas = hechas.sort();
    await tarea.save();
    res.json({ tarea: tareaPublica(tarea) });
});

app.delete('/api/tareas/:id', conSesion, async function (req, res) {
    const tarea = await tareaDe(req);
    if (!tarea) {
        return res.status(404).json({ error: 'Esta tarea no existe o se ha eliminado.' });
    }
    await tarea.deleteOne();
    res.status(204).end();
});

// --- Notificaciones push ------------------------------------------------------------

app.get('/api/push/clave', function (req, res) {
    res.json({ clave: avisos.clavePublica });
});

app.post('/api/push/suscripciones', conSesion, async function (req, res) {
    const s = req.body || {};
    const endpoint = texto(s.endpoint);
    const p256dh = texto((s.keys || {}).p256dh);
    const auth = texto((s.keys || {}).auth);
    if (!/^https:\/\//.test(endpoint) || endpoint.length > 1000 || !p256dh || !auth) {
        return res.status(400).json({ error: 'Suscripción no válida.' });
    }
    await Suscripcion.updateOne(
        { endpoint: endpoint },
        { endpoint: endpoint, usuario: req.usuario._id, p256dh: p256dh, auth: auth },
        { upsert: true }
    );
    res.status(204).end();
});

// --- Errores ----------------------------------------------------------------------

app.use('/api', function (req, res) {
    res.status(404).json({ error: 'No existe.' });
});

// Cualquier otra dirección: la aplicación React decide (lleva a la bienvenida).
app.use(function (req, res) {
    if (req.method !== 'GET') {
        return res.status(404).end();
    }
    enviarReact(res);
});

// Errores inesperados: se apuntan en la consola, pero al navegador no se le
// cuenta nada del servidor.
app.use(function (error, req, res, next) {
    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'JSON no válido.' });
    }
    if (error.type === 'entity.too.large') {
        return res.status(413).json({ error: 'Demasiados datos.' });
    }
    // Dos registros a la vez con el mismo nombre o correo: el índice único lo para.
    if (error.code === 11000) {
        return res.status(409).json({ error: 'Ese nombre de usuario o correo ya está en uso.' });
    }
    console.error(error);
    res.status(500).json({ error: 'Algo ha fallado en el servidor. Vuelve a probar.' });
});

if (require.main === module) {
    conectar().then(function () {
        avisos.empezar();
        app.listen(PUERTO, function () {
            console.log('Memento funcionando en http://localhost:' + PUERTO);
            if (!correo.configurado) {
                console.log('Correo sin configurar: no se enviarán resúmenes por email (ver .env.example).');
            }
        });
    }).catch(function (error) {
        console.error('No se puede conectar con MongoDB (' + (process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/memento') + '):', error.message);
        process.exit(1);
    });
}

module.exports = app;

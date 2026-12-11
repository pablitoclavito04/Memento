// Envío de correos (resumen diario de tareas). Solo funciona si se configura
// un servidor de correo con estas variables de entorno (ver .env.example):
//   SMTP_HOST, SMTP_PUERTO, SMTP_USUARIO, SMTP_CONTRASENA, CORREO_REMITENTE
// Sin ellas, Memento funciona igual pero no envía correos.
const nodemailer = require('nodemailer');

const configurado = Boolean(process.env.SMTP_HOST && process.env.CORREO_REMITENTE);

const transporte = configurado
    ? nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PUERTO || 587),
        secure: Number(process.env.SMTP_PUERTO) === 465,
        auth: process.env.SMTP_USUARIO
            ? { user: process.env.SMTP_USUARIO, pass: process.env.SMTP_CONTRASENA }
            : undefined
    })
    : null;

async function enviar({ para, asunto, texto }) {
    if (!transporte) {
        return false;
    }
    await transporte.sendMail({ from: process.env.CORREO_REMITENTE, to: para, subject: asunto, text: texto });
    return true;
}

module.exports = { configurado, enviar };

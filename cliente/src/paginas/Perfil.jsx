// Perfil (/perfil). Todo sale de tu cuenta (servidor, con una copia en el navegador):
// - Foto: "Cambiar foto" la recorta, la reduce y la guarda en la cuenta;
//   "Quitar foto" la borra. Sin foto, el cuadro muestra la inicial del nombre
//   (o el icono, si no hay nombre).
// - Datos personales: nombre y correo, solo para ver (se cambian en Ajustes).
// - Información de la cuenta: fecha de registro, país, fecha de nacimiento,
//   idioma elegido en Ajustes y la zona horaria del equipo.
import { useRef, useState } from 'react';
import { Link } from 'react-router';
import { useIdioma } from '../contextos/Idioma.jsx';
import { useSesion } from '../contextos/Sesion.jsx';
import useClasesPagina from '../hooks/useClasesPagina.js';

const LADO = 240; // px: el doble del cuadro (120px), para pantallas de alta densidad.
const IDIOMAS = { es: 'Español', en: 'English' };

// Recorta la imagen a un cuadrado centrado y la reduce, para que ocupe poco
// (el servidor admite fotos de 300 KB como mucho).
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

// Lee el archivo elegido como imagen y lo devuelve ya reducido.
function leerImagen(archivo) {
    return new Promise(function (resolver, rechazar) {
        const urlTemporal = URL.createObjectURL(archivo);
        const imagen = new Image();
        imagen.onload = function () {
            URL.revokeObjectURL(urlTemporal);
            resolver(reducir(imagen));
        };
        imagen.onerror = function () {
            URL.revokeObjectURL(urlTemporal);
            rechazar(new Error('La foto tiene que ser una imagen.'));
        };
        imagen.src = urlTemporal;
    });
}

// Zona horaria del equipo, con el formato de siempre: "(UTC+01:00) Madrid".
function zonaHoraria() {
    try {
        const zona = Intl.DateTimeFormat().resolvedOptions().timeZone; // "Europe/Madrid"
        const parte = new Intl.DateTimeFormat('en-US', { timeZone: zona, timeZoneName: 'longOffset' })
            .formatToParts(new Date())
            .find(function (trozo) { return trozo.type === 'timeZoneName'; });
        let desfase = parte ? parte.value.replace('GMT', 'UTC') : 'UTC';
        if (desfase === 'UTC') {
            desfase = 'UTC+00:00';
        }
        return '(' + desfase + ') ' + zona.split('/').pop().replace(/_/g, ' ');
    } catch (error) {
        return '';
    }
}

// Fecha guardada como 2026-12-10 → <time dateTime="2026-12-10">10 de diciembre de 2026</time>.
function Fecha({ valor, locale, vacio }) {
    if (!valor) {
        return vacio;
    }
    const partes = valor.split('-').map(Number);
    const texto = new Date(partes[0], partes[1] - 1, partes[2])
        .toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' });
    return <time dateTime={valor}>{texto}</time>;
}

// Una fila de "Información de la cuenta": icono y nombre del dato, y el dato.
function Dato({ icono, nombre, children }) {
    return (
        <>
            <dt className="cluster cluster--sm u-texto-secundario">
                <i className={icono} aria-hidden="true"></i>
                {nombre}
            </dt>
            <dd><strong>{children}</strong></dd>
        </>
    );
}

export default function Perfil() {
    const { t, locale } = useIdioma();
    const { usuario, ajustes, guardarFoto } = useSesion();
    useClasesPagina({ titulo: t('Perfil · Memento') });
    const [error, setError] = useState('');
    const campoFoto = useRef(null);

    const nombre = usuario.nombre || '';
    const foto = usuario.foto || '';
    const sinDatos = t('Sin datos');
    // País guardado como código (ES) → nombre en el idioma de la página (España).
    let pais = '';
    if (usuario.pais && window.Intl && Intl.DisplayNames) {
        pais = new Intl.DisplayNames([locale], { type: 'region' }).of(usuario.pais);
    }

    async function alElegirFoto(evento) {
        const archivo = evento.target.files[0];
        evento.target.value = ''; // Para poder volver a elegir la misma imagen.
        if (!archivo) {
            return;
        }
        setError('');
        try {
            if (!archivo.type.startsWith('image/')) {
                throw new Error('La foto tiene que ser una imagen.');
            }
            // Se guarda en la cuenta (servidor); si falla, se dice y no cambia.
            await guardarFoto(await leerImagen(archivo));
        } catch (fallo) {
            setError(t(fallo.message));
        }
    }

    async function quitarFoto() {
        setError('');
        try {
            await guardarFoto('');
            campoFoto.current.focus(); // El botón desaparece: el foco pasa a "Cambiar foto".
        } catch (fallo) {
            setError(t(fallo.message));
        }
    }

    // El cuadro: la foto si la hay; si no, la inicial del nombre; y si
    // tampoco hay nombre, el icono de siempre.
    let avatar = <i className="icon-circle-user" aria-hidden="true"></i>;
    if (foto) {
        // 240 × 240: el tamaño al que se guarda (LADO), el doble de como se ve.
        avatar = <img src={foto} width={LADO} height={LADO} alt={t('Tu foto de perfil')} />;
    } else if (nombre) {
        avatar = <span className="tarjeta__inicial" aria-hidden="true">{nombre.charAt(0).toUpperCase()}</span>;
    }

    return (
        <>
            <header className="cluster cluster--between">
                <hgroup className="stack stack--sm">
                    <h1 className="u-titulo-lg">{t('Perfil')}</h1>
                    <p className="u-texto-secundario">{t('Aquí puedes ver tu información personal y cambiar tu foto.')}</p>
                    <p className="u-texto-error" role="alert">{error}</p>
                </hgroup>
                <Link className="boton" to="/ajustes">
                    <i className="icon-settings" aria-hidden="true"></i>
                    {t('Ajustes')}
                </Link>
            </header>

            <form className="tarjeta" onSubmit={function (evento) { evento.preventDefault(); }}>
                <h2 className="tarjeta__titulo">{t('Datos personales')}</h2>

                <fieldset className="grid grid--lateral">
                    {/* El título del grupo de campos, para el lector de pantalla. */}
                    <legend className="u-visualmente-oculto">{t('Tu foto y tus datos')}</legend>
                    <figure className="tarjeta__foto stack stack--sm">
                        <span className="tarjeta__avatar">{avatar}</span>
                        <figcaption className="stack stack--sm">
                            <label className="boton boton--pequeno">
                                {t('Cambiar foto')}
                                <input ref={campoFoto} className="u-visualmente-oculto" type="file" id="foto" name="foto" accept="image/*" onChange={alElegirFoto} />
                            </label>
                            {foto && <button className="boton boton--secundario boton--pequeno" type="button" onClick={quitarFoto}>{t('Quitar foto')}</button>}
                        </figcaption>
                    </figure>

                    {/* Solo para ver: se cambian en Ajustes. */}
                    <p className="stack">
                        <span className="stack stack--sm">
                            <label htmlFor="usuario">{t('Nombre de usuario')}</label>
                            <input type="text" id="usuario" name="usuario" placeholder={t('Sin indicar')} autoComplete="off" readOnly tabIndex={-1} value={nombre} />
                        </span>
                        <span className="stack stack--sm">
                            <label htmlFor="correo">{t('Correo electrónico')}</label>
                            <input type="email" id="correo" name="correo" placeholder={t('Sin indicar')} autoComplete="off" readOnly tabIndex={-1} value={usuario.correo || ''} />
                        </span>
                    </p>
                </fieldset>
            </form>

            <section className="tarjeta">
                <h2 className="tarjeta__titulo">{t('Información de la cuenta')}</h2>

                <dl className="grid grid--lateral grid--tight">
                    <Dato icono="icon-calendar" nombre={t('Fecha de registro')}>
                        <Fecha valor={usuario.registro} locale={locale} vacio={sinDatos} />
                    </Dato>
                    <Dato icono="icon-map-pin" nombre={t('País o región')}>{pais || sinDatos}</Dato>
                    <Dato icono="icon-cake" nombre={t('Fecha de nacimiento')}>
                        <Fecha valor={usuario.nacimiento} locale={locale} vacio={sinDatos} />
                    </Dato>
                    <Dato icono="icon-globe" nombre={t('Idioma')}>{IDIOMAS[ajustes.idioma] || IDIOMAS.es}</Dato>
                    <Dato icono="icon-clock" nombre={t('Zona horaria')}>{zonaHoraria() || sinDatos}</Dato>
                </dl>
            </section>
        </>
    );
}

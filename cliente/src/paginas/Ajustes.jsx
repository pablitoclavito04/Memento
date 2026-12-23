// Ajustes (/ajustes). Cada cambio se guarda al momento en la cuenta
// (useSesion().guardarAjuste) y se avisa debajo del título con un mensaje que
// también leen los lectores de pantalla (role="status").
// - Notificaciones: recordatorios (piden permiso al navegador), sonido de los
//   recordatorios (el mismo que la campana de la cabecera) y resumen por correo.
// - Preferencias de tareas: vista por defecto, orden y mostrar completadas.
// - Cuenta: nombre, correo, contraseña (en dos pasos), idioma y eliminar la
//   cuenta. Los botones abren ventanas (Dialogo) con un formulario.
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { useIdioma } from '../contextos/Idioma.jsx';
import { useSesion } from '../contextos/Sesion.jsx';
import useClasesPagina from '../hooks/useClasesPagina.js';
import { pedir } from '../lib/api.js';
import { guardarSonido } from '../lib/sonido.js';
import { PATRON_CORREO, PATRON_NOMBRE, errorContrasena } from '../lib/validacion.js';
import Dialogo from '../componentes/Dialogo.jsx';

// En el iPhone y el iPad, los avisos solo existen si Memento está añadido a la
// pantalla de inicio y se abre desde ahí (lo pide Apple). Los iPad nuevos se
// presentan como un Mac, pero con pantalla táctil.
function iPhoneSinInstalar() {
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    return ios && !window.matchMedia('(display-mode: standalone)').matches;
}

// --- Filas de la página ----------------------------------------------------------

// Una fila: icono y nombre a la izquierda; explicación y control a la derecha.
function Fila({ icono, nombre, ayuda, idAyuda, children }) {
    return (
        <p className="cluster cluster--between">
            <span className="cluster cluster--sm">
                <i className={icono} aria-hidden="true"></i>
                {nombre}
            </span>
            <span className="cluster">
                <span className="u-texto-secundario u-texto-pequeno" id={idAyuda}>{ayuda}</span>
                {children}
            </span>
        </p>
    );
}

// Interruptor (casilla con role="switch").
function Interruptor({ id, icono, nombre, ayuda, describir, marcado, deshabilitado, alCambiar }) {
    const idAyuda = describir ? id + '-ayuda' : undefined;
    return (
        <Fila icono={icono} nombre={<label htmlFor={id}>{nombre}</label>} ayuda={ayuda} idAyuda={idAyuda}>
            {/* El <label> sin texto agranda la zona que se puede pulsar a 44 px de alto. */}
            <label>
                <input type="checkbox" role="switch" id={id} name={id} aria-describedby={idAyuda}
                    checked={marcado} disabled={deshabilitado}
                    onChange={function (evento) { alCambiar(evento.target.checked); }} />
            </label>
        </Fila>
    );
}

// Desplegable con sus opciones ([valor, texto]).
function Desplegable({ id, icono, nombre, ayuda, valor, opciones, alCambiar }) {
    return (
        <Fila icono={icono} nombre={<label htmlFor={id}>{nombre}</label>} ayuda={ayuda}>
            <select id={id} name={id} value={valor} onChange={function (evento) { alCambiar(evento.target.value); }}>
                {opciones.map(function (opcion) {
                    return <option key={opcion[0]} value={opcion[0]}>{opcion[1]}</option>;
                })}
            </select>
        </Fila>
    );
}

// Fila de la sección Cuenta con un botón que abre una ventana.
function FilaVentana({ icono, nombre, ayuda, boton, peligro, alAbrir }) {
    const { t } = useIdioma();
    return (
        <Fila icono={icono} nombre={<strong>{nombre}</strong>} ayuda={ayuda}>
            <button className={'boton ' + (peligro ? 'boton--peligro' : 'boton--secundario')} type="button"
                aria-haspopup="dialog" aria-label={peligro ? undefined : nombre} onClick={alAbrir}>
                {boton || t('Cambiar')}
            </button>
        </Fila>
    );
}

// --- Ventanas de la sección Cuenta -----------------------------------------------

// Campo de una ventana con su mensaje de error en rojo debajo. Con
// role="alert", el lector de pantalla lo lee en cuanto aparece; aria-invalid
// pone el borde en rojo.
function Campo({ id, etiqueta, error, referencia, ...atributos }) {
    return (
        <>
            <p className="stack stack--sm">
                <label htmlFor={id}>{etiqueta}</label>
                <input ref={referencia} id={id} name={id} required aria-invalid={error ? true : undefined}
                    aria-describedby={error !== undefined ? id + '-error' : atributos['aria-describedby']} {...atributos} />
            </p>
            {error !== undefined && <p className="u-texto-error" id={id + '-error'} role="alert">{error}</p>}
        </>
    );
}

// Ventana con un formulario. Al pulsar el botón principal (si el formulario es
// válido) se llama a alGuardar(); si lanza un error, se muestra y la ventana
// sigue abierta. Si va bien, devuelve el mensaje para la página (o null).
// "contenido" recibe { error, limpiar } para pintar los campos.
function VentanaFormulario({ abierto, titulo, boton, peligro, alGuardar, alCerrar, alAbrir, contenido }) {
    const { t } = useIdioma();
    const [error, setError] = useState('');
    const [enviando, setEnviando] = useState(false);

    // Cada vez que se abre, empieza de cero.
    useEffect(function () {
        if (abierto) {
            setError('');
            setEnviando(false);
            if (alAbrir) {
                alAbrir();
            }
        }
    }, [abierto]); // eslint-disable-line react-hooks/exhaustive-deps

    async function alEnviar(valor, formulario) {
        setEnviando(true); // Para no enviarlo dos veces mientras se comprueba.
        try {
            const mensaje = await alGuardar(formulario);
            alCerrar(mensaje);
        } catch (fallo) {
            setError(t(fallo.message));
            setEnviando(false);
        }
    }

    return (
        <Dialogo
            abierto={abierto}
            titulo={titulo}
            alEnviar={alEnviar}
            alCerrar={function () { alCerrar(null); }}
            claseCuerpo="stack"
            pie={<>
                <button className="boton boton--secundario" type="submit" value="cancelar" formNoValidate data-autofocus={peligro || undefined}>{t('Cancelar')}</button>
                <button className={'boton' + (peligro ? ' boton--peligro' : '')} type="submit" value="aceptar" disabled={enviando}>{boton}</button>
            </>}
        >
            {/* Al escribir de nuevo, desaparece el mensaje de error. */}
            {contenido({ error: error, limpiar: function () { setError(''); } })}
        </Dialogo>
    );
}

// Cambiar el nombre o el correo: un solo campo, que empieza con el valor actual.
function VentanaDato({ abierto, alCerrar, titulo, etiqueta, id, valorInicial, guardar, mensaje, ...atributos }) {
    const { t } = useIdioma();
    const [valor, setValor] = useState('');
    const campo = useRef(null);

    return (
        <VentanaFormulario
            abierto={abierto}
            titulo={titulo}
            boton={t('Guardar')}
            alAbrir={function () { setValor(valorInicial); }}
            alCerrar={alCerrar}
            alGuardar={async function () {
                try {
                    await guardar(valor.trim());
                } catch (fallo) {
                    // Por ejemplo, si otra cuenta ya lo usa: se vacía el campo y vuelve el foco.
                    setValor('');
                    campo.current.focus();
                    throw fallo;
                }
                return mensaje;
            }}
            contenido={function ({ error, limpiar }) {
                return (
                    <Campo id={id} etiqueta={etiqueta} error={error} referencia={campo} value={valor} {...atributos}
                        onChange={function (evento) { setValor(evento.target.value); limpiar(); }} />
                );
            }}
        />
    );
}

// Paso 1 de "Cambiar contraseña": la contraseña actual. Si es correcta, se
// guarda en memoria (solo mientras dura el cambio) y se pasa al paso 2.
function VentanaContrasenaActual({ abierto, alCerrar, alComprobar }) {
    const { t } = useIdioma();
    const { comprobarContrasena } = useSesion();
    const [valor, setValor] = useState('');
    const campo = useRef(null);

    return (
        <VentanaFormulario
            abierto={abierto}
            titulo={t('Cambiar contraseña')}
            boton={t('Continuar')}
            alAbrir={function () { setValor(''); }}
            alCerrar={alCerrar}
            alGuardar={async function () {
                const correcta = await comprobarContrasena(valor).catch(function (fallo) {
                    setValor('');
                    throw fallo;
                });
                if (!correcta) {
                    setValor('');
                    campo.current.focus();
                    throw new Error('La contraseña es incorrecta.');
                }
                alComprobar(valor);
                return null;
            }}
            contenido={function ({ error, limpiar }) {
                return (
                    <>
                        <p className="u-texto-secundario">{t('Para continuar, introduce tu contraseña actual.')}</p>
                        <Campo id="contrasena-actual" etiqueta={t('Contraseña actual')} error={error} referencia={campo}
                            type="password" autoComplete="current-password" value={valor}
                            onChange={function (evento) { setValor(evento.target.value); limpiar(); }} />
                    </>
                );
            }}
        />
    );
}

// Paso 2: la nueva contraseña, dos veces. Mismos requisitos que en el registro.
function VentanaContrasenaNueva({ abierto, alCerrar, actual }) {
    const { t, formato } = useIdioma();
    const { cambiarContrasena } = useSesion();
    const [nueva, setNueva] = useState('');
    const [repetida, setRepetida] = useState('');
    const campoNueva = useRef(null);
    const campoRepetida = useRef(null);

    // Mensajes del navegador si no cumple los requisitos o no coinciden.
    useEffect(function () {
        if (campoNueva.current) {
            campoNueva.current.setCustomValidity(nueva ? errorContrasena(nueva, t, formato) : '');
            campoRepetida.current.setCustomValidity(repetida && repetida !== nueva ? t('Las contraseñas no coinciden.') : '');
        }
    }, [nueva, repetida, t, formato]);

    return (
        <VentanaFormulario
            abierto={abierto}
            titulo={t('Nueva contraseña')}
            boton={t('Guardar contraseña')}
            alAbrir={function () { setNueva(''); setRepetida(''); }}
            alCerrar={alCerrar}
            alGuardar={async function () {
                try {
                    await cambiarContrasena(actual, nueva);
                } catch (fallo) {
                    setRepetida('');
                    campoRepetida.current.focus();
                    throw fallo;
                }
                return 'Contraseña actualizada.';
            }}
            contenido={function ({ error, limpiar }) {
                return (
                    <>
                        <Campo id="contrasena-nueva" etiqueta={t('Nueva contraseña')} referencia={campoNueva}
                            type="password" autoComplete="new-password" maxLength={50} aria-describedby="contrasena-nueva-ayuda"
                            value={nueva} onChange={function (evento) { setNueva(evento.target.value); limpiar(); }} />
                        <p className="u-texto-secundario u-texto-pequeno" id="contrasena-nueva-ayuda">
                            {t('De 8 a 50 caracteres, con una mayúscula, una minúscula, un número y un carácter especial.')}
                        </p>
                        <Campo id="contrasena-repetida" etiqueta={t('Confirma la nueva contraseña')} error={error} referencia={campoRepetida}
                            type="password" autoComplete="new-password" maxLength={50}
                            value={repetida} onChange={function (evento) { setRepetida(evento.target.value); limpiar(); }} />
                    </>
                );
            }}
        />
    );
}

// Eliminar la cuenta. Para evitar errores, el foco empieza en "Cancelar".
// Al eliminarla, la sesión se vacía y la ruta privada lleva a la bienvenida (App.jsx).
function VentanaEliminar({ abierto, alCerrar }) {
    const { t } = useIdioma();
    const { eliminarCuenta } = useSesion();

    return (
        <VentanaFormulario
            abierto={abierto}
            titulo={t('Eliminar cuenta')}
            boton={t('Eliminar cuenta')}
            peligro
            alCerrar={alCerrar}
            alGuardar={async function () {
                await eliminarCuenta();
                return null;
            }}
            contenido={function ({ error }) {
                return (
                    <>
                        <p>{t('Se borrarán tu cuenta y todos tus datos: tareas, perfil, foto y ajustes. Esta acción no se puede deshacer.')}</p>
                        <p className="u-texto-error" role="alert">{error}</p>
                    </>
                );
            }}
        />
    );
}

// --- Página ----------------------------------------------------------------------

export default function Ajustes() {
    const { t } = useIdioma();
    const { usuario, ajustes, guardarAjuste, cambiarDatos } = useSesion();
    useClasesPagina({ titulo: t('Ajustes · Memento') });
    // El mensaje se guarda en español y se traduce al pintarlo: así, al
    // cambiar el idioma, "Guardado." sale ya en el idioma nuevo.
    const [estado, setEstado] = useState('');
    const [ventana, setVentana] = useState(null);
    const [correoDisponible, setCorreoDisponible] = useState(false);
    // Contraseña actual comprobada en el paso 1 (solo en memoria).
    const actual = useRef('');

    const recordatorios = ajustes.recordatorios !== false;
    const sonido = ajustes.sonido !== false;

    // ¿El servidor puede enviar correos? (para el aviso del interruptor del email)
    useEffect(function () {
        pedir('GET', '/api/estado').then(function (respuesta) {
            setCorreoDisponible(Boolean(respuesta.ok && respuesta.datos.correo));
        });
    }, []);

    // Guarda un ajuste y lo avisa. Si el servidor no lo guarda, se dice en el mismo sitio.
    function guardar(nombre, valor, mensaje) {
        setEstado(mensaje || 'Guardado.');
        guardarAjuste(nombre, valor).catch(function (fallo) {
            setEstado(fallo.message);
        });
    }

    // Los recordatorios son avisos del navegador: hay que pedir permiso. Con
    // permiso, el diseño de la aplicación apunta este navegador a los avisos
    // push (DisenoAplicacion, lib/avisos.js) en cuanto cambia el ajuste.
    async function cambiarRecordatorios(activar) {
        if (!activar) {
            guardar('recordatorios', false);
            return;
        }
        if (!('Notification' in window)) {
            setEstado(iPhoneSinInstalar()
                ? 'En el iPhone y el iPad, los recordatorios solo funcionan si añades Memento a la pantalla de inicio: pulsa Compartir, luego «Añadir a pantalla de inicio», y abre Memento desde ese icono.'
                : 'Este navegador no permite mostrar avisos, así que no se pueden activar los recordatorios.');
            return;
        }
        const permiso = await Notification.requestPermission();
        if (permiso === 'granted') {
            guardar('recordatorios', true, 'Guardado. Recibirás un aviso de cada tarea pendiente según el recordatorio que elijas en ella, aunque tengas Memento cerrado.');
        } else {
            guardar('recordatorios', false, 'No se han activado: el navegador no tiene permiso para mostrar avisos. Puedes darlo en la configuración del sitio.');
        }
    }

    // Sonido: el mismo ajuste que la campana de la cabecera. Se guarda también
    // en el navegador, que es donde lo lee el aviso cuando llega (lib/sonido.js).
    function cambiarSonido(activar) {
        guardarSonido(activar);
        guardar('sonido', activar, activar ? 'Guardado. Así suena cada recordatorio.' : 'Guardado. Los recordatorios llegarán sin sonido.');
    }

    function cambiarEmail(activar) {
        let mensaje = 'Guardado.';
        if (activar) {
            mensaje = correoDisponible
                ? 'Guardado. Recibirás cada mañana un correo con tus tareas del día.'
                : 'Guardado. Este servidor todavía no tiene correo configurado, así que por ahora no se envía ninguno.';
        }
        guardar('email', activar, mensaje);
    }

    // Al cerrar una ventana, el mensaje que devuelva (si lo hay) va a la página.
    // Solo se cierra si sigue siendo la abierta: al pasar del paso 1 al 2 de la
    // contraseña, el cierre del paso 1 no debe cerrar el 2.
    function cerrar(clave) {
        return function (mensaje) {
            setVentana(function (abierta) { return abierta === clave ? null : abierta; });
            if (mensaje) {
                setEstado(mensaje);
            }
        };
    }

    function abrir(clave) {
        return function () {
            setVentana(clave);
        };
    }

    return (
        <>
            <header className="cluster cluster--between">
                <hgroup className="stack stack--sm">
                    <h1 className="u-titulo-lg">{t('Ajustes')}</h1>
                    <p className="u-texto-secundario">{t('Configura y personaliza tu experiencia. Los cambios se guardan solos.')}</p>
                    <p className="u-texto-pequeno" role="status">{estado && t(estado)}</p>
                </hgroup>
                <Link className="boton boton--secundario" to="/perfil">
                    <i className="icon-undo-2" aria-hidden="true"></i>
                    {t('Atrás')}
                </Link>
            </header>

            <form className="stack stack--lg" onSubmit={function (evento) { evento.preventDefault(); }}>
                <section className="tarjeta">
                    <h2 className="tarjeta__titulo cluster cluster--sm">
                        <i className="icon-bell" aria-hidden="true"></i>
                        {t('Notificaciones')}
                    </h2>
                    <Interruptor id="recordatorios" icono="icon-clock" nombre={t('Recordatorios de tareas')}
                        ayuda={t('Recibe un aviso cuando se acerca la hora de una tarea.')}
                        marcado={recordatorios} alCambiar={cambiarRecordatorios} />
                    {/* Sin recordatorios no hay nada que pueda sonar: se deshabilita. */}
                    <Interruptor id="sonido" icono="icon-volume-2" nombre={t('Sonido de los recordatorios')} describir
                        ayuda={t('Suena con cada recordatorio. También puedes cambiarlo con la campana de arriba.')}
                        marcado={sonido} deshabilitado={!recordatorios} alCambiar={cambiarSonido} />
                    <Interruptor id="email" icono="icon-mail" nombre={t('Notificaciones por email')}
                        ayuda={t('Recibe un resumen de tus tareas por email.')}
                        marcado={ajustes.email !== false} alCambiar={cambiarEmail} />
                </section>

                <section className="tarjeta">
                    <h2 className="tarjeta__titulo cluster cluster--sm">
                        <i className="icon-calendar" aria-hidden="true"></i>
                        {t('Preferencias de tareas')}
                    </h2>
                    <Desplegable id="vista" icono="icon-layout-grid" nombre={t('Vista por defecto')}
                        ayuda={t('Elige qué vista mostrar al iniciar sesión.')} valor={ajustes.vista}
                        opciones={[['hoy', t('Hoy')], ['mis-tareas', t('Mis tareas')]]}
                        alCambiar={function (valor) { guardar('vista', valor); }} />
                    <Desplegable id="orden" icono="icon-arrow-up-narrow-wide" nombre={t('Orden de tareas')}
                        ayuda={t('Elige cómo se ordenan las tareas en los listados.')} valor={ajustes.orden}
                        opciones={[['fecha', t('Por fecha y hora')], ['nombre', t('Por nombre')], ['estado', t('Por estado')]]}
                        alCambiar={function (valor) { guardar('orden', valor); }} />
                    <Interruptor id="completadas" icono="icon-eye" nombre={t('Mostrar tareas completadas')}
                        ayuda={t('Muestra las tareas realizadas en los listados.')}
                        marcado={ajustes.completadas !== false} alCambiar={function (valor) { guardar('completadas', valor); }} />
                </section>

                <section className="tarjeta">
                    <h2 className="tarjeta__titulo cluster cluster--sm">
                        <i className="icon-user" aria-hidden="true"></i>
                        {t('Cuenta')}
                    </h2>
                    <FilaVentana icono="icon-user" nombre={t('Cambiar nombre de usuario')}
                        ayuda={t('Actualiza tu nombre en la app.')} alAbrir={abrir('nombre')} />
                    <FilaVentana icono="icon-mail" nombre={t('Cambiar correo electrónico')}
                        ayuda={t('Actualiza tu email.')} alAbrir={abrir('correo')} />
                    <FilaVentana icono="icon-lock" nombre={t('Cambiar contraseña')}
                        ayuda={t('Actualiza tu contraseña de acceso.')} alAbrir={abrir('contrasena')} />
                    {/* El idioma cambia toda la aplicación al momento, sin recargar. */}
                    <Desplegable id="idioma" icono="icon-globe" nombre={t('Cambiar idioma')}
                        ayuda={t('Cambia el idioma de la app.')} valor={ajustes.idioma}
                        opciones={[['es', 'Español'], ['en', 'English']]}
                        alCambiar={function (valor) { guardar('idioma', valor); }} />
                    <FilaVentana icono="icon-trash-2" nombre={t('Eliminar cuenta')} peligro boton={t('Eliminar cuenta')}
                        ayuda={t('Elimina tu cuenta junto a todos tus datos.')} alAbrir={abrir('eliminar')} />
                </section>
            </form>

            <VentanaDato abierto={ventana === 'nombre'} alCerrar={cerrar('nombre')}
                titulo={t('Cambiar nombre de usuario')} etiqueta={t('Nuevo nombre de usuario')} id="nuevo-nombre"
                type="text" autoComplete="username" maxLength={24} pattern={PATRON_NOMBRE}
                valorInicial={usuario.nombre || ''} mensaje="Nombre de usuario guardado."
                guardar={function (nombre) { return cambiarDatos({ nombre: nombre }); }} />
            <VentanaDato abierto={ventana === 'correo'} alCerrar={cerrar('correo')}
                titulo={t('Cambiar correo electrónico')} etiqueta={t('Nuevo correo electrónico')} id="nuevo-correo"
                type="email" autoComplete="email" pattern={PATRON_CORREO} title={t('Un correo completo, como nombre@gmail.com')}
                valorInicial={usuario.correo || ''} mensaje="Correo electrónico guardado."
                guardar={function (correo) { return cambiarDatos({ correo: correo }); }} />
            <VentanaContrasenaActual abierto={ventana === 'contrasena'} alCerrar={cerrar('contrasena')}
                alComprobar={function (valor) { actual.current = valor; setVentana('contrasena-nueva'); }} />
            <VentanaContrasenaNueva abierto={ventana === 'contrasena-nueva'} actual={actual.current}
                alCerrar={function (mensaje) { actual.current = ''; cerrar('contrasena-nueva')(mensaje); }} />
            <VentanaEliminar abierto={ventana === 'eliminar'} alCerrar={cerrar('eliminar')} />
        </>
    );
}

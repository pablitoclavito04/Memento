// Registro en tres pasos (/registro):
//   1. Correo electrónico y su confirmación.
//   2. País o región y fecha de nacimiento.
//   3. Nombre de usuario y contraseña, con sus requisitos marcados al escribir.
// "Continuar" y "Crear cuenta" se ven bloqueados (aria-disabled, cursor de
// prohibido) hasta que el paso está completo; al pulsarlos bloqueados, el
// navegador dice qué campo falta. Si el servidor dice que el correo o el
// nombre ya los usa otra cuenta, se vuelve al paso de ese campo y se dice en él.
//
// Las comprobaciones usan las del propio navegador (required, pattern...)
// más mensajes propios con setCustomValidity.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useIdioma } from '../contextos/Idioma.jsx';
import { useSesion } from '../contextos/Sesion.jsx';
import useClasesPagina from '../hooks/useClasesPagina.js';
import { leerAjustes } from '../lib/copia.js';
import { errorContrasena, listaPaises, paisDelNavegador, PATRON_CORREO, PATRON_NOMBRE, REQUISITOS } from '../lib/validacion.js';

const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const PASOS = ['Paso 1: correo electrónico', 'Paso 2: país y fecha de nacimiento', 'Paso 3: nombre de usuario y contraseña'];
// En qué paso está cada campo que puede rechazar el servidor.
const PASO_DE_CAMPO = { correo: 0, pais: 1, nacimiento: 1, nombre: 2, contrasena: 2 };

function dos(numero) {
    return String(numero).padStart(2, '0');
}

export default function Registro() {
    const { t, formato, idioma, locale } = useIdioma();
    const { registrar } = useSesion();
    const navegar = useNavigate();
    useClasesPagina({ titulo: t('Crea tu cuenta · Memento'), html: 'u-solo-claro', body: 'pagina-acceso pagina-acceso--registro' });

    const paises = useMemo(function () {
        return listaPaises(locale);
    }, [locale]);
    const esteAnio = new Date().getFullYear();

    const [paso, setPaso] = useState(0);
    const [v, setV] = useState({
        correo: '', correo2: '',
        pais: paises.some(function (p) { return p.codigo === paisDelNavegador(); }) ? paisDelNavegador() : '',
        dia: '', mes: '', anio: '',
        nombre: '', contrasena: ''
    });
    const [verContrasena, setVerContrasena] = useState(false);
    const [completo, setCompleto] = useState(false);
    const [enviando, setEnviando] = useState(false);
    const [errorGeneral, setErrorGeneral] = useState('');
    // Mensajes del servidor por campo ({ correo: 'Ya hay una cuenta...' }).
    const [errorServidor, setErrorServidor] = useState({});
    const [informar, setInformar] = useState(null); // Campo cuyo aviso hay que mostrar.
    const [moverFoco, setMoverFoco] = useState(false);

    const campos = {
        correo: useRef(null), correo2: useRef(null), pais: useRef(null),
        dia: useRef(null), mes: useRef(null), anio: useRef(null),
        nombre: useRef(null), contrasena: useRef(null)
    };
    const titulos = [useRef(null), useRef(null), useRef(null)];
    const CAMPOS_DEL_PASO = [['correo', 'correo2'], ['pais', 'dia', 'mes', 'anio'], ['nombre', 'contrasena']];

    function cambiar(nombre, valor) {
        setV(function (anterior) {
            return Object.assign({}, anterior, { [nombre]: valor });
        });
        // Al escribir en un campo, desaparece el aviso del servidor sobre él.
        const campoServidor = nombre === 'correo2' ? 'correo' : (['dia', 'mes', 'anio'].includes(nombre) ? 'nacimiento' : nombre);
        if (errorServidor[campoServidor]) {
            setErrorServidor(Object.assign({}, errorServidor, { [campoServidor]: '' }));
        }
        setErrorGeneral('');
    }

    // Mensajes propios de cada campo, después de cada cambio. Después se mira
    // si el paso está completo para desbloquear su botón.
    useEffect(function () {
        const incompleto = t('Escribe un correo completo, como nombre@gmail.com.');
        const { correo, correo2, dia, nombre, contrasena } = campos;

        correo.current.setCustomValidity('');
        correo.current.setCustomValidity(errorServidor.correo ||
            (correo.current.validity.patternMismatch || correo.current.validity.typeMismatch ? incompleto : ''));

        correo2.current.setCustomValidity('');
        let mensaje = '';
        if (correo2.current.validity.patternMismatch || correo2.current.validity.typeMismatch) {
            mensaje = incompleto;
        } else if (v.correo2 && v.correo2.trim().toLowerCase() !== v.correo.trim().toLowerCase()) {
            mensaje = t('Los correos electrónicos no coinciden.');
        }
        correo2.current.setCustomValidity(mensaje);

        // La fecha tiene que existir (no vale el 31 de febrero) y no ser futura.
        let mensajeFecha = errorServidor.nacimiento || '';
        if (!mensajeFecha && v.dia && v.mes && v.anio) {
            const fecha = new Date(Number(v.anio), Number(v.mes) - 1, Number(v.dia));
            if (fecha.getMonth() !== Number(v.mes) - 1) {
                const nombreMes = t(MESES[Number(v.mes) - 1]);
                mensajeFecha = formato('Esa fecha no existe: {0} no tiene {1} días.', [idioma === 'es' ? nombreMes.toLowerCase() : nombreMes, v.dia]);
            } else if (fecha > new Date()) {
                mensajeFecha = t('La fecha de nacimiento no puede ser futura.');
            }
        }
        dia.current.setCustomValidity(mensajeFecha);

        nombre.current.setCustomValidity('');
        nombre.current.setCustomValidity(errorServidor.nombre ||
            (nombre.current.validity.patternMismatch ? t('Solo se pueden usar letras, números, guiones bajos (_) y puntos (.).') : ''));

        contrasena.current.setCustomValidity(errorServidor.contrasena || errorContrasena(v.contrasena, t, formato));

        setCompleto(CAMPOS_DEL_PASO[paso].every(function (c) {
            return campos[c].current.checkValidity();
        }));

        if (informar) {
            campos[informar].current.reportValidity();
            setInformar(null);
        }
    });

    // Al cambiar de paso, el foco va al título, para que el lector de pantalla lo lea.
    useEffect(function () {
        if (moverFoco) {
            titulos[paso].current.focus();
            setMoverFoco(false);
        }
    }, [paso, moverFoco]);

    // Comprueba el paso; si falta algo, el navegador lo dice en el campo.
    function pasoValido() {
        const invalido = CAMPOS_DEL_PASO[paso].map(function (c) {
            return campos[c].current;
        }).find(function (campo) {
            return !campo.checkValidity();
        });
        if (invalido) {
            invalido.reportValidity();
            return false;
        }
        return true;
    }

    function continuar() {
        if (pasoValido()) {
            setPaso(paso + 1);
            setMoverFoco(true);
        }
    }

    function alPulsarTecla(evento) {
        // Intro en un campo de los dos primeros pasos continúa (y no envía).
        if (evento.key === 'Enter' && evento.target.tagName === 'INPUT' && paso < 2) {
            evento.preventDefault();
            continuar();
        }
    }

    async function alEnviar(evento) {
        evento.preventDefault();
        if (!pasoValido()) {
            return;
        }
        setEnviando(true); // Para no crearla dos veces mientras se envía.
        try {
            await registrar({
                correo: v.correo.trim(),
                pais: v.pais,
                nacimiento: v.anio + '-' + dos(v.mes) + '-' + dos(v.dia),
                nombre: v.nombre.trim(),
                contrasena: v.contrasena,
                ajustes: { idioma: idioma }
            });
            navegar(leerAjustes().vista === 'mis-tareas' ? '/mis-tareas' : '/hoy');
        } catch (fallo) {
            setEnviando(false);
            if (fallo.campo in PASO_DE_CAMPO) {
                setErrorServidor(Object.assign({}, errorServidor, { [fallo.campo]: t(fallo.message) }));
                setPaso(PASO_DE_CAMPO[fallo.campo]);
                setInformar(fallo.campo === 'nacimiento' ? 'dia' : fallo.campo);
            } else {
                setErrorGeneral(t(fallo.message));
            }
        }
    }

    const cumplidos = REQUISITOS.map(function (r) {
        return Object.assign({}, r, { cumplido: r.prueba(v.contrasena) });
    });

    function estadoPaso(i) {
        return i < paso ? 'hecho' : (i === paso ? 'actual' : 'pendiente');
    }

    return (
        <main id="contenido" className="center container container--narrow">
            <section className="tarjeta registro">
                <header className="registro__cabecera">
                    <button className="boton-utilidad registro__atras" type="button" hidden={paso === 0}
                        onClick={function () { setPaso(paso - 1); setMoverFoco(true); }}>
                        <i className="icon-arrow-left" aria-hidden="true"></i><span className="u-visualmente-oculto">{t('Volver al paso anterior')}</span>
                    </button>

                    <ol className="registro__pasos" aria-label={t('Pasos del registro')}>
                        {PASOS.map(function (texto, i) {
                            return (
                                <li className="registro__paso" key={texto} data-estado={estadoPaso(i)} aria-current={i === paso ? 'step' : undefined}>
                                    <i className="icon-check" aria-hidden="true"></i><span className="u-visualmente-oculto">{t(texto)}</span>
                                </li>
                            );
                        })}
                    </ol>

                    <Link className="boton-utilidad registro__cerrar" to="/">
                        <i className="icon-x" aria-hidden="true"></i><span className="u-visualmente-oculto">{t('Cerrar y volver a la página de bienvenida')}</span>
                    </Link>
                </header>

                <p className="registro__logo">MEMENTO</p>
                {/* Título de la pantalla para el lector de pantalla: en el diseño
                    cada paso tiene su propio título (la leyenda de su fieldset). */}
                <h1 className="u-visualmente-oculto">{t('Crea tu cuenta')}</h1>

                <form className="stack stack--lg" method="post" noValidate onSubmit={alEnviar} onKeyDown={alPulsarTecla}>
                    {/* Paso 1: correo electrónico */}
                    <fieldset className="stack" hidden={paso !== 0}>
                        <legend className="registro__titulo" tabIndex="-1" ref={titulos[0]}>{t('Introduce el correo electrónico que usarás para tu cuenta')}</legend>
                        <p className="stack stack--sm">
                            <label htmlFor="correo">{t('Correo electrónico')}</label>
                            <input type="email" id="correo" ref={campos.correo} placeholder={t('Correo electrónico')} autoComplete="email" pattern={PATRON_CORREO} required
                                value={v.correo} onChange={function (e) { cambiar('correo', e.target.value); }} />
                        </p>
                        <p className="stack stack--sm">
                            <label htmlFor="correo-confirmacion">{t('Confirmación de correo electrónico')}</label>
                            <input type="email" id="correo-confirmacion" ref={campos.correo2} placeholder={t('Confirmación de correo electrónico')} autoComplete="email" pattern={PATRON_CORREO} required
                                value={v.correo2} onChange={function (e) { cambiar('correo2', e.target.value); }} />
                        </p>
                        <aside className="registro__aviso stack stack--sm">
                            <p>{t('No uses un correo al que puedas perder el acceso, como uno del trabajo o de clase.')}</p>
                            <p>{t('Podrás cambiarlo más adelante en Ajustes.')}</p>
                        </aside>
                        <button className="boton boton--ancho" type="button" aria-disabled={!completo} onClick={continuar}>{t('Continuar')}</button>
                    </fieldset>

                    {/* Paso 2: país o región y fecha de nacimiento */}
                    <fieldset className="stack" hidden={paso !== 1}>
                        <legend className="registro__titulo" tabIndex="-1" ref={titulos[1]}>{t('Introduce tu país o región y tu fecha de nacimiento')}</legend>
                        <p className="u-texto-secundario u-texto-centrado">{t('Estos datos aparecerán en tu perfil.')}</p>
                        <p className="stack stack--sm">
                            <label htmlFor="pais">{t('País o región')}</label>
                            <select id="pais" ref={campos.pais} autoComplete="country" required value={v.pais} onChange={function (e) { cambiar('pais', e.target.value); }}>
                                <option value="" disabled hidden>---</option>
                                {paises.map(function (p) {
                                    return <option key={p.codigo} value={p.codigo}>{p.nombre}</option>;
                                })}
                            </select>
                        </p>
                        <fieldset className="stack stack--sm">
                            <legend className="registro__leyenda"><strong>{t('Fecha de nacimiento')}</strong></legend>
                            <div className="grid grid--tight registro__fecha">
                                <p className="stack stack--sm">
                                    <label htmlFor="dia">{t('Día')}</label>
                                    <select id="dia" ref={campos.dia} autoComplete="bday-day" required value={v.dia} onChange={function (e) { cambiar('dia', e.target.value); }}>
                                        <option value="" disabled hidden>---</option>
                                        {Array.from({ length: 31 }, function (x, i) {
                                            return <option key={i} value={String(i + 1)}>{i + 1}</option>;
                                        })}
                                    </select>
                                </p>
                                <p className="stack stack--sm">
                                    <label htmlFor="mes">{t('Mes')}</label>
                                    <select id="mes" ref={campos.mes} autoComplete="bday-month" required value={v.mes} onChange={function (e) { cambiar('mes', e.target.value); }}>
                                        <option value="" disabled hidden>---</option>
                                        {MESES.map(function (mes, i) {
                                            return <option key={mes} value={String(i + 1)}>{t(mes)}</option>;
                                        })}
                                    </select>
                                </p>
                                <p className="stack stack--sm">
                                    <label htmlFor="anio">{t('Año')}</label>
                                    <select id="anio" ref={campos.anio} autoComplete="bday-year" required value={v.anio} onChange={function (e) { cambiar('anio', e.target.value); }}>
                                        <option value="" disabled hidden>---</option>
                                        {Array.from({ length: 121 }, function (x, i) {
                                            return <option key={i} value={String(esteAnio - i)}>{esteAnio - i}</option>;
                                        })}
                                    </select>
                                </p>
                            </div>
                        </fieldset>
                        <button className="boton boton--ancho" type="button" aria-disabled={!completo} onClick={continuar}>{t('Continuar')}</button>
                    </fieldset>

                    {/* Paso 3: nombre de usuario y contraseña */}
                    <fieldset className="stack" hidden={paso !== 2}>
                        <legend className="registro__titulo" tabIndex="-1" ref={titulos[2]}>{t('Elige tu nombre de usuario y tu contraseña')}</legend>
                        <p className="stack stack--sm">
                            <label htmlFor="usuario">{t('Nombre de usuario')}</label>
                            <span className="registro__ayuda u-texto-secundario u-texto-pequeno">
                                <span id="usuario-ayuda">{t('Solo letras, números, guiones bajos y puntos. Máximo 24 caracteres.')}</span>
                                <span className="registro__contador" aria-hidden="true">{v.nombre.length}/24</span>
                            </span>
                            <input type="text" id="usuario" ref={campos.nombre} placeholder={t('Nombre de usuario')} autoComplete="username" maxLength="24" pattern={PATRON_NOMBRE}
                                aria-describedby="usuario-ayuda" required value={v.nombre} onChange={function (e) { cambiar('nombre', e.target.value); }} />
                        </p>
                        <div className="stack stack--sm">
                            <label htmlFor="contrasena">{t('Contraseña')}</label>
                            <span className="registro__campo-contrasena">
                                <input type={verContrasena ? 'text' : 'password'} id="contrasena" ref={campos.contrasena} placeholder={t('Contraseña')} autoComplete="new-password" maxLength="50"
                                    aria-describedby="requisitos" required value={v.contrasena} onChange={function (e) { cambiar('contrasena', e.target.value); }} />
                                <button className="registro__ver-contrasena" type="button" aria-pressed={verContrasena} onClick={function () { setVerContrasena(!verContrasena); }}>
                                    <i className={verContrasena ? 'icon-eye-off' : 'icon-eye'} aria-hidden="true"></i>
                                    <span className="u-visualmente-oculto">{t(verContrasena ? 'Ocultar contraseña' : 'Mostrar contraseña')}</span>
                                </button>
                            </span>
                            <ul className="registro__requisitos" id="requisitos" aria-label={t('Requisitos de la contraseña')}>
                                {cumplidos.map(function (r) {
                                    return (
                                        <li key={r.clave} data-cumplido={String(r.cumplido)}>
                                            <span className="registro__marca" aria-hidden="true"><i className={r.cumplido ? 'icon-check' : 'icon-x'}></i></span>
                                            {t(r.texto)}
                                            <span className="u-visualmente-oculto">{' ' + t(r.cumplido ? '(cumplido)' : '(pendiente)')}</span>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                        {errorGeneral && <p className="u-texto-error" role="alert">{errorGeneral}</p>}
                        <button className="boton boton--ancho" type="submit" aria-disabled={!completo} disabled={enviando}>{t('Crear cuenta')}</button>
                    </fieldset>
                </form>

                <p className="u-texto-secundario u-texto-centrado">{t('¿Ya tienes cuenta?')} <Link to="/iniciar-sesion">{t('Iniciar sesión')}</Link></p>
            </section>
        </main>
    );
}

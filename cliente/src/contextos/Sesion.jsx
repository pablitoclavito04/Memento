// Sesión y datos de la cuenta, compartidos por toda la aplicación:
//   const { usuario, ajustes, cargando, iniciarSesion, cerrarSesion, ... } = useSesion();
// También los cambios de la cuenta que se hacen en Perfil y Ajustes (foto,
// nombre, correo, contraseña y eliminar la cuenta).
// Al abrir Memento se pide al servidor quién eres (/api/yo). Mientras llega,
// se usa la copia del navegador (lib/copia.js), así la página no espera.
// La sesión se cierra sola al cerrar todas las pestañas de Memento (ver abajo).
// "usuario" es null si no has iniciado sesión; "salida" es true si es porque
// acabas de cerrar la sesión o de eliminar la cuenta (para ir a la bienvenida).
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { pedir, pedirOFallar } from '../lib/api.js';
import { borrarCopia, guardarAjustes, guardarCopia, leerAjustes, zonaHoraria } from '../lib/copia.js';

const ContextoSesion = createContext(null);

// --- La sesión dura mientras Memento esté abierto ----------------------------------
// Al cerrar todas las pestañas de Memento, la sesión se cierra: la próxima vez
// hay que volver a escribir el usuario y la contraseña.
// - sessionStorage se borra al cerrar la pestaña, pero no al recargarla. Ahí
//   se guarda una marca mientras hay sesión.
// - Una pestaña nueva no tiene la marca: pregunta a las demás pestañas de
//   Memento (BroadcastChannel) si alguna sigue abierta con la sesión iniciada.
//   Si ninguna contesta, se cierra la sesión que hubiera.
// Los recordatorios no dependen de esto: van con la cuenta, no con la sesión.
const MARCA = 'memento-abierta';
const CANAL = 'memento-sesion';
const ESTA_PESTANA = Math.random().toString(36).slice(2);

function marcarAbierta(abierta) {
    try {
        if (abierta) {
            sessionStorage.setItem(MARCA, '1');
        } else {
            sessionStorage.removeItem(MARCA);
        }
    } catch {
        // Sin sessionStorage (modo muy restringido): no se puede marcar.
    }
}

// Pregunta a las otras pestañas si alguna tiene la sesión abierta. Espera
// como mucho 300 ms la respuesta.
function hayOtraPestanaAbierta() {
    return new Promise(function (resolver) {
        if (!('BroadcastChannel' in window)) {
            resolver(false);
            return;
        }
        const canal = new BroadcastChannel(CANAL);
        const espera = setTimeout(function () {
            canal.close();
            resolver(false);
        }, 300);
        canal.onmessage = function (evento) {
            if (evento.data && evento.data.tipo === 'abierta' && evento.data.para === ESTA_PESTANA) {
                clearTimeout(espera);
                canal.close();
                resolver(true);
            }
        };
        canal.postMessage({ tipo: 'pregunta', de: ESTA_PESTANA });
    });
}

async function sigueAbierta() {
    try {
        if (sessionStorage.getItem(MARCA)) {
            return true;
        }
    } catch {
        // Sin sessionStorage: se pregunta a las demás pestañas.
    }
    return hayOtraPestanaAbierta();
}

export function ProveedorSesion({ children }) {
    const [estado, setEstado] = useState({ cargando: true, usuario: null, ajustes: leerAjustes() });

    // Guarda lo que devuelve el servidor en el estado y en la copia.
    const aplicar = useCallback(function (datos) {
        guardarCopia(datos);
        marcarAbierta(true);
        setEstado({ cargando: false, usuario: datos.usuario, ajustes: leerAjustes() });
    }, []);

    // Contesta a las pestañas nuevas que preguntan si hay alguna abierta.
    const conSesion = Boolean(estado.usuario);
    useEffect(function () {
        if (!conSesion || !('BroadcastChannel' in window)) {
            return undefined;
        }
        const canal = new BroadcastChannel(CANAL);
        canal.onmessage = function (evento) {
            if (evento.data && evento.data.tipo === 'pregunta' && evento.data.de !== ESTA_PESTANA) {
                canal.postMessage({ tipo: 'abierta', para: evento.data.de });
            }
        };
        return function () {
            canal.close();
        };
    }, [conSesion]);

    useEffect(function () {
        sigueAbierta().then(async function (abierta) {
            if (!abierta) {
                // Memento estaba cerrado: se cierra la sesión que quedara.
                await pedir('DELETE', '/api/sesion');
                borrarCopia(false);
            }
            return pedir('GET', '/api/yo');
        }).then(function (respuesta) {
            if (respuesta.ok) {
                aplicar(respuesta.datos);
                // La zona horaria del equipo, para que los avisos lleguen a su hora.
                if (respuesta.datos.usuario.zona !== zonaHoraria()) {
                    pedir('PATCH', '/api/yo', { zona: zonaHoraria() }).then(function (cambio) {
                        if (cambio.ok) {
                            aplicar(cambio.datos);
                        }
                    });
                }
            } else {
                setEstado(function (anterior) {
                    return { cargando: false, usuario: null, ajustes: anterior.ajustes };
                });
            }
        });
    }, [aplicar]);

    const iniciarSesion = useCallback(async function (nombre, contrasena) {
        aplicar(await pedirOFallar('POST', '/api/sesion', { nombre: nombre, contrasena: contrasena, zona: zonaHoraria() }));
    }, [aplicar]);

    const registrar = useCallback(async function (datos) {
        aplicar(await pedirOFallar('POST', '/api/registro', Object.assign({ zona: zonaHoraria() }, datos)));
    }, [aplicar]);

    const cerrarSesion = useCallback(async function () {
        await pedir('DELETE', '/api/sesion');
        borrarCopia(false);
        marcarAbierta(false);
        setEstado({ cargando: false, usuario: null, salida: true, ajustes: leerAjustes() });
    }, []);

    // Guarda un ajuste: al momento en la página y, después, en el servidor.
    const guardarAjuste = useCallback(async function (nombre, valor) {
        const ajustes = Object.assign(leerAjustes(), { [nombre]: valor });
        guardarAjustes(ajustes);
        setEstado(function (anterior) {
            return Object.assign({}, anterior, { ajustes: ajustes });
        });
        await pedirOFallar('PUT', '/api/yo/ajustes', { [nombre]: valor });
    }, []);

    // Cambia el nombre o el correo ({ nombre } o { correo }). Si ya lo usa
    // otra cuenta, lanza un Error con el mensaje del servidor.
    const cambiarDatos = useCallback(async function (cambios) {
        aplicar(await pedirOFallar('PATCH', '/api/yo', cambios));
    }, [aplicar]);

    // Foto de perfil (data URL ya reducida) o '' para quitarla. Se guarda en
    // el servidor y, si va bien, en la página y en la copia.
    const guardarFoto = useCallback(async function (foto) {
        if (foto) {
            await pedirOFallar('PUT', '/api/yo/foto', { foto: foto });
        } else {
            await pedirOFallar('DELETE', '/api/yo/foto');
        }
        setEstado(function (anterior) {
            const usuario = Object.assign({}, anterior.usuario, { foto: foto });
            guardarCopia({ usuario: usuario, ajustes: anterior.ajustes });
            return Object.assign({}, anterior, { usuario: usuario });
        });
    }, []);

    // Primer paso de "Cambiar contraseña": true si la actual es correcta.
    const comprobarContrasena = useCallback(async function (contrasena) {
        const datos = await pedirOFallar('POST', '/api/yo/contrasena/comprobar', { contrasena: contrasena });
        return datos.correcta === true;
    }, []);

    // Segundo paso: el servidor vuelve a pedir la actual, por seguridad.
    const cambiarContrasena = useCallback(async function (actual, nueva) {
        await pedirOFallar('PUT', '/api/yo/contrasena', { actual: actual, nueva: nueva });
    }, []);

    // Elimina la cuenta con todos sus datos y borra toda la copia del navegador.
    const eliminarCuenta = useCallback(async function () {
        await pedirOFallar('DELETE', '/api/yo');
        borrarCopia(true);
        marcarAbierta(false);
        setEstado({ cargando: false, usuario: null, salida: true, ajustes: leerAjustes() });
    }, []);

    const valor = useMemo(function () {
        return Object.assign({}, estado, {
            aplicar: aplicar,
            iniciarSesion: iniciarSesion,
            registrar: registrar,
            cerrarSesion: cerrarSesion,
            guardarAjuste: guardarAjuste,
            cambiarDatos: cambiarDatos,
            guardarFoto: guardarFoto,
            comprobarContrasena: comprobarContrasena,
            cambiarContrasena: cambiarContrasena,
            eliminarCuenta: eliminarCuenta,
            // Página a la que se entra: la "Vista por defecto" de Ajustes.
            paginaInicial: estado.ajustes.vista === 'mis-tareas' ? '/mis-tareas' : '/hoy'
        });
    }, [estado, aplicar, iniciarSesion, registrar, cerrarSesion, guardarAjuste,
        cambiarDatos, guardarFoto, comprobarContrasena, cambiarContrasena, eliminarCuenta]);

    return <ContextoSesion.Provider value={valor}>{children}</ContextoSesion.Provider>;
}

export function useSesion() {
    return useContext(ContextoSesion);
}

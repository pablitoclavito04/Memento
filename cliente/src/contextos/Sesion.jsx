// Sesión y datos de la cuenta, compartidos por toda la aplicación:
//   const { usuario, ajustes, cargando, iniciarSesion, cerrarSesion, ... } = useSesion();
// También los cambios de la cuenta que se hacen en Perfil y Ajustes (foto,
// nombre, correo, contraseña y eliminar la cuenta).
// Al abrir Memento se pide al servidor quién eres (/api/yo). Mientras llega,
// se usa la copia del navegador (lib/copia.js), así la página no espera.
// "usuario" es null si no has iniciado sesión; "salida" es true si es porque
// acabas de cerrar la sesión o de eliminar la cuenta (para ir a la bienvenida).
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { pedir, pedirOFallar } from '../lib/api.js';
import { borrarCopia, guardarAjustes, guardarCopia, leerAjustes, zonaHoraria } from '../lib/copia.js';

const ContextoSesion = createContext(null);

export function ProveedorSesion({ children }) {
    const [estado, setEstado] = useState({ cargando: true, usuario: null, ajustes: leerAjustes() });

    // Guarda lo que devuelve el servidor en el estado y en la copia.
    const aplicar = useCallback(function (datos) {
        guardarCopia(datos);
        setEstado({ cargando: false, usuario: datos.usuario, ajustes: leerAjustes() });
    }, []);

    useEffect(function () {
        pedir('GET', '/api/yo').then(function (respuesta) {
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

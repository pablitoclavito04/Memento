// Sesión y datos de la cuenta, compartidos por toda la aplicación:
//   const { usuario, ajustes, cargando, iniciarSesion, cerrarSesion, ... } = useSesion();
// Al abrir Memento se pide al servidor quién eres (/api/yo). Mientras llega,
// se usa la copia del navegador (lib/copia.js), así la página no espera.
// "usuario" es null si no has iniciado sesión.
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
        setEstado({ cargando: false, usuario: null, ajustes: leerAjustes() });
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

    const valor = useMemo(function () {
        return Object.assign({}, estado, {
            aplicar: aplicar,
            iniciarSesion: iniciarSesion,
            registrar: registrar,
            cerrarSesion: cerrarSesion,
            guardarAjuste: guardarAjuste,
            // Página a la que se entra: la "Vista por defecto" de Ajustes.
            // (Mientras Hoy y Mis tareas no estén en React, son las antiguas.)
            paginaInicial: estado.ajustes.vista === 'mis-tareas' ? '/mis-tareas.html' : '/pagina-princiapl.html'
        });
    }, [estado, aplicar, iniciarSesion, registrar, cerrarSesion, guardarAjuste]);

    return <ContextoSesion.Provider value={valor}>{children}</ContextoSesion.Provider>;
}

export function useSesion() {
    return useContext(ContextoSesion);
}

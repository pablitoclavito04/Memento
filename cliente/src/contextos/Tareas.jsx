// Tareas de la cuenta, compartidas por Hoy, Mis tareas y los formularios:
//   const { tareas, cargando, crear, actualizar, eliminar, marcar, delDia } = useTareas();
// Se piden al servidor una vez al entrar en la aplicación y se guardan en
// memoria; cada cambio se envía al servidor y, al guardarse, React vuelve a
// pintar lo que haga falta. Marcar una tarea se ve al momento y, si el
// servidor no lo guarda, se deshace.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { pedir, pedirOFallar } from '../lib/api.js';
import { hecha, ocurreEl } from '../lib/fechas.js';

const ContextoTareas = createContext(null);

export function ProveedorTareas({ children }) {
    const [tareas, setTareas] = useState([]);
    const [cargando, setCargando] = useState(true);

    useEffect(function () {
        pedir('GET', '/api/tareas').then(function (respuesta) {
            setTareas(respuesta.ok ? respuesta.datos.tareas : []);
            setCargando(false);
        });
    }, []);

    function reemplazar(tarea) {
        setTareas(function (lista) {
            return lista.map(function (t) {
                return t.id === tarea.id ? tarea : t;
            });
        });
    }

    const crear = useCallback(async function (datos) {
        const { tarea } = await pedirOFallar('POST', '/api/tareas', datos);
        setTareas(function (lista) {
            return lista.concat(tarea);
        });
        return tarea;
    }, []);

    const actualizar = useCallback(async function (id, datos) {
        const { tarea } = await pedirOFallar('PUT', '/api/tareas/' + encodeURIComponent(id), datos);
        reemplazar(tarea);
        return tarea;
    }, []);

    const eliminar = useCallback(async function (id) {
        await pedirOFallar('DELETE', '/api/tareas/' + encodeURIComponent(id));
        setTareas(function (lista) {
            return lista.filter(function (t) {
                return t.id !== id;
            });
        });
    }, []);

    const marcar = useCallback(async function (tarea, fecha, valor) {
        const hechas = (tarea.hechas || []).filter(function (dia) {
            return dia !== fecha;
        });
        if (valor) {
            hechas.push(fecha);
        }
        reemplazar(Object.assign({}, tarea, { hechas: hechas }));
        try {
            reemplazar((await pedirOFallar('PUT', '/api/tareas/' + encodeURIComponent(tarea.id) + '/hecha', { fecha: fecha, hecha: valor })).tarea);
        } catch (error) {
            reemplazar(tarea); // El servidor no lo ha guardado: se deshace.
            throw error;
        }
    }, []);

    const valor = useMemo(function () {
        return {
            tareas: tareas,
            cargando: cargando,
            crear: crear,
            actualizar: actualizar,
            eliminar: eliminar,
            marcar: marcar,
            // Las tareas de un día: { tarea, fecha, hecha } por cada una que toca.
            delDia: function (fecha) {
                return tareas.filter(function (t) {
                    return ocurreEl(t, fecha);
                }).map(function (t) {
                    return { tarea: t, fecha: fecha, hecha: hecha(t, fecha) };
                });
            }
        };
    }, [tareas, cargando, crear, actualizar, eliminar, marcar]);

    return <ContextoTareas.Provider value={valor}>{children}</ContextoTareas.Provider>;
}

export function useTareas() {
    return useContext(ContextoTareas);
}

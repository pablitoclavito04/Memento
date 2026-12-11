// Formularios de Nueva tarea y Editar tarea (<form data-formulario-tarea>).
// - Nueva: todos los campos empiezan vacíos (la fecha y la hora las elige la
//   persona). Al crearla, vas a Hoy si es de hoy, o a Mis tareas si es de otro día.
// - Editar: la tarea llega en la dirección (editar-tarea.html?id=...). Se
//   rellenan los campos; "Guardar cambios" guarda y vuelve a Mis tareas, y
//   "Eliminar tarea" pide confirmación en una ventana antes de borrarla.
(function () {
    // Traducción (js/idioma.js): si no está cargado, el texto se queda en español.
    const I = window.MementoIdioma || { idioma: 'es', locale: 'es-ES', t: function (texto) { return texto; }, formato: function (p, v) { return p.replace(/\{(\d)\}/g, function (h, i) { return v[Number(i)]; }); } };
    const T = window.MementoTareas;
    const formulario = document.querySelector('form[data-formulario-tarea]');
    if (!formulario || !T) {
        return;
    }
    const modo = formulario.dataset.formularioTarea; // "nueva" o "editar"
    const campos = formulario.elements;
    const CAMPOS = ['nombre', 'descripcion', 'fecha', 'hora', 'repeticion', 'recordatorio'];

    function leerFormulario() {
        const datos = {};
        CAMPOS.forEach(function (nombre) {
            datos[nombre] = campos[nombre].value;
        });
        return datos;
    }

    // Un nombre hecho solo de espacios no vale (required sí lo aceptaría).
    campos.nombre.addEventListener('input', function () {
        campos.nombre.setCustomValidity(campos.nombre.value.trim() ? '' : I.t('Escribe el nombre de la tarea.'));
    });

    // Error del servidor (sin conexión, por ejemplo): en rojo, encima de los botones.
    const botones = formulario.querySelector('.cluster--end');
    function mostrarError(texto) {
        let error = formulario.querySelector('.u-texto-error');
        if (!error) {
            error = document.createElement('p');
            error.className = 'u-texto-error';
            error.setAttribute('role', 'alert');
            botones.before(error);
        }
        error.textContent = texto;
    }

    // Envía el formulario: se bloquea el botón mientras se guarda, para no
    // guardar dos veces, y se va a "destino" si sale bien.
    function alEnviar(guardar) {
        formulario.addEventListener('submit', async function (evento) {
            evento.preventDefault();
            if (!formulario.reportValidity()) {
                return;
            }
            const boton = formulario.querySelector('button[type="submit"]');
            boton.disabled = true;
            try {
                window.location.href = await guardar(leerFormulario());
            } catch (error) {
                mostrarError(error.message);
                boton.disabled = false;
            }
        });
    }

    // --- Nueva tarea ------------------------------------------------------------

    if (modo === 'nueva') {
        alEnviar(async function (datos) {
            const tarea = await T.crear(datos);
            return tarea.fecha === T.hoy() ? 'pagina-princiapl.html' : 'mis-tareas.html';
        });
        return;
    }

    // --- Editar tarea -----------------------------------------------------------
    // La tarea llega del servidor: se espera a tenerla para rellenar los campos.

    T.listo.then(function () {
        const id = new URLSearchParams(window.location.search).get('id');
        const tarea = id && T.obtener(id);

        // Sin tarea (dirección sin id o tarea borrada): se explica y se ofrece volver.
        if (!tarea) {
            const aviso = document.createElement('div');
            aviso.className = 'tarjeta stack';
            const texto = document.createElement('p');
            texto.textContent = I.t('Esta tarea no existe o se ha eliminado.');
            const volver = document.createElement('a');
            volver.className = 'boton';
            volver.href = 'mis-tareas.html';
            volver.textContent = I.t('Volver a Mis tareas');
            const fila = document.createElement('p');
            fila.append(volver);
            aviso.append(texto, fila);
            formulario.replaceWith(aviso);
            return;
        }

        CAMPOS.forEach(function (nombre) {
            campos[nombre].value = tarea[nombre] || '';
        });

        alEnviar(async function (datos) {
            await T.actualizar(tarea.id, datos);
            return 'mis-tareas.html';
        });

        // Eliminar: ventana de confirmación (<dialog data-confirmar-eliminar>),
        // con el foco en "Cancelar" para no borrar sin querer.
        const dialogo = document.querySelector('[data-confirmar-eliminar]');
        const eliminar = formulario.querySelector('[data-eliminar-tarea]');
        if (!dialogo || !eliminar) {
            return;
        }
        eliminar.addEventListener('click', function () {
            dialogo.querySelector('[data-texto-eliminar]').textContent =
                I.formato('Se eliminará la tarea «{0}». Esta acción no se puede deshacer.', [tarea.nombre]);
            dialogo.returnValue = '';
            dialogo.showModal();
        });
        dialogo.addEventListener('close', async function () {
            if (dialogo.returnValue !== 'aceptar') {
                return;
            }
            try {
                await T.eliminar(tarea.id);
                window.location.href = 'mis-tareas.html';
            } catch (error) {
                mostrarError(error.message);
            }
        });
        // Pulsar fuera de la ventana la cierra sin borrar.
        dialogo.addEventListener('click', function (evento) {
            if (evento.target === dialogo) {
                dialogo.close();
            }
        });
    });
})();

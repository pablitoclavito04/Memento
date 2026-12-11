// Tablas de tareas, pintadas con las tareas de tu cuenta (js/tareas.js):
// - Hoy (<table data-lista="hoy">): las tareas que tocan hoy.
// - Mis tareas (<table data-lista="todas">): todas, cada una con su próximo
//   día (las que se repiten) o su fecha. Con búsqueda y páginas.
//
// En las dos se aplican los ajustes "Orden de tareas" y "Mostrar tareas
// completadas". Al marcar una tarea, se guarda y su etiqueta cambia al momento.
// Los nombres se escriben con textContent: nunca como HTML.
(function () {
    // Traducción (js/idioma.js): si no está cargado, el texto se queda en español.
    const I = window.MementoIdioma || { idioma: 'es', locale: 'es-ES', t: function (texto) { return texto; }, formato: function (p, v) { return p.replace(/\{(\d)\}/g, function (h, i) { return v[Number(i)]; }); } };
    const T = window.MementoTareas;
    const P = window.MementoPreferencias;
    if (!T) {
        return;
    }

    const tabla = document.querySelector('table[data-lista]');
    if (!tabla) {
        return;
    }
    const lista = tabla.dataset.lista; // "hoy" o "todas"
    const cuerpo = tabla.querySelector('tbody');
    const columnas = tabla.querySelectorAll('thead th').length;
    const busqueda = document.querySelector('input[type="search"][name="buscar"]');
    const sinResultados = document.querySelector('[data-resultados-busqueda]');
    const porPagina = document.getElementById('por-pagina');
    const paginacion = document.querySelector('[data-paginacion]');
    let pagina = 1;
    let marcando = false; // Al marcar una casilla no se repinta la tabla.

    function ajustes() {
        return P ? P.leerAjustes() : { orden: 'fecha', completadas: true };
    }

    function sinTildes(texto) {
        return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
    }

    // --- Qué filas se ven -----------------------------------------------------

    function elementos() {
        const hoy = T.hoy();
        if (lista === 'hoy') {
            return T.delDia(hoy);
        }
        return T.todas().map(function (tarea) {
            const fecha = T.proxima(tarea, hoy);
            return { tarea: tarea, fecha: fecha, hecha: T.hecha(tarea, fecha) };
        });
    }

    function comparar(orden) {
        return function (a, b) {
            if (orden === 'nombre') {
                return a.tarea.nombre.localeCompare(b.tarea.nombre, I.locale);
            }
            if (orden === 'estado' && a.hecha !== b.hecha) {
                return a.hecha ? 1 : -1; // Pendientes primero.
            }
            // Por fecha y hora (también desempata "Por estado").
            return (a.fecha + 'T' + a.tarea.hora).localeCompare(b.fecha + 'T' + b.tarea.hora);
        };
    }

    // --- Pintar ---------------------------------------------------------------

    function celda(contenido, etiqueta) {
        const td = document.createElement(etiqueta || 'td');
        td.className = etiqueta === 'th' ? 'fila-tarea__nombre' : 'fila-tarea__celda';
        if (etiqueta === 'th') {
            td.scope = 'row';
        }
        if (typeof contenido === 'string') {
            td.textContent = contenido;
        } else if (contenido) {
            td.append(contenido);
        }
        return td;
    }

    function tiempo(valor, texto) {
        const elemento = document.createElement('time');
        elemento.dateTime = valor;
        elemento.textContent = texto;
        return elemento;
    }

    function etiquetaEstado(hecha) {
        const etiqueta = document.createElement('span');
        etiqueta.className = 'etiqueta-estado etiqueta-estado--' + (hecha ? 'realizada' : 'pendiente');
        etiqueta.textContent = I.t(hecha ? 'Realizada' : 'Pendiente');
        return etiqueta;
    }

    function fila(elemento) {
        const tarea = elemento.tarea;
        const tr = document.createElement('tr');
        tr.className = 'fila-tarea';
        tr.dataset.id = tarea.id;
        tr.dataset.fecha = elemento.fecha;

        const casilla = document.createElement('input');
        casilla.className = 'casilla-tarea';
        casilla.type = 'checkbox';
        casilla.checked = elemento.hecha;
        casilla.setAttribute('aria-label', I.formato('Marcar {0} como realizada', [tarea.nombre]));
        tr.append(celda(casilla));

        if (lista === 'todas') {
            tr.append(celda(tiempo(elemento.fecha, T.deTexto(elemento.fecha).toLocaleDateString(I.locale))));
        }
        tr.append(celda(tiempo(tarea.hora, tarea.hora)));
        tr.append(celda(tarea.nombre, 'th'));
        tr.append(celda(etiquetaEstado(elemento.hecha)));

        if (lista === 'todas') {
            const editar = document.createElement('a');
            editar.className = 'boton boton--secundario';
            editar.href = 'editar-tarea.html?id=' + encodeURIComponent(tarea.id);
            editar.textContent = I.t('Editar');
            editar.setAttribute('aria-label', I.formato('Editar {0}', [tarea.nombre]));
            tr.append(celda(editar));
        }
        return tr;
    }

    // Fila con un mensaje cuando no hay ninguna tarea que mostrar.
    function filaVacia(texto) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.className = 'panel-tareas__vacio';
        td.colSpan = columnas;
        td.textContent = texto;
        tr.append(td);
        return tr;
    }

    function pintar() {
        const opciones = ajustes();
        const todos = elementos();
        let visibles = todos.filter(function (elemento) {
            return opciones.completadas || !elemento.hecha;
        });

        const texto = busqueda ? sinTildes(busqueda.value) : '';
        if (texto) {
            visibles = visibles.filter(function (elemento) {
                return sinTildes(elemento.tarea.nombre).indexOf(texto) !== -1;
            });
        }
        visibles.sort(comparar(opciones.orden));

        // Páginas (solo en Mis tareas).
        let paginas = 1;
        if (porPagina) {
            const tamano = Number(porPagina.value) || 5;
            paginas = Math.max(1, Math.ceil(visibles.length / tamano));
            pagina = Math.min(pagina, paginas);
            visibles = visibles.slice((pagina - 1) * tamano, pagina * tamano);
        }

        cuerpo.replaceChildren();
        if (!todos.length) {
            cuerpo.append(filaVacia(lista === 'hoy'
                ? I.t('No tienes tareas para hoy. Crea una con «Nueva tarea».')
                : I.t('Todavía no tienes tareas. Crea la primera con «Nueva tarea».')));
        } else if (!visibles.length && !texto) {
            cuerpo.append(filaVacia(I.t('Todas tus tareas están completadas y ocultas. Puedes mostrarlas en Ajustes.')));
        } else {
            visibles.forEach(function (elemento) {
                cuerpo.append(fila(elemento));
            });
        }

        if (sinResultados) {
            sinResultados.textContent = texto && !visibles.length
                ? I.formato('No hay ninguna tarea que coincida con «{0}».', [busqueda.value.trim()])
                : '';
        }

        document.querySelectorAll('[data-titulo-tareas]').forEach(function (titulo) {
            titulo.textContent = lista === 'hoy'
                ? I.formato('Tareas de hoy ({0})', [todos.length])
                : I.formato('Todas tus tareas ({0})', [todos.length]);
        });

        pintarPaginacion(paginas);
    }

    function pintarPaginacion(paginas) {
        if (!paginacion) {
            return;
        }
        paginacion.hidden = paginas <= 1;
        paginacion.querySelector('[data-pagina-estado]').textContent = I.formato('Página {0} de {1}', [pagina, paginas]);
        paginacion.querySelector('[data-pagina-anterior]').disabled = pagina <= 1;
        paginacion.querySelector('[data-pagina-siguiente]').disabled = pagina >= paginas;
    }

    // --- Interacción ----------------------------------------------------------

    cuerpo.addEventListener('change', function (evento) {
        const casilla = evento.target;
        if (!casilla.matches('.casilla-tarea')) {
            return;
        }
        const tr = casilla.closest('.fila-tarea');
        marcando = true;
        // Si el servidor no lo guarda, se deshace (js/tareas.js) y se repinta.
        T.marcar(tr.dataset.id, tr.dataset.fecha, casilla.checked).catch(function () {
            pintar();
        });
        marcando = false;
        tr.querySelector('.etiqueta-estado').replaceWith(etiquetaEstado(casilla.checked));
    });

    if (busqueda) {
        // La búsqueda es al momento: Intro no envía el formulario.
        busqueda.form.addEventListener('submit', function (evento) {
            evento.preventDefault();
        });
        busqueda.addEventListener('input', function () {
            pagina = 1;
            pintar();
        });
    }

    if (porPagina) {
        // Se recuerda cuántas tareas por página quieres.
        const guardado = P && P.leerAjustes().porPagina;
        if (guardado) {
            porPagina.value = guardado;
        }
        porPagina.addEventListener('change', function () {
            if (P) {
                P.guardarAjuste('porPagina', porPagina.value);
            }
            pagina = 1;
            pintar();
        });
    }

    if (paginacion) {
        paginacion.querySelector('[data-pagina-anterior]').addEventListener('click', function () {
            pagina--;
            pintar();
        });
        paginacion.querySelector('[data-pagina-siguiente]').addEventListener('click', function () {
            pagina++;
            pintar();
        });
    }

    // Si cambian las tareas (otra pestaña, por ejemplo), se repinta.
    window.addEventListener('memento:tareas', function () {
        if (!marcando) {
            pintar();
        }
    });

    // Las tareas llegan del servidor: se pinta en cuanto están.
    T.listo.then(pintar);
})();

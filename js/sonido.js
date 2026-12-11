// Sonido de los recordatorios: el sonido propio de Memento que acompaña a
// cada recordatorio de tarea. Se controla en dos sitios, que son el mismo
// ajuste (se guarda en el navegador como "memento-sonido"):
// - La campana de la cabecera: atajo para silenciarlo o activarlo.
// - El interruptor "Sonido de los recordatorios" de Ajustes (js/ajustes.js).
//
// El sonido solo tiene sentido si los recordatorios están activados. Si no lo
// están, la campana se ve tachada, explica por qué y lleva a Ajustes.
//
// El sonido son dos notas que suben (sol y do), hechas con el propio navegador
// (Web Audio), sin archivos de audio. Al activarlo suena una vez de muestra.
(function () {
    const CLAVE = 'memento-sonido';
    let contexto = null;

    function activo() {
        try {
            return localStorage.getItem(CLAVE) !== 'desactivado'; // Activado por defecto.
        } catch (error) {
            return true;
        }
    }

    function guardar(valor) {
        try {
            localStorage.setItem(CLAVE, valor ? 'activado' : 'desactivado');
        } catch (error) {
            // Si no se puede guardar, el cambio vale solo para esta página.
        }
    }

    // Se lee directamente lo guardado por js/preferencias.js, porque esta
    // página puede no cargar ese script. Activados por defecto, como allí.
    function recordatoriosActivos() {
        try {
            const ajustes = JSON.parse(localStorage.getItem('memento-ajustes')) || {};
            return ajustes.recordatorios !== false;
        } catch (error) {
            return true;
        }
    }

    // Una nota: empieza al momento y se apaga poco a poco, como una campanita.
    function nota(frecuencia, inicio, duracion) {
        const oscilador = contexto.createOscillator();
        const volumen = contexto.createGain();
        oscilador.type = 'sine';
        oscilador.frequency.value = frecuencia;
        volumen.gain.setValueAtTime(0.0001, inicio);
        volumen.gain.exponentialRampToValueAtTime(0.25, inicio + 0.015);
        volumen.gain.exponentialRampToValueAtTime(0.0001, inicio + duracion);
        oscilador.connect(volumen).connect(contexto.destination);
        oscilador.start(inicio);
        oscilador.stop(inicio + duracion);
    }

    function sonar() {
        const Contexto = window.AudioContext || window.webkitAudioContext;
        if (!Contexto) {
            return; // Navegador sin Web Audio: sin sonido.
        }
        contexto = contexto || new Contexto();
        // Los navegadores pausan el audio hasta que la persona toca la página.
        if (contexto.state === 'suspended') {
            contexto.resume();
        }
        const ahora = contexto.currentTime;
        nota(783.99, ahora, 0.35); // Sol
        nota(1046.5, ahora + 0.12, 0.6); // Do, más agudo y más largo
    }

    // La campana: el icono, el texto, el tooltip (js/tooltips.js) y aria-pressed
    // dicen el estado.
    function actualizarBotones() {
        const recordatorios = recordatoriosActivos();
        const encendido = recordatorios && activo();
        document.querySelectorAll('[data-sonido]').forEach(function (boton) {
            boton.querySelector('i').className = encendido ? 'icon-bell' : 'icon-bell-off';
            if (recordatorios) {
                boton.setAttribute('aria-pressed', String(encendido));
                boton.querySelector('.u-visualmente-oculto').textContent = 'Sonido de los recordatorios';
                boton.dataset.tooltip = encendido
                    ? 'Sonido de los recordatorios: activado'
                    : 'Sonido de los recordatorios: desactivado';
            } else {
                // Sin recordatorios, no hay nada que silenciar: deja de ser un
                // interruptor y pasa a ser un acceso a Ajustes.
                boton.removeAttribute('aria-pressed');
                boton.querySelector('.u-visualmente-oculto').textContent = 'Recordatorios desactivados: actívalos en Ajustes';
                boton.dataset.tooltip = 'Recordatorios desactivados: actívalos en Ajustes para recibir avisos';
            }
        });
    }

    window.MementoSonido = {
        activo: activo,
        recordatoriosActivos: recordatoriosActivos,
        actualizarBotones: actualizarBotones,
        // Cambia el ajuste (desde la campana o desde Ajustes) y, al
        // activarlo, suena una vez de muestra.
        cambiar: function (valor) {
            guardar(valor);
            // También en la cuenta: el servidor lo usa para que los avisos push
            // suenen o no con Memento cerrado.
            if (window.MementoPreferencias) {
                window.MementoPreferencias.guardarAjuste('sonido', valor).catch(function () {});
            }
            actualizarBotones();
            if (valor) {
                sonar();
            }
        },
        // Lo llama cada recordatorio: suena solo si todo está activado.
        avisar: function () {
            if (recordatoriosActivos() && activo()) {
                sonar();
            }
        }
    };

    document.addEventListener('DOMContentLoaded', function () {
        actualizarBotones();
        document.querySelectorAll('[data-sonido]').forEach(function (boton) {
            boton.addEventListener('click', function () {
                if (!recordatoriosActivos()) {
                    // En Ajustes, el interruptor de los recordatorios ya está a la
                    // vista: se explica con un mensaje y el foco pasa a él, sin
                    // mover la página. En las demás páginas, se va a Ajustes.
                    const recordatorios = document.getElementById('recordatorios');
                    const estado = document.querySelector('[data-estado-ajustes]');
                    if (recordatorios) {
                        if (estado) {
                            estado.textContent = 'Activa los recordatorios para poder usar el sonido.';
                        }
                        recordatorios.focus({ preventScroll: true });
                    } else {
                        window.location.href = 'ajustes.html';
                    }
                    return;
                }
                window.MementoSonido.cambiar(!activo());
                // En Ajustes, el interruptor se mueve a la vez que la campana.
                const interruptor = document.getElementById('sonido');
                if (interruptor) {
                    interruptor.checked = activo();
                }
                const estado = document.querySelector('[data-estado-ajustes]');
                if (estado) {
                    estado.textContent = activo()
                        ? 'Guardado. Así suena cada recordatorio.'
                        : 'Guardado. Los recordatorios llegarán sin sonido.';
                }
            });
        });
    });
})();

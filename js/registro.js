// Registro en tres pasos (registro.html):
//   1. Correo electrónico y su confirmación.
//   2. País o región y fecha de nacimiento.
//   3. Nombre de usuario y contraseña, con sus requisitos marcados al escribir.
//
// Sin JavaScript se ven los tres pasos a la vez, como un formulario normal.
// Con JavaScript se ve uno cada vez: "Continuar" comprueba el paso y pasa al
// siguiente, la flecha vuelve al anterior y los puntos de arriba dicen en qué
// paso estás. Al final se guarda todo en el navegador (js/preferencias.js) y
// se entra en la vista por defecto.
(function () {
    const P = window.MementoPreferencias;
    // Traducción (js/idioma.js): si no está cargado, el texto se queda en español.
    const I = window.MementoIdioma || { idioma: 'es', locale: 'es-ES', t: function (texto) { return texto; }, formato: function (p, v) { return p.replace(/\{(\d)\}/g, function (h, i) { return v[Number(i)]; }); } };
    const formulario = document.querySelector('form[data-registro]');
    if (!formulario || !P) {
        return;
    }

    const pasos = Array.from(formulario.querySelectorAll('[data-paso]'));
    const indicadores = Array.from(document.querySelectorAll('[data-indicador]'));
    const atras = document.querySelector('[data-registro-atras]');
    let actual = 0;

    // Cada paso se comprueba al pulsar su botón, así que el navegador no debe
    // comprobar todo el formulario de golpe (los pasos ocultos no se ven).
    formulario.noValidate = true;

    // --- Pasos ----------------------------------------------------------------

    function mostrarPaso(indice, moverFoco) {
        actual = indice;
        pasos.forEach(function (paso, i) {
            paso.hidden = i !== indice;
        });
        indicadores.forEach(function (indicador, i) {
            indicador.dataset.estado = i < indice ? 'hecho' : (i === indice ? 'actual' : 'pendiente');
            if (i === indice) {
                indicador.setAttribute('aria-current', 'step');
            } else {
                indicador.removeAttribute('aria-current');
            }
        });
        atras.hidden = indice === 0;
        actualizarBoton();
        // El foco va al título del paso, para que el lector de pantalla lo lea.
        if (moverFoco) {
            pasos[indice].querySelector('legend').focus();
        }
    }

    // Comprueba los campos del paso con las reglas del navegador (required,
    // type="email", pattern...) y los mensajes propios (setCustomValidity).
    function pasoValido(paso) {
        const campos = Array.from(paso.querySelectorAll('input, select'));
        const invalido = campos.find(function (campo) {
            return !campo.checkValidity();
        });
        if (invalido) {
            invalido.reportValidity(); // Muestra el aviso y lleva el foco al campo.
            return false;
        }
        return true;
    }

    // El botón del paso (Continuar o Crear cuenta) se ve bloqueado, con el
    // cursor de prohibido, hasta que todos sus campos están bien. Se usa
    // aria-disabled y no disabled: así se puede seguir pulsando con el
    // teclado, y al pulsarlo se dice qué falta.
    function actualizarBoton() {
        const paso = pasos[actual];
        const boton = paso.querySelector('[data-continuar], button[type="submit"]');
        const completo = Array.from(paso.querySelectorAll('input, select')).every(function (campo) {
            return campo.checkValidity();
        });
        boton.setAttribute('aria-disabled', String(!completo));
    }

    // Los campos comprueban lo suyo primero (sus propios eventos) y después,
    // al llegar el evento al formulario, se actualiza el botón.
    formulario.addEventListener('input', actualizarBoton);
    formulario.addEventListener('change', actualizarBoton);

    atras.addEventListener('click', function () {
        if (actual > 0) {
            mostrarPaso(actual - 1, true);
        }
    });

    // --- Paso 1: el correo y su confirmación tienen que coincidir --------------

    const correo = document.getElementById('correo');
    const correoConfirmacion = document.getElementById('correo-confirmacion');

    // El correo tiene que estar completo: algo antes de la @, un nombre después
    // y una terminación (nombre@gmail.com). Lo exige el pattern del HTML; aquí
    // se pone un mensaje más claro que el del navegador.
    const CORREO_INCOMPLETO = I.t('Escribe un correo completo, como nombre@gmail.com.');

    function comprobarCorreo() {
        correo.setCustomValidity('');
        correo.setCustomValidity(correo.validity.patternMismatch || correo.validity.typeMismatch ? CORREO_INCOMPLETO : '');
        correoConfirmacion.setCustomValidity('');
        let mensaje = '';
        if (correoConfirmacion.validity.patternMismatch || correoConfirmacion.validity.typeMismatch) {
            mensaje = CORREO_INCOMPLETO;
        } else if (correoConfirmacion.value && correoConfirmacion.value.trim().toLowerCase() !== correo.value.trim().toLowerCase()) {
            mensaje = I.t('Los correos electrónicos no coinciden.');
        }
        correoConfirmacion.setCustomValidity(mensaje);
    }
    correo.addEventListener('input', comprobarCorreo);
    correoConfirmacion.addEventListener('input', comprobarCorreo);

    // --- Paso 2: países, días y años, y que la fecha exista --------------------

    const pais = document.getElementById('pais');
    const dia = document.getElementById('dia');
    const mes = document.getElementById('mes');
    const anio = document.getElementById('anio');

    // Lista de países en el idioma de la página, con los nombres del propio navegador.
    // Se prueban todos los códigos de dos letras y se quedan los que son un
    // país o región: se quitan los grupos (como "Unión Europea") y los códigos
    // antiguos que repetirían un país (DD y DE son los dos Alemania).
    function rellenarPaises() {
        if (!window.Intl || !Intl.DisplayNames) {
            return; // Navegador antiguo: se queda la opción de España del HTML.
        }
        const nombres = new Intl.DisplayNames([I.locale], { type: 'region', fallback: 'none' });
        const NO_PAISES = ['AC', 'CP', 'DG', 'EA', 'EU', 'EZ', 'IC', 'QO', 'TA', 'UN', 'XA', 'XB', 'ZZ'];
        const letras = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        const paises = [];
        for (const a of letras) {
            for (const b of letras) {
                const codigo = a + b;
                const nombre = nombres.of(codigo);
                const vigente = Intl.getCanonicalLocales('und-' + codigo)[0].split('-')[1] === codigo;
                if (nombre && nombre !== codigo && vigente && NO_PAISES.indexOf(codigo) === -1) {
                    paises.push({ codigo: codigo, nombre: nombre });
                }
            }
        }
        paises.sort(function (x, y) {
            return x.nombre.localeCompare(y.nombre, I.locale);
        });

        // Se marca de entrada el país del navegador (es-ES → España), si lo dice.
        const region = (navigator.language.split('-')[1] || '').toUpperCase();
        // La primera opción ("---") solo se ve en el campo: no se puede elegir
        // ni sale en la lista, igual que en el HTML.
        const vacia = new Option('---', '', true, !region);
        vacia.disabled = true;
        vacia.hidden = true;
        pais.replaceChildren(vacia);
        paises.forEach(function (p) {
            pais.append(new Option(p.nombre, p.codigo, false, p.codigo === region));
        });
    }

    function rellenarFecha() {
        for (let d = 1; d <= 31; d++) {
            dia.append(new Option(String(d), String(d)));
        }
        // Del año actual hacia atrás, 120 años.
        const esteAnio = new Date().getFullYear();
        for (let a = esteAnio; a >= esteAnio - 120; a--) {
            anio.append(new Option(String(a), String(a)));
        }
    }

    // Que la fecha exista (no vale el 31 de febrero) y que no sea futura.
    function comprobarFecha() {
        let mensaje = '';
        if (dia.value && mes.value && anio.value) {
            const fecha = new Date(Number(anio.value), Number(mes.value) - 1, Number(dia.value));
            if (fecha.getMonth() !== Number(mes.value) - 1) {
                // El nombre del mes ya está traducido en la página; en español, en minúscula.
                const nombreMes = mes.options[mes.selectedIndex].text;
                mensaje = I.formato('Esa fecha no existe: {0} no tiene {1} días.', [I.idioma === 'es' ? nombreMes.toLowerCase() : nombreMes, dia.value]);
            } else if (fecha > new Date()) {
                mensaje = I.t('La fecha de nacimiento no puede ser futura.');
            }
        }
        dia.setCustomValidity(mensaje);
    }
    [dia, mes, anio].forEach(function (campo) {
        campo.addEventListener('change', comprobarFecha);
    });

    // --- Paso 3: contador del nombre, requisitos y ver la contraseña ------------

    const usuario = document.getElementById('usuario');
    const contador = document.querySelector('[data-contador]');
    const contrasena = document.getElementById('contrasena');
    const verContrasena = document.querySelector('[data-ver-contrasena]');

    usuario.addEventListener('input', function () {
        contador.textContent = usuario.value.length + '/' + usuario.maxLength;
        usuario.setCustomValidity(
            usuario.validity.patternMismatch ? I.t('Solo se pueden usar letras, números, guiones bajos (_) y puntos (.).') : ''
        );
    });

    // Cada requisito cumplido pasa de un círculo gris con una X a uno verde con
    // una marca blanca, y su texto se pone en verde.
    // El texto oculto ("cumplido"/"pendiente") se lo dice al lector de pantalla.
    function actualizarRequisitos() {
        P.requisitosContrasena(contrasena.value).forEach(function (requisito) {
            const elemento = document.querySelector('[data-requisito="' + requisito.clave + '"]');
            if (!elemento) {
                return;
            }
            elemento.dataset.cumplido = String(requisito.cumplido);
            elemento.querySelector('i').className = requisito.cumplido ? 'icon-check' : 'icon-x';
            let estado = elemento.querySelector('.u-visualmente-oculto');
            if (!estado) {
                estado = document.createElement('span');
                estado.className = 'u-visualmente-oculto';
                elemento.append(estado);
            }
            estado.textContent = requisito.cumplido ? ' (cumplido)' : ' (pendiente)';
        });
        contrasena.setCustomValidity(P.errorContrasena(contrasena.value));
    }
    contrasena.addEventListener('input', actualizarRequisitos);

    verContrasena.addEventListener('click', function () {
        const mostrar = contrasena.type === 'password';
        contrasena.type = mostrar ? 'text' : 'password';
        verContrasena.setAttribute('aria-pressed', String(mostrar));
        verContrasena.querySelector('i').className = mostrar ? 'icon-eye-off' : 'icon-eye';
        verContrasena.querySelector('.u-visualmente-oculto').textContent = mostrar ? 'Ocultar contraseña' : 'Mostrar contraseña';
    });

    // --- Continuar y crear la cuenta -------------------------------------------

    function fechaTexto(numero) {
        return String(numero).padStart(2, '0');
    }

    // "Continuar" es un botón normal, no de enviar: si enviara el formulario,
    // el navegador marcaría en rojo los campos vacíos de los pasos siguientes.
    function continuar() {
        if (pasoValido(pasos[actual])) {
            mostrarPaso(actual + 1, true);
        }
    }

    formulario.querySelectorAll('[data-continuar]').forEach(function (boton) {
        boton.addEventListener('click', continuar);
    });

    // Intro en un campo de los dos primeros pasos también continúa (y no envía).
    formulario.addEventListener('keydown', function (evento) {
        if (evento.key === 'Enter' && evento.target.tagName === 'INPUT' && actual < pasos.length - 1) {
            evento.preventDefault();
            continuar();
        }
    });

    // "Crear cuenta" (último paso): se crea la cuenta en el servidor y se entra
    // en la aplicación. Si el correo o el nombre ya los usa otra cuenta, se
    // vuelve al paso de ese campo y se dice en él.
    const PASO_DE_CAMPO = { correo: 0, pais: 1, nacimiento: 1, nombre: 2, contrasena: 2 };
    const CAMPO = { correo: correo, pais: pais, nacimiento: dia, nombre: usuario, contrasena: contrasena };
    const crearCuenta = formulario.querySelector('button[type="submit"]');

    function errorGeneral(texto) {
        let error = formulario.querySelector('.u-texto-error');
        if (!error) {
            error = document.createElement('p');
            error.className = 'u-texto-error';
            error.setAttribute('role', 'alert');
            crearCuenta.before(error);
        }
        error.textContent = texto;
    }

    formulario.addEventListener('submit', async function (evento) {
        evento.preventDefault();
        if (!pasoValido(pasos[actual])) {
            return;
        }
        crearCuenta.disabled = true; // Para no crearla dos veces mientras se envía.
        const respuesta = await window.MementoApi.pedir('POST', '/api/registro', {
            correo: correo.value.trim(),
            pais: pais.value,
            nacimiento: anio.value + '-' + fechaTexto(mes.value) + '-' + fechaTexto(dia.value),
            nombre: usuario.value.trim(),
            contrasena: contrasena.value,
            zona: P.zonaHoraria(),
            ajustes: { idioma: I.idioma }
        });
        crearCuenta.disabled = false;

        if (respuesta.ok) {
            P.guardarCopia(respuesta.datos);
            window.location.href = P.paginaInicial();
            return;
        }
        const campo = CAMPO[respuesta.datos.campo];
        if (!campo) {
            errorGeneral(respuesta.datos.error);
            return;
        }
        // El aviso se queda en el campo hasta que se escriba en él otra vez.
        mostrarPaso(PASO_DE_CAMPO[respuesta.datos.campo], false);
        campo.setCustomValidity(respuesta.datos.error);
        campo.addEventListener('input', function limpiar() {
            campo.setCustomValidity('');
            campo.removeEventListener('input', limpiar);
            campo.dispatchEvent(new Event('input', { bubbles: true }));
        });
        actualizarBoton();
        campo.reportValidity();
    });

    // --- Al cargar -------------------------------------------------------------

    rellenarPaises();
    rellenarFecha();
    actualizarRequisitos();
    mostrarPaso(0, false);
})();

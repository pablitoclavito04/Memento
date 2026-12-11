// Ventana modal (<dialog>) con el aspecto de components/_dialogo.scss:
// título y X arriba, contenido en medio y botones abajo.
//
//   <Dialogo abierto={abierto} titulo="Eliminar tarea" alCerrar={function (valor) { ... }}
//            pie={<><button value="cancelar" ...>Cancelar</button>...</>}>
//       <p>¿Seguro?</p>
//   </Dialogo>
//
// Los botones de tipo submit cierran la ventana (method="dialog") y su
// "value" llega a alCerrar. Escape, la X o un clic fuera de la ventana
// cierran sin valor. El foco empieza en el botón con data-autofocus, si lo
// hay. Si se pasa alEnviar, se llama en su lugar y la ventana se queda
// abierta (para comprobar algo antes, como una contraseña).
import { useEffect, useId, useRef } from 'react';
import { useIdioma } from '../contextos/Idioma.jsx';

export default function Dialogo({ abierto, titulo, alCerrar, alEnviar, pie, children, claseCuerpo }) {
    const { t } = useIdioma();
    const referencia = useRef(null);
    const idTitulo = useId();

    useEffect(function () {
        const dialogo = referencia.current;
        if (abierto && !dialogo.open) {
            dialogo.returnValue = '';
            dialogo.showModal();
            // El foco, en el botón marcado con data-autofocus (por ejemplo,
            // "Cancelar", para no borrar sin querer). El autoFocus de React no
            // sirve aquí: se aplica al crear el botón, con la ventana cerrada.
            const inicial = dialogo.querySelector('[data-autofocus]');
            if (inicial) {
                inicial.focus();
            }
        } else if (!abierto && dialogo.open) {
            dialogo.close();
        }
    }, [abierto]);

    function alEnviarFormulario(evento) {
        const valor = evento.nativeEvent.submitter ? evento.nativeEvent.submitter.value : '';
        // "Cancelar" y la X cierran siempre; el resto, si hay alEnviar, decide él.
        if (alEnviar && valor !== 'cancelar') {
            evento.preventDefault();
            alEnviar(valor, evento.currentTarget);
        }
    }

    return (
        <dialog
            ref={referencia}
            className="dialogo"
            aria-labelledby={idTitulo}
            onClose={function () {
                if (alCerrar) {
                    alCerrar(referencia.current.returnValue);
                }
            }}
            // Un clic en el propio <dialog> (no en su contenido) es un clic fuera.
            onClick={function (evento) {
                if (evento.target === referencia.current) {
                    referencia.current.close();
                }
            }}
        >
            <form className="dialogo__contenido" method="dialog" onSubmit={alEnviarFormulario}>
                <header className="dialogo__cabecera">
                    <h2 id={idTitulo}>{titulo}</h2>
                    <button className="boton-utilidad dialogo__cerrar" type="submit" value="cancelar" formNoValidate>
                        <i className="icon-x" aria-hidden="true"></i><span className="u-visualmente-oculto">{t('Cerrar')}</span>
                    </button>
                </header>
                <div className={'dialogo__cuerpo ' + (claseCuerpo || '')}>{children}</div>
                {pie && <footer className="dialogo__pie">{pie}</footer>}
            </form>
        </dialog>
    );
}

import './conversacion.css';
import { acabarTurno, anticipar, decir, dejarDePreguntar, escribir, preguntar, quitar, recibir, terminar } from './ayudantes-conversacion.js';
import { conElFinal, seguirElFinal } from './ayudantes-final.js';
import { montarPiezas } from './ayudantes-montar.js';
import { piezas } from './ayudantes.js';

export const crearMontarConversacion = (crear) => (opciones) => {
  const e = piezas(opciones);
  montarPiezas(e, crear);
  seguirElFinal(e);
  return {
    recibir: (transcripcion) => recibir(e, transcripcion),
    escribir: (texto) => escribir(e, texto),
    pensar: () => conElFinal(e, e.directo.pensar),
    preguntar: (pregunta) => preguntar(e, pregunta),
    dejarDePreguntar: (pedido) => dejarDePreguntar(e, pedido),
    acabarTurno: () => acabarTurno(e),
    ponerModelo: e.modelo.poner,
    contarEstado: (texto) => conElFinal(e, () => e.directo.decir(texto)),
    decir: (texto) => decir(e, texto),
    anticipar: (texto) => anticipar(e, texto),
    terminar: () => terminar(e),
    adjuntar: e.caja.adjuntar,
    borrador: e.caja.borrador,
    reponer: e.caja.reponer,
    enfocar: e.caja.enfocar,
    quitar: () => quitar(e),
  };
};

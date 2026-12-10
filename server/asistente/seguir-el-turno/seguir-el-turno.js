import { eventoDe } from '../compartido/evento.js';
import { cambiarA, contestarCon, crearFallar, crearTerminar, deSubagente, empezar } from './ayudantes.js';
import { escribir, pensar } from './ayudantes-reloj.js';

export const crearSeguirElTurno = (acabarTurno) => {
  const alLlegar = new Map([
    ['assistant.message_delta', escribir],
    ['assistant.reasoning_delta', pensar],
    ['assistant.turn_start', empezar],
    ['assistant.usage', contestarCon],
    ['session.model_change', cambiarA],
    ['session.error', crearFallar(acabarTurno)],
    ['session.idle', crearTerminar(acabarTurno)],
  ]);
  return (chat, mensaje) => {
    const evento = eventoDe(mensaje);
    if (evento && !deSubagente(evento)) alLlegar.get(evento.type)?.(chat, evento.data);
  };
};

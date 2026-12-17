import { eventoDe } from '../compartido/evento.js';
import { SIN_MOTIVO } from './constantes.js';

export const crearEscucha = () => {
  const fin = Promise.withResolvers();
  fin.promise.catch(() => {});
  let dicho = '';
  return {
    alAvisar: (mensaje) => {
      const evento = eventoDe(mensaje);
      if (evento?.type === 'assistant.message') dicho = String(evento.data.content ?? '');
      if (evento?.type === 'session.idle') fin.resolve(dicho);
      if (evento?.type === 'session.error') fin.reject(new Error(evento.data.message || SIN_MOTIVO));
    },
    cortar: (error) => fin.reject(error),
    dicho: fin.promise,
  };
};

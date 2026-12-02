import { anotar } from '../compartido/anotar.js';
import { eventoDe } from '../compartido/evento.js';
import { traducir } from './traducir.js';

export const contarLoQueDice = (chat, mensaje) => {
  const piezas = traducir(chat, eventoDe(mensaje));
  if (piezas.some(({ kind }) => kind === 'user')) Object.assign(chat, { enTurno: true, fallido: false });
  anotar(chat, piezas);
};

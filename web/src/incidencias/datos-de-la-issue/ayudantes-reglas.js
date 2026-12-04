import { MOTIVO } from '../compartido/constantes.js';
import { ESTADO } from './constantes.js';

export const estadoDe = (i) => ({
  nombre: ESTADO[i.status] || i.status || '—',
  desde: (i.changes || []).at(-1)?.[0] || i.reported,
  espera: i.status === 'PENDING' ? MOTIVO[i.reason] || '' : '',
});

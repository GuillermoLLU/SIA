import { ESTADO, MOTIVO } from '../compartido/constantes.js';

export const estadoDe = (i) => ({
  nombre: ESTADO[i.status] || i.status || '—',
  desde: (i.changes || []).at(-1)?.[0] || i.reported,
  espera: i.status === 'PENDING' ? MOTIVO[i.reason] || '' : '',
});

import { setImmediate as asentar } from 'node:timers/promises';
import { ANA, LUIS } from '../../compartido/pruebas/constantes.js';

export const notasDe = () => [
  { issue_id: 'INC1', id: 4, author_id: ANA.id, author_name: ANA.name, kind: 'note', body: 'futura', created_at: '2999-01-01T00:00:00Z', edited_at: null },
  { issue_id: 'INC1', id: 5, author_id: ANA.id, author_name: ANA.name, kind: 'note', body: 'ojo', created_at: '2026-10-29T09:00:00+00:00', edited_at: null },
  { issue_id: 'INC1', id: 6, author_id: LUIS.id, author_name: LUIS.name, kind: 'note', body: 'ajena', created_at: '2026-10-29T09:30:00+00:00', edited_at: null },
  { issue_id: 'INC1', id: 7, author_id: ANA.id, author_name: ANA.name, kind: 'note', body: 'vieja', created_at: '2026-10-27T09:00:00+00:00', edited_at: null },
];

export const guardarDespacio = (guardadas) => async (argumentos) => {
  await asentar();
  guardadas.push(argumentos);
  return null;
};

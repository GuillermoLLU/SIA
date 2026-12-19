import { issue } from '../../compartido/pruebas/ayudantes.js';
import { ANA } from '../../compartido/pruebas/constantes.js';

export const PADRE = { id: 'INC2', status: 'IN_PROGRESS', text: 'PDA sin red', jira: null };
export const SUELTAS = [{ id: 'INC3' }, { id: 'INC4' }];
export const FOTO = [
  issue('INC1', { module: 'EWMS' }),
  issue('INC2', { module: 'EWMS', status: 'IN_PROGRESS', related: 'INC1', worklog: [{ at: '2026-10-02 10:00', who: 'ANA', text: '[ANTECEDENTES] Ya pasó en 2025.' }] }),
  issue('INC3', { module: 'EWMS' }),
  issue('INC4', { module: 'EWMS', sisu: true }),
  issue('INC5', { module: 'OTRO' }),
  issue('INC6', { module: 'EWMS' }),
];
export const COGIDAS = [{ issue_id: 'INC1', user_id: ANA.id, user_name: ANA.name }, { issue_id: 'INC2', user_id: 'luis', user_name: 'Luis' }];

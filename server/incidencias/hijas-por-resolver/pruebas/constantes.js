import { issue } from '../../compartido/pruebas/ayudantes.js';
import { ANA } from '../../compartido/pruebas/constantes.js';

export const ISSUES = [
  issue('INC1', { assignee: 'ANA LOPEZ', related: 'INC5 | INC6' }),
  issue('INC2', { priority: 'MEDIUM', reported: '2026-10-03 10:00' }),
  issue('INC3', { priority: 'HIGH', reported: '2026-10-05 10:00' }),
  issue('INC4', { priority: 'MEDIUM', reported: '2026-10-01 10:00', assignee: 'ANA LOPEZ' }),
  issue('INC5', { priority: 'CRITICAL', status: 'RESOLVED', assignee: 'ANA LOPEZ' }),
  issue('INC7', { priority: 'LOW' }),
  issue('INC8', { priority: 'MEDIUM', reported: '2026-10-03 10:00' }),
];
export const ENLACES = [{ parent_id: 'INC1', child_id: 'INC2' }, { parent_id: 'INC1', child_id: 'INC3' }, { parent_id: 'INC1', child_id: 'INC4' }, { parent_id: 'INC1', child_id: 'INC7' }, { parent_id: 'INC1', child_id: 'INC8' }, { parent_id: 'INC9', child_id: 'INC10' }];
export const COGIDAS = ['INC2', 'INC3', 'INC6', 'INC8'].map((id) => ({ issue_id: id, user_id: ANA.id }));

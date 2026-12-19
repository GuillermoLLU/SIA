import { issue } from '../../compartido/pruebas/ayudantes.js';
import { ANA } from '../../compartido/pruebas/constantes.js';

export const ISSUES = [
  issue('INC1', { assignee: 'ANA LOPEZ', related: 'INC2 | INC3 | INC4 | INC5 | INC6 | INC7 | INC8' }),
  issue('INC9', { related: 'INC10' }),
  issue('INC2', { priority: 'MEDIUM', reported: '2026-10-03 10:00' }),
  issue('INC3', { priority: 'HIGH', reported: '2026-10-05 10:00' }),
  issue('INC4', { priority: 'MEDIUM', reported: '2026-10-01 10:00', assignee: 'ANA LOPEZ' }),
  issue('INC5', { priority: 'CRITICAL', status: 'RESOLVED', assignee: 'ANA LOPEZ' }),
  issue('INC7', { priority: 'LOW' }),
  issue('INC8', { priority: 'MEDIUM', reported: '2026-10-03 10:00' }),
];
export const COGIDAS = ['INC2', 'INC3', 'INC6', 'INC8'].map((id) => ({ issue_id: id, user_id: ANA.id }));

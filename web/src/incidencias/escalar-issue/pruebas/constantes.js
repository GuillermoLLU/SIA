import { DIALOGO } from '../../../ui/pruebas/constantes-dialogo.js';

export const API_BASE = 'http://bridge.test/api';
export const HTML = `<div data-marca="mesa"></div>${DIALOGO}`;
const nota = (at, text) => ({ at, who: 'ANA', text });
export const ANALISIS = nota('2026-10-28 10:03', 'La cola <se llena> al leer un bulto sin etiqueta');
export const ANTECEDENTES = nota('2026-10-28 10:02', 'Pasó en la PDA 2 la semana pasada');
const NOTAS = [
  { key: 'initial', label: 'Situación inicial', note: nota('2026-10-28 10:00', 'La PDA 3 no lee') },
  { key: 'recurrence', label: 'Recurrencia', note: nota('2026-10-28 10:01', 'Primera vez') },
  { key: 'background', label: 'Antecedentes', note: ANTECEDENTES },
  { key: 'analysis', label: 'Análisis', note: ANALISIS },
];
export const COMPROBADO = { notes: NOTAS, missing: [], analysis: ANALISIS, background: ANTECEDENTES };
export const BLOQUEADO = { notes: [{ key: 'initial', label: 'Situación inicial', note: null }, ...NOTAS.slice(1)], missing: ['Situación inicial'], analysis: ANALISIS, background: ANTECEDENTES };
export const ISSUE = { id: 'INC1', center: '100497', text: 'PDA <sin> red', priority: 'HIGH', status: 'IN_PROGRESS', sisu: false, category: 'SGA › RFID', vendorTicket: '' };
export const ISSUE_SISU = { ...ISSUE, sisu: true, priority: 'CRITICAL', status: 'RESOLVED', vendorTicket: 'TEC: SISUPAC-9211' };
export const AT = '2026-10-28T14:21:00.000Z';
export const GUARDADO = { at: '2026-10-28T14:20:00.000Z', step: '4', mode: 'escalate', dest: 'sisupac', reason: 'Mío [imagen1]', mins: 'form', jiraPriority: 'BLOCKER', comment: '', linked: '', linkedOther: '', sent: '' };
export const INICIO = { check: COMPROBADO, draft: null };

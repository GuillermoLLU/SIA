import { DIALOGO } from '../../../ui/pruebas/constantes-dialogo.js';

export const API_BASE = 'http://bridge.test/api';
export const HTML = `<div data-marca="mesa"></div>${DIALOGO}`;
export const ANALISIS = { at: '2026-10-28 10:03', who: 'ANA', text: 'La cola <se llena> al leer un bulto sin etiqueta' };
const ANTECEDENTES = { at: '2026-10-28 10:02', who: 'ANA', text: 'Pasó en la PDA 2 la semana pasada' };
const NOTAS = [
  { key: 'initial', label: 'Situación inicial', note: { at: '2026-10-28 10:00', who: 'ANA', text: 'La PDA 3 no lee' } },
  { key: 'recurrence', label: 'Recurrencia', note: { at: '2026-10-28 10:01', who: 'ANA', text: 'Primera vez' } },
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
export const ESCALADA_A_SISUPAC = 'Escalada a SISUPAC · N3 SISU: nota [NUEVO ESCALADO], aviso al centro y Pendiente (proveedor) en Remedy. El Jira aún no se crea (falta conectar SIGLO).';
export const UNIDA_A_SISUPAC = 'Unida a SISUPAC-9211: Pendiente de proveedor y centro avisado en Remedy.';
export const UNIDA_POR_LA_CAUSA_RAIZ = 'Unida a SISUPAC-9211 en Remedy.';
export const POR_LA_CAUSA_RAIZ = 'Escalada a Maestros · N2 por la causa raíz: nota [NUEVO ESCALADO] en Remedy. El Jira aún no se crea (falta conectar SIGLO).';
export const ESCALADA_A_BASCULAS = 'Escalada a Básculas Norte: nota [NUEVO ESCALADO], aviso al centro y Pendiente (proveedor) en Remedy. El Jira aún no se crea (falta conectar SIGLO).';

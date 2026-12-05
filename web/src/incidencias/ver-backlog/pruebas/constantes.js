export const API_BASE = 'http://bridge.test/api';
export const ISSUES = [
  { id: 'INC1', center: '000123', text: 'Impresora de etiquetas', priority: 'CRITICAL', sisu: true, prio: true, reported: '2026-10-29 10:00' },
  { id: 'INC2', center: '000456', text: 'Acceso a HHT', priority: 'HIGH', sisu: false, prio: false, reported: '2026-10-28 12:00' },
  { id: 'INC3', center: '', text: 'Pedido <sin> confirmar', priority: 'LOW', sisu: false, prio: false, reported: '2026-10-29 11:30' },
];
export const AHORA = new Date('2026-10-29T12:00:00');
export const REGLAS = [{ id: 'basic', label: 'Básica' }, { id: 'r2', label: 'Por centro' }];
export const DATOS = { taken: '2026-10-29T08:05:00', rule: 'basic', rules: REGLAS, issues: ISSUES };
export const SIN_FOTO = { taken: null, rule: 'basic', rules: REGLAS, issues: [] };
export const VACIO = { ...DATOS, issues: [] };
export const DE_AYER = { ...DATOS, taken: '2026-10-28T23:59:00' };
export const CERRADO = { abierta: () => null, html: () => '' };
export const HTML = '<div data-marca="raiz"></div>';

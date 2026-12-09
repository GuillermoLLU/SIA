export const API_BASE = 'http://bridge.test/api';
export const HTML = '<div data-marca="mesa"><button data-rel-open data-step="recurrence" data-marca="abrir">Buscar</button><input data-marca="campo-ajeno" name="otro" /></div>';
export const ISSUE = { id: 'INC5', sisu: false };
export const METODO = { center: '100297', module: '', q: '' };
export const OPCIONES = { center: [{ code: '100297', name: 'BR' }, { code: '100999', name: 'PL' }], module: ['PACKING'] };
export const CANDIDATA = { id: 'INC1', text: 'PDA <rota>', priority: 'HIGH', status: 'ASSIGNED', center: '100297', centerName: 'BR', module: 'PACKING', reported: '2026-12-01 09:00', parent: null, children: [], inFamily: false };
export const RECURRENCIA = {
  filters: METODO, method: METODO, options: OPCIONES, parent: null, children: [], note: 'Sin recurrencia: no hay otras.',
  candidates: [CANDIDATA, { ...CANDIDATA, id: 'INC2', parent: 'INC9', inFamily: true }, { ...CANDIDATA, id: 'INC3', children: ['INC4', 'INC6'], centerName: '', center: '', module: '', priority: 'RARA' }],
};
export const ANTECEDENTES = {
  filters: METODO, method: METODO, options: OPCIONES, days: 90, periods: [7, 30, 90],
  candidates: [{ ...CANDIDATA, id: 'INC7', status: 'RESOLVED', resolved: '2026-11-20 10:00' }],
  group: { parent: 'INC9', found: [{ ...CANDIDATA, id: 'INC9', status: 'CLOSED', resolved: '2026-11-02 10:00' }] },
};
export const MIEMBRO = { ...CANDIDATA, id: 'INC5', text: 'Esta', priority: 'MEDIUM' };
export const PLAN_NUEVO = { kind: 'new', parent: 'INC1', defaultParent: 'INC1', links: [['INC5', 'INC1']], note: 'Recurrencia: grupo nuevo.', members: [MIEMBRO, CANDIDATA] };
export const PLAN_UNIRSE = {
  kind: 'join', parent: 'INC9', defaultParent: 'INC9', links: [['INC5', 'INC9']], note: 'Recurrencia: se une.',
  members: [MIEMBRO, { ...CANDIDATA, id: 'INC9' }, { ...CANDIDATA, id: 'INC2', priority: '' }],
};
export const DETALLE = {
  id: 'INC1', text: 'PDA <rota>', status: 'RESOLVED', priority: 'HIGH', center: '100297', assignee: '', reported: '2026-12-01 09:00', resolved: '2026-12-02 10:00', notes: '',
  resolution: 'Reiniciada', categorization: { operational: 'BUG DEL SISTEMA' }, parent: 'INC9', children: [],
  worklog: [{ at: '2026-12-01 09:10', who: 'Ana', text: 'Primera' }, { at: '2026-12-01 09:20', who: 'Ana', text: 'Segunda' }, { at: '2026-12-01 09:30', who: 'Luis', text: 'Tercera' }, { at: '2026-12-01 09:40', who: 'Luis', text: 'Cuarta' }],
};

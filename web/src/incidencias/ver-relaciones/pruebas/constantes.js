export const ISSUE = { id: 'INC5', related: '', sisu: false };
export const OPCIONES = { center: [{ code: '100297', name: 'BR' }], module: ['PACKING'] };
export const NODO = { id: 'INC1', text: 'PDA <rota>', priority: 'HIGH', status: 'ASSIGNED', center: '100297', centerName: 'BR', module: 'PACKING' };
export const RELACIONES = {
  parent: null, children: [], group: null, method: { center: '100297', module: '', q: '' }, options: OPCIONES,
  candidates: [{ id: 'INC1', inFamily: false }, { id: 'INC2', inFamily: true }, { id: 'INC3', inFamily: false }],
  editable: true, steps: { recurrence: false, background: false }, background: { found: [], note: null, periods: [7, 30, 90] },
};

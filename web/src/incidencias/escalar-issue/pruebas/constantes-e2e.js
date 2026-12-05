export const QUIEN_ESCALA = { id: 'u-lola', email: 'e2e@sia.test', name: 'Lola Pérez', views: ['issues'] };
const DEL_METODO = ['SITUACION INICIAL', 'RECURRENCIA', 'ANTECEDENTES', 'ANALISIS'].map((etiqueta, k) => ({ at: `2026-10-28 10:0${k}`, who: 'LOLA PEREZ', text: `[${etiqueta}] La cola de la PDA 3 se para al leer un bulto sin etiqueta` }));
const INC1 = { id: 'INC1', center: 'Tienda 1', text: 'PDA sin red', priority: 'HIGH', status: 'IN_PROGRESS', reason: '', assignee: 'LOLA PEREZ', group: 'AYS SOPORTE', sisu: false, prio: false, reported: '2026-10-27 09:00', modified: '2026-10-28 10:10', resolved: '', notes: '', category: '', resolution: '', vendorTicket: '', related: '', link: '', changes: [], worklog: DEL_METODO };
export const FOTO = { taken: '2026-10-28T11:10:00.000Z', issues: [INC1] };
export const FOTO_SIN_ANALISIS = { ...FOTO, issues: [{ ...INC1, worklog: DEL_METODO.slice(0, 3) }] };
export const MOTIVO_E2E = 'La cola de la PDA 3 se para con los bultos sin etiqueta y desde la tienda no se puede reanudar.';
export const COMENTARIO_E2E = 'Otra tienda con el mismo fallo de la cola al leer bultos sin etiqueta.';

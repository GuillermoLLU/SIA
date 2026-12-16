export const QUIEN_RESUELVE = { id: 'u-lola', email: 'e2e@sia.test', name: 'Lola Pérez', views: ['issues'] };
export const NOTA = 'Se reinicia el servicio de colas de la PDA 3 y se reetiqueta el bulto que la bloqueaba.';
export const TEXTO = 'La cola se paraba con un bulto sin etiqueta y ya funciona.';
const DEL_METODO = ['SITUACION INICIAL', 'RECURRENCIA', 'ANTECEDENTES', 'ANALISIS', 'DIAGNOSTICO'].map((etiqueta, k) => ({ at: `2026-10-28 10:0${k}`, who: 'LOLA PEREZ', text: `[${etiqueta}] La cola de la PDA 3 se para al leer un bulto sin etiqueta` }));
const BASE = { center: 'Tienda 1', text: 'PDA sin red', priority: 'HIGH', status: 'IN_PROGRESS', reason: '', assignee: 'LOLA PEREZ', group: 'AYS SOPORTE', sisu: false, prio: false, reported: '2026-10-27 09:00', modified: '2026-10-28 10:10', resolved: '', notes: '', category: '', resolution: '', vendorTicket: '', related: '', link: '', changes: [], worklog: DEL_METODO };
export const FOTO = {
  taken: '2026-10-28T11:10:00.000Z',
  issues: [
    { ...BASE, id: 'INC1', related: 'INC2 | INC3' },
    { ...BASE, id: 'INC2', priority: 'MEDIUM' },
    { ...BASE, id: 'INC3', assignee: 'OTRO TECNICO' },
  ],
};

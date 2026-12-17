export const NOTA_DEL_CENTRO = 'Le PDA ne se connecte pas.';
export const QUIEN_BUSCA = { id: 'u-lola', email: 'e2e@sia.test', name: 'Lola Pérez', views: ['issues'] };
const BASE = { center: 'Tienda 1', text: 'PDA sin red', priority: 'HIGH', status: 'IN_PROGRESS', reason: '', assignee: '', group: 'AYS SOPORTE', sisu: false, prio: false, reported: '2026-10-27 09:00', modified: '2026-10-28 10:10', resolved: '', notes: '', category: 'ECOM › EWMS', module: 'EWMS', resolution: '', vendorTicket: '', related: '', link: '', changes: [], worklog: [] };
export const FOTO = {
  taken: '2026-10-28T11:10:00.000Z',
  issues: [
    { ...BASE, id: 'INC5', priority: 'MEDIUM' },
    { ...BASE, id: 'INC2', related: 'INC3', vendorTicket: 'TEC: SGAEWMSAP-7', notes: NOTA_DEL_CENTRO },
    { ...BASE, id: 'INC3' },
    { ...BASE, id: 'INC4', reported: '2026-10-20 09:00' },
    { ...BASE, id: 'INC6', status: 'CLOSED', related: 'INC7' },
    { ...BASE, id: 'INC7', status: 'CLOSED' },
    { ...BASE, id: 'INC8', center: 'Tienda 9', module: 'OTRO', related: 'INC9' },
  ],
};
export const COGIDAS = [{ issue_id: 'INC5', user_id: 'u-lola', user_name: 'Lola Pérez', claimed_at: '2026-10-28T09:00:00Z' }];
export const PROBLEMA = 'Las PDA pierden la red al cambiar de muelle.';

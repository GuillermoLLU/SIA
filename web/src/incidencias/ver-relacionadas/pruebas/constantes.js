export const AHORA = new Date('2026-10-29T12:00:00');
export const ISSUE = { id: 'INC7' };
export const OTRA = { id: 'INC8', center: '100', text: 'Impresora <rota>', priority: 'HIGH', sisu: false, reported: '2026-10-29 09:00' };
export const TRASPASO = { from: 'Luis <x>', at: '2026-10-29T10:30:00', reason: 'Es de <tu> centro.' };
export const FAMILIA = {
  parent: { id: 'INC1', status: 'IN_PROGRESS', center: '100537', inPhoto: true },
  children: [
    { id: 'INC7', status: 'ASSIGNED', center: '', inPhoto: true, source: 'sia' },
    { id: 'INC<8>', status: 'PENDING', center: '200', inPhoto: true, source: 'remedy' },
  ],
};
export const FUERA = { parent: { id: 'INC9', status: null, center: null, inPhoto: false }, children: [{ id: 'INC7', status: 'ASSIGNED', center: '1', inPhoto: true, source: 'sia' }] };
export const MESA = '<div data-marca="mesa"></div>';

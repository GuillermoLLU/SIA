export const AHORA = new Date('2026-10-29T12:00:00');
export const PENDIENTE = { id: 'INC1', center: '100', text: 'PDA <x>', priority: 'HIGH', status: 'PENDING', reason: 'THIRD_PARTY_VENDOR_ACTION_REQD', sisu: false, reported: '2026-10-20 10:00', modified: '2026-10-22 09:00', resolved: '' };
export const JIRA_ABIERTO = { key: 'SISUPAC-1', state: 'open', url: 'https://jira/browse/SISUPAC-1' };
export const ESCALADO = { ...PENDIENTE, owner: 'Luis <x>', mine: false, jira: JIRA_ABIERTO };
export const TRASPASO = { from: 'Luis <x>', at: '2026-10-29T10:30:00', reason: 'Es de <tu> centro.' };
export const REFRESCAR = '<button type="button" data-refresh>Refrescar</button>';
export const DATOS = { mias: [{ ...PENDIENTE, claimed: true }], escalados: { checkedAt: null, items: [ESCALADO] }, ahora: AHORA };
export const HTML = '<div data-marca="mesa"><div data-marca="columnas"></div><p data-marca="fuera">Fuera</p></div>';
export const SIN_COMPANEROS = 'No se pudo leer el equipo.';

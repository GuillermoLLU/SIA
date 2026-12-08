export const API_BASE = 'http://bridge.test/api';
export const AHORA = new Date('2026-10-29T12:00:00');
export const MESA = [
  { id: 'C2', status: 'IN_PROGRESS', reported: '2026-10-29 09:00', modified: '2026-10-29 09:30', resolved: '' },
  { id: 'C1', status: 'ASSIGNED', reported: '2026-10-28 09:00', modified: '2026-10-28 09:30', resolved: '' },
  { id: 'P2', status: 'PENDING', reported: '2026-10-20 09:00', modified: '2026-10-27 10:00', resolved: '' },
  { id: 'P1', status: 'PENDING', reported: '2026-10-21 09:00', modified: '2026-10-25 10:00', resolved: '' },
  { id: 'P3', status: 'PENDING', reported: '2026-10-22 09:00', modified: '2026-10-28 10:00', resolved: '' },
  { id: 'R1', status: 'RESOLVED', reported: '2026-10-20 09:00', modified: '2026-10-28 10:00', resolved: '2026-10-28 10:00' },
  { id: 'R2', status: 'RESOLVED', reported: '2026-10-21 09:00', modified: '2026-10-29 10:00', resolved: '2026-10-29 10:00' },
  { id: 'X1', status: 'CLOSED', reported: '2026-10-21 09:00', modified: '2026-10-29 10:00', resolved: '' },
];
export const DATOS = { taken: '2026-10-29T08:00:00', remedy: false, free: 3, next: 'INC9', maxDoing: 5, canTake: true, desk: MESA, today: { resolved: 2 }, history: { claimedToday: 1, weeks: [{ week: 'w' }] }, escalations: { items: [] } };
export const HTML = '<div data-marca="mesa"></div>';

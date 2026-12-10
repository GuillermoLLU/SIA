export const AHORA = new Date('2026-10-29T12:00:00');
export const ISSUE = { id: 'INC7', status: 'IN_PROGRESS', priority: 'CRITICAL', reason: '', modified: '2026-10-22 09:00', changes: [] };
export const PENDIENTE = { ...ISSUE, status: 'PENDING', reason: 'THIRD_PARTY_VENDOR_ACTION_REQD', modified: '2026-09-20 09:00', changes: [['2026-09-01 10:00', '', 'ASSIGNED'], ['2026-09-15 08:30', 'ASSIGNED', 'PENDING']] };
export const HTML = '<div data-marca="mesa"><header data-marca="cabecera"></header><p data-marca="fuera">Fuera</p></div>';
export const SIN_COMPANEROS = 'No se pudo leer el equipo.';

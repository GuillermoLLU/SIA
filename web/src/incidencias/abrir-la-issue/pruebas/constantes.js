export const API_BASE = 'http://bridge.test/api';
export const ISSUE = { id: 'INC1', status: 'ASSIGNED', claimedBy: { name: 'Lola' } };
export const MESA = { desk: [{ id: 'INC1', claimed: true }, { id: 'INC2', claimed: false }] };
export const ABIERTA = { issue: ISSUE, sameCenter: [{ id: 'INC9' }], timeline: [{ type: 'note' }], family: { parent: { id: 'INC9' }, children: [] }, isNew: false };
export const AHORA = new Date('2026-10-29T12:00:00');
export const HTML = '<div data-marca="mesa"><button data-id="INC1" data-marca="fila"><span data-marca="dentro">x</span></button><p data-marca="fuera">y</p><div data-marca="hueco"></div></div>';
export const PIEZAS = ['barra', 'datos', 'detalle', 'relacionadas', 'cabecera', 'cabeceraEscalada', 'grandes'];

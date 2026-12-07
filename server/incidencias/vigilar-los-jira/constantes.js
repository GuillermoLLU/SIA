export const CADA_MS = 30 * 60_000;
export const ABIERTO = { state: 'open' };
export const NOMBRE_FINAL = /^(resolved|resuelt[oa]|cerrad[oa]|closed|done|hecho|accepted|aceptad[oa]|finalizad[oa])$/i;
// el vigía solo quiere el estado de los tickets: sin historial ni avance
export const SOLO_EL_ESTADO = { alAvanzar: () => {}, conHistorial: new Set() };

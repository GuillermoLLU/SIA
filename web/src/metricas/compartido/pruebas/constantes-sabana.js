export const MODELO_DE_LA_SABANA = {
  BASE: Date.UTC(2026, 0, 1),
  SNAP: 3000,
  S: { d0: 1440, d1: 2880 },
  C: { id: [7, 1234567], rep: [65, 2000], su: ['100001 High ECOM ZARA C1 EWMS - Etiqueta mal', 'Sin guion'], pr: [1, 2], st: [1, 2], rs: [0, 1], as: [0, 3], ce: [1, 2], mo: [2, 1], vn: [0, 1] },
  DI: { prio: ['', 'HIGH', 'LOW'], status: ['', 'ASSIGNED', 'PENDING'], reason: ['', 'CLIENT_ACTION_REQUIRED'], vtext: ['', 'TEC: SGA-1 / SGA-2'] },
  DIMS: {
    as: { label: (k) => `Persona ${k}` },
    ce: { label: (k) => `Centro ${k}` },
    mo: { label: (k) => `Módulo ${k}` },
    ss: { label: (k) => ['SGA', 'SISU'][k], get: (i) => i },
  },
};
export const MODELO_ANTIGUO = { DI: {}, C: {} };
export const MODELO_SIN_VN = { DI: { vtext: ['', 'TEC: SGA-1'] }, C: {} };

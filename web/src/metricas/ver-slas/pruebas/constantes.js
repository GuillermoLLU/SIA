export const SNAP = 10000;
export const PRIORIDADES = ['', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];
export const LIMITES_DEL_SLA = [-1, 15, 45, 120, 480];
export const TRAMOS_EN_MINUTOS = [15, 45, 120, 480, 1440, 10080, Infinity];
export const TRAMOS = ['≤ 15 min', '15–45 min', '45 min–2 h', '2–8 h', '8–24 h', '1–7 días', '> 7 días', 'Abierta sin empezar', 'Cerrada sin empezar'];
export const TURNOS = ['Mañana', 'Tarde', 'Noche'];
export const DIAS = ['Laborables', 'Fin de semana'];
export const NOMBRES = ['Indra', 'T-Systems'];
export const UN_LADO = [{ company: 0 }, null];
export const EMPRESAS = [{ company: 0 }, { company: 1 }];
export const PERSONA_Y_EQUIPO = [{ people: new Set([1]) }, { company: 0 }];
export const DOS_PERSONAS = [{ people: new Set([1]) }, { people: new Set([3]) }];
export const EQUIPO_Y_PERSONA = [{ company: 0 }, { people: new Set([3]) }];
export const COLUMNAS = {
  pr: [1, 1, 2, 2, 2, 3, 3, 4, 4, 0, 1, 2, 3, 2, 1, 4],
  ip: [10, 30, 45, -1, -1, -1, 200, 500, -1, 50, 5, 2000, 20000, -1, 12, 100],
  rep: [100, 200, 300, 9960, 9955, 9000, 500, 600, 700, 800, 900, 1000, 1100, 9990, 1200, 1300],
  ab: [0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0],
  me: [1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 1, 2, 3, 3, 1, 1],
  mo: [1, 2, 1, 2, 0, 1, 2, 1, 0, 1, 2, 1, 2, 1, 1, 2],
  tu: [0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2, 0],
  we: [0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
  es: [0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1],
  ro: [0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1],
  bo: [0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1],
  tj: [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
  su: ['ECOM ZARA C1 - Caso 0', 'Caso 1', 'ECOM - Caso 2', 'ECOM - Caso 3', 'ECOM - Caso 4', 'ECOM - Caso 5', 'ECOM - Caso 6', 'ECOM - Caso 7', 'Caso 8', 'Caso 9', 'Caso 10', 'Caso 11', 'Caso 12', 'Caso 13', 'Caso 14', 'Caso 15'],
};
export const LADO = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 0];

// Los turnos de SISU (sin DOM): solo de lunes a viernes, mañana de 7 a 15 h y tarde de 14 a 22 h (se solapan de 14 a 15).
//
// Cada incidencia la recibe un turno concreto (shiftOf, por la hora de su apertura): la de mañana, lo que entra de 7 a
// 14 h; la de tarde, de 14 a 22 h (de 14 a 15, ya está la tarde, que se queda con ello). Lo que entra fuera de turno (de
// 22 a 7 h, y el fin de semana, desde el viernes a las 22 h) pasa al siguiente turno: el desfase, para que lo de la noche
// y el fin de semana cuente en quien lo atiende (la mañana siguiente; la del lunes). Así, todo lo que entra cuenta, a
// cualquier hora, en un turno de lunes a viernes.
//
// Un turno concreto: { day, k } (el día, en días desde el minuto 0, y 0 mañana o 1 tarde); su número, day * 2 + k.
// m: el modelo (model.js): su reloj (m.clock(minuto) → [día de la semana, 0 = lunes; hora]).
export const SISU_SHIFTS = ['Mañana', 'Tarde'];
export const SISU_SHIFT_HOURS = ['7 a 15 h', '14 a 22 h'];
const DAY = 1440, FROM = [7 * 60, 14 * 60], TO = [15 * 60, 22 * 60];

const weekday = (m, day) => m.clock(day * DAY)[0] < 5;
const nextWeekday = (m, day) => { let d = day + 1; while (!weekday(m, d)) d++; return d; };

// El turno que recibe lo que entra en el minuto t (desfase: fuera de turno, el siguiente); out: si entró fuera de turno.
export const shiftOf = (m, t) => {
  const day = Math.floor(t / DAY), min = t - day * DAY;
  if (!weekday(m, day)) return { day: nextWeekday(m, day), k: 0, out: true };   // fin de semana: la mañana del lunes
  if (min < FROM[0]) return { day, k: 0, out: true };                           // de madrugada: la mañana de ese día
  if (min < FROM[1]) return { day, k: 0, out: false };
  if (min < TO[1]) return { day, k: 1, out: false };
  return { day: nextWeekday(m, day), k: 0, out: true };                         // de noche: la mañana siguiente
};

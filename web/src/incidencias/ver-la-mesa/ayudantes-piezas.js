import { deCuandoEs, enCursoDe, pendientesDe, resueltasDe } from './ayudantes-reglas.js';

export const piezasDe = (m) => {
  const { today, history, next, desk, free, escalations, maxDoing, canTake, taken, remedy } = m.datos;
  const enCurso = enCursoDe(desk);
  const pendientes = pendientesDe(desk);
  const p = m.piezas;
  return {
    cifras: p.cifras(history, free),
    enCurso: p.enCurso(enCurso, m.ahora),
    seguimiento: p.seguimiento({ mias: pendientes, escalados: escalations, ahora: m.ahora }),
    resueltas: p.resueltas(resueltasDe(desk)),
    dia: p.dia({ hoy: today, cogidasEnSia: history.claimedToday, enCurso: enCurso.length, maximo: maxDoing, pendientes: pendientes.length, fecha: p.fecha(deCuandoEs(taken, m.ahora), remedy), boton: p.boton({ quedan: Boolean(next), puedeCoger: canTake }) }),
    llamada: p.llamada(),
    historico: p.historico(history.weeks),
  };
};

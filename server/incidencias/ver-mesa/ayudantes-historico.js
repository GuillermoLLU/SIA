import { PRIMERA_GESTION_MIN, PROPIAS, SEMANAS } from './constantes.js';

const dosCifras = (numero) => String(numero).padStart(2, '0');

export const diaDe = (fecha) => `${fecha.getFullYear()}-${dosCifras(fecha.getMonth() + 1)}-${dosCifras(fecha.getDate())}`;

export const semanaDe = (fecha) => diaDe(new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate() - ((fecha.getDay() + 6) % 7)));

export const hoy = (mesa, dia) => {
  const resueltas = mesa.filter((issue) => issue.status === 'RESOLVED' && issue.resolved.slice(0, 10) === dia);
  const sisu = resueltas.filter((issue) => issue.sisu).length;
  return { resolved: resueltas.length, sga: resueltas.length - sisu, sisu };
};

export const propias = (movimientos) => {
  const ultimo = new Map(movimientos.map((movimiento) => [movimiento.issue_id, movimiento]));
  return movimientos.filter((movimiento) => PROPIAS.has(movimiento.action) && ultimo.get(movimiento.issue_id) === movimiento);
};

export const porSemana = (mias, porId, ahora) => {
  const serie = Array.from({ length: SEMANAS }, (_, k) => ({ week: semanaDe(new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() - 7 * (SEMANAS - 1 - k))), sga: 0, sisu: 0 }));
  const semana = new Map(serie.map((tramo) => [tramo.week, tramo]));
  for (const movimiento of mias) {
    const tramo = semana.get(semanaDe(new Date(movimiento.happened_at)));
    if (tramo) tramo[porId.get(movimiento.issue_id)?.sisu ? 'sisu' : 'sga'] += 1;
  }
  return serie;
};

export const esperaDe = (movimiento, issue) => ({ minutos: (new Date(movimiento.happened_at) - new Date(issue.reported.replaceAll(' ', 'T'))) / 60_000, plazo: PRIMERA_GESTION_MIN[issue.priority] });

export const media = (valores) => (valores.length ? Math.round(valores.reduce((suma, valor) => suma + valor, 0) / valores.length) : null);

export const aTiempo = (esperas) => {
  const conPlazo = esperas.filter((espera) => espera.plazo);
  return conPlazo.length ? Math.round(conPlazo.filter((espera) => espera.minutos <= espera.plazo).length / conPlazo.length * 100) : null;
};

export const historico = (movimientos, issues, ahora) => {
  const porId = new Map(issues.map((issue) => [issue.id, issue]));
  const mias = propias(movimientos);
  const esperas = mias.filter((movimiento) => movimiento.action === 'claimed' && porId.has(movimiento.issue_id)).map((movimiento) => esperaDe(movimiento, porId.get(movimiento.issue_id)));
  return {
    weeks: porSemana(mias, porId, ahora),
    claimedToday: mias.filter((movimiento) => diaDe(new Date(movimiento.happened_at)) === diaDe(ahora)).length,
    perWeek: Math.round(mias.length / SEMANAS * 10) / 10,
    onTimePct: aTiempo(esperas),
    avgPickMin: media(esperas.map((espera) => espera.minutos)),
  };
};

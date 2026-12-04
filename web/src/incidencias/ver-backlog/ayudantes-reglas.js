import { fold } from '../../ui/html.js';
import { cuandoIso } from '../compartido/ayudantes-fechas.js';
import { PRIORIZADAS, SEVERIDADES, SIN_FILTRO } from './constantes.js';

const cumple = (i, { origin, severity, prio, q }) =>
  (!origin.length || origin.includes(i.sisu ? 'sisu' : 'sga'))
  && (!severity.length || severity.includes(i.priority))
  && (!prio || Boolean(i.prio))
  && fold(`${i.id} ${i.center} ${i.text}`).includes(fold(q.trim()));

export const estaFiltrando = ({ origin, severity, prio, q }) => origin.length > 0 || severity.length > 0 || prio || q.trim() !== '';

export const filtrar = (issues, filtro = SIN_FILTRO) => issues.map((i, n) => ({ ...i, rank: n + 1 })).filter((i) => cumple(i, filtro));

export const alternar = (filtro, clave, valor) => {
  if (clave === PRIORIZADAS) return { ...filtro, prio: !filtro.prio };
  const marcada = filtro[clave].includes(valor);
  return { ...filtro, [clave]: marcada ? filtro[clave].filter((v) => v !== valor) : [...filtro[clave], valor] };
};

export const cuentas = (issues, filtro) => {
  const n = (f) => filtrar(issues, f).length;
  return {
    total: issues.length,
    sisu: n({ ...filtro, origin: ['sisu'] }),
    sga: n({ ...filtro, origin: ['sga'] }),
    prio: n({ ...filtro, prio: true }),
    severity: Object.fromEntries(SEVERIDADES.map((s) => [s, n({ ...filtro, severity: [s] })])),
  };
};

export const deCuandoEs = (tomada, ahora) => ({ date: cuandoIso(tomada), stale: new Date(tomada).toDateString() !== ahora.toDateString() });

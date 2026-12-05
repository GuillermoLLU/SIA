import { DIA, FORMATO_DE_FECHA, HORAS_DE_MARGEN, PERIODO_NO_VALIDO, PRIMERA_CARGA, SELLO } from './constantes-consulta.js';
import { plantilla } from './plantilla.js';

const dos = (n, ancho = 2) => String(n).padStart(ancho, '0');

const escribir = (d) => `${d.getUTCFullYear()}-${dos(d.getUTCMonth() + 1)}-${dos(d.getUTCDate())} ${dos(d.getUTCHours())}:${dos(d.getUTCMinutes())}:${dos(d.getUTCSeconds())}.${dos(d.getUTCMilliseconds(), 3)}`;

const leer = (texto) => {
  const m = SELLO.exec(texto || '');
  return m ? new Date(Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5], +m[6], +(m[7] || 0))) : null;
};

const diaValido = (dia) => DIA.test(dia) && new Date(`${dia}T00:00:00Z`).toISOString().slice(0, 10) === dia;

const diaSiguiente = (dia) => {
  const t = new Date(`${dia}T00:00:00Z`);
  t.setUTCDate(t.getUTCDate() + 1);
  return t.toISOString().slice(0, 10);
};

export const rangoDe = ({ first, last }) => {
  const desde = leer(first), hasta = leer(last);
  if (!desde || !hasta) return { floor: PRIMERA_CARGA, since: null };
  return { floor: escribir(desde), since: escribir(new Date(hasta.getTime() - HORAS_DE_MARGEN * 36e5)) };
};

export const rangoDeLaPrimeraCarga = ({ from, to }) => {
  if (!diaValido(from) || !diaValido(to) || from > to) throw Object.assign(new Error(PERIODO_NO_VALIDO), { status: 400 });
  return { floor: `${from} 00:00:00.000`, since: null, until: `${diaSiguiente(to)} 00:00:00.000` };
};

export const consultaDe = ({ floor, since, until }) => {
  const cambiadas = since ? `\n      AND COALESCE(LASTMODIFIEDDATE, REPORTEDDATE) >= TO_TIMESTAMP_NTZ(?, '${FORMATO_DE_FECHA}')` : '';
  const hasta = until ? `\n      AND REPORTEDDATE < TO_TIMESTAMP_NTZ(?, '${FORMATO_DE_FECHA}')` : '';
  return {
    sql: plantilla(`REPORTEDDATE >= TO_TIMESTAMP_NTZ(?, '${FORMATO_DE_FECHA}')${cambiadas}${hasta}`),
    binds: [floor, ...(since ? [since] : []), ...(until ? [until] : [])],
  };
};

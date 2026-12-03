import { ESTADO, MOTIVO } from './constantes.js';

const dosCifras = (n) => String(n).padStart(2, '0');

export const cuando = (s) => (s ? `${s.slice(8, 10)}/${s.slice(5, 7)} ${s.slice(11, 16)}` : '—');

export const cuandoIso = (iso) => {
  const fecha = new Date(iso);
  return `${dosCifras(fecha.getDate())}/${dosCifras(fecha.getMonth() + 1)} ${dosCifras(fecha.getHours())}:${dosCifras(fecha.getMinutes())}`;
};

const duracion = (minutos) => (minutos < 60 ? `${Math.max(0, Math.round(minutos))} min` : minutos < 1440 ? `${Math.round(minutos / 60)} h` : `${Math.round(minutos / 1440)} d`);

export const hace = (s, ahora) => duracion((ahora - new Date(s.replace(' ', 'T'))) / 60000);

export const estadoDe = (i) => ({
  nombre: ESTADO[i.status] || i.status || '—',
  desde: (i.changes || []).at(-1)?.[0] || i.reported,
  espera: i.status === 'PENDING' ? MOTIVO[i.reason] || '' : '',
});

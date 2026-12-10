import { fechaCorta } from './ayudantes-formato.js';
import { MS_POR_MINUTO } from './constantes-tiempo.js';

const dosCifras = (n) => String(n).padStart(2, '0');

export const idDeLaIncidencia = (id) => `INC${String(id).padStart(12, '0')}`;

export const abiertaEl = (m, minuto) => {
  const d = new Date(m.BASE + minuto * MS_POR_MINUTO);
  return `${fechaCorta(d.getTime())} ${dosCifras(d.getUTCHours())}:${dosCifras(d.getUTCMinutes())}`;
};

export const tituloTrasElGuion = (titulo) => {
  const k = titulo.indexOf('-');
  return (k < 0 ? '' : titulo.slice(k + 1).trim()) || titulo;
};

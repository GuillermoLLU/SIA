import { HORA_DE_MADRID } from './constantes-jira.js';

export const enHoraDeMadrid = (iso) => {
  if (!iso) return '';
  const fecha = new Date(iso);
  return Number.isNaN(fecha.getTime()) ? '' : HORA_DE_MADRID.format(fecha);
};

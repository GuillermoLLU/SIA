import { isUuid } from '../../shared/ids.js';
import { MAX_NOMBRE, MAX_VISTA, MAX_VISTAS, REGLA_BASICA, SIN_NOMBRE, SIN_REGLA, SIN_VISTAS } from './constantes.js';

const vistaValida = (vista) => typeof vista === 'string' && vista.length <= MAX_VISTA;

export const problemaRol = ({ name, views, rule }) => {
  if (typeof name !== 'string' || !name.trim() || [...name.trim()].length > MAX_NOMBRE) return SIN_NOMBRE;
  if (!Array.isArray(views) || views.length > MAX_VISTAS || !views.every(vistaValida)) return SIN_VISTAS;
  return rule === undefined || rule === null || rule === REGLA_BASICA || isUuid(rule) ? null : SIN_REGLA;
};

export const reglaDe = (regla) => (regla === REGLA_BASICA ? null : regla ?? null);

export const avisoDeClaves = (problemas) => (problemas.length ? { warning: `Hecho, pero sin su clave de poder en la base: ${problemas[0]}` } : {});

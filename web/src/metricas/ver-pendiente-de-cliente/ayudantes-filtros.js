import { conRebotes, hayNotas, motivoDe, sinReclamar } from './ayudantes-pendiente.js';
import { FILTROS } from './constantes.js';

const pruebaDe = (m, filtro) => ({ quiet: (i) => sinReclamar(m, i), reb: (i) => conRebotes(m, i) })[filtro];

const porMotivo = (m, filtro) => {
  const motivo = Number(filtro.slice(2));
  return [(i) => motivoDe(m, i) === motivo, `con motivo «${m.data.pendingReasons[motivo]}»`];
};

export const filtroDe = (m, filtro) => {
  if (!filtro || !hayNotas(m)) return null;
  if (filtro.startsWith('r:')) return porMotivo(m, filtro);
  return FILTROS[filtro] ? [pruebaDe(m, filtro), FILTROS[filtro]] : null;
};

export const eleccion = (t, clave) => (hayNotas(t.m) ? { attr: `data-cli-f="${clave}"`, on: t.ui.cliFilter === clave } : null);

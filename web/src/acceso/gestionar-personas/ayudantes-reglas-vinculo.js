import { NADIE_EN_REMEDY, SIN_FOTO_DE_REMEDY, VARIOS_EN_REMEDY } from './constantes.js';

export const conApellido = (nombre) => nombre.split(/[^\p{L}\p{N}]+/u).filter((palabra) => palabra.length > 1).length >= 2;

export const estadoDelVinculo = ({ taken, matches, name }) => {
  if (!taken) return { tono: '', texto: SIN_FOTO_DE_REMEDY };
  if (!matches) return { tono: 'aviso', texto: NADIE_EN_REMEDY };
  if (matches > 1) return { tono: 'aviso', texto: VARIOS_EN_REMEDY };
  return { tono: 'ok', texto: `Vinculado con las issues de Remedy de ${name}.` };
};

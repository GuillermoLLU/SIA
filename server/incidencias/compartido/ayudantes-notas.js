import { ETIQUETA, NOTAS } from './constantes-notas.js';

export const claveDe = (texto) => {
  const etiqueta = texto.match(ETIQUETA);
  if (!etiqueta) return null;
  const limpia = etiqueta[1].normalize('NFD').replaceAll(/[̀-ͯ]/g, '').toUpperCase().trim();
  return NOTAS.find((nota) => nota.tag.test(limpia))?.key ?? null;
};

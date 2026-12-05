import { FALLOS_DE_IA, IA_CON_FALLO, IA_OK, IA_SIN_REVISAR, MARCAS_DE_IA, REVISADA_OK, SIN_IA } from './constantes-ia.js';

export const tipoDeIa = (marcas) => {
  if (!(marcas & MARCAS_DE_IA)) return SIN_IA;
  if (marcas & FALLOS_DE_IA) return IA_CON_FALLO;
  return marcas & REVISADA_OK ? IA_OK : IA_SIN_REVISAR;
};

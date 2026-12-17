import { ENLACE_LARGO, FALTA_EL_ENLACE, FALTA_LA_PLATAFORMA, MAX_ENLACE_POR_FUERA, MAX_NOTA_POR_FUERA, MAX_PLATAFORMA_POR_FUERA, NOTA_LARGA, PLATAFORMA_LARGA } from './constantes.js';

const largo = (texto) => [...texto.trim()].length;

export const faltaPorFuera = ({ plataforma, enlace, nota }) => {
  if (!/\S/.test(plataforma)) return FALTA_LA_PLATAFORMA;
  if (largo(plataforma) > MAX_PLATAFORMA_POR_FUERA) return PLATAFORMA_LARGA;
  if (!/\S/.test(enlace)) return FALTA_EL_ENLACE;
  if (largo(enlace) > MAX_ENLACE_POR_FUERA) return ENLACE_LARGO;
  return largo(nota) > MAX_NOTA_POR_FUERA ? NOTA_LARGA : '';
};

export const avisoPorFuera = (id) => `Pendiente registrar en Remedy el escalado por fuera de ${id}: aún no está integrado.`;

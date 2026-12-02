import { conEstado } from './errores.js';

export const resultado = async (consulta) => {
  const { data, error } = await consulta;
  if (error) throw conEstado(500, error.message);
  return data;
};

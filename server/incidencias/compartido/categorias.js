import { conEstado } from '../../shared/con-estado.js';
import { CATEGORIA_FUERA, CATEGORIAS_DE_CIERRE, PETICION } from './constantes-categorias.js';

export const categoriasPara = (issue) => CATEGORIAS_DE_CIERRE[issue.service === PETICION ? 'peticion' : 'incidencia'].map((nombre) => ({ id: nombre, label: nombre }));

export const comprobarCategoria = (issue, categoria) => {
  if (categoria !== '' && !categoriasPara(issue).some(({ id }) => id === categoria)) throw conEstado(400, CATEGORIA_FUERA);
};

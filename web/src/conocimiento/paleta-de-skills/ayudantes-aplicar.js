import { ordenDe, ordenDeBuscar, problemaDeLaDescripcion } from './ayudantes-reglas.js';

export const cerrar = (e) => {
  e.paleta.hidden = true;
};

export const decirProblema = (e, texto) => {
  e.problema.textContent = texto;
  e.problema.hidden = !texto;
};

export const aplicar = (e, skill) => {
  if (e.mandar(ordenDe(skill.id))) cerrar(e);
};

export const buscarla = (e) => {
  const problema = problemaDeLaDescripcion(e.descripcion.value);
  decirProblema(e, problema);
  if (!problema && e.mandar(ordenDeBuscar(e.descripcion.value))) cerrar(e);
};

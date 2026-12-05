import './asignar-issue.css';
import { alEnviar, olvidar, preparar } from './ayudantes-asignar.js';
import { errorHtml, formularioHtml } from './ayudantes-vista.js';

export const crearAsignacion = (raiz, { api, avisar, abierta, alCambiar, alAsignar }) => {
  const a = { api, avisar, abierta, alCambiar, alAsignar, equipo: [], ocupada: false, error: null };
  raiz.addEventListener('submit', (e) => alEnviar(a, e));
  return {
    preparar: () => preparar(a),
    errorHtml: () => errorHtml(a.error),
    formularioHtml: (issue) => formularioHtml({ equipo: a.equipo, ocupada: a.ocupada, issue }),
    olvidar: () => olvidar(a),
  };
};

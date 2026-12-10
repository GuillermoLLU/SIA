import { frenteAOtroPeriodo } from './ayudantes-periodos.js';

export const crearComparacionDePeriodos = (t) => ({ a, b }) => t.grid(frenteAOtroPeriodo(t, a, b));

import { comoNotaDeRemedy, esDelMetodo } from './ayudantes-notas-de-sia.js';

export const juntarNotas = (worklog, notas) => [...worklog, ...notas.filter(esDelMetodo).map(comoNotaDeRemedy)].sort((x, y) => x.at.localeCompare(y.at));

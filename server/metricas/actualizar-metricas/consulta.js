import { consultaDe, rangoDe, rangoDeLaPrimeraCarga } from './ayudantes-consulta.js';

export const consultaPara = (extremos, periodo) => consultaDe(extremos.first === null && periodo?.from ? rangoDeLaPrimeraCarga(periodo) : rangoDe(extremos));

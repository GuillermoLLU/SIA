import '../compartido/barra.css';
import '../compartido/comparar.css';
import './ver-uso-de-la-ia.css';
import { comparar } from './ayudantes-comparar.js';
import { vistaDeIa } from './ayudantes-vista.js';

export const crearPestanaUsoDeLaIa = (t) => (filas) => (t.m.CMP() ? comparar(t, filas) : vistaDeIa(t, filas));

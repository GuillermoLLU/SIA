import '../compartido/barra.css';
import '../compartido/comparar.css';
import './ver-resolucion.css';
import { comparar } from './ayudantes-comparar.js';
import { vistaDeResolucion } from './ayudantes-vista.js';

export const crearPestanaResolucion = (t) => (filas) => (t.m.CMP() ? comparar(t, filas) : vistaDeResolucion(t, filas));

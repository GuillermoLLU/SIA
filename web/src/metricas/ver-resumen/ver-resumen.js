import '../compartido/sin-incidencias.css';
import './ver-resumen.css';
import { pintarResumen } from './ayudantes-vista.js';

export const crearPestanaResumen = (t) => (filas) => pintarResumen(t, filas);

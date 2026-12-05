import '../compartido/comparar.css';
import '../compartido/mezcla.css';
import '../compartido/selectores.css';
import './ver-entrantes.css';
import { pintarEntrantes } from './ayudantes-vista.js';

export const crearPestanaEntrantes = (t) => (filas) => pintarEntrantes(t, filas);

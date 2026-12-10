import '../compartido/mezcla.css';
import '../compartido/selectores.css';
import '../compartido/sin-incidencias.css';
import './ver-backlog.css';
import { pintarBacklog } from './ayudantes-vista.js';

export const crearPestanaBacklog = (t) => (filas) => pintarBacklog(t, filas);

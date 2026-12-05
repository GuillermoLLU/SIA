import '../compartido/mezcla.css';
import './ver-modulos.css';
import { abiertasAhora } from './ayudantes-abiertas.js';
import { vistaDeEquipo } from './ayudantes-equipo.js';
import { pintarModulos } from './ayudantes-pintar.js';

export const crearPestanaModulos = (t) => (filas, opciones) => {
  if (opciones.face === 'equipo') return vistaDeEquipo(t, filas);
  return t.ui.modNow ? abiertasAhora(t) : pintarModulos(t, filas, t.m.rows);
};

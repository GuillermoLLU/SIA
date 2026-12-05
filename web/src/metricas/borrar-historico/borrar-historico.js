import '../compartido/ventana.css';
import '../compartido/capa.css';
import './borrar-historico.css';
import { abrirVentana } from '../compartido/ventana.js';
import { VENTANA } from './constantes.js';
import { prepararElBorrado } from './ayudantes-ventana.js';

export const abrirBorrarHistorico = (dependencias) => {
  const { fondo, cerrar } = abrirVentana(VENTANA);
  prepararElBorrado(fondo, cerrar, dependencias);
};

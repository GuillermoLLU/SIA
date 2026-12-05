import '../compartido/ventana.css';
import './primera-carga.css';
import { abrirVentana } from '../compartido/ventana.js';
import { VENTANA } from './constantes.js';
import { prepararLaCarga } from './ayudantes-ventana.js';

export const abrirPrimeraCarga = (dependencias) => {
  const { fondo, cerrar } = abrirVentana(VENTANA);
  prepararLaCarga(fondo, cerrar, dependencias);
};

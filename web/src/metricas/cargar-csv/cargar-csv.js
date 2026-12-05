import '../compartido/ventana.css';
import '../compartido/capa.css';
import './cargar-csv.css';
import { abrirVentana } from '../compartido/ventana.js';
import { VENTANA } from './constantes.js';
import { prepararElFichero } from './ayudantes-fichero.js';

export const abrirCargarCsv = (dependencias) => {
  const { fondo, cerrar } = abrirVentana(VENTANA);
  prepararElFichero(fondo, cerrar, dependencias);
};

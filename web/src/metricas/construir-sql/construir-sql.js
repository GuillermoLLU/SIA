import '../compartido/ventana.css';
import './construir-sql.css';
import { abrirVentana } from '../compartido/ventana.js';
import { VENTANA } from './constantes.js';
import { prepararLaConsulta } from './ayudantes-pantalla.js';

export const abrirConstruirSql = (dependencias) => {
  const { fondo } = abrirVentana(VENTANA);
  prepararLaConsulta(fondo, dependencias);
};

import { CANCELADO, NOMBRE_DE_CSV } from './constantes.js';
import { numero } from '../compartido/ayudantes-formato.js';

export const esCsv = (nombre) => NOMBRE_DE_CSV.test(nombre) && nombre.toLowerCase().endsWith('.csv');

export const avisoDeLaCarga = (cuentas) => (cuentas.inserted || cuentas.updated
  ? `CSV cargado: ${numero(cuentas.inserted)} nuevas y ${numero(cuentas.updated)} actualizadas.`
  : 'CSV cargado: nada nuevo respecto a lo guardado.');

export const mensajeDelFallo = (error) => (error.name === 'AbortError' ? CANCELADO : error.message);

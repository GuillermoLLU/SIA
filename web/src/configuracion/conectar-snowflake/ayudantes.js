import { MAXIMO_DEL_USUARIO } from './constantes.js';

export const demasiadoLargo = (usuario) => usuario.trim().length > MAXIMO_DEL_USUARIO;

export const usuarioDe = (configuracion) => configuracion.snowflake?.user || '';

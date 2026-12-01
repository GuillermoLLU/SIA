import { rutaEditarRol } from '../rutas.js';
import { baseFalsa, servirConSesion } from '../../compartido/pruebas/ayudantes.js';
import { QUIEN } from '../../compartido/pruebas/constantes.js';

export const montarEdicion = async (t, { respuestas = {}, problemas = [] } = {}) => {
  const base = baseFalsa(respuestas);
  const sincronizadas = [];
  const sincronizarClaves = async (...argumentos) => {
    sincronizadas.push(argumentos);
    return problemas;
  };
  const url = await servirConSesion(t, rutaEditarRol(base, sincronizarClaves), QUIEN);
  return { url, base, sincronizadas };
};

import { rutaEditarRol } from '../rutas.js';
import { baseFalsa, servirConSesion } from '../../compartido/pruebas/ayudantes.js';

export const montarEdicion = async (t, { respuestas = {}, problemas = [] } = {}) => {
  const base = baseFalsa(respuestas);
  const sincronizadas = [];
  const sincronizarClaves = async (...argumentos) => {
    sincronizadas.push(argumentos);
    return problemas;
  };
  const url = await servirConSesion(t, rutaEditarRol(base, sincronizarClaves));
  return { url, base, sincronizadas };
};

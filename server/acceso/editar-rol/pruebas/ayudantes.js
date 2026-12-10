import { rutaEditarRol } from '../rutas.js';
import { servirConSesion } from '../../../shared/pruebas/ayudantes.js';
import { baseFalsa } from '../../compartido/pruebas/ayudantes.js';

export const montarEdicion = async (t, { respuestas = {}, problemas = [] } = {}) => {
  const base = baseFalsa(respuestas);
  const revisadas = [];
  const revisarClaves = async (...argumentos) => {
    revisadas.push(argumentos);
    return problemas;
  };
  const url = await servirConSesion(t, rutaEditarRol(base, revisarClaves));
  return { url, base, revisadas };
};

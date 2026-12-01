import { rutaEditarPersona } from '../rutas.js';
import { baseFalsa, servirConSesion } from '../../compartido/pruebas/ayudantes.js';

export const montarCambio = async (t, { respuestas = {}, problemas = [] } = {}) => {
  const base = baseFalsa(respuestas);
  const sincronizadas = [];
  const refrescados = [];
  const sincronizarClaves = async (...argumentos) => {
    sincronizadas.push(argumentos);
    return problemas;
  };
  const url = await servirConSesion(t, rutaEditarPersona(base, sincronizarClaves, (token) => refrescados.push(token)));
  return { url, base, sincronizadas, refrescados };
};

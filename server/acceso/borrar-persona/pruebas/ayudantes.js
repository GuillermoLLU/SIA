import { rutaBorrarPersona } from '../rutas.js';
import { servirConSesion } from '../../../shared/pruebas/ayudantes.js';
import { baseFalsa } from '../../compartido/pruebas/ayudantes.js';

export const montarBorrado = async (t, respuestas = {}) => {
  const base = baseFalsa(respuestas);
  const sincronizarClaves = async (...argumentos) => {
    base.llamadas.push(['claves', ...argumentos]);
    return [];
  };
  const url = await servirConSesion(t, rutaBorrarPersona(base, sincronizarClaves));
  return { url, llamadas: base.llamadas };
};

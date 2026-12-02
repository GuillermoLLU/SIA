import { rutaBorrarPersona } from '../rutas.js';
import { servirConSesion } from '../../../shared/pruebas/ayudantes.js';
import { baseFalsa } from '../../compartido/pruebas/ayudantes.js';

export const montarBorrado = async (t, respuestas = {}) => {
  const base = baseFalsa(respuestas);
  const quitarClaves = async (...argumentos) => {
    base.llamadas.push(['claves', ...argumentos]);
    return [];
  };
  const url = await servirConSesion(t, rutaBorrarPersona(base, quitarClaves));
  return { url, llamadas: base.llamadas };
};

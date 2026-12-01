import { servir } from '../../../shared/pruebas/ayudantes.js';
import { autenticacionCon } from '../../compartido/pruebas/ayudantes.js';
import { rutaEntrar } from '../rutas.js';

export const montarEntrada = async (t) => {
  const sesion = autenticacionCon(t);
  const entradas = [];
  const url = await servir(t, rutaEntrar(sesion.autenticacion, async (token) => { entradas.push(token); }));
  return { ...sesion, url, entradas };
};

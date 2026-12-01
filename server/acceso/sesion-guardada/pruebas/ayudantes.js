import { autenticacionCon, servir } from '../../compartido/pruebas/ayudantes.js';
import { rutaSesionGuardada } from '../rutas.js';

export const montarSesionGuardada = async (t) => {
  const sesion = autenticacionCon(t);
  const entradas = [];
  const url = await servir(t, rutaSesionGuardada(sesion.autenticacion, async (token) => { entradas.push(token); }));
  return { ...sesion, url, entradas };
};

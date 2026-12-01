import { servir } from '../../../shared/pruebas/ayudantes.js';
import { autenticacionCon } from '../../compartido/pruebas/ayudantes.js';
import { ADMIN, CLAVE } from '../../compartido/pruebas/constantes.js';
import { rutaElegirContrasena } from '../rutas.js';

export const montarContrasena = async (t) => {
  const sesion = autenticacionCon(t);
  const { token } = await sesion.autenticacion.login(ADMIN.email, CLAVE, false);
  const url = await servir(t, rutaElegirContrasena(sesion.autenticacion, sesion.plataforma));
  return { ...sesion, url, token };
};

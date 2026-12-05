import { servir } from '../../../shared/pruebas/ayudantes.js';
import { autenticacionCon } from '../../compartido/pruebas/ayudantes.js';
import { ADMIN, CLAVE } from '../../compartido/pruebas/constantes.js';
import { rutaCerrarSesion } from '../rutas.js';

export const montarSalida = async (t, alSalir = async () => {}) => {
  const sesion = autenticacionCon(t);
  const { token } = await sesion.autenticacion.login(ADMIN.email, CLAVE, true);
  const salidas = [];
  const url = await servir(t, rutaCerrarSesion(sesion.autenticacion, async () => { salidas.push('salida'); await alSalir(); }));
  return { ...sesion, url, token, salidas };
};

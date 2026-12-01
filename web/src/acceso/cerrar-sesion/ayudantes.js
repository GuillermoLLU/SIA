import { sesionGuardada } from '../compartido/sesion-guardada.js';

export const cerrarSesion = async (api) => {
  await Promise.allSettled([api('/auth/logout', { method: 'POST' })]);
  sesionGuardada.olvidar();
  window.location.reload();
};

import { sesionGuardada } from '../compartido/sesion-guardada.js';
import { CLAVE_EMAIL, ESPERA_COMPROBAR_MS, ESPERA_SESION_MS, FALTA_CLAVE, FALTA_EMAIL, FALTAN_LOS_DOS, NO_ENTRA, SIGUE_SIN_BASE } from './constantes.js';

const fallo = (error, porDefecto) => ({ error: error.data.error || porDefecto, ...(error.data.code ? { code: error.data.code, help: error.data.help } : {}) });

export const usuarioGuardado = async (api) => {
  if (!sesionGuardada.token()) return null;
  try {
    return (await api('/auth/me', { timeoutMs: ESPERA_SESION_MS })).user;
  } catch (error) {
    if (error.status === 401) sesionGuardada.olvidar();
    return null;
  }
};

export const entrar = async (api, credenciales) => {
  try {
    const datos = await api('/auth/login', { method: 'POST', body: credenciales });
    sesionGuardada.guardar(datos.token, credenciales.remember);
    window.localStorage.setItem(CLAVE_EMAIL, datos.user.email);
    return { user: datos.user };
  } catch (error) {
    return error.status ? fallo(error, NO_ENTRA) : null;
  }
};

export const comprobarEquipo = async (api) => {
  try {
    await api('/auth/check', { method: 'POST', timeoutMs: ESPERA_COMPROBAR_MS });
    return { ok: true };
  } catch (error) {
    return error.status ? fallo(error, SIGUE_SIN_BASE) : {};
  }
};

export const ultimoEmail = () => window.localStorage.getItem(CLAVE_EMAIL) || '';

export const queFalta = (email, clave) => {
  if (!email && !clave.trim()) return FALTAN_LOS_DOS;
  if (!email) return FALTA_EMAIL;
  return clave.trim() ? null : FALTA_CLAVE;
};

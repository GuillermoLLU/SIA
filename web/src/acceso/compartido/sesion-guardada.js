import { CABECERA_SESION, CLAVE_TOKEN } from './constantes.js';

export const sesionGuardada = {
  token: () => window.localStorage.getItem(CLAVE_TOKEN) || window.sessionStorage.getItem(CLAVE_TOKEN) || '',
  cabeceras: () => ({ [CABECERA_SESION]: sesionGuardada.token() }),
  olvidar: () => {
    window.localStorage.removeItem(CLAVE_TOKEN);
    window.sessionStorage.removeItem(CLAVE_TOKEN);
  },
  guardar: (token, recordar) => {
    sesionGuardada.olvidar();
    (recordar ? window.localStorage : window.sessionStorage).setItem(CLAVE_TOKEN, token);
  },
};

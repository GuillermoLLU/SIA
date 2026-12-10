import { contar } from '../compartido/contar.js';

export const crearComprobarSesion = ({ verCuenta, seguir }) => async (chat) => {
  const { loggedIn } = await verCuenta();
  if (loggedIn) seguir(chat);
  else contar(chat, { type: 'auth-check', ok: false });
};

import { cargarAsignada } from '../compartido/cargar-asignada.js';
import { conSesion } from '../compartido/con-sesion.js';
import { revisarEquipo } from './ayudantes.js';

export const crearCargarBaseAsignada = (platform, autenticacion, baseAsignada, revisarClaves) => conSesion(autenticacion, async (sesion) => {
  revisarEquipo(revisarClaves, sesion);
  await cargarAsignada(platform, baseAsignada, sesion.accessToken);
});

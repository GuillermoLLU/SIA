import { entrar, retomar } from './ayudantes-conversacion.js';
import { acabar, ofrecer } from './ayudantes-inicio.js';
import { laDe } from './ayudantes-reglas.js';
import { LEYENDO, SIN_CONEXION, SIN_SESION } from './constantes.js';

export const alSaludar = (i, { copilot, sessions }) => {
  const abierta = laDe(i.issue, sessions);
  if (abierta) retomar(i, abierta);
  else ofrecer(i, copilot);
};

export const alEmpezar = (i) => {
  if (i.lanzando) entrar(i);
  i.conexion.vista()?.contarEstado(LEYENDO);
};

const decirEnElHilo = ({ conexion }, id, texto) => conexion.vista().recibir({ items: [{ kind: 'text', id, text: texto }] });

export const alComprobar = (i, { ok }) => {
  if (!ok) decirEnElHilo(i, `auth-${Date.now()}`, SIN_SESION);
};

export const alCaer = (i) => {
  if (i.conexion.vista()) decirEnElHilo(i, 'offline', SIN_CONEXION);
  else acabar(i, SIN_CONEXION);
};

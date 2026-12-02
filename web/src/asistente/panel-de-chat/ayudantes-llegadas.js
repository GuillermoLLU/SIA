import { mostrarConversacion, vistaDe } from './ayudantes-conversacion.js';
import { pintarPortada } from './ayudantes-portada.js';
import { ABRIENDO, SIGUE_SIN_SESION } from './constantes.js';

const engancharse = (p) => {
  p.portada?.esconder();
  mostrarConversacion(p);
  if (p.abriendo) vistaDe(p).contarEstado(ABRIENDO);
  p.conexion.mandar({ type: 'attach', sessionId: p.remoto });
};

export const alAbrir = (p) => {
  if (p.remoto) engancharse(p);
};

export const alSaludar = (p, saludo) => {
  p.copilot = saludo.copilot;
  if (!p.lanzado) pintarPortada(p);
  p.alSaludar(saludo);
};

export const alArrancar = (p, { sessionId }) => {
  Object.assign(p, { remoto: sessionId, abriendo: true });
  p.alCambiar();
};

const entrar = (p) => {
  const { pregunta } = p;
  p.pregunta = null;
  p.portada.irse();
  mostrarConversacion(p);
  vistaDe(p).anticipar(pregunta);
};

export const alEmpezar = (p, { sessionId }) => {
  Object.assign(p, { remoto: sessionId, abriendo: false });
  vistaDe(p)?.contarEstado('');
  if (p.pregunta) entrar(p);
  p.alCambiar();
};

export const darPorMuerto = (p) => {
  Object.assign(p, { muerto: true, perdido: false });
  vistaDe(p)?.terminar();
};

export const alComprobar = ({ dialogos }, { ok }) => {
  if (!ok) dialogos.alert(...SIGUE_SIN_SESION);
};

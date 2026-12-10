import { cargarAsignada } from '../compartido/cargar-asignada.js';
import { conSesion } from '../compartido/con-sesion.js';

export const crearAsegurarBaseAsignada = (platform, autenticacion, baseAsignada) => {
  const cargar = conSesion(autenticacion, (sesion) => cargarAsignada(platform, baseAsignada, sesion.accessToken));
  let enCurso = null;
  return (token) => {
    enCurso ||= cargar(token).finally(() => { enCurso = null; });
    return enCurso;
  };
};

import { enfocar } from './ayudantes.js';
import { NO_ENVIADA, SIN_COPILOT } from './constantes.js';

const lanzar = (p, pregunta) => {
  Object.assign(p, { lanzado: true, pregunta });
  p.portada.esperar();
};

const noSeLanza = (p) => {
  p.dialogos.alert(...NO_ENVIADA);
  p.portada.volver();
  enfocar(p.portada);
};

const preguntar = (p, pregunta) => {
  if (!p.copilot.available) p.portada.apagar(SIN_COPILOT);
  else if (p.conexion.mandar({ type: 'start', knowledge: 'auto', projects: [], prompt: pregunta })) lanzar(p, pregunta);
  else noSeLanza(p);
};

const portadaDe = (p) => {
  p.portada ??= p.crearPortada({ panel: p.raiz, nombre: p.nombre, dialogos: p.dialogos, alPreguntar: (pregunta) => preguntar(p, pregunta) });
  return p.portada;
};

export const apagarPortada = (p, motivo) => portadaDe(p).apagar(motivo);

export const pintarPortada = (p) => {
  portadaDe(p).volver();
  enfocar(p.portada);
};

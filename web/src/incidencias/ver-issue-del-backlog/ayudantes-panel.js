import { issueDelBridge } from './ayudantes-bridge.js';
import { panelHtml } from './ayudantes-vista.js';
import { CARGANDO_HTML, CERRAR, DESPLEGABLE, LATERAL, PRIORIZAR, SIN_ABRIR, SIN_PRIORIZAR } from './constantes.js';

const contenido = (p) => (p.detalle ? panelHtml({ detalle: p.detalle, ahora: p.ahora, asignacion: p.asignacion }) : CARGANDO_HTML);

export const html = (p, ahora) => {
  p.ahora = ahora;
  return contenido(p);
};

export const repintar = (p) => {
  const lateral = p.raiz.querySelector(LATERAL);
  if (lateral) lateral.innerHTML = contenido(p);
};

export const cerrar = (p) => {
  p.abierta = null;
  p.detalle = null;
  p.asignacion.olvidar();
  p.alCambiar();
};

const abrir = async (p, id) => {
  p.abierta = id;
  p.detalle = null;
  p.asignacion.olvidar();
  p.alCambiar();
  try {
    const [detalle] = await Promise.all([issueDelBridge(p.api, id), p.asignacion.preparar()]);
    if (p.abierta !== id) return;
    p.detalle = detalle;
    repintar(p);
  } catch (error) {
    if (p.abierta !== id) return;
    p.avisar(`${SIN_ABRIR}${error.message}`);
    cerrar(p);
  }
};

export const alternar = (p, id) => (id === p.abierta ? cerrar(p) : abrir(p, id));

export const alPulsar = (p, e) => {
  if (e.detail > 1 && e.target.closest(DESPLEGABLE)) return e.preventDefault();
  if (e.target.closest(CERRAR)) return cerrar(p);
  if (e.target.closest(PRIORIZAR)) p.avisar(SIN_PRIORIZAR);
};

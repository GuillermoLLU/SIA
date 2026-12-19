import { AVISO_DE_REMEDY_MS } from '../compartido/constantes.js';
import { quitarEnElBridge } from './ayudantes-bridge.js';
import { avisoDe, preguntaDe } from './ayudantes-reglas.js';
import { BOTON, QUE_PASA, QUITAR } from './constantes.js';

const quitar = async (q, boton) => {
  boton.disabled = true;
  if (!(await q.dialogos.confirm(preguntaDe(boton.dataset.child), QUE_PASA, QUITAR))) {
    boton.disabled = false;
    return null;
  }
  let respuesta;
  try {
    respuesta = await quitarEnElBridge(q.api, boton.dataset.issue, boton.dataset.child);
  } catch (error) {
    boton.disabled = false;
    return q.avisarDelFallo(error.message);
  }
  q.alQuitar(boton.dataset.issue, respuesta.family);
  return q.avisar(avisoDe(respuesta), AVISO_DE_REMEDY_MS);
};

export const alPulsar = (q, evento) => {
  const boton = evento.target.closest(BOTON);
  if (boton && !boton.disabled) quitar(q, boton);
};

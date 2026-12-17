import { quitarEnElBridge } from './ayudantes-bridge.js';
import { preguntaDe } from './ayudantes-reglas.js';
import { AVISO, BOTON, QUE_PASA, QUITAR } from './constantes.js';

const quitar = async (q, boton) => {
  boton.disabled = true;
  if (!(await q.dialogos.confirm(preguntaDe(boton.dataset.background), QUE_PASA, QUITAR))) {
    boton.disabled = false;
    return null;
  }
  let respuesta;
  try {
    respuesta = await quitarEnElBridge(q.api, boton.dataset.issue, boton.dataset.background);
  } catch (error) {
    boton.disabled = false;
    return q.avisarDelFallo(error.message);
  }
  q.alQuitar(boton.dataset.issue, respuesta.family);
  return q.avisar(AVISO);
};

export const alPulsar = (q, evento) => {
  const boton = evento.target.closest(BOTON);
  if (boton && !boton.disabled) quitar(q, boton);
};

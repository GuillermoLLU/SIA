import { quitarEnElBridge } from './ayudantes-bridge.js';
import { AVISO, BOTON } from './constantes.js';

const quitar = async (q, boton) => {
  boton.disabled = true;
  let respuesta;
  try {
    respuesta = await quitarEnElBridge(q.api, boton.dataset.issue, boton.dataset.child);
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

import { cogerEnElBridge } from './ayudantes-bridge.js';
import { BOTON, NO_QUEDA } from './constantes.js';

const coger = async (c, boton) => {
  boton.disabled = true;
  let cogida;
  try {
    cogida = await cogerEnElBridge(c.api);
  } catch (error) {
    boton.disabled = false;
    return c.avisarDelFallo(error.message);
  }
  await c.alCoger();
  return cogida.id ? c.abrirIssue(cogida.id) : c.avisar(NO_QUEDA);
};

export const alClicar = (c, evento) => {
  const boton = evento.target.closest(BOTON);
  if (boton) coger(c, boton);
};

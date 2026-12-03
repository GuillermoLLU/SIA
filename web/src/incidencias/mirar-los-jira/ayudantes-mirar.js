import { mirarEnElBridge } from './ayudantes-bridge.js';
import { AL_DIA, BOTON } from './constantes.js';

const mirar = async (c, boton) => {
  boton.disabled = true;
  boton.classList.add('busy');
  try {
    await mirarEnElBridge(c.api);
    await c.alMirar();
    c.avisar(AL_DIA);
  } catch (error) {
    c.avisarDelFallo(error.message);
  } finally {
    boton.disabled = false;
    boton.classList.remove('busy');
  }
};

export const alClicar = (c, evento) => {
  const boton = evento.target.closest(BOTON);
  if (boton) mirar(c, boton);
};

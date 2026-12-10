import { ACCION } from './constantes.js';

const elegir = async (c, boton) => {
  boton.disabled = true;
  try {
    await c.alElegir(boton.dataset.act);
  } catch (error) {
    c.avisarDelFallo(error.message);
  } finally {
    boton.disabled = false;
  }
};

export const alPulsarAccion = (c, evento) => {
  const boton = evento.target.closest(ACCION);
  if (boton) elegir(c, boton);
};

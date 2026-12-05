import { PESTANA, REASIGNAR, TRASPASAR } from './constantes.js';
import { TARJETAS } from './constantes-tarjetas.js';

const abrir = async (c, boton, alAbrir) => {
  boton.disabled = true;
  try {
    await alAbrir();
  } catch (error) {
    c.avisarDelFallo(error.message);
  } finally {
    boton.disabled = false;
  }
};

export const alPulsarPestana = (c, evento) => {
  const pestana = evento.target.closest(PESTANA);
  if (!pestana) return;
  c.tarjeta = TARJETAS[pestana.dataset.follow];
  c.alElegir();
};

export const alPulsarTraspasar = (c, evento) => {
  const boton = evento.target.closest(TRASPASAR);
  if (boton) abrir(c, boton, () => c.alTraspasar(boton.dataset.deskTransfer));
};

export const alPulsarReasignar = (c, evento) => {
  const boton = evento.target.closest(REASIGNAR);
  if (boton) abrir(c, boton, () => c.alReasignar(boton.dataset.escReassign));
};

import { SIN_COPILOT } from './constantes.js';

const seLlama = (origen) => ({ name }) => name.trim().toUpperCase() === origen;

export const planDe = ({ copilot, proyectos, origen }) => {
  if (!copilot.available) return { problema: SIN_COPILOT };
  const proyecto = proyectos.find(seLlama(origen));
  return proyecto ? { proyectos: [proyecto.id] } : { problema: `No tienes acceso al conocimiento de ${origen}.` };
};

export const laDe = (issue, sesiones) => sesiones.find((sesion) => sesion.issue === issue);

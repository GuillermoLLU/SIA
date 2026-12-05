import { alAcabar, alEmpezar, deCopilot, deLaPersona, deSubagente } from './ayudantes.js';

export const traducir = (memoria, evento) => {
  if (!evento || deSubagente(evento)) return [];
  if (evento.type === 'user.message') return deLaPersona(memoria, evento);
  if (evento.type === 'assistant.message') return deCopilot(memoria, evento);
  if (evento.type === 'tool.execution_start') return alEmpezar(memoria, evento);
  return evento.type === 'tool.execution_complete' ? alAcabar(memoria, evento) : [];
};

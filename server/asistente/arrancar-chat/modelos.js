import { AUTO, ELIGE_POR_TI } from './constantes.js';

const pistaDe = ({ id, billing }) => {
  if (id === AUTO) return ELIGE_POR_TI;
  const multiplicador = billing?.multiplier ?? 1;
  return multiplicador === 1 ? '' : `×${multiplicador}`;
};

const proveedorDe = ({ provider }) => (provider?.id ? { id: String(provider.id), label: String(provider.label || provider.id) } : null);

const esfuerzosDe = ({ supportedReasoningEfforts: esfuerzos }) => (Array.isArray(esfuerzos) ? esfuerzos.map(String) : []);

const modeloDe = (modelo) => ({
  id: String(modelo.id),
  label: String(modelo.name || modelo.id),
  hint: pistaDe(modelo),
  efforts: esfuerzosDe(modelo),
  defaultEffort: modelo.defaultReasoningEffort ? String(modelo.defaultReasoningEffort) : null,
  provider: proveedorDe(modelo),
});

export const modelosDe = (lista) => (Array.isArray(lista) ? lista.filter((modelo) => modelo?.id && modelo.policy?.state !== 'disabled').map(modeloDe) : []);

export const modeloDeInicio = (modelos) => modelos.find(({ id }) => id === AUTO) ?? modelos[0] ?? null;

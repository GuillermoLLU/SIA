export const origenDe = (escalado) => (escalado.sisu ? 'SISU' : 'SGA');

export const conoceElOrigen = (grupos, escalado) => !Array.isArray(grupos) || grupos.some((grupo) => grupo.trim().toUpperCase() === origenDe(escalado));

const puedeLlevarlo = (persona, escalado) => conoceElOrigen(persona.groups, escalado) && persona.name !== escalado.owner;

export const candidatos = (yo, escalado, companeros) => [
  ...(puedeLlevarlo(yo, escalado) ? [{ id: yo.id, name: `${yo.name} (a mí)` }] : []),
  ...companeros.filter((persona) => puedeLlevarlo(persona, escalado)),
];

export const faltaParaReasignar = (campos) => {
  if (!/\S/.test(campos.to)) return 'Compañero';
  return /\S/.test(campos.comment) ? undefined : 'Motivo';
};

export const avisoDePrueba = (nombre) => `Reasignar a ${nombre}: preparado, pero aún no se mueve (de prueba).`;

export const avisoDeMiMesa = (id) => `${id} ya está en tu mesa.`;

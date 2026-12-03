export const ACTIONS = {
  call: { label: 'Llamada' },
  contact: { label: 'Contactar con el centro' },
  reassign: { label: 'Reasignar' },
  warroom: { label: 'Abrir WAR-ROOM' },
  split: { label: 'Dividir la issue' },
  transfer: { label: 'Traspasar' },
};

export const CENTRE_ACTIONS = ['call', 'contact'];

export const actionsFor = (issue, mine) => [
  ...(issue.status === 'PENDING' ? ['chase', ...(mine ? [] : ['reassign'])] : ['resolve', 'escalate', ...CENTRE_ACTIONS]),
  ...(issue.status !== 'PENDING' && issue.priority === 'CRITICAL' ? ['warroom'] : []),
  ...(mine && issue.status !== 'PENDING' ? ['split'] : []),
  ...(mine ? ['transfer'] : []),
  ...(mine && issue.status !== 'PENDING' ? ['release'] : []),
];

export const DATOS = { requestId: 'R1', question: '¿Color?', choices: ['Rojo', 7], allowFreeform: true };
export const PREGUNTADA = { question: '¿Color?', header: '', multiSelect: false, options: [{ label: 'Rojo', description: '' }, { label: '7', description: '' }] };
export const PLANTEADOS = [
  { id: 70, method: 'userInput.request', params: { requestId: 'R1', question: '¿Color?', choices: ['Rojo', 'Verde'] } },
  ['user_input.requested', { requestId: 'R1', toolCallId: 'q1' }],
  { id: 71, method: 'exitPlanMode.request', params: { planContent: '# Plan' } },
];

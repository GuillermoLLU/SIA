export const PREGUNTA = [
  ['tool.execution_start', { toolCallId: 'q1', toolName: 'ask_user', arguments: { question: '¿Dices "té"?', choices: ['Sí', 'No 😀'] } }],
  ['user_input.requested', { requestId: 'R1', toolCallId: 'q1' }],
  { id: 70, method: 'userInput.request', params: { requestId: 'R1', question: '¿Dices "té"?', choices: ['Sí', 'No 😀'] } },
];
export const CONTESTADA = [['tool.execution_complete', { toolCallId: 'q1', success: true, result: { content: 'User selected: No 😀' } }]];
export const PLAN = [{ id: 71, method: 'exitPlanMode.request', params: { planContent: '# Plan' } }];
export const FILA = { tipo: 'pregunta', id: 'q1', pregunta: '¿Dices "té"?', opciones: ['Sí', 'No <b>'], resultado: '', hecha: false };
export const FILA_DEL_PLAN = { tipo: 'plan', id: 'p1', plan: '# Plan', resultado: '', hecha: false, pedida: true };

export const PREGUNTA = { input: { questions: [{ question: '¿Color?' }] } };
export const PLANTEADOS = [
  { id: 70, method: 'userInput.request', params: { question: '¿Color?', choices: ['Rojo'] } },
  { id: 71, method: 'exitPlanMode.request', params: { planContent: '# Plan', recommendedAction: 'interactive' } },
];

export const ABIERTA = { requestId: 'u:R1', rpcId: 70, freeform: true };
export const CERRADA = { requestId: 'u:R2', rpcId: 71, freeform: false };
export const PLAN = { requestId: 'p:9', rpcId: 9, plan: true, freeform: true };
export const PREGUNTA_ABIERTA = [{ id: 70, method: 'userInput.request', params: { question: '¿Color?', choices: ['Rojo'] } }];

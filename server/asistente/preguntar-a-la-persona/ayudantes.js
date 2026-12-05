import { TE_PREGUNTA, TE_PROPONE } from './constantes.js';

const opcionesDe = ({ choices }) => (Array.isArray(choices) ? choices : []).map((opcion) => ({ label: String(opcion), description: '' }));

const preguntaDe = (datos) => ({ question: String(datos.question ?? ''), header: '', options: opcionesDe(datos) });

export const filaDe = (id, datos) => (opcionesDe(datos).length ? [{ kind: 'tool', id, name: 'AskUserQuestion', summary: TE_PREGUNTA, detail: '', ask: [{ ...preguntaDe(datos), multi: false }] }] : []);

export const avisoDe = ({ requestId, toolUseId, rpcId, datos }) => ({
  type: 'ask', requestId: `u:${requestId}`, toolUseId, name: 'AskUserQuestion', input: { questions: [{ ...preguntaDe(datos), multiSelect: false }] }, rpcId, freeform: datos.allowFreeform !== false,
});

const planDe = ({ planContent, summary }) => String(planContent || summary || '');

export const filaDelPlan = (id, datos) => ({ kind: 'tool', id, name: 'ExitPlanMode', summary: TE_PROPONE, detail: '', plan: planDe(datos) });

export const avisoDelPlan = ({ toolUseId, rpcId, datos }) => ({
  type: 'ask', requestId: `p:${rpcId}`, toolUseId, name: 'ExitPlanMode', input: { plan: planDe(datos) }, rpcId, plan: true, action: datos.recommendedAction || null,
});

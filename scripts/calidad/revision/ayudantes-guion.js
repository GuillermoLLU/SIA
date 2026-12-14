import { ACABADO, LO_QUE_DICE, LO_QUE_PREGUNTA, OPCIONES, PREGUNTA, PRIMERA_CATEGORIA, PROPUESTA_DE_REVISION, USUARIO_DE_REVISION } from './constantes.js';

export const cuentaDe = (conSesion) => (conSesion ? { isAuthenticated: true, login: USUARIO_DE_REVISION } : { isAuthenticated: false });

export const propuestaDe = (pregunta) => {
  const primera = pregunta.match(PRIMERA_CATEGORIA);
  return primera ? `${primera[1]}\n${PROPUESTA_DE_REVISION}\n` : 'NINGUNA\n';
};

export const conversacionDe = (n) => ({
  eventos: [
    ['tool.execution_start', { toolCallId: `leer-${n}`, toolName: 'view', arguments: { path: '/revision/LEEME.md' } }],
    ['tool.execution_complete', { toolCallId: `leer-${n}`, success: true, result: { content: 'Es el Copilot de la revisión: responde siempre lo mismo.' } }],
    ['assistant.message', { messageId: `dice-${n}`, content: LO_QUE_DICE }],
    ['tool.execution_start', { toolCallId: `listar-${n}`, toolName: 'bash', arguments: { command: 'ls /revision' } }],
    ['tool.execution_complete', { toolCallId: `listar-${n}`, success: true, result: { content: 'LEEME.md' } }],
    ['tool.execution_start', { toolCallId: `falta-${n}`, toolName: 'view', arguments: { path: '/revision/falta.md' } }],
    ['tool.execution_complete', { toolCallId: `falta-${n}`, success: false, error: { message: 'No existe.' } }],
    ['tool.execution_start', { toolCallId: `pregunta-${n}`, toolName: 'ask_user', arguments: { question: LO_QUE_PREGUNTA, choices: OPCIONES } }],
    ['user_input.requested', { requestId: `pide-${n}`, toolCallId: `pregunta-${n}` }],
  ],
  pregunta: { id: PREGUNTA, method: 'userInput.request', params: { requestId: `pide-${n}`, question: LO_QUE_PREGUNTA, choices: OPCIONES } },
});

export const contestadaDe = (n, respuesta) => [
  ['tool.execution_complete', { toolCallId: `pregunta-${n}`, success: true, result: { content: `User selected: ${respuesta}` } }],
  ['assistant.message', { messageId: `acaba-${n}`, content: `Contestaste «${respuesta}». No hago nada más: es la revisión.` }],
  ACABADO,
];

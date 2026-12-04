import { ACABADO } from '../../../ui/pruebas/constantes-copilot.js';

export const CONTADO = [
  ['tool.execution_start', { toolCallId: 't1', toolName: 'view', arguments: { path: '/a.txt' } }],
  ['tool.execution_start', { toolCallId: 't2', toolName: 'bash', arguments: { command: 'ls' } }],
  ['tool.execution_complete', { toolCallId: 't2', success: false, error: { message: 'no <va>' } }],
  ACABADO,
];
export const DICHO = [['assistant.message', { messageId: 'm1', content: '**hecho** <b>x</b>' }], ACABADO];
export const MAS = [['tool.execution_complete', { toolCallId: 't1', success: true, result: { content: 'lo leído' } }], ACABADO];
export const ESCRITO = '  con   espacios\n\tsangrado <b> 😀';
export const SIN_PEDIDOS = new Map();
export const PREGUNTA = { kind: 'tool', id: 'q1', name: 'AskUserQuestion', summary: 'Te pregunta', detail: '', ask: [{ question: '¿Té?', header: '', multi: false, options: [{ label: 'Sí', description: '' }, { label: 'No', description: '' }] }] };
export const PROPUESTA = { kind: 'tool', id: 'p1', name: 'ExitPlanMode', summary: 'Te propone un plan', detail: '', plan: '# Plan' };
export const AVISO = { kind: 'auth', id: 'a1', detail: 'Not logged in', retry: 'hola', ts: null };

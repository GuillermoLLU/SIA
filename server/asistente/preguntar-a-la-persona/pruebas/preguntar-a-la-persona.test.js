import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conPreguntas } from './ayudantes.js';
import { DATOS, PREGUNTADA } from './constantes.js';

for (const antes of ['la petición', 'el aviso']) {
  test(`pregunta cuando están la petición y el aviso (antes, ${antes})`, () => {
    const { chat, pide, avisa } = conPreguntas();
    const pasos = [() => assert.equal(pide('userInput.request', DATOS), true), () => assert.equal(avisa({ requestId: 'R1', toolCallId: 'q1' }), false)];
    if (antes === 'el aviso') pasos.reverse();
    pasos[0]();
    assert.deepEqual(chat.mandado, []);
    pasos[1]();
    const pregunta = { type: 'ask', requestId: 'u:R1', toolUseId: 'q1', name: 'AskUserQuestion', input: { questions: [PREGUNTADA] }, rpcId: 70, freeform: true };
    assert.deepEqual([chat.mandado, [...chat.preguntas], chat.aMedias.size], [[pregunta], [['u:R1', pregunta]], 0]);
  });
}

test('dos preguntas no se mezclan', () => {
  const { chat, pide, avisa } = conPreguntas();
  pide('userInput.request', DATOS, 70);
  pide('userInput.request', { ...DATOS, requestId: 'R2' }, 71);
  avisa({ requestId: 'R2', toolCallId: 'q2' });
  assert.deepEqual(chat.mandado.map(({ rpcId, toolUseId }) => [rpcId, toolUseId]), [[71, 'q2']]);
});

for (const toolCallId of ['', undefined]) {
  test(`con la herramienta ${JSON.stringify(toolCallId)}, con su propia tarjeta`, () => {
    const { chat, pide, avisa } = conPreguntas();
    pide('userInput.request', DATOS);
    avisa({ requestId: 'R1', toolCallId });
    assert.deepEqual(chat.piezas, [{ kind: 'tool', id: 'ask-R1', name: 'AskUserQuestion', summary: 'Te pregunta', detail: '', ask: [{ question: '¿Color?', header: '', options: PREGUNTADA.options, multi: false }] }]);
    assert.equal(chat.mandado.at(-1).toolUseId, 'ask-R1');
  });
}

for (const requestId of ['', undefined]) {
  test(`sin identificar (${JSON.stringify(requestId)}), pregunta en el acto`, () => {
    const { chat, pide } = conPreguntas();
    pide('userInput.request', { ...DATOS, requestId });
    assert.deepEqual(chat.mandado.map((mensaje) => [mensaje.type, mensaje.requestId]), [['transcript', undefined], ['ask', 'u:r70']]);
  });
}

for (const choices of [[], undefined, null, 'Rojo']) {
  test(`sin opciones (${JSON.stringify(choices)}) no hay tarjeta`, () => {
    const { chat, pide } = conPreguntas();
    pide('userInput.request', { question: '¿Color?', choices });
    assert.deepEqual([chat.piezas, chat.mandado[0].input.questions[0].options], [[], []]);
  });
}

for (const [allowFreeform, freeform] of [[true, true], [false, false], [undefined, true]]) {
  test(`si deja escribir: ${allowFreeform}`, () => {
    const { chat, pide } = conPreguntas();
    pide('userInput.request', { question: '¿Color?', allowFreeform });
    assert.equal(chat.mandado[0].freeform, freeform);
  });
}

for (const [question, dicha] of [['', ''], [null, ''], [undefined, ''], [0, '0'], [7, '7']]) {
  test(`la pregunta ${JSON.stringify(question)} es «${dicha}»`, () => {
    const { chat, pide } = conPreguntas();
    pide('userInput.request', { question });
    assert.equal(chat.mandado[0].input.questions[0].question, dicha);
  });
}

test('propone un plan', () => {
  const { chat, pide } = conPreguntas();
  assert.equal(pide('exitPlanMode.request', { summary: 'S', planContent: '# Plan', recommendedAction: 'interactive' }, 9), true);
  const aviso = { type: 'ask', requestId: 'p:9', toolUseId: 'plan-9', name: 'ExitPlanMode', input: { plan: '# Plan' }, rpcId: 9, plan: true, action: 'interactive' };
  assert.deepEqual([chat.mandado, chat.preguntas.get('p:9')], [[{ type: 'transcript', items: [{ kind: 'tool', id: 'plan-9', name: 'ExitPlanMode', summary: 'Te propone un plan', detail: '', plan: '# Plan' }] }, aviso], aviso]);
});

for (const [datos, plan] of [[{ summary: 'S' }, 'S'], [{ summary: 'S', planContent: '' }, 'S'], [{}, ''], [{ planContent: 7, recommendedAction: '' }, '7']]) {
  test(`el plan de ${JSON.stringify(datos)} es «${plan}»`, () => {
    const { chat, pide } = conPreguntas();
    pide('exitPlanMode.request', datos);
    assert.deepEqual([chat.piezas[0].plan, chat.mandado.at(-1).input.plan, chat.mandado.at(-1).action], [plan, plan, null]);
  });
}

test('lo demás no lo atiende', () => {
  const { chat, pide, avisa } = conPreguntas();
  assert.deepEqual([pide('hooks.invoke', {}), avisa({ requestId: 'R1' }, 'session.idle')], [false, false]);
  assert.deepEqual([chat.mandado, chat.aMedias.size], [[], 0]);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chatFalso } from '../../compartido/pruebas/ayudantes-chat.js';
import { crearAcabarTurno } from '../acabar-turno.js';

for (const [error, text, avisado] of [[false, '', []], [true, 'Sin cupo', ['Sin cupo']], [true, '', ['']]]) {
  test(`acaba ${error ? 'mal' : 'bien'} con «${text}»: se cuenta, se olvidan las preguntas y va lo pendiente`, () => {
    const pasos = [];
    const chat = chatFalso({ ocupado: true, preguntas: new Map([['r1', {}]]), mandar: (mensaje) => pasos.push(mensaje) });
    crearAcabarTurno({ avisarDelFallo: (suyo, motivo) => pasos.push([suyo === chat, motivo]), enviarLoPendiente: (suyo) => pasos.push(suyo === chat) })(chat, { error, text });
    assert.deepEqual([chat.ocupado, chat.preguntas.size, pasos], [false, 0, [{ type: 'turn', error, text }, ...avisado.map((motivo) => [true, motivo]), true]]);
  });
}

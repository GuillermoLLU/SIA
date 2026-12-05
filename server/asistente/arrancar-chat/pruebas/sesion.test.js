import { test } from 'node:test';
import assert from 'node:assert/strict';
import { datosDeLaSesion, datosDelModelo } from '../sesion.js';

test('la sesión, sin servidores', () => {
  assert.deepEqual(datosDeLaSesion({ sessionId: 's1', cwd: '/ws', mcp: null }), {
    sessionId: 's1', clientName: 'sia', workingDirectory: '/ws', streaming: true, includeSubAgentStreamingEvents: false, requestPermission: true, requestUserInput: true, requestExitPlanMode: true, envValueMode: 'direct',
  });
});

test('la sesión con su servidor de conocimiento', () => {
  assert.deepEqual(datosDeLaSesion({ sessionId: 's1', cwd: '/ws', mcp: { knowledge: { command: 'node', args: ['mcp'], env: { A: '1' } } } }).mcpServers, { knowledge: { type: 'local', command: 'node', args: ['mcp'], env: { A: '1' }, tools: ['*'] } });
});

test('el modelo con su proveedor', () => assert.deepEqual(datosDelModelo({ sessionId: 's1', modelo: { id: 'sol', provider: { id: 'acme' } } }), { sessionId: 's1', modelId: 'sol', providerId: 'acme' }));

test('el modelo sin proveedor', () => assert.deepEqual(datosDelModelo({ sessionId: 's1', modelo: { id: 'sol', provider: null } }), { sessionId: 's1', modelId: 'sol' }));

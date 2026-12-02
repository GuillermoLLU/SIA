import { test } from 'node:test';
import assert from 'node:assert/strict';
import { herramientaDe } from '../herramientas.js';

for (const [toolName, argumentos, name, summary] of [
  ['bash', { command: 'ls -la' }, 'Bash', 'Ejecutó ls -la'],
  ['view', { path: '/a/b.md' }, 'Read', 'Leyó /a/b.md'],
  ['create', { path: 'a.js' }, 'Write', 'Escribió a.js'],
  ['edit', { path: 'a.js' }, 'Edit', 'Editó a.js'],
  ['grep', { pattern: 'TODO' }, 'Grep', 'Buscó «TODO»'],
  ['glob', { pattern: '*.js' }, 'Glob', 'Buscó ficheros *.js'],
  ['web_fetch', { url: 'https://x.dev' }, 'WebFetch', 'Consultó https://x.dev'],
  ['web_search', { query: 'wifi' }, 'WebSearch', 'Buscó en internet «wifi»'],
  ['task', { description: 'mirar', name: 'otra' }, 'Task', 'Encargó una tarea: mirar'],
  ['task', { name: 'otra' }, 'Task', 'Encargó una tarea: otra'],
  ['skill', { skill: 'jira' }, 'skill', 'Usó la skill jira'],
  ['read_bash', {}, 'read_bash', 'Leyó la salida de un comando'],
  ['stop_bash', {}, 'stop_bash', 'Paró un comando'],
  ['list_bash', {}, 'list_bash', 'Miró los comandos en marcha'],
  ['read_agent', {}, 'read_agent', 'Leyó lo que lleva un subagente'],
  ['write_agent', {}, 'write_agent', 'Habló con un subagente'],
  ['list_agents', {}, 'list_agents', 'Miró sus subagentes'],
  ['rara', {}, 'rara', 'Usó rara'],
]) {
  test(`${toolName} con ${JSON.stringify(argumentos)}: «${summary}»`, () => {
    const fila = herramientaDe({ toolName, arguments: argumentos });
    assert.deepEqual([fila.name, fila.summary], [name, summary]);
  });
}

test('una que no se conoce, con su título si lo trae', () => assert.equal(herramientaDe({ toolName: 'rara', toolTitle: 'Cosa rara' }).summary, 'Usó Cosa rara'));

for (const [mcpToolName, query, summary] of [['search_knowledge', 'wifi', 'Consultó el conocimiento: «wifi»'], ['ingest_knowledge', '', 'Guardó conocimiento'], ['list_contexts', '', 'Usó knowledge · list_contexts']]) {
  test(`la herramienta ${mcpToolName} del servidor de conocimiento`, () => {
    assert.deepEqual(herramientaDe({ toolName: 'x', mcpServerName: 'knowledge', mcpToolName, arguments: { query } }), { name: `mcp__knowledge__${mcpToolName}`, summary, detail: JSON.stringify({ query }, null, 2) });
  });
}

for (const [mcpServerName, mcpToolName] of [['knowledge', undefined], [undefined, 'search_knowledge'], ['', 'search_knowledge'], ['knowledge', '']]) {
  test(`sin servidor o sin herramienta (${mcpServerName}, ${mcpToolName}) cuenta su nombre`, () => {
    const fila = herramientaDe({ toolName: 'rara', mcpServerName, mcpToolName });
    assert.deepEqual([fila.name, fila.summary], ['rara', 'Usó rara']);
  });
}

for (const [argumentos, summary] of [[{ command: 'x'.repeat(80) }, `Ejecutó ${'x'.repeat(80)}`], [{ command: 'x'.repeat(81) }, `Ejecutó ${'x'.repeat(80)}…`], [{ command: 'uno\ndos' }, 'Ejecutó uno'], [{ command: 7 }, 'Ejecutó 7'], [{ command: '' }, 'Ejecutó '], [{}, 'Ejecutó '], [null, 'Ejecutó '], [undefined, 'Ejecutó ']]) {
  test(`el resumen de ${JSON.stringify(argumentos)?.slice(0, 30)} es «${summary.slice(0, 30)}»`, () => assert.equal(herramientaDe({ toolName: 'bash', arguments: argumentos }).summary, summary));
}

for (const [toolName, argumentos, detail] of [
  ['bash', { command: 'ls', description: 'x' }, 'ls'],
  ['bash', {}, ''],
  ['bash', { command: 7 }, '7'],
  ['bash', { command: 0 }, '0'],
  ['edit', { path: 'a', old_str: 'a', new_str: 'b' }, '- a\n+ b'],
  ['edit', { path: 'a', old_str: '', new_str: 'b' }, '- \n+ b'],
  ['edit', { path: 'a' }, '{\n  "path": "a"\n}'],
  ['view', { path: 'a', old_str: 'a' }, '{\n  "path": "a",\n  "old_str": "a"\n}'],
  ['view', undefined, '{}'],
]) {
  test(`el detalle de ${toolName} con ${JSON.stringify(argumentos)}`, () => assert.equal(herramientaDe({ toolName, arguments: argumentos }).detail, detail));
}

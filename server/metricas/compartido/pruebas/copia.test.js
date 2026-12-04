import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearCopia } from '../copia.js';
import { nombreDeLaCopia } from '../ayudantes-copia.js';
import { FORMATO } from '../constantes.js';
import { fsFalso, repositorioFalso } from './ayudantes.js';
import { filaDelInforme } from './ayudantes-calculo.js';
import { ahoraDeLaCopia, copiaCon } from './ayudantes-copia.js';
import { MIA } from './constantes.js';

test('publicar calcula, escribe en un temporal y renombra, y la deja para leer', async () => {
  const { fs, copia } = copiaCon([filaDelInforme(), filaDelInforme({ INCIDENTNUMBER: 'INC000000000002' })]);
  const datos = await copia.publicar('issues.csv');
  assert.deepEqual([datos.meta.format, datos.meta.file, datos.meta.rows], [FORMATO, 'issues.csv', 2]);
  assert.deepEqual(fs.ops, [['mkdir', '/d'], ['write', `${MIA}.tmp`], ['rename', `${MIA}.tmp`, MIA]]);
  assert.equal(await copia.leer(), datos);
});

test('el nombre de la copia lleva su formato', () => {
  assert.equal(nombreDeLaCopia(), `datos-f${FORMATO}.json`);
  assert.equal(nombreDeLaCopia(4), 'datos-f4.json');
});

test('al calcular solo se cuentan las incidencias que entran en el informe; sin sincronizar, meta.jira es lo guardado', async () => {
  let contadas = 0;
  const { copia } = copiaCon([filaDelInforme(), filaDelInforme({ INCIDENTNUMBER: 'INC000000000002', ASSIGNEDGROUP: 'OTRO GRUPO' }), filaDelInforme({ INCIDENTNUMBER: 'INC000000000003' })]);
  const datos = await copia.publicar('issues.csv', () => { contadas += 1; });
  assert.deepEqual([contadas, datos.meta.total, datos.meta.jira], [2, 3, { at: null, tickets: 0, message: '' }]);
});

test('sincronizar recibe las claves de Jira y lo que devuelve va a meta.jira', async () => {
  const pedidas = [];
  const { copia } = copiaCon([filaDelInforme({ VENDORTICKETNUMBER: 'TEC: SGA-1' })]);
  const datos = await copia.publicar('x', () => {}, async (claves) => { pedidas.push(claves); return { at: 'hoy', tickets: 1, message: '' }; });
  assert.deepEqual([pedidas, datos.meta.jira], [[['SGA-1']], { at: 'hoy', tickets: 1, message: '' }]);
});

test('metaDeJira: cuándo se trajo, cuántos tickets encontrados hay y el mensaje', () => {
  const repositorio = { ...repositorioFalso([]), ultimaDeJira: () => '2026-11-01', ticketsDeJira: () => new Map([['A-1', { found: 1 }], ['B-2', { found: 0 }]]) };
  const copia = crearCopia({ repositorio, carpeta: '/d', fs: fsFalso(), ahora: ahoraDeLaCopia, registrar: () => {} });
  assert.deepEqual(copia.metaDeJira('sin red'), { at: '2026-11-01', tickets: 1, message: 'sin red' });
  assert.deepEqual(copia.metaDeJira(), { at: '2026-11-01', tickets: 1, message: '' });
});

test('leer: la copia guardada de este formato, sin recalcular', async () => {
  const fs = fsFalso();
  fs.files.set(MIA, JSON.stringify({ meta: { format: FORMATO, file: 'guardada' } }));
  const { copia } = copiaCon([], fs);
  assert.equal((await copia.leer()).meta.file, 'guardada');
  assert.deepEqual(fs.ops, []);
});

test('leer: sin copia o de otro formato, se recalcula del repositorio y se guarda; una sola vez', async () => {
  const fs = fsFalso();
  fs.files.set(MIA, JSON.stringify({ meta: { format: 'otro' } }));
  const { copia } = copiaCon([filaDelInforme()], fs);
  const datos = await copia.leer();
  assert.deepEqual([datos.meta.file, JSON.parse(fs.files.get(MIA)).meta.format], ['repositorio local', FORMATO]);
  fs.files.delete(MIA);
  assert.equal(await copia.leer(), datos);
});

test('leer: la de antes (datos.json), si es de este formato, vale; si no, no', async () => {
  const fs = fsFalso();
  fs.files.set('/d/datos.json', JSON.stringify({ meta: { format: FORMATO, file: 'antes' } }));
  assert.equal((await copiaCon([], fs).copia.leer()).meta.file, 'antes');
  const otro = fsFalso();
  otro.files.set('/d/datos.json', JSON.stringify({ meta: { format: 4 } }));
  assert.equal(await copiaCon([], otro).copia.leer(), null);
});

test('leer: un fichero que no es JSON no vale como copia', async () => {
  const fs = fsFalso();
  fs.files.set(MIA, 'no es json');
  assert.equal(await copiaCon([], fs).copia.leer(), null);
});

test('leer: sin incidencias del grupo no hay datos (null); otro fallo al calcular no se esconde', async () => {
  assert.equal(await copiaCon([filaDelInforme({ ASSIGNEDGROUP: 'OTRO' })]).copia.leer(), null);
  const roto = { ...repositorioFalso([]), primerAno: () => { throw new Error('base rota'); } };
  const copia = crearCopia({ repositorio: roto, carpeta: '/d', fs: fsFalso(), ahora: ahoraDeLaCopia, registrar: () => {} });
  await assert.rejects(copia.leer(), /base rota/);
});

test('leer: si la copia recalculada no se puede guardar, se sigue con ella y se apunta en el registro', async () => {
  const lineas = [];
  const fs = { ...fsFalso(), writeFileSync: () => { throw new Error('disco lleno'); } };
  const { copia } = copiaCon([filaDelInforme()], fs, (linea) => lineas.push(linea));
  assert.equal((await copia.leer()).meta.rows, 1);
  assert.deepEqual(lineas, ['[sia] la copia de las métricas no se ha guardado: disco lleno']);
});

test('quitar: todas las copias, de este formato, de otros y la de antes, y lo leído pasa a null', async () => {
  const fs = fsFalso();
  fs.files.set('/d/datos-f4.json', '{}');
  fs.files.set('/d/datos.json', '{}');
  fs.files.set('/d/otro.txt', 'x');
  const { copia } = copiaCon([filaDelInforme()], fs);
  await copia.publicar('x');
  copia.quitar();
  assert.deepEqual([fs.readdirSync('/d'), await copia.leer()], [['otro.txt'], null]);
});

test('quitar sin carpeta: no falla', () => {
  const fs = { ...fsFalso(), existsSync: () => false };
  assert.doesNotThrow(() => copiaCon([], fs).copia.quitar());
});

test('al calcular muchas incidencias se cede el turno cada tanto, y entran todas', async () => {
  const muchas = Array.from({ length: 2001 }, (_, n) => filaDelInforme({ INCIDENTNUMBER: `INC${String(n).padStart(12, '0')}` }));
  const { copia } = copiaCon(muchas);
  assert.equal((await copia.publicar('x')).meta.rows, 2001);
});

test('sin ninguna apertura guardada del grupo, los minutos cuentan desde el año de ahora', async () => {
  const repositorio = { ...repositorioFalso([filaDelInforme()]), primerAno: () => null };
  const copia = crearCopia({ repositorio, carpeta: '/d', fs: fsFalso(), ahora: ahoraDeLaCopia, registrar: () => {} });
  assert.equal((await copia.publicar('x')).meta.start, 2026);
});

test('al calcular se cede el turno una vez cada 2000 incidencias, no en cada una', async () => {
  const { copia } = copiaCon(Array.from({ length: 4001 }, (_, n) => filaDelInforme({ INCIDENTNUMBER: `INC${String(n).padStart(12, '0')}` })));
  const vueltas = { cuantas: 0, fin: false };
  const contar = () => {
    vueltas.cuantas++;
    if (!vueltas.fin) setImmediate(contar);
  };
  setImmediate(contar);
  await copia.publicar('x');
  vueltas.fin = true;
  assert.equal(vueltas.cuantas, 2);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { compile, sorter, equalsAny } from './qualification.js';

const ENUMS = { Status: ['New', 'Assigned', 'In Progress', 'Pending', 'Resolved', 'Closed', 'Cancelled'] };
const ROWS = [
  { id: 1, 'Incident Number': 'INC1', Status: 'Assigned', 'Assigned Group': 'AYS SOPORTE', Assignee: null, Description: 'No imprime' },
  { id: 2, 'Incident Number': 'INC2', Status: 'Pending', 'Assigned Group': 'AYS SOPORTE', Assignee: 'Ana', Description: "Muelle 'B'" },
  { id: 3, 'Incident Number': 'INC3', Status: 'Resolved', 'Assigned Group': 'OTRO', Assignee: '', Description: 'Stock' },
];
const ids = (q) => ROWS.filter(compile(q, ENUMS)).map((r) => r.id);

test('igualdad y distinto, con el campo entre comillas simples y el valor entre dobles', () => {
  assert.deepEqual(ids(`'Incident Number' = "INC2"`), [2]);
  assert.deepEqual(ids(`'Assigned Group' != "AYS SOPORTE"`), [3]);
});

test('AND, OR, NOT y paréntesis, con su precedencia', () => {
  assert.deepEqual(ids(`'Assigned Group' = "AYS SOPORTE" AND 'Status' = "Pending" OR 'Incident Number' = "INC3"`), [2, 3]);
  assert.deepEqual(ids(`'Assigned Group' = "AYS SOPORTE" and ('Status' = "Pending" or 'Incident Number' = "INC3")`), [2]);
  assert.deepEqual(ids(`NOT 'Status' = "Assigned"`), [2, 3]);
});

test('Status se compara por su orden: < "Resolved" son las abiertas', () => {
  assert.deepEqual(ids(`'Status' < "Resolved"`), [1, 2]);
  assert.deepEqual(ids(`'Status' >= "Pending"`), [2, 3]);
});

test('$NULL$ es el campo vacío (null o texto vacío)', () => {
  assert.deepEqual(ids(`'Assignee' = $NULL$`), [1, 3]);
  assert.deepEqual(ids(`'Assignee' != $NULL$`), [2]);
});

test('LIKE con % como comodín, sin distinguir mayúsculas', () => {
  assert.deepEqual(ids(`'Description' LIKE "%imprime%"`), [1]);
  assert.deepEqual(ids(`'Incident Number' LIKE "inc%"`), [1, 2, 3]);
});

test('comillas escapadas duplicándolas y números', () => {
  assert.deepEqual(ids(`'Description' = "Muelle 'B'"`), [2]);
  assert.deepEqual(ids(`'id' > 1`), [2, 3]);
  assert.equal([{ "a'b": 'x' }].filter(compile(`'a''b' = "x"`)).length, 1);
});

test('una qualification mal escrita se rechaza como en Remedy (400, ARERR 306)', () => {
  for (const q of [`'Status' = `, `'Status' "x"`, `('Status' = "x"`, `'Status' = "x" BLA`, `'Status' = "x" 'Otro'`]) {
    assert.throws(() => compile(q), (e) => e.status === 400 && e.messages[0].messageNumber === 306, q);
  }
});

test('sort: varios campos, asc y desc, los vacíos al final y Status por su orden', () => {
  const order = (s) => [...ROWS].sort(sorter(s, ENUMS)).map((r) => r.id);
  assert.deepEqual(order('Status.desc'), [3, 2, 1]);
  assert.deepEqual(order('Assigned Group.asc,Incident Number.desc'), [2, 1, 3]);
  assert.deepEqual(order('Assignee'), [2, 1, 3]);
});

test('equalsAny: solo un mismo campo igual a varios textos con OR; si no, null (se evalúa entera)', () => {
  assert.deepEqual(equalsAny(`'Incident Number' = "A" OR 'Incident Number' = "B"`), { field: 'Incident Number', values: new Set(['A', 'B']) });
  assert.deepEqual(equalsAny(`'Incident Number' = "A"`), { field: 'Incident Number', values: new Set(['A']) });
  for (const q of [`'A' = "x" OR 'B' = "y"`, `'A' = "x" AND 'A' = "y"`, `'A' != "x"`, `'A' = 1`, `('A' = "x")`, `'A' = "x" OR`, `'A' = $NULL$`, `'A' = "x`]) {
    assert.equal(equalsAny(q), null, q);
  }
});

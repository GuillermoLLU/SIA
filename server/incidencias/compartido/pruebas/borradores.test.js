import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { conEstado } from '../../../shared/con-estado.js';
import { abrirBorradores, escribirEnBorradores, intentarEnBorradores } from '../borradores.js';
import { abrirEnCarpeta, borradoresEn, carpetaTemporal } from './ayudantes.js';
import { BBDD_V1, BBDD_V4, BBDD_V5 } from './constantes.js';

test('una BBDD nueva nace con sus tablas y en la última versión', (t) => {
  const db = borradoresEn(t);
  assert.deepEqual([db.prepare('PRAGMA user_version').get().user_version, db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name").all().map(({ name }) => name)], [7, ['escalate_drafts', 'resolve_draft_images', 'resolve_drafts', 'resolved_categories']]);
  assert.deepEqual(db.prepare('PRAGMA table_info(resolve_drafts)').all().map(({ name }) => name), ['user_id', 'issue_id', 'at', 'note', 'what', 'how', 'prevent', 'lang', 'step', 'category', 'unanalyzed', 'suggested', 'why']);
});

test('crea su carpeta si no está', (t) => {
  const db = abrirEnCarpeta(t, (carpeta) => abrirBorradores(path.join(carpeta, 'issues', 'borradores.sqlite')));
  assert.equal(db.prepare('PRAGMA user_version').get().user_version, 7);
});

test('una BBDD de antes pasa su adjunto único a la imagen 1 y sigue con lo escrito', (t) => {
  const db = abrirEnCarpeta(t, (carpeta) => {
    const fichero = path.join(carpeta, 'borradores.sqlite');
    const vieja = new DatabaseSync(fichero);
    vieja.exec(BBDD_V1);
    vieja.close();
    return abrirBorradores(fichero);
  });
  assert.deepEqual({ ...db.prepare('SELECT note, lang, step, category, file_data FROM resolve_drafts').get() }, { note: 'escrito', lang: null, step: null, category: null, file_data: null });
  assert.deepEqual(db.prepare('SELECT user_id, issue_id, n, name, type, data FROM resolve_draft_images').all().map((fila) => ({ ...fila, data: Buffer.from(fila.data).toString() })), [{ user_id: 'u', issue_id: 'INC1', n: 1, name: 'a.png', type: 'image/png', data: 'png' }]);
  assert.equal(db.prepare('PRAGMA user_version').get().user_version, 7);
});

test('una BBDD de antes de la categoría de cierre la gana vacía y sigue con lo escrito', (t) => {
  const db = abrirEnCarpeta(t, (carpeta) => {
    const fichero = path.join(carpeta, 'borradores.sqlite');
    const vieja = new DatabaseSync(fichero);
    vieja.exec(BBDD_V4);
    vieja.close();
    return abrirBorradores(fichero);
  });
  assert.deepEqual([{ ...db.prepare('SELECT note, lang, step, category FROM resolve_drafts').get() }, db.prepare('PRAGMA user_version').get().user_version], [{ note: 'escrito', lang: 'en', step: 3, category: null }, 7]);
});

test('una BBDD ya al día se abre tal cual', (t) => {
  const db = abrirEnCarpeta(t, (carpeta) => {
    const fichero = path.join(carpeta, 'borradores.sqlite');
    abrirBorradores(fichero).close();
    return abrirBorradores(fichero);
  });
  assert.deepEqual(['lang', 'category', 'unanalyzed', 'suggested', 'why'].map((columna) => db.prepare('PRAGMA table_info(resolve_drafts)').all().filter(({ name }) => name === columna).length), [1, 1, 1, 1, 1]);
});

test('una BBDD de antes del motivo de no analizarla y de la sugerida los gana vacíos y sigue con la categoría', (t) => {
  const db = abrirEnCarpeta(t, (carpeta) => {
    const fichero = path.join(carpeta, 'borradores.sqlite');
    const vieja = new DatabaseSync(fichero);
    vieja.exec(BBDD_V5);
    vieja.close();
    return abrirBorradores(fichero);
  });
  assert.deepEqual([{ ...db.prepare('SELECT note, category, unanalyzed, suggested, why FROM resolve_drafts').get() }, db.prepare('PRAGMA user_version').get().user_version], [{ note: 'escrito', category: 'BBDD', unanalyzed: null, suggested: null, why: null }, 7]);
});

test('si no se puede abrir, lo dice en el registro y Resolver sigue sin borradores', (t) => {
  const aviso = t.mock.method(console, 'warn', () => {});
  assert.equal(abrirBorradores(carpetaTemporal(t)), null);
  assert.match(aviso.mock.calls[0].arguments[0], /^\[sia\] no se pudo abrir la BBDD de borradores de Resolver: /);
});

test('escribir: lo que da, o 503 si no hay BBDD o no se pudo guardar; un error con estado sale tal cual', (t) => {
  const db = borradoresEn(t);
  assert.equal(escribirEnBorradores(db, (abierta) => abierta.prepare('SELECT 7 AS n').get().n), 7);
  assert.throws(() => escribirEnBorradores(null, () => 1), { status: 503, message: 'La BBDD local de borradores no está disponible.' });
  assert.throws(() => escribirEnBorradores(db, () => { throw new Error('disco lleno'); }), { status: 503, message: 'No se ha podido guardar en la BBDD local de borradores.' });
  assert.throws(() => escribirEnBorradores(db, () => { throw conEstado(400, 'Como mucho 10.'); }), { status: 400, message: 'Como mucho 10.' });
});

test('intentar: lo que da o, si falla o no hay BBDD, nada', (t) => {
  const db = borradoresEn(t);
  assert.deepEqual([intentarEnBorradores(db, () => 'hecho'), intentarEnBorradores(db, () => { throw new Error('x'); }), intentarEnBorradores(null, (sin) => sin.prepare('x'))], ['hecho', null, null]);
});

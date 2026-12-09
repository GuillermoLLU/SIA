import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aQuien, buscarEscalados, enlazado, nivelDe, ticketDe, ticketDelFinal, ticketsDe } from '../ayudantes-tickets.js';
import { DESTINOS } from '../../compartido/constantes-destinos.js';
import { TICKETS_ABIERTOS } from '../constantes-catalogo.js';
import { ISSUE, ISSUE_SISU } from './constantes.js';

test('las claves de un texto: en mayúsculas, sin los prefijos de hoy y separadas por espacios, comas, punto y coma o barras', () => {
  assert.deepEqual(ticketsDe('ITD: sisupac-9211'), { tickets: ['SISUPAC-9211'], malos: [] });
  assert.deepEqual(ticketsDe('SISUPAC-9211, ITSMECOM-5804475;ERA-1 | INC000027778368'), { tickets: ['SISUPAC-9211', 'ITSMECOM-5804475', 'ERA-1', 'INC000027778368'], malos: [] });
  assert.deepEqual(ticketsDe('TEC: MOCA'), { tickets: [], malos: ['MOCA'] });
  assert.deepEqual(ticketsDe('INC00002777 INC0000277783681 1A-2 A-1'), { tickets: ['A-1'], malos: ['INC00002777', 'INC0000277783681', '1A-2'] });
  assert.deepEqual(ticketsDe(''), { tickets: [], malos: [] });
});

test('la clave escrita al unir: vacía si no hay nada, válida (y si se ha limpiado), mala o varias', () => {
  assert.deepEqual(['', '   ', undefined, null].map((texto) => ticketDe(texto)), [{ state: 'empty' }, { state: 'empty' }, { state: 'empty' }, { state: 'empty' }]);
  assert.deepEqual(ticketDe('SISUPAC-9211'), { state: 'ok', value: 'SISUPAC-9211', changed: false });
  assert.deepEqual(ticketDe('  INC000027778368 '), { state: 'ok', value: 'INC000027778368', changed: false });
  assert.deepEqual(ticketDe('TEC: SISUPAC-9211'), { state: 'ok', value: 'SISUPAC-9211', changed: true });
  assert.deepEqual(ticketDe('era-4170'), { state: 'ok', value: 'ERA-4170', changed: true });
  assert.deepEqual(ticketDe('TEC: MOCA'), { state: 'bad', bad: 'MOCA' });
  assert.deepEqual(ticketDe('SISUPAC-1 MOCA x'), { state: 'bad', bad: 'MOCA X' });
  assert.deepEqual(ticketDe('TEC:'), { state: 'bad', bad: 'TEC:' });
  assert.deepEqual(ticketDe('SISUPAC-1, WOSPAC-2'), { state: 'many', tickets: ['SISUPAC-1', 'WOSPAC-2'] });
  assert.deepEqual(ticketDe('A-1 B-2 C-3'), { state: 'many', tickets: ['A-1', 'B-2', 'C-3'] });
});

test('la clave a la que se une: la elegida de la lista o, si es otra, la escrita; sin espacios a los lados', () => {
  assert.equal(enlazado({ linked: 'SISUPAC-9211', linkedOther: 'ERA-1' }), 'SISUPAC-9211');
  assert.equal(enlazado({ linked: ' SISUPAC-9211 ' }), 'SISUPAC-9211');
  assert.equal(enlazado({ linked: 'other', linkedOther: '  itd: era-4170 ' }), 'itd: era-4170');
  assert.equal(enlazado({ linked: 'other' }), '');
  assert.equal(enlazado({}), '');
});

test('las coincidencias: en SGA, las del mismo centro; en SISU, las del mismo módulo; cada una con su porqué', () => {
  assert.deepEqual(buscarEscalados(ISSUE, TICKETS_ABIERTOS), [
    { ...TICKETS_ABIERTOS[0], why: ['Mismo centro', 'Resumen parecido'] },
    { ...TICKETS_ABIERTOS[1], why: ['Mismo centro', 'Resumen parecido'] },
  ]);
  assert.deepEqual(buscarEscalados({ ...ISSUE, center: '100537' }, TICKETS_ABIERTOS).map((abierto) => abierto.ticket), ['INC000027778368']);
  assert.deepEqual(buscarEscalados({ ...ISSUE, center: '100999' }, TICKETS_ABIERTOS), []);
  assert.deepEqual(buscarEscalados({ ...ISSUE_SISU, center: '100537', category: 'SGA ›  RFID ' }, TICKETS_ABIERTOS), [{ ...TICKETS_ABIERTOS[0], why: ['Mismo módulo', 'Resumen parecido'] }]);
  assert.deepEqual(buscarEscalados({ ...ISSUE_SISU, category: 'Returns' }, TICKETS_ABIERTOS).map((abierto) => abierto.ticket), ['ITSMECOM-5804475']);
  assert.deepEqual(buscarEscalados({ ...ISSUE_SISU, category: undefined }, TICKETS_ABIERTOS), []);
  assert.deepEqual(buscarEscalados(ISSUE, []), []);
});

test('a quién se escala: al unir, la clave; si no, el equipo del catálogo o el escrito a mano', () => {
  assert.equal(aQuien({ mode: 'link', linked: 'other', linkedOther: 'itd: era-4170' }, DESTINOS), 'ERA-4170');
  assert.equal(aQuien({ mode: 'link', linked: 'SISUPAC-9211' }, DESTINOS), 'SISUPAC-9211');
  assert.equal(aQuien({ mode: 'link', linked: 'other', linkedOther: 'MOCA' }, DESTINOS), undefined);
  assert.equal(aQuien({ mode: 'escalate', dest: 'returns', destOther: 'Otro' }, DESTINOS), 'N2 Soporte Returns');
  assert.equal(aQuien({ mode: 'escalate', dest: 'other', destOther: '  Equipo X ' }, DESTINOS), 'Equipo X');
  assert.equal(aQuien({ dest: 'other', destOther: '' }, DESTINOS), '');
  assert.throws(() => aQuien({ mode: 'escalate', dest: 'other' }, DESTINOS), TypeError);
});

test('el ticket que queda al acabar: el elegido al unir; al escalar, uno de ejemplo de su herramienta; sin herramienta, ninguno', () => {
  assert.deepEqual(ticketDelFinal({ mode: 'link', linked: 'other', linkedOther: 'itd: era-4170' }, DESTINOS), { ticket: 'ERA-4170', sample: false });
  assert.deepEqual(ticketDelFinal({ mode: 'link', linked: '' }, DESTINOS), { ticket: undefined, sample: false });
  assert.deepEqual(ticketDelFinal({ mode: 'escalate', dest: 'sisupac' }, DESTINOS), { ticket: 'SISUPAC-0000', sample: true });
  assert.deepEqual(ticketDelFinal({ mode: 'escalate', dest: 'courier' }, DESTINOS), { ticket: 'ITSMECOM-0000', sample: true });
  assert.deepEqual(ticketDelFinal({ mode: 'escalate', dest: 'maestros' }, DESTINOS), { ticket: 'INC000000000000', sample: true });
  assert.deepEqual(ticketDelFinal({ mode: 'escalate', dest: 'as400' }, DESTINOS), { ticket: 'INC000000000000', sample: true });
  assert.equal(ticketDelFinal({ mode: 'escalate', dest: 'operaciones' }, DESTINOS), null);
  assert.equal(ticketDelFinal({ mode: 'escalate', dest: 'other', destOther: 'X' }, DESTINOS), null);
  assert.equal(ticketDelFinal({}, DESTINOS), null);
});

test('el nivel: el del destino al escalar; al unir, el del proyecto de su ticket (o nada si no es de un destino)', () => {
  assert.equal(nivelDe({ mode: 'escalate', dest: 'sisupac' }, DESTINOS), 'N3');
  assert.equal(nivelDe({ mode: 'escalate', dest: 'other', destOther: 'x' }, DESTINOS), '');
  assert.equal(nivelDe({ mode: 'link', linked: 'other', linkedOther: 'itd: era-7' }, DESTINOS), 'N3');
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { enRemedyFalso, fotoCon, issue, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { CATALOGO, RESUMEN } from '../../compartido/pruebas/constantes.js';
import { rutaCategorizarIssue } from '../rutas.js';

const BIEN = { title: 'Fallo', product: ['AYS PL', 'ECOM ZARA', '', 'GESTION'], operational: ['TEC'] };

const servir = (t, fallos) => {
  const foto = fotoCon(t, [issue('INC1', { summary: RESUMEN, assignee: 'Ana López' })]);
  const { remedy, enRemedy } = enRemedyFalso(foto, 'http://remedy · ana', fallos);
  const piezas = { foto, platform: plataformaFalsa({ platform_issue_claims: [] }), catalogos: async () => ({ ...CATALOGO, operational: [['TEC']] }), enRemedy };
  return { remedy, url: servirComo(t, rutaCategorizarIssue(piezas)) };
};

test('la guarda en Remedy', async (t) => {
  const { remedy, url } = servir(t);
  assert.deepEqual([await pedir(`${await url}/INC1/categorization`, 'PUT', BIEN), remedy.escritas.map(([como, id, valores]) => [como, id, valores.Description])], [{ status: 200, body: { ok: true } }, [['updateIncident', 'INC1', `${RESUMEN} - Fallo`]]]);
});

test('una que no es una issue no existe; lo que falta se dice; si Remedy no la acepta, su motivo', async (t) => {
  const bien = await servir(t).url;
  const mal = await servir(t, { updateIncident: Object.assign(new Error('Remedy: BAD_VALUE'), { status: 400 }) }).url;
  assert.deepEqual([await pedir(`${bien}/1/categorization`, 'PUT', BIEN), await pedir(`${bien}/INC1/categorization`, 'PUT', { ...BIEN, operational: [''] }), await pedir(`${mal}/INC1/categorization`, 'PUT', BIEN)], [
    { status: 404, body: { error: 'No existe.' } }, { status: 400, body: { error: 'Falta por cubrir: Categoría operacional.' } }, { status: 400, body: { error: 'Remedy: BAD_VALUE' } },
  ]);
});

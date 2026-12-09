import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conAlmacen } from '../../compartido/pruebas/ayudantes.js';
import { coloresParaImprimir } from '../colores-para-imprimir.js';
import { variablesClaras } from '../ayudantes.js';

test('con el tema oscuro en uso, imprime con el claro', (t) => {
  conDom(t);
  conAlmacen(t);
  localStorage.setItem('sia-theme', 'dark');
  assert.equal(coloresParaImprimir(), variablesClaras('light'));
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { ajustarNotas } from '../ayudantes-ajustar.js';
import { plegadaHtml } from '../ayudantes-vista-notas.js';
import { medir } from './ayudantes.js';
import { AHORA } from './constantes.js';

test('una nota de una frase que cabe en su línea no se despliega; si no cabe, sí; sin medir, o de más de una frase, no se toca', (t) => {
  conDom(t, `<ol>${['Cabe.', 'No cabe.', 'Sin medir.', 'Una. Y otra.'].map((text, k) => plegadaHtml({ key: `k${k}`, kind: 'note', at: '2026-12-01 10:00', by: 'A', text, tag: null, visibility: null }, 'u1', AHORA)).join('')}</ol>`);
  const cajas = [...document.querySelectorAll('[data-note-key] [data-note-fold]')];
  medir(cajas[0], { visible: 200, entera: 200 });
  medir(cajas[1], { visible: 200, entera: 201 });
  cajas[1].classList.add('nt-whole');
  medir(cajas[3], { visible: 200, entera: 100 });
  ajustarNotas(document.body);
  const estado = (caja) => [caja.classList.contains('nt-whole'), caja.hasAttribute('data-note-fold'), caja.getAttribute('role'), caja.getAttribute('tabindex'), caja.getAttribute('aria-expanded')];
  assert.deepEqual(cajas.map(estado), [
    [true, false, null, null, null],
    [false, true, 'button', '0', 'false'],
    [false, true, 'button', '0', 'false'],
    [false, true, 'button', '0', 'false'],
  ]);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abiertoFalso, abiertosFalsos, conexionFalsa } from '../../compartido/pruebas/ayudantes-socket.js';
import { crearSaludar } from '../saludar.js';

for (const [base, instalado] of [[{ id: 'p-1' }, true], [null, false]]) {
  test(`con la base ${JSON.stringify(base)} y Copilot ${instalado ? 'instalado' : 'sin instalar'}`, () => {
    const conexion = conexionFalsa();
    const puestas = [];
    crearSaludar({ base: () => base, ponerAlDiaSkills: (suya) => puestas.push(suya), instalado: () => instalado, skillsDe: (suya) => [suya?.id], abiertos: abiertosFalsos(abiertoFalso()).abiertos })(conexion);
    assert.deepEqual([puestas, conexion.ws.mandado], [[base], [{ type: 'hello', copilot: { available: instalado }, skills: [base?.id ?? null], sessions: [{ id: 's1', knowledge: 'auto', attached: false }] }]]);
  });
}

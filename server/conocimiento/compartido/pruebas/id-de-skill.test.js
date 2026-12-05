import { test } from 'node:test';
import assert from 'node:assert/strict';
import { idDeSkill } from '../id-de-skill.js';

for (const [parte, id] of [['faq', 'faq'], ['ab', 'ab'], [`a${'b'.repeat(63)}`, `a${'b'.repeat(63)}`], ['Faq_2-x', 'Faq_2-x'], ['%66aq', 'faq']]) {
  test(`un id que vale, ya descodificado: ${parte}`, () => {
    assert.equal(idDeSkill(parte), id);
  });
}

for (const parte of ['', 'a', `a${'b'.repeat(64)}`, '-faq', 'con%20espacio', '..%2Ffaq', '%C3%B1u', 'faq%0A', '%E0%A4%A']) {
  test(`un id que no vale: ${parte}`, () => {
    assert.equal(idDeSkill(parte), null);
  });
}

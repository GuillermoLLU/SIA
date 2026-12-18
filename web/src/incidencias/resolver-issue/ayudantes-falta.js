import { flashEmpty } from '../../ui/wizard.js';
import { PASOS } from './constantes.js';

const huecoDelEditor = (f, n) => {
  const editor = f.querySelector(`[data-rstep="${n}"] .rv-ed`);
  return [editor, editor.closest('.iss-field')];
};

const huecoDeLaCategoria = (f) => {
  const caja = f.querySelector('[data-cats]');
  return [caja, caja];
};

export const senalarLoQueFalta = (f, n) => flashEmpty(...(PASOS[n - 1].text ? huecoDelEditor : huecoDeLaCategoria)(f, n), PASOS[n - 1].empty);

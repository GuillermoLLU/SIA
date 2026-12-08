import { flashEmpty } from '../../ui/wizard.js';
import { PASOS } from './constantes.js';

export const senalarLoQueFalta = (f, n) => {
  const editor = f.querySelector(`[data-rstep="${n}"] .rv-ed`);
  flashEmpty(editor, editor.closest('.iss-field'), PASOS[n - 1].empty);
};

import { conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conAlmacen } from '../../compartido/pruebas/ayudantes.js';
import { pintarElTemaGuardado } from '../pintar-el-tema-guardado.js';

export const pintarCon = (t, guardado) => {
  conDom(t);
  conAlmacen(t);
  if (guardado !== undefined) localStorage.setItem('sia-theme-ui', guardado);
  pintarElTemaGuardado();
  return [document.documentElement.style.getPropertyValue('--bg'), document.documentElement.style.getPropertyValue('--series2'), localStorage.getItem('sia-theme-ui')];
};

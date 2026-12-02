import { alPegar } from './ayudantes-pegar.js';
import { alEntrar, alPasar, alSalir, alSoltar, ponerZona } from './ayudantes-soltar.js';

export const escuchar = (e, panel) => {
  const s = { ...e, zona: ponerZona(panel), dentro: 0 };
  const pegar = (evento) => alPegar(e, panel, evento);
  document.addEventListener('paste', pegar);
  panel.addEventListener('dragenter', (evento) => alEntrar(s, evento));
  panel.addEventListener('dragover', alPasar);
  panel.addEventListener('dragleave', () => alSalir(s));
  panel.addEventListener('drop', (evento) => alSoltar(s, evento));
  return () => {
    document.removeEventListener('paste', pegar);
    s.zona.remove();
  };
};

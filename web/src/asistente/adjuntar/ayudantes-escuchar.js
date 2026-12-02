import { alPegar } from './ayudantes-pegar.js';
import { alEntrar, alPasar, alSalir, alSoltar, ponerZona } from './ayudantes-soltar.js';

const escucharLoPegado = (e, panel) => {
  const pegar = (evento) => alPegar(e, panel, evento);
  document.addEventListener('paste', pegar);
  return () => document.removeEventListener('paste', pegar);
};

const escucharLoArrastrado = (e, panel) => {
  const s = { ...e, zona: ponerZona(panel), dentro: 0 };
  panel.addEventListener('dragenter', (evento) => alEntrar(s, evento));
  panel.addEventListener('dragover', alPasar);
  panel.addEventListener('dragleave', () => alSalir(s));
  panel.addEventListener('drop', (evento) => alSoltar(s, evento));
  return () => s.zona.remove();
};

export const escuchar = (e, panel) => {
  const dejarLoPegado = escucharLoPegado(e, panel);
  const dejarLoArrastrado = escucharLoArrastrado(e, panel);
  return () => {
    dejarLoPegado();
    dejarLoArrastrado();
  };
};

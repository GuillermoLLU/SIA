import '../compartido/codigo.css';
import '../compartido/subtitulo.css';
import '../compartido/vacio.css';
import './ver-relacionadas.css';
import { alDobleClic } from './ayudantes-abrir.js';
import { familiaHtml, repintarFamilia } from './ayudantes-familia.js';
import { abrirHueco, cerrarHueco } from './ayudantes-hueco.js';

export const crearRelacionadas = (raiz, { abrir, avisarDelFallo }) => {
  const r = { abrir, avisarDelFallo, abriendo: null };
  raiz.addEventListener('dblclick', (e) => alDobleClic(r, e));
  return {
    html: (i, familia, mia) => familiaHtml(i.id, familia, mia),
    repintar: (id, familia) => repintarFamilia(raiz, id, familia),
    abrirHueco: (id) => abrirHueco(raiz, id),
    cerrarHueco: (id) => cerrarHueco(raiz, id),
  };
};

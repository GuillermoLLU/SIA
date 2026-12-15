import '../compartido/codigo.css';
import '../compartido/subtitulo.css';
import '../compartido/vacio.css';
import './ver-relacionadas.css';
import { familiaHtml, repintarFamilia } from './ayudantes-familia.js';

export const crearRelacionadas = (raiz) => ({
  html: (i, familia, mia, nueva) => familiaHtml(i.id, familia, mia, nueva),
  repintar: (id, familia) => repintarFamilia(raiz, id, familia),
});

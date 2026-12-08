import '../compartido/subtitulo.css';
import '../compartido/ventana.css';
import './categorizar-issue.css';
import { alElegir, alGuardar, cargar } from './ayudantes-categorizar.js';
import { fijaHtml } from './ayudantes-vista.js';

export const crearCategorizacion = (raiz, { api, avisar, issueAbierta, alGuardar: alGuardarla }) => {
  const c = { raiz, api, avisar, issueAbierta, alGuardar: alGuardarla, issue: null, datos: null, valores: null, guardando: false, error: '' };
  raiz.addEventListener('input', (evento) => alElegir(c, evento));
  raiz.addEventListener('submit', (evento) => alGuardar(c, evento));
  return { panelHtml: fijaHtml, cargar: () => cargar(c) };
};

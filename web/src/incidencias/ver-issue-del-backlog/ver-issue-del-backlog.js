import '../compartido/caja-de-texto.css';
import '../compartido/codigo.css';
import '../compartido/linea.css';
import '../compartido/subtitulo.css';
import '../compartido/vacio.css';
import './ver-issue-del-backlog.css';
import { alPulsar, alternar, cerrar, html, repintar } from './ayudantes-panel.js';

export const crearPanelDeLaIssue = (raiz, { api, avisar, alCambiar, asignacion }) => {
  const p = { raiz, api, avisar, alCambiar, asignacion, abierta: null, detalle: null, ahora: new Date() };
  raiz.addEventListener('click', (e) => alPulsar(p, e));
  return {
    abierta: () => p.abierta,
    html: (ahora) => html(p, ahora),
    alternar: (id) => alternar(p, id),
    cerrar: () => cerrar(p),
    repintar: () => repintar(p),
  };
};

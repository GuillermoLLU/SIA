import '../compartido/codigo.css';
import '../compartido/ventana.css';
import './jira-resuelto.css';
import { abrir, alEnviar, alEscribir, cerrar } from './ayudantes-pantalla.js';

// Lo que se hace con el Jira de su escalado ya resuelto: establecer el diagnóstico o reabrirlo
export const crearJiraResuelto = (raiz, { api, avisar, alHacer }) => {
  const j = { raiz, api, avisar, alHacer, issue: null, alCerrar: null, alEscape: null };
  raiz.addEventListener('input', alEscribir);
  raiz.addEventListener('submit', (e) => alEnviar(j, e));
  return {
    diagnosticar: (issue, alCerrar) => abrir(j, 'diagnose', issue, alCerrar),
    reabrir: (issue, alCerrar) => abrir(j, 'reopen', issue, alCerrar),
    cerrar: () => cerrar(j),
  };
};

import '../compartido/ventana.css';
import './reclamar-en-la-llamada.css';
import { abrir } from './ayudantes-pantalla.js';

export const crearReclamacionEnLaLlamada = (raiz, { avisar }) => {
  const r = { raiz, avisar, ventana: null, issue: null, alEscape: null };
  return { abrir: (issue) => abrir(r, issue) };
};

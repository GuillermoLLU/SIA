import '../compartido/ventana.css';
import './devolver-a-la-cola.css';
import { alClicar } from './ayudantes-devolver.js';

export const crearDevolucion = (raiz, { api, dialogos, avisar, avisarDelFallo, alDevolver, issueAbierta }) => {
  const d = { api, dialogos, avisar, avisarDelFallo, alDevolver, issueAbierta };
  raiz.addEventListener('click', (evento) => alClicar(d, evento));
};

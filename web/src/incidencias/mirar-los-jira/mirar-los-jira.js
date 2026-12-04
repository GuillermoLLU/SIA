import './mirar-los-jira.css';
import { alClicar } from './ayudantes-mirar.js';
import { BOTON_HTML } from './constantes-vista.js';

export const crearMirada = (raiz, { api, avisar, avisarDelFallo, alMirar }) => {
  const c = { api, avisar, avisarDelFallo, alMirar };
  raiz.addEventListener('click', (evento) => alClicar(c, evento));
  return { boton: BOTON_HTML };
};

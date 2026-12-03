import '../compartido/ventana.css';
import './reasignar-escalado.css';
import { abrir, alEnviar, alEscribir, cerrar } from './ayudantes-pantalla.js';

export const crearReasignacion = (raiz, { api, yo, avisar, alQuedarmela }) => {
  const r = { raiz, api, yo, avisar, alQuedarmela, id: null, alCerrar: null, alEscape: null, personas: [] };
  raiz.addEventListener('input', alEscribir);
  raiz.addEventListener('change', alEscribir);
  raiz.addEventListener('submit', (evento) => alEnviar(r, evento));
  return {
    abrir: (escalado, alCerrar) => abrir(r, escalado, alCerrar),
    cerrar: () => cerrar(r),
  };
};

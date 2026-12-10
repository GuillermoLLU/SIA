import '../compartido/ventana.css';
import './registrar-llamada.css';
import { abrir, alEnviar, alEscribir, cerrar } from './ayudantes-pantalla.js';

export const crearLlamada = (raiz, { api, avisar, alRegistrar }) => {
  const l = { raiz, api, avisar, alRegistrar, id: null, alCerrar: null, alEscape: null };
  raiz.addEventListener('input', alEscribir);
  raiz.addEventListener('submit', (evento) => alEnviar(l, evento));
  return {
    abrir: (id, entradas, descripcion, alCerrar) => abrir(l, id, entradas, descripcion, alCerrar),
    cerrar: () => cerrar(l),
  };
};

import '../compartido/tarjeta.css';
import '../compartido/caja-de-texto.css';
import '../compartido/codigo.css';
import '../compartido/menu.css';
import '../compartido/subtitulo.css';
import '../compartido/ventana.css';
import './atender-llamada.css';
import { alClicar, alEscribir, alPulsarTecla, ocupada } from './ayudantes-buscador.js';
import { TARJETA_HTML } from './constantes-vista.js';

export const crearAtenderLlamada = (raiz, { api, avisar, alReclamar }) => {
  const l = { raiz, api, avisar, alReclamar, resultados: [], activo: 0, espera: 0, pedidas: 0, abriendo: false, ventana: null, alEscape: null };
  raiz.addEventListener('input', (evento) => alEscribir(l, evento));
  raiz.addEventListener('keydown', (evento) => alPulsarTecla(l, evento));
  raiz.addEventListener('click', (evento) => alClicar(l, evento));
  return {
    tarjeta: TARJETA_HTML,
    ocupada: () => ocupada(l),
  };
};

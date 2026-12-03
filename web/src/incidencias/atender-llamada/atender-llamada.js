import '../compartido/ventana.css';
import './atender-llamada.css';
import { alClicar, alEscribir, alPulsarTecla, ocupada, soltar } from './ayudantes-buscador.js';
import { TARJETA_HTML } from './constantes-vista.js';

export const crearAtenderLlamada = (raiz, { api, avisar }) => {
  const l = { raiz, api, avisar, resultados: [], activo: 0, espera: 0, pedidas: 0, abriendo: false, suelta: false, ventana: null, alEscape: null };
  const escuchas = { input: (evento) => alEscribir(l, evento), keydown: (evento) => alPulsarTecla(l, evento), click: (evento) => alClicar(l, evento) };
  for (const [tipo, escucha] of Object.entries(escuchas)) raiz.addEventListener(tipo, escucha);
  return {
    tarjeta: TARJETA_HTML,
    ocupada: () => ocupada(l),
    soltar: () => soltar(l, escuchas),
  };
};

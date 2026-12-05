import './panel-de-chat.css';
import { conectar, empezar, reenganchar } from './ayudantes-conectar.js';
import { darPorMuerto } from './ayudantes-llegadas.js';
import { admiteMas, destinoDe, enfocarConversacion, matar, mostrar, ordenar, quitar } from './ayudantes-ordenes.js';
import { avisarDeOtra, pasarAPasivo } from './ayudantes-pasivo.js';
import { estadoDe } from './ayudantes-reglas.js';
import { panelNuevo } from './ayudantes.js';

export const crearPanel = (opciones) => {
  const p = panelNuevo(opciones);
  if (p.pasivo) avisarDeOtra(p);
  else empezar(p);
  return {
    estado: () => estadoDe(p),
    mostrar: (visible) => mostrar(p, visible),
    enfocar: () => enfocarConversacion(p),
    conectar: () => conectar(p),
    reenganchar: () => reenganchar(p),
    pasarAPasivo: () => pasarAPasivo(p),
    darPorMuerto: () => darPorMuerto(p),
    admiteOrdenes: () => admiteMas(p),
    ordenar: (texto) => ordenar(p, texto),
    destino: () => destinoDe(p),
    matar: () => matar(p),
    quitar: () => quitar(p),
  };
};

import '../compartido/tarjeta.css';
import '../compartido/aparecer.css';
import './pantalla-de-trabajo.css';
import { entrar } from './ayudantes-entrada.js';
import { abrir, alPulsarAmpliar, alPulsarPestana, alPulsarVolver } from './ayudantes-pantalla.js';
import { DETALLE, HUECO_DEL_CHAT } from './constantes.js';

export const crearPantalla = (raiz, { alEnsenarSeguimiento, alEnsenarCategorizacion, alVolver }) => {
  const p = { raiz, alEnsenarSeguimiento, alEnsenarCategorizacion, alVolver, estado: { abierta: null, pestana: DETALLE } };
  raiz.addEventListener('click', (e) => alPulsarPestana(p, e));
  raiz.addEventListener('click', (e) => alPulsarAmpliar(p, e));
  raiz.addEventListener('click', (e) => alPulsarVolver(p, e));
  return {
    abrir: (partes) => abrir(p, partes),
    volverAEntrar: () => entrar(raiz),
    huecoDelChat: () => raiz.querySelector(HUECO_DEL_CHAT),
  };
};

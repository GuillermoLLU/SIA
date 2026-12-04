import '../compartido/aparecer.css';
import './pantalla-de-trabajo.css';
import { entrar } from './ayudantes-entrada.js';
import { abrir, alPulsarAmpliar, alPulsarPestana, alPulsarVolver } from './ayudantes-pantalla.js';
import { DETALLE, HUECO_DEL_CHAT } from './constantes.js';

export const crearPantalla = (raiz, { alEnsenarSeguimiento, alVolver }) => {
  const parada = new AbortController();
  const p = { raiz, alEnsenarSeguimiento, alVolver, estado: { abierta: null, pestana: DETALLE } };
  raiz.addEventListener('click', (e) => alPulsarPestana(p, e), { signal: parada.signal });
  raiz.addEventListener('click', (e) => alPulsarAmpliar(p, e), { signal: parada.signal });
  raiz.addEventListener('click', (e) => alPulsarVolver(p, e), { signal: parada.signal });
  return {
    abrir: (partes) => abrir(p, partes),
    volverAEntrar: () => entrar(raiz),
    huecoDelChat: () => raiz.querySelector(HUECO_DEL_CHAT),
    soltar: () => parada.abort(),
  };
};

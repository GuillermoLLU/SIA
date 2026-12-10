import './desbloquear.css';
import { LARGO_PIN } from './constantes.js';
import { abrirPuerta } from './ayudantes.js';

export const crearPuerta = ({ api, logoHtml, corpHtml }) => {
  let abierta = null;
  const abrir = ({ largo = LARGO_PIN } = {}) => {
    abierta ??= abrirPuerta({ api, logoHtml, corpHtml, largo }).finally(() => { abierta = null; });
    return abierta;
  };
  return { abrir };
};

import { FLECHA } from './constantes.js';

export const crearLaInicial = (candado) => {
  const inicial = document.createElement('div');
  inicial.className = 'top-user';
  inicial.dataset.marca = 'recorrido-del-candado';
  inicial.innerHTML = `<span class="top-arrows" aria-hidden="true">${FLECHA.repeat(3)}</span><span class="top-lockmark" aria-hidden="true">${candado.innerHTML}</span><button class="top-ini" data-marca="abrir-configuracion"></button>`;
  return inicial;
};

export const crearElVelo = () => {
  const velo = document.createElement('div');
  velo.className = 'lock-veil';
  return velo;
};

export const crearLosBotones = () => {
  const barra = document.createElement('div');
  barra.className = 'topbar';
  barra.innerHTML = '<button class="top-btn top-chat" data-marca="ir-al-chat"></button>';
  return barra;
};

import { MARCADO } from './constantes.js';

export const piezas = ({ casa, ...dependencias }) => {
  casa.insertAdjacentHTML('beforeend', MARCADO);
  const paleta = casa.querySelector('#skills-palette');
  const pieza = (id) => paleta.querySelector(`#${id}`);
  return {
    ...dependencias,
    paleta,
    busqueda: pieza('palette-input'),
    lista: pieza('palette-list'),
    descripcion: pieza('palette-finder'),
    problema: pieza('palette-finder-err'),
    skills: [],
    casan: [],
    indice: 0,
    abiertaEn: 0,
  };
};

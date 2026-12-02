export const piezas = (dependencias) => {
  const pieza = (id) => document.getElementById(id);
  return {
    ...dependencias,
    paleta: pieza('skills-palette'),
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

export const palabras = (texto) => (texto || '').normalize('NFD').replaceAll(/[̀-ͯ]/g, '').toUpperCase().split(/[^A-Z0-9]+/).filter((palabra) => palabra.length > 1);

export const mismoNombre = (asignado, nombre) => {
  const mias = palabras(nombre);
  const suyas = new Set(palabras(asignado));
  return mias.length >= 2 && mias.every((palabra) => suyas.has(palabra));
};

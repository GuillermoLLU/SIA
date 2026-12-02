import { NADA } from './constantes.js';

const sinMayusculas = (texto, buscado) => {
  const iguales = [texto.toLowerCase(), buscado.toLowerCase()];
  return iguales[0].length === texto.length && iguales[1].length === buscado.length ? iguales : [texto, buscado];
};

export const posicionesDe = (texto, buscado) => {
  const [entero, trozo] = sinMayusculas(texto, buscado);
  let hasta = 0;
  return entero.split(trozo).slice(0, -1).map((parte) => {
    const desde = hasta + parte.length;
    hasta = desde + trozo.length;
    return { desde, hasta };
  });
};

export const enCirculo = (indice, total) => (total ? (indice + total) % total : -1);

export const cuentaDe = ({ buscado, indice, total }) => {
  if (!buscado) return '';
  return total ? `${indice + 1}/${total}` : NADA;
};

export const abreLaBusqueda = ({ metaKey, ctrlKey, altKey, key }) => (metaKey || ctrlKey) && !altKey && key.toLowerCase() === 'f';

export const aBuscar = (seleccion, escrito) => {
  const elegido = seleccion.trim();
  return elegido && !elegido.includes('\n') ? elegido : escrito;
};

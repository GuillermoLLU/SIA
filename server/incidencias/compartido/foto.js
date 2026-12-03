import { huellaDe, leerFoto } from './ayudantes-foto.js';

export const crearFoto = (fichero) => {
  let leida = { huella: null };
  const leer = () => {
    const huella = huellaDe(fichero);
    if (huella !== leida.huella) leida = { huella, foto: leerFoto(fichero) };
    return leida.foto;
  };
  return { leer, buscar: (id) => leer().issues.find((issue) => issue.id === id) ?? null };
};

import { acabar } from './ayudantes-inicio.js';
import { alCaer, alComprobar, alEmpezar, alSaludar } from './ayudantes-llegadas.js';
import { CERRADO, MARCADO } from './constantes.js';

export const piezas = ({ casa, ...dependencias }) => {
  casa.innerHTML = MARCADO;
  const [inicio, hueco] = casa.children;
  return { ...dependencias, casa, inicio, hueco, lanzando: false, conexion: null, adjuntos: null };
};

export const empezar = (i) => {
  i.conexion?.soltar();
  i.conexion = i.hablar({
    saludar: (saludo) => alSaludar(i, saludo),
    empezar: () => alEmpezar(i),
    terminar: () => acabar(i, CERRADO),
    faltar: () => acabar(i, CERRADO),
    fallar: ({ message }) => acabar(i, message),
    comprobar: (respuesta) => alComprobar(i, respuesta),
    caer: () => alCaer(i),
  });
};

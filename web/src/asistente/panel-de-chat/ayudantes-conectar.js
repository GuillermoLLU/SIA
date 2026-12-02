import { soltarConexion } from './ayudantes-conversacion.js';
import { alCaer, alFallar } from './ayudantes-fallos.js';
import { alAbrir, alArrancar, alComprobar, alEmpezar, alSaludar, darPorMuerto } from './ayudantes-llegadas.js';

export const conectar = (p) => {
  soltarConexion(p);
  p.conexion = p.hablar({
    abrir: () => alAbrir(p),
    saludar: (saludo) => alSaludar(p, saludo),
    arrancar: (aviso) => alArrancar(p, aviso),
    empezar: (aviso) => alEmpezar(p, aviso),
    terminar: () => darPorMuerto(p),
    faltar: () => p.alFaltar(),
    fallar: (fallo) => alFallar(p, fallo),
    comprobar: (respuesta) => alComprobar(p, respuesta),
    caer: (codigo) => alCaer(p, codigo),
  });
};

export const reenganchar = (p) => {
  Object.assign(p, { pasivo: false, perdido: false });
  if (p.aviso) p.aviso.hidden = true;
  conectar(p);
};

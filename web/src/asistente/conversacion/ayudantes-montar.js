import { decir } from './ayudantes-conversacion.js';
import { estaAlFinal } from './ayudantes-reglas.js';
import { pieHtml } from './ayudantes-vista.js';

const tarjetasDe = (e, { crearContestar, crearSinSesion }) => {
  const contestar = crearContestar({ pedidos: e.pedidos, alElegir: e.elegir, alDecidir: e.decidir, alDescartar: e.parar, alContestar: () => e.directo.trabajar() });
  return { pregunta: contestar, plan: contestar, 'sin-sesion': crearSinSesion({ alEntrar: e.alEntrar, alComprobar: e.alComprobar, alReenviar: (texto) => decir(e, texto) }) };
};

const montarHilo = (e, crear) => {
  e.hilo = crear.crearHilo({ casa: e.raiz.querySelector('.cv-thread'), urlDe: e.urlDe, tarjetas: tarjetasDe(e, crear) });
  e.directo = crear.crearEnDirecto({
    casa: e.cv,
    alPintar: ({ sePuedeParar, preguntando }) => {
      e.caja.ocupar(sePuedeParar);
      e.caja.preguntar(preguntando);
    },
  });
};

const montarMuelle = (e, crear) => {
  e.caja = crear.crearCajaDeEscribir({ casa: e.muelle, alEnviar: (texto) => decir(e, texto), alDetener: e.parar, alAdjuntar: e.alAdjuntar });
  e.muelle.insertAdjacentHTML('beforeend', pieHtml(e));
  e.modelo = crear.crearElegirModelo({ casa: e.raiz, pie: e.muelle.querySelector('.cv-foot-picks'), mandar: e.decir });
  crear.esconderLaCaja({ casa: e.raiz, muelle: e.muelle, hilo: e.cv, alFinal: () => estaAlFinal(e.cv) });
};

export const montarPiezas = (e, crear) => {
  montarHilo(e, crear);
  montarMuelle(e, crear);
  e.busqueda = crear.crearBusqueda({ casa: e.raiz, hilo: e.cv, alCerrar: e.caja.enfocar });
  e.raiz.querySelector('.cv-close')?.addEventListener('click', e.alCerrar);
  e.raiz.querySelector('.cv-foot-skills')?.addEventListener('click', e.alPedirSkills);
};

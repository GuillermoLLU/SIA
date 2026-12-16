import './gestionar-personas.css';
import { alPulsar, alPulsarEnLaFicha } from './ayudantes-clics.js';
import { alBuscar, alEscribir } from './ayudantes-entradas.js';
import { comprobarElVinculo, enMayusculas } from './ayudantes-vinculo.js';
import { marcadoEsqueleto } from './ayudantes-marcado-lista.js';
import { cargar, volverALaLista } from './ayudantes-pantalla.js';

export const montarGestionPersonas = (raiz, { api, me, toast, dialogs, onMetrics, onScreen, montarRoles }) => {
  raiz.innerHTML = marcadoEsqueleto(Boolean(onMetrics));
  const e = { raiz, api, me, toast, dialogs, onMetrics, onScreen, personas: [], base: null, roles: [], reglas: [], consulta: '', pantalla: 'list', elegida: null, borrador: null, alta: null, creada: null, esperaDelVinculo: 0, pedidasDelVinculo: 0 };
  e.ficha = raiz.querySelector('[data-person-screen]');
  e.hueco = raiz.querySelector('[data-roles-screen]');
  e.vistaRoles = montarRoles(e.hueco, { toast, state: () => ({ roles: e.roles, rules: e.reglas }), reload: () => cargar(e) });
  raiz.addEventListener('click', (evento) => alPulsar(e, evento));
  e.ficha.addEventListener('click', (evento) => alPulsarEnLaFicha(e, evento));
  e.ficha.addEventListener('input', (evento) => enMayusculas(evento.target));
  e.ficha.addEventListener('input', (evento) => comprobarElVinculo(e, evento.target));
  raiz.querySelector('[data-q]').addEventListener('input', (evento) => alBuscar(e, evento));
  raiz.addEventListener('input', (evento) => alEscribir(e, evento));
  return { refresh: () => cargar(e), reset: () => volverALaLista(e) };
};

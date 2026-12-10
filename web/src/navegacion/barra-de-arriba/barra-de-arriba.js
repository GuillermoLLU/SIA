import './barra-de-arriba.css';
import { esUnClicDeMas } from '../../ui/doble-clic.js';
import { firstLetter } from '../../ui/html.js';
import { puedeVer } from '../compartido/ayudantes-vistas.js';
import { flotaSobreLaVista } from './ayudantes.js';
import { cablearElArrastre } from './ayudantes-arrastre.js';
import { pintarElBotonDelChat } from './ayudantes-chat.js';
import { cambiarElTitulo, montarLaMarca } from './ayudantes-marca.js';
import { crearElVelo, crearLaInicial, crearLosBotones } from './ayudantes-piezas.js';

export const montarBarraDeArriba = (host, { persona, chat, configuracion, candado, logo }) => {
  document.body.classList.add('top-nav');
  document.body.classList.toggle('brand-nav', !flotaSobreLaVista(persona));
  const botones = crearLosBotones(), inicial = crearLaInicial(candado);
  host.append(crearElVelo(), inicial);
  montarLaMarca(host, logo);
  host.append(botones);
  const botonDelChat = botones.querySelector('.top-chat'), titulo = host.querySelector('.top-title'), ini = inicial.querySelector('.top-ini');
  const estado = { volver: null };
  botonDelChat.hidden = !puedeVer(persona, 'chat');
  const pulsarElChat = () => (estado.volver ? estado.volver.ir() : chat.click());
  botonDelChat.addEventListener('click', (e) => { if (!esUnClicDeMas(e)) pulsarElChat(); });
  Object.assign(ini, { textContent: firstLetter(persona.name), title: `${persona.name} · Configuración` });
  ini.setAttribute('aria-label', `Configuración de ${persona.name}`);
  const arrastre = cablearElArrastre(ini, inicial, () => candado.click());
  ini.addEventListener('click', (e) => { if (!esUnClicDeMas(e) && !arrastre.recienArrastrada()) configuracion.click(); });
  return {
    ponerTitulo: (texto) => cambiarElTitulo(titulo, texto),
    ensenar: (vista, texto, desde) => {
      cambiarElTitulo(titulo, texto);
      estado.volver = vista === 'chat' ? desde : null;
      pintarElBotonDelChat(botonDelChat, chat, estado.volver);
    },
  };
};

import { montarGestionRoles } from '../gestionar-roles.js';
import { createApi } from '../../../ui/api.js';
import { asentar, conDom } from '../../compartido/pruebas/ayudantes-dom.js';
import { redFalsa } from '../../compartido/pruebas/ayudantes-red.js';
import { ADMIN, AGENTE, API_BASE, PROPIO, REGLAS } from './constantes.js';

export const montar = async (t, { roles = [ADMIN, AGENTE, PROPIO], rules = REGLAS, rutas = {}, movimiento = 'reduce' } = {}) => {
  const ventana = conDom(t, '<div id="anfitrion"></div>', { movimiento });
  const llamadas = redFalsa(t, rutas);
  const avisos = [];
  const estado = { roles, rules, recargas: 0 };
  const host = document.getElementById('anfitrion');
  const vista = montarGestionRoles(host, {
    api: createApi(API_BASE, () => ({})),
    toast: (texto) => avisos.push(texto),
    state: () => ({ roles: estado.roles, rules: estado.rules }),
    reload: async () => { estado.recargas += 1; },
  });
  vista.open();
  await asentar();
  return { ventana, host, vista, llamadas, avisos, estado };
};

export const filas = (host) => [...host.querySelectorAll('.pp-rl')].map((fila) => fila.textContent.replace(/\s+/g, ' ').trim());

export const panel = (host) => host.querySelector('.pp-drawer');

export const pulsar = async (elemento) => {
  elemento.click();
  await asentar();
};

export const elegirRegla = (host, valor) => {
  const campo = host.querySelector('input[name="role-rule"]');
  campo.value = valor;
  campo.dispatchEvent(new window.Event('input', { bubbles: true }));
};

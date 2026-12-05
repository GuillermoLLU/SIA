import { createApi } from '../../../ui/api.js';
import { redFalsa } from '../../../ui/pruebas/ayudantes-red.js';
import { API_BASE, CABECERAS, RUTAS_DEL_BRIDGE } from './constantes.js';

export const conElBridge = () => {
  const red = {};
  const llamadas = redFalsa({ mock: { method: (objeto, nombre, falso) => { red.fetch = falso; } } }, RUTAS_DEL_BRIDGE);
  return { api: createApi(API_BASE, () => CABECERAS, { fetch: (url, opciones) => red.fetch(url, opciones) }), llamadas };
};

const dos = (n) => String(n).padStart(2, '0');

const horasAntes = (ahora, horas) => {
  const d = new Date(ahora.getTime() - horas * 3600000);
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())} ${dos(d.getHours())}:${dos(d.getMinutes())}`;
};

export const notaDeHace = (ahora, horas, otros = {}) => ({ kind: 'note', src: 'sia', byId: 'u1', at: horasAntes(ahora, horas), ...otros });

export const movimiento = (type, otros = {}) => ({ key: 'm0', kind: 'move', type, at: '2026-12-01 09:00', by: 'Ana', to: 'Eva <b>', from: null, text: null, ...otros });

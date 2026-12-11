import { createApi } from '../../../ui/api.js';
import { asentar, conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { crearMesa } from '../ver-la-mesa.js';
import { piezasQueApuntan } from './ayudantes-puras.js';
import { API_BASE, DATOS, HTML } from './constantes.js';

const respuesta = (cuerpo, status = 200) => new Response(JSON.stringify(cuerpo), { status });

export const montar = (t, respuestas = [DATOS]) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'setInterval'] });
  conDom(t, HTML);
  const raiz = document.querySelector(conMarca('mesa'));
  const sucesos = [];
  const cola = [...respuestas];
  const fetch = async () => {
    sucesos.push('pedida');
    const r = cola.length > 1 ? cola.shift() : cola[0];
    return r instanceof Error ? respuesta({ error: r.message }, 500) : respuesta(r);
  };
  const api = createApi(API_BASE, () => ({}), { fetch });
  const ocupacion = { ocupada: false };
  const { llamadas, piezas } = piezasQueApuntan();
  const mesa = crearMesa(raiz, { api, piezas, ocupadas: [() => ocupacion.ocupada], alPintar: () => sucesos.push('al-pintar'), alVolverConLaIssue: () => sucesos.push('volver-a-la-issue') });
  return { raiz, mesa, sucesos, ocupacion, cola, llamadas };
};

export const pintada = (raiz) => Boolean(raiz.querySelector(conMarca('la-mesa')));

export const tic = async (t) => {
  t.mock.timers.tick(15000);
  await asentar();
};

export const entrando = (raiz) => raiz.classList.contains('iss-enter');

export const pedidasEn = (sucesos) => sucesos.filter((suceso) => suceso === 'pedida').length;

import { conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { vigilarLosPermisos } from '../releer-permisos.js';
import { CON_TODO } from './constantes.js';

export const fallo = (data = {}) => Object.assign(new Error('fallo'), { data });

export const vigilar = (t, respuestas) => {
  conDom(t);
  t.mock.timers.enable({ apis: ['setTimeout', 'setInterval', 'Date'], now: 100_000 });
  const pasos = [], preguntas = [];
  const api = async (ruta) => {
    preguntas.push(ruta);
    const r = respuestas.shift();
    if (r instanceof Error) throw r;
    return { base: r };
  };
  const vigia = vigilarLosPermisos({ api, persona: CON_TODO, alCambiar: (abre, opciones) => pasos.push(['cambia', abre.lab, opciones]), alPerder: () => pasos.push(['pierde']) });
  return { vigia, pasos, preguntas };
};

export const vaciar = () => new Promise((listo) => setImmediate(listo));

export const avanzar = async (t, ms) => {
  t.mock.timers.tick(ms);
  await vaciar();
};

import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { abrirAlta } from './ayudantes.js';
import { TOMADA_DE_REMEDY } from './constantes.js';

export const abrirAltaConRemedy = async (t, respuesta) => {
  const montaje = await abrirAlta(t, { rutas: { 'GET /api/users/remedy': respuesta } });
  t.mock.timers.enable({ apis: ['setTimeout'] });
  return { ...montaje, preguntas: () => montaje.llamadas.filter(({ clave }) => clave === 'GET /api/users/remedy').length };
};

export const escribirNombre = (ficha, valor, cursor = valor.length) => {
  const campo = ficha.querySelector('[data-new="name"]');
  campo.value = valor;
  campo.setSelectionRange(cursor, cursor);
  campo.dispatchEvent(new window.Event('input', { bubbles: true }));
  return campo;
};

export const indicador = (ficha) => {
  const aviso = ficha.querySelector(conMarca('vinculo-con-remedy'));
  return [aviso.dataset.tono, aviso.textContent, aviso.title];
};

export const conRespuesta = (body, status = 200) => () => ({ status, body });

export const conUno = () => ({ status: 200, body: { taken: TOMADA_DE_REMEDY, matches: 1, name: 'JAVIER VARELA GONZALEZ' } });

import { createApi } from '../../../ui/api.js';
import { redFalsa } from '../../../ui/pruebas/ayudantes-red.js';
import { crearSeguirPorLasHijas } from '../seguir-por-las-hijas.js';
import { API_BASE, CON_HIJAS } from './constantes.js';

export const montar = (t, { rutas = {}, responde = true, abrir = async () => {} } = {}) => {
  const llamadas = redFalsa(t, { 'GET /api/issues/INC1/children': () => ({ status: 200, body: CON_HIJAS }), ...rutas });
  const sucesos = [];
  const seguir = crearSeguirPorLasHijas({
    api: createApi(API_BASE, () => ({})),
    dialogos: { open: async (opciones) => { sucesos.push(['pregunta', opciones]); return responde; } },
    avisar: (texto) => sucesos.push(['aviso', texto]),
    cerrarVentana: () => sucesos.push(['cerrada']),
    abrirIssue: async (id) => { sucesos.push(['abierta', id]); await abrir(id); },
    abrirResolver: () => sucesos.push(['resolver']),
    alAcabar: async () => sucesos.push(['mesa']),
  });
  return { seguir, sucesos, llamadas };
};

export const sinPregunta = (sucesos) => sucesos.map((suceso) => (suceso[0] === 'pregunta' ? ['pregunta'] : suceso));

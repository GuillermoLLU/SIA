import { montarCambiarPin } from '../cambiar-pin.js';
import { conDom, escribir, vaciarColas } from '../../compartido/pruebas/ayudantes-dom.js';
import { PANEL } from './constantes.js';

export const apiFalsa = (estadoInicial, { fallaEstado = null, fallaGuardar = null } = {}) => {
  let estado = estadoInicial;
  const llamadas = [];
  const api = async (ruta, opciones) => {
    llamadas.push(opciones === undefined ? [ruta] : [ruta, opciones]);
    const fallo = ruta === '/lock' ? fallaEstado : fallaGuardar;
    if (fallo) throw Object.assign(new Error(fallo.message), fallo);
    if (ruta === '/lock') return estado;
    estado = { ...estado, hasKey: true };
    return { ok: true, hasKey: true, len: estado.len };
  };
  return { api, llamadas };
};

export const montar = (t, api) => {
  conDom(t, PANEL);
  const panel = document.querySelector('.settings-pane[data-pane="seguridad"]');
  const aperturas = [];
  const avisos = [];
  montarCambiarPin({ api, toast: (texto) => avisos.push(texto), settings: { onOpen: (accion) => aperturas.push(accion) }, panel });
  const campo = (id) => panel.querySelector(`#${id}`);
  return {
    panel,
    avisos,
    aperturas,
    campo,
    abrirConfiguracion: async () => {
      for (const accion of aperturas) await accion();
    },
    guardar: async () => {
      campo('lock-save').click();
      await vaciarColas();
    },
  };
};

export const rellenar = (sesion, { actual = '', nuevo = '', repetido = '' }) => {
  escribir(sesion.campo('lock-current'), actual);
  escribir(sesion.campo('lock-new'), nuevo);
  escribir(sesion.campo('lock-new2'), repetido);
};

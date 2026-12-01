import { montarBloquear } from '../bloquear.js';
import { conDom, escribir, vaciarColas } from '../../compartido/pruebas/ayudantes-dom.js';

export const apiFalsa = (estado, { fallaEstado = null, fallaBloqueo = null } = {}) => {
  const llamadas = [];
  const api = async (ruta, opciones) => {
    llamadas.push(opciones === undefined ? [ruta] : [ruta, opciones]);
    const fallo = ruta === '/lock' ? fallaEstado : fallaBloqueo;
    if (fallo) throw Object.assign(new Error(fallo.message), fallo);
    return ruta === '/lock' ? estado : { locked: true };
  };
  return { api, llamadas };
};

const dialogosFalsos = () => {
  const abiertos = [];
  const avisos = [];
  let responder = null;
  return {
    dialogs: {
      open: (opciones) => {
        abiertos.push(opciones);
        document.getElementById('dialogo')?.remove();
        document.body.insertAdjacentHTML('beforeend', `<div id="dialogo">${opciones.bodyHTML}</div>`);
        return new Promise((resolver) => { responder = resolver; });
      },
      alert: (titulo, cuerpo) => avisos.push([titulo, cuerpo]),
    },
    abiertos,
    avisos,
    responder: async (valor) => {
      responder(valor);
      await vaciarColas();
    },
  };
};

const puertaFalsa = () => {
  const aperturas = [];
  return { puerta: { abrir: async (opciones) => { aperturas.push(opciones); } }, aperturas };
};

export const montar = (t, api) => {
  conDom(t);
  const boton = document.createElement('button');
  document.body.append(boton);
  const dialogos = dialogosFalsos();
  const { puerta, aperturas } = puertaFalsa();
  const vueltas = [];
  montarBloquear({ api, dialogs: dialogos.dialogs, puerta, boton, alDesbloquear: () => vueltas.push(aperturas.length) });
  return {
    ...dialogos,
    aperturas,
    vueltas,
    pulsar: async () => {
      boton.click();
      await vaciarColas();
    },
  };
};

export const elegir = async (sesion, pin, repetido) => {
  escribir(document.getElementById('lock-dlg-1'), pin);
  escribir(document.getElementById('lock-dlg-2'), repetido);
  await sesion.responder(true);
};

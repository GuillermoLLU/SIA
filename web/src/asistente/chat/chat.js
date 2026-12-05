import './chat.css';
import { abrir, activoDe, alSaber } from './ayudantes-paneles.js';

export const montarChat = ({ casa, api, seguirLosChats, direccion, crearAdjuntar, ...dependencias }) => {
  const c = { ...dependencias, paneles: new Map(), turno: 0, activo: null, arrancado: false, lista: null, cerrados: new Set() };
  const adjuntos = crearAdjuntar({ api, dialogos: c.dialogos, destino: () => activoDe(c).destino() });
  c.alAdjuntar = adjuntos.elegir;
  adjuntos.escuchar(casa);
  c.control = seguirLosChats({ direccion, alBloquear: c.alBloquear, alSaber: (lista) => alSaber(c, lista) });
  abrir(c, {});
  return {
    admiteOrdenes: () => activoDe(c).admiteOrdenes(),
    ordenar: (texto) => activoDe(c).ordenar(texto),
    enfocar: () => {
      if (!casa.hidden) activoDe(c).enfocar();
    },
  };
};

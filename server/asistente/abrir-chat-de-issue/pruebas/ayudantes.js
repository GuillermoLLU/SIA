import fs from 'node:fs';
import path from 'node:path';
import { carpetaTemporal } from '../../compartido/pruebas/ayudantes-carpetas.js';
import { abiertosFalsos } from '../../compartido/pruebas/ayudantes-socket.js';
import { crearAbrirChatDeIssue } from '../abrir-chat-de-issue.js';
import { FOTO_FIJA } from './constantes.js';

export const ponerFoto = (casa) => {
  fs.mkdirSync(path.join(casa, 'workspace', 'issues'), { recursive: true });
  fs.copyFileSync(FOTO_FIJA, path.join(casa, 'workspace', 'issues', 'foto.json'));
};

export const fotoEn = (t, contenido) => {
  const foto = path.join(carpetaTemporal(t), 'foto.json');
  fs.writeFileSync(foto, contenido);
  return foto;
};

export const conIssue = ({ permitido = true, chats = [] } = {}) => {
  const pasos = [];
  const quienes = [];
  const { abiertos, listas } = abiertosFalsos(...chats);
  const abrir = crearAbrirChatDeIssue({
    abiertos,
    permiso: async (req, vista) => {
      pasos.push(['permiso', vista]);
      quienes.push(req);
      return permitido;
    },
    foto: FOTO_FIJA,
    lanzar: (conexion, datos) => {
      pasos.push(['lanzar', datos]);
      quienes.push(conexion);
      return 'chat';
    },
    ponerseAlDia: ({ id }) => pasos.push(['al día', id]),
  });
  return { pasos, quienes, listas, abrir };
};

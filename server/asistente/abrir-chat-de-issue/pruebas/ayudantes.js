import fs from 'node:fs';
import path from 'node:path';
import { abiertosFalsos } from '../../compartido/pruebas/ayudantes-socket.js';
import { crearAbrirChatDeIssue } from '../abrir-chat-de-issue.js';
import { FOTO_FIJA } from './constantes.js';

export const ponerFoto = (casa) => {
  fs.mkdirSync(path.join(casa, 'workspace', 'issues'), { recursive: true });
  fs.copyFileSync(FOTO_FIJA, path.join(casa, 'workspace', 'issues', 'foto.json'));
};

export const conIssue = ({ permitido = true, chats = [] } = {}) => {
  const pasos = [];
  const quienes = [];
  const buscadas = [];
  const { abiertos, listas } = abiertosFalsos(...chats);
  const abrir = crearAbrirChatDeIssue({
    abiertos,
    permiso: async (req, vista) => {
      pasos.push(['permiso', vista]);
      quienes.push(req);
      return permitido;
    },
    buscar: (id) => {
      buscadas.push(id);
      return JSON.parse(fs.readFileSync(FOTO_FIJA, 'utf8')).issues.find((issue) => issue.id === id) ?? null;
    },
    lanzar: (conexion, datos) => {
      pasos.push(['lanzar', datos]);
      quienes.push(conexion);
      return 'chat';
    },
    ponerseAlDia: ({ id }) => pasos.push(['al día', id]),
  });
  return { pasos, quienes, buscadas, listas, abrir };
};

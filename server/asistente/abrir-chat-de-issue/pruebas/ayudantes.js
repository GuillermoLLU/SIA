import fs from 'node:fs';
import path from 'node:path';
import { abiertosFalsos } from '../../compartido/pruebas/ayudantes-socket.js';
import { crearAbrirChatDeIssue } from '../abrir-chat-de-issue.js';
import { FOTO } from './constantes.js';

export const ponerFoto = (casa) => {
  fs.mkdirSync(path.join(casa, 'workspace', 'issues'), { recursive: true });
  fs.writeFileSync(path.join(casa, 'workspace', 'issues', 'foto.json'), JSON.stringify(FOTO));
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
    buscar: (id) => (id === 'INC1' ? { id, text: 'PDA' } : null),
    presentar: ({ text }) => ({ texto: `datos de ${text}`, visible: text }),
    lanzar: (conexion, datos) => {
      pasos.push(['lanzar', datos]);
      quienes.push(conexion);
      return 'chat';
    },
    ponerseAlDia: ({ id }) => pasos.push(['al día', id]),
  });
  return { pasos, quienes, listas, abrir };
};

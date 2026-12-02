import { crearEmpezarChat } from '../empezar-chat.js';

export const conEmpezar = (abre = () => 'chat') => {
  const pasos = [];
  const abrir = (cual) => (_, mensaje) => {
    pasos.push([cual, mensaje]);
    return abre();
  };
  return { pasos, empezar: crearEmpezarChat({ abrirChat: abrir('chat'), abrirChatDeIssue: abrir('issue') }) };
};

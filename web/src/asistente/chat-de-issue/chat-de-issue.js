import './chat-de-issue.css';
import { destinoDe } from './ayudantes-conversacion.js';
import { empezar, piezas } from './ayudantes.js';

export const montarChatDeIssue = ({ casa, issue, origen, api, dialogos, hablar, crearAdjuntar, alEntrar }) => {
  const i = piezas({ casa, issue, origen, api, hablar, alEntrar });
  i.empezar = () => empezar(i);
  i.adjuntos = crearAdjuntar({ api, dialogos, destino: () => destinoDe(i) });
  const dejarDeEscuchar = i.adjuntos.escuchar(casa);
  i.empezar();
  return {
    dispose: () => {
      dejarDeEscuchar();
      i.conexion.soltar();
    },
  };
};

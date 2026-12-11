import { mandar } from '../compartido/mandar.js';
import { elDe, idDe } from './ayudantes.js';
import { presentar } from './ayudantes-issue.js';
import { crearRetomar } from './ayudantes-retomar.js';
import { NO_ESTA, SIN_ISSUES } from './constantes.js';

export const crearAbrirChatDeIssue = ({ permiso, buscar, abiertos, lanzar, ponerseAlDia }) => {
  const retomar = crearRetomar({ abiertos, ponerseAlDia });
  return async (conexion, { issue: pedida, knowledge, projects }) => {
    if (!(await permiso(conexion.req, 'issues'))) return mandar(conexion.ws, { type: 'error', message: SIN_ISSUES });
    const id = idDe(pedida);
    const issue = id && buscar(id);
    if (!issue) return mandar(conexion.ws, { type: 'error', message: NO_ESTA });
    const abierto = elDe(abiertos.chats, issue.id);
    return abierto ? retomar(conexion, abierto) : lanzar(conexion, { conocimiento: knowledge, proyectos: projects, issue: issue.id, primero: presentar(issue) });
  };
};

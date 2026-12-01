import { mountPeopleView } from '../people-view.js';
import { createUsersApi } from '../users-api.js';
import { createApi } from '../../ui/api.js';
import { createDialogs } from '../../ui/dialog.js';
import { asentar, conDom } from '../../ui/pruebas/ayudantes-dom.js';
import { redFalsa } from '../../ui/pruebas/ayudantes-red.js';
import { API_BASE, BASE, HTML, RUTAS, YO } from './constantes.js';

const rolesDePrueba = (roles) => (host, dependencias) => {
  roles.montajes.push({ host, dependencias });
  return {
    open: () => { roles.abiertas += 1; },
    paint: () => { roles.repintadas += 1; },
    close: () => { roles.cerradas += 1; },
  };
};

export const montarEquipo = async (t) => {
  conDom(t, HTML, { movimiento: 'reduce' });
  const llamadas = redFalsa(t, RUTAS);
  const roles = { montajes: [], abiertas: 0, repintadas: 0, cerradas: 0 };
  const pantallas = [];
  const toast = () => {};
  const raiz = document.getElementById('equipo');
  const vista = mountPeopleView(raiz, {
    usersApi: createUsersApi(createApi(API_BASE, () => ({}))),
    knowledgeApi: { base: async () => BASE },
    me: YO,
    toast,
    dialogs: createDialogs(document.getElementById('dialogo')),
    onScreen: (sub) => pantallas.push(sub),
    montarRoles: rolesDePrueba(roles),
  });
  await vista.refresh();
  await asentar();
  return { raiz, llamadas, roles, pantallas, toast };
};

export const pedidasDeEquipo = (llamadas) => llamadas.filter(({ clave }) => clave === 'GET /api/users').length;

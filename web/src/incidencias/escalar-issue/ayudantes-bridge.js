import { deLaIssue } from '../compartido/ayudantes-bridge.js';

const delEscalado = (id) => `${deLaIssue(id)}/escalate`;

export const abrirEnElBridge = (api, id) => api(delEscalado(id));

export const guardarBorrador = (api, id, campos) => api(`${delEscalado(id)}/draft`, { method: 'PUT', body: campos });

export const escalarEnElBridge = (api, id, campos) => api(delEscalado(id), { method: 'POST', body: campos });

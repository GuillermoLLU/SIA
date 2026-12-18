import { deLaIssue } from '../compartido/ayudantes-bridge.js';

export const abrirEnElBridge = (api, id) => api(`${deLaIssue(id)}/resolve`);

export const guardarBorrador = (api, id, campos) => api(`${deLaIssue(id)}/draft`, { method: 'PUT', body: campos });

export const adjuntarImagen = (api, id, imagen) => api(`${deLaIssue(id)}/draft/file`, { method: 'PUT', body: imagen });

export const verImagen = (api, id, n) => api(`${deLaIssue(id)}/draft/file/${n}`);

export const quitarImagen = (api, id, n) => api(`${deLaIssue(id)}/draft/file/${n}`, { method: 'DELETE' });

export const resolverEnElBridge = (api, id, campos) => api(`${deLaIssue(id)}/resolve`, { method: 'POST', body: campos });

export const pedirSugerencia = (api, id) => api(`${deLaIssue(id)}/resolve/suggestion`);

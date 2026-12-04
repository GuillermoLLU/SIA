import { deLaIssue } from '../compartido/ayudantes-bridge.js';

export const editarEnElBridge = (api, issue, nota, cambio) => api(`${deLaIssue(issue)}/notes/${encodeURIComponent(nota)}`, { method: 'PUT', body: cambio });

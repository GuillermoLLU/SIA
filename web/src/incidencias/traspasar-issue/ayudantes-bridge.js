import { deLaIssue } from '../compartido/ayudantes-bridge.js';

export const traspasarEnElBridge = (api, id, to, comment) => api(`${deLaIssue(id)}/transfer`, { method: 'POST', body: { to, comment } });

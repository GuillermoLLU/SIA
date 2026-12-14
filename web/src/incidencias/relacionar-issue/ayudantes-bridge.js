import { deLaIssue } from '../compartido/ayudantes-bridge.js';

export const relacionarEnElBridge = (api, issue, peticion) => api(`${deLaIssue(issue)}/links`, { method: 'POST', body: peticion });

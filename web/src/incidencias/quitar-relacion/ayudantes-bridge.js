import { deLaIssue } from '../compartido/ayudantes-bridge.js';

export const quitarEnElBridge = (api, issue, hija) => api(`${deLaIssue(issue)}/links`, { method: 'DELETE', body: { child: hija } });

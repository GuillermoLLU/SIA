import { deLaIssue } from '../compartido/ayudantes-bridge.js';

export const quitarEnElBridge = (api, issue, antecedente) => api(`${deLaIssue(issue)}/backgrounds`, { method: 'DELETE', body: { background: antecedente } });

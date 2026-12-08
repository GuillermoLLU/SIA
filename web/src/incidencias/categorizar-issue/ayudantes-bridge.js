import { deLaIssue } from '../compartido/ayudantes-bridge.js';

export const verEnElBridge = (api, id) => api(`${deLaIssue(id)}/categorization`);

export const guardarEnElBridge = (api, id, valores) => api(`${deLaIssue(id)}/categorization`, { method: 'PUT', body: valores });

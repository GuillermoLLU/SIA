import { deLaIssue } from '../compartido/ayudantes-bridge.js';

export const traduccionDelBridge = (api, id) => api(`${deLaIssue(id)}/translation`);

export const candidatasDelBridge = (api, id) => api(`${deLaIssue(id)}/recurrence`);

export const anadirEnElBridge = (api, id, hijas) => api(`${deLaIssue(id)}/recurrence/add`, { method: 'POST', body: { children: hijas } });

export const antecedentesEnElBridge = (api, id, padres) => api(`${deLaIssue(id)}/recurrence/background`, { method: 'POST', body: { parents: padres } });

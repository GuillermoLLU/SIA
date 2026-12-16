import { deLaIssue } from '../compartido/ayudantes-bridge.js';

export const candidatasDelBridge = (api, id) => api(`${deLaIssue(id)}/recurrence`);

export const vincularEnElBridge = (api, id, padre) => api(`${deLaIssue(id)}/recurrence/join`, { method: 'POST', body: { parent: padre } });

export const agruparEnElBridge = (api, id, grupo) => api(`${deLaIssue(id)}/recurrence/group`, { method: 'POST', body: grupo });

export const anadirEnElBridge = (api, id, hijas) => api(`${deLaIssue(id)}/recurrence/add`, { method: 'POST', body: { children: hijas } });

export const sinRecurrenciaEnElBridge = (api, id) => api(`${deLaIssue(id)}/recurrence/none`, { method: 'POST', body: {} });

export const antecedentesEnElBridge = (api, id, padres) => api(`${deLaIssue(id)}/recurrence/background`, { method: 'POST', body: { parents: padres } });

import { deLaIssue } from '../compartido/ayudantes-bridge.js';

export const quedarmelaEnElBridge = (api, id) => api(`${deLaIssue(id)}/take`, { method: 'POST', body: {} });

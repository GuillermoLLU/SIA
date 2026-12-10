import { deLaIssue } from '../compartido/ayudantes-bridge.js';

export const companerosDelBridge = async (api) => (await api('/issues/teammates')).teammates;

export const quedarmelaEnElBridge = (api, id) => api(`${deLaIssue(id)}/take`, { method: 'POST', body: {} });

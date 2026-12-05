import { deLaIssue } from '../compartido/ayudantes-bridge.js';

export const companerosDelBridge = async (api) => (await api('/issues/teammates')).teammates;

export const traspasarEnElBridge = (api, id, to, comment) => api(`${deLaIssue(id)}/transfer`, { method: 'POST', body: { to, comment } });

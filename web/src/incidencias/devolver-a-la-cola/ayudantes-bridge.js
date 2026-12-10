import { deLaIssue } from '../compartido/ayudantes-bridge.js';

export const devolverEnElBridge = (api, id) => api(`${deLaIssue(id)}/release`, { method: 'POST', body: {} });

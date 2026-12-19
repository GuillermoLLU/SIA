import { deLaIssue } from '../compartido/ayudantes-bridge.js';

export const hijasDelBridge = (api, id) => api(`${deLaIssue(id)}/children`);

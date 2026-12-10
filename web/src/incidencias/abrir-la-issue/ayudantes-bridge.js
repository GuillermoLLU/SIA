import { deLaIssue } from '../compartido/ayudantes-bridge.js';

export const issueDelBridge = (api, id) => api(deLaIssue(id));

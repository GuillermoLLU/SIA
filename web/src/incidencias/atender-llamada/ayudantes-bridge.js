import { deLaIssue } from '../compartido/ayudantes-bridge.js';

export const buscarEnElBridge = async (api, q) => (await api(`/issues/search?q=${encodeURIComponent(q)}`)).results;

export const verEnElBridge = (api, id) => api(deLaIssue(id));

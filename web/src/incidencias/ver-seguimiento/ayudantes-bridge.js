import { deLaIssue } from '../compartido/ayudantes-bridge.js';

export const seguimientoDelBridge = async (api, id) => (await api(`${deLaIssue(id)}/timeline`)).timeline;

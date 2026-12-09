import { deLaIssue } from '../compartido/ayudantes-bridge.js';

// paso: 'recurrence' o 'background', la parte de su ruta en el bridge; filtros null: los del método
export const buscarEnElBridge = (api, paso, id, filtros) => api(`${deLaIssue(id)}/${paso}${filtros ? `?${new URLSearchParams(filtros)}` : ''}`);

export const planDelBridge = (api, paso, id, cuerpo) => api(`${deLaIssue(id)}/${paso}/plan`, { method: 'POST', body: cuerpo });

export const relacionarEnElBridge = (api, paso, id, cuerpo) => api(`${deLaIssue(id)}/${paso}`, { method: 'POST', body: cuerpo });

// las notas de un paso sin relacionar: «Sin recurrencia» (recurrence/none), «Sin antecedentes» (background/none) y
// registrar los del grupo (background/register)
export const notaEnElBridge = (api, id, ruta, cuerpo = {}) => api(`${deLaIssue(id)}/${ruta}`, { method: 'POST', body: cuerpo });

export const detalleDelBridge = (api, id) => api(`${deLaIssue(id)}/detail`);

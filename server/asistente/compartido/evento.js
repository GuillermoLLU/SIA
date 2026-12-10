import { EVENTO } from './constantes.js';

export const eventoDe = ({ method, params }) => (method === EVENTO && params.event ? { ...params.event, data: Object(params.event.data) } : null);

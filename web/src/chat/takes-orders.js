import { isOpen } from './protocol.js';

export const takesOrders = (s) => Boolean(s?.view) && !s.dead && isOpen(s.ws);

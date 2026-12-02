import { takesOrders } from './takes-orders.js';

const adjuntarA = (s, adjunto) => {
  if (!s.dead) s.view?.adjuntar(adjunto);
};

export const destinoDe = (s) => (takesOrders(s) ? { adjuntar: (adjunto) => adjuntarA(s, adjunto) } : null);

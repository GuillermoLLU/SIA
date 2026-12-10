import { deUnSistema, sistemasComparados } from '../compartido/ayudantes-sistemas.js';

const losDosSistemas = (m) => {
  const b = m.CO()[0];
  return { ks: [0, 1], name: m.DIMS.ss.label, of: (P) => [0, 1].map((k) => deUnSistema(m, P[b], k)) };
};

const losLados = (t) => {
  const ks = t.m.CO();
  return { ks, name: t.name, of: (P) => ks.map((k) => P[k]) };
};

export const ladosQueSeVen = (t) => (sistemasComparados(t.m, t.ui) ? losDosSistemas(t.m) : losLados(t));

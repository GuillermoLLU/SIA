export { mock } from 'node:test';

export const casos = [];

export const test = (nombre, caso) => {
  casos.push(caso);
};

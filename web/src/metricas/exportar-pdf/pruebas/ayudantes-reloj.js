import { mock } from 'node:test';

export const enHora = (fecha, hacer) => {
  mock.timers.enable({ apis: ['Date'], now: fecha.getTime() });
  try {
    return hacer();
  } finally {
    mock.timers.reset();
  }
};

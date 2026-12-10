import { mock } from 'node:test';
import { modeloDelCalendario } from '../ayudantes-calendario.js';

export const modeloEn = (fecha) => {
  mock.timers.enable({ apis: ['Date'], now: fecha.getTime() });
  try {
    return modeloDelCalendario();
  } finally {
    mock.timers.reset();
  }
};

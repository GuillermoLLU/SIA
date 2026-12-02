import { EventEmitter } from 'node:events';
import { crearEntrada } from '../entrada.js';

export const procesoFalso = () => {
  const proceso = new EventEmitter();
  const escrito = [];
  return Object.assign(proceso, {
    escrito,
    muertes: 0,
    stdin: Object.assign(new EventEmitter(), { write: (texto) => escrito.push(texto) }),
    stdout: new EventEmitter(),
    stderr: new EventEmitter(),
    kill: () => {
      proceso.muertes += 1;
    },
  });
};

export const lanzadorFalso = () => {
  const procesos = [];
  const lanzar = (argumentos) => {
    const proceso = Object.assign(procesoFalso(), { argumentos });
    procesos.push(proceso);
    return proceso;
  };
  return { lanzar, procesos };
};

export const conEntrada = () => {
  const { lanzar, procesos } = lanzadorFalso();
  const entradas = [];
  return { entrada: crearEntrada({ lanzar, alEntrar: () => entradas.push('dentro') }), procesos, entradas };
};

export const vivo = (pid) => {
  try {
    return process.kill(pid, 0);
  } catch {
    return false;
  }
};

export const conKill = (kill, accion) => {
  const original = process.kill;
  const llamadas = [];
  process.kill = (...argumentos) => {
    llamadas.push(argumentos);
    return kill();
  };
  try {
    accion();
  } finally {
    process.kill = original;
  }
  return llamadas;
};

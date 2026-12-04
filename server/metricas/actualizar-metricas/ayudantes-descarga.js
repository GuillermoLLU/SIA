import { alCancelar, siguiente } from './ayudantes.js';

const descargar = async ({ carga, snowflake, ahora, registrar }, { sql, binds }, transaccion, tiempos) => {
  const parada = alCancelar(carga.permitirCancelar());
  const alConectar = () => {
    tiempos.conexion = ahora().getTime();
    carga.avanzar({ phase: 'connect', done: 0, total: 0 });
  };
  const alSaberCuantas = (total) => {
    tiempos.consulta = ahora().getTime();
    carga.avanzar({ phase: 'download', done: 0, total });
  };
  const filas = snowflake.filas(sql, binds, { alConectar, alSaberCuantas })[Symbol.asyncIterator]();
  for (let paso = await siguiente(filas, parada, registrar); !paso.done; paso = await siguiente(filas, parada, registrar)) {
    transaccion.guardar(paso.value);
    carga.avance().done++;
  }
};

export const guardarLoDescargado = async (dependencias, consulta, tiempos) => {
  const transaccion = dependencias.repositorio.empezar();
  try {
    await descargar(dependencias, consulta, transaccion, tiempos);
    const cuentas = transaccion.confirmar();
    dependencias.carga.impedirCancelar();
    tiempos.guardado = dependencias.ahora().getTime();
    return { cuentas, quitadas: transaccion.quitadas };
  } catch (error) {
    transaccion.deshacer();
    dependencias.registrar(`[sia] la actualización no ha entrado: ${error.message}`);
    throw error;
  }
};

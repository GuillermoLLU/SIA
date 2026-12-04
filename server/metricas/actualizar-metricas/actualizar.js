import { OCUPADA, ORIGEN } from './constantes.js';
import { consultaPara } from './consulta.js';
import { delGrupo, lineaDelRegistro } from './ayudantes.js';
import { guardarLoDescargado } from './ayudantes-descarga.js';
import { sincronizarJira } from './ayudantes-jira-de-la-actualizacion.js';

const calcular = async (dependencias) => {
  const calculo = dependencias.carga.avanzar({ phase: 'compute', done: 0, total: delGrupo(dependencias.repositorio) });
  return dependencias.copia.publicar(ORIGEN, () => { calculo.done++; }, (claves) => sincronizarJira(dependencias, claves));
};

const actualizar = async (dependencias, periodo) => {
  const tiempos = { inicio: dependencias.ahora().getTime() };
  dependencias.carga.avanzar({ phase: 'prepare', done: 0, total: 0 });
  const { cuentas, quitadas } = await guardarLoDescargado(dependencias, consultaPara(dependencias.repositorio.extremos(), periodo), tiempos);
  const datos = await calcular(dependencias);
  tiempos.fin = dependencias.ahora().getTime();
  tiempos.consulta ??= tiempos.guardado;
  tiempos.conexion ??= tiempos.inicio;
  dependencias.registrar(lineaDelRegistro({ tiempos, cuentas, quitadas, delInforme: delGrupo(dependencias.repositorio), jira: datos.meta.jira }));
  return { meta: datos.meta, counts: cuentas, jira: datos.meta.jira };
};

export const actualizarMetricas = async (dependencias, periodo) => {
  dependencias.carga.ocupar(OCUPADA);
  try {
    return await actualizar(dependencias, periodo);
  } finally {
    dependencias.carga.soltar();
  }
};

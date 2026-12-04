import { COLUMNAS_OBLIGATORIAS } from '../../compartido/constantes.js';
import { abrirMetricas, AHORA } from '../../compartido/pruebas/ayudantes.js';

export const subir = async (url, nombre, cuerpo) => {
  const respuesta = await fetch(`${url}/?name=${encodeURIComponent(nombre)}`, { method: 'POST', body: cuerpo });
  return { status: respuesta.status, body: await respuesta.json() };
};

export const trozosDe = (...textos) => (async function* () { yield* textos; })();

export const csvDe = (...filas) => [COLUMNAS_OBLIGATORIAS.join(','), ...filas.map((fila) => COLUMNAS_OBLIGATORIAS.map((c) => `"${String(fila[c] ?? '').replaceAll('"', '""')}"`).join(','))].join('\n') + '\n';

export const abrirMirandoElAvance = (t) => {
  const vistos = [];
  const metricas = abrirMetricas(t, { ahora: () => { vistos.push({ ...metricas.carga.avance() }); return AHORA(); } });
  return { ...metricas, vistos };
};

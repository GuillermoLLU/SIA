import { RUTA_DE_ADJUNTO } from './constantes.js';

const nombresDe = (linea) => RUTA_DE_ADJUNTO.exec(linea)?.slice(1) ?? [];

const deLaPersona = ({ id, text, local = false }) => {
  const lineas = text.split('\n');
  return { tipo: 'mio', id, texto: lineas.filter((linea) => !nombresDe(linea).length).join('\n'), adjuntos: lineas.flatMap(nombresDe), local };
};

const deCopilot = ({ id, text }) => ({ tipo: 'texto', id, texto: text });

const loQueHaceFalta = ({ id, ask, plan }, { resultados, pedidos }) => {
  const hecha = resultados.has(id);
  const resultado = resultados.get(id)?.text ?? '';
  if (ask) return { tipo: 'pregunta', id, pregunta: ask[0].question, opciones: ask[0].options.map(({ label }) => label), resultado, hecha };
  return { tipo: 'plan', id, plan, resultado, hecha, pedida: pedidos.has(id) };
};

const herramienta = ({ id, summary, detail }, { resultados }) => {
  const { text = '', error = false } = resultados.get(id) ?? {};
  return { tipo: 'herramientas', id: `herramientas:${id}`, herramientas: [{ resumen: summary, detalle: detail, resultado: text, fallo: error, hecha: resultados.has(id) }] };
};

const deHerramienta = (pieza, hechos) => ('ask' in pieza || 'plan' in pieza ? loQueHaceFalta : herramienta)(pieza, hechos);

const sinSesion = (pieza, { estados, ultima }) => ({ tipo: 'sin-sesion', id: pieza.id, estado: estados.get(pieza.id) ?? 'needed', dicho: pieza.detail, reenviable: pieza.retry, viva: pieza === ultima });

const filaDe = (pieza, hechos) => {
  if (pieza.kind === 'user') return deLaPersona(pieza);
  if (pieza.kind === 'text') return deCopilot(pieza);
  if (pieza.kind === 'tool') return deHerramienta(pieza, hechos);
  return pieza.kind === 'auth' ? sinSesion(pieza, hechos) : [];
};

const hechosDe = (piezas, pedidos) => ({
  pedidos,
  resultados: new Map(piezas.filter(({ kind }) => kind === 'result').map((resultado) => [resultado.id, resultado])),
  estados: new Map(piezas.filter(({ kind }) => kind === 'auth-state').map(({ id, state }) => [id, state])),
  ultima: piezas.findLast(({ kind, local }) => kind === 'auth' || (kind === 'user' && !local)),
});

const juntar = (filas, fila) => {
  const ultima = filas.at(-1);
  if (fila.tipo === 'herramientas' && ultima?.tipo === 'herramientas') ultima.herramientas.push(...fila.herramientas);
  else filas.push(fila);
  return filas;
};

export const filasDe = (piezas, pedidos) => {
  const hechos = hechosDe(piezas, pedidos);
  return piezas.flatMap((pieza) => filaDe(pieza, hechos)).reduce(juntar, []);
};

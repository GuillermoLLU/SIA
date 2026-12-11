import { EN_CURSO, EQUIPOS, MAXIMO_DEL_MOTIVO, PENDIENTE, PENDIENTE_EN_REMEDY } from './constantes.js';

export const traspasables = (mesa) => {
  const cogidas = mesa.filter((i) => i.claimed);
  return {
    enCurso: cogidas.filter((i) => EN_CURSO.has(i.status)),
    escaladas: cogidas.filter((i) => i.status === PENDIENTE),
  };
};

export const equipoDe = (id) => EQUIPOS.find((equipo) => equipo.id === id);

const destinoQueFalta = (campos) => {
  if (campos.mode === 'team') return equipoDe(campos.team) ? undefined : 'Equipo';
  return /\S/.test(campos.to) ? undefined : 'Compañero';
};

export const faltaParaTraspasar = (campos) => destinoQueFalta(campos) ?? (/\S/.test(campos.comment) ? undefined : 'Motivo');

export const notaDeTraspaso = (equipo, motivo) => `Traspasada a ${equipo.name}: ${motivo.trim()}`;

export const sobraMotivo = (campos) => [...(campos.mode === 'team' ? notaDeTraspaso(equipoDe(campos.team), campos.comment) : campos.comment.trim())].length > MAXIMO_DEL_MOTIVO;

const cuantas = (n) => (n === 1 ? '1 issue' : `${n} issues`);

const hecho = (n, destino, aUnEquipo) => (aUnEquipo
  ? `Traspaso de ${cuantas(n)} a ${destino} anotado en Seguimiento.`
  : `${n === 1 ? 'Traspasada' : 'Traspasadas'} ${cuantas(n)} a ${destino} en SIA.`);

const conRemedy = (texto, hechas) => (hechas ? `${texto} ${PENDIENTE_EN_REMEDY}` : texto);

export const avisoDelTraspaso = (resultados, destino, aUnEquipo) => {
  const fallos = resultados.filter((r) => r.error);
  const hechas = resultados.length - fallos.length;
  if (!fallos.length) return { error: false, texto: conRemedy(hecho(hechas, destino, aUnEquipo), hechas) };
  const motivos = fallos.map((r) => `${r.id}: ${r.error}`).join('; ');
  return { error: true, texto: conRemedy(`Traspasadas ${hechas} de ${resultados.length}. No se traspasaron ${motivos}`, hechas) };
};

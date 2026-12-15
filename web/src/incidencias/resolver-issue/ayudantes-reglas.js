import { CORTA, ETIQUETA, ETIQUETAS_DE_CAMPO, EXTRACTO, FASES, MUY_CORTA, NIVELES, PASOS, PLENO, RESUMEN, SALUDOS, SIN_ANALIZAR, SUGERIDA, ULTIMO } from './constantes.js';

const conTexto = (valor) => typeof valor === 'string' && /\S/.test(valor);

export const faltaEnElPaso = (n, valores) => {
  const campo = PASOS[n - 1].field;
  return conTexto(valores[campo]) ? null : ETIQUETAS_DE_CAMPO[campo];
};

export const textoDeSugerida = (porque) => (porque ? `${SUGERIDA} · ${porque}` : SUGERIDA);

export const sigueSugerida = (guardado) => Boolean(guardado?.category) && guardado.category === guardado.suggested;

export const faltaElMotivo = (valores) => valores.category === SIN_ANALIZAR && !conTexto(valores.unanalyzed);

export const pasoDondeSeguir = (comprobado, guardado) => {
  if (!guardado) return 1;
  const paso = Math.min(guardado.step, ULTIMO - 1);
  const valores = { ...guardado, note: conTexto(guardado.note) ? guardado.note : comprobado.resolution?.text };
  return PASOS.find(({ n }) => n === paso || faltaEnElPaso(n, valores)).n;
};

export const corta = (cuando) => `${cuando.slice(8, 10)}/${cuando.slice(5, 7)} ${cuando.slice(11, 16)}`;

const dos = (n) => String(n).padStart(2, '0');

export const localCorta = (iso) => {
  const fecha = new Date(iso);
  return `${dos(fecha.getDate())}/${dos(fecha.getMonth() + 1)} ${dos(fecha.getHours())}:${dos(fecha.getMinutes())}`;
};

export const pesoDe = (bytes) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1).replaceAll('.', ',')} MB`);

export const etiquetaDeImagen = (n) => `[imagen${n}]`;

export const imagenesDelTexto = (imagenes, texto) => imagenes.filter((imagen) => texto.includes(etiquetaDeImagen(imagen.n)));

export const sinImagen = (texto, n) => texto.split(etiquetaDeImagen(n)).join('').replaceAll(/ +/g, ' ').replaceAll(/ +\n/g, '\n').replace(/ +$/, '');

const nivelDe = (largo, pleno) => {
  if (largo < pleno * MUY_CORTA) return 'low';
  if (largo < pleno * CORTA) return 'mid';
  return largo < pleno ? 'good' : 'ok';
};

export const calidadDe = (texto, pleno) => {
  const largo = texto.replaceAll(ETIQUETA, '').trim().length;
  const level = nivelDe(largo, pleno);
  return { pct: Math.min(100, Math.round(largo / pleno * 100)), label: largo ? NIVELES[level] : 'Sin escribir', level };
};

export const esBreve = (n, valores) => {
  const campo = PASOS[n - 1].field;
  return campo in PLENO && calidadDe(valores[campo], PLENO[campo]).level === 'low';
};

export const dejaElInforme = (antes, n) => antes === ULTIMO && n !== ULTIMO;

const llano = (texto) => texto.normalize('NFD').replaceAll(/[̀-ͯ]/g, '').toLowerCase().trim();

export const etiquetaDeCategoria = (categorias, id) => categorias.find((categoria) => categoria.id === id)?.label ?? '';

export const categoriasQueCasan = (categorias, busca) => categorias.filter((categoria) => llano(categoria.label).includes(llano(busca))).map((categoria) => categoria.id);

export const fasesPara = (conFicheros) => FASES.filter((fase) => !fase.ifFiles || conFicheros);

const extracto = (texto) => {
  const limpio = texto.replaceAll(ETIQUETA, '').replaceAll(/\s+/g, ' ').trim();
  return limpio.length > EXTRACTO ? `${limpio.slice(0, EXTRACTO - 1).trimEnd()}…` : limpio;
};

export const resumenDe = (valores) => RESUMEN.map(([campo, n, titulo]) => {
  const { label, level } = calidadDe(valores[campo], PLENO[campo]);
  return { n, titulo, extracto: extracto(valores[campo]), label, level, imagenes: [...valores[campo].matchAll(ETIQUETA)].length };
});

export const saludo = (idioma, hora) => SALUDOS[idioma].find(([hasta]) => hora < hasta)[1];

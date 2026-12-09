import { significadoDe } from '../compartido/ayudantes-categorizacion.js';
import { CATEGORIAS_OPERACIONALES } from '../compartido/constantes-categorizacion.js';
import { BUG_DEL_SISTEMA, BUG_PUESTO, BUG_SIN_ESCALAR, CAMPO, GRUPOS, OTRAS, SIN_TIPO, TIPOS_DE_TICKET } from './constantes.js';

// Las mismas reglas que el bridge (server/incidencias/compartido/ayudantes-categorizacion.js), que lo vuelve a
// comprobar todo al guardar: cada nivel ofrece lo que cuadra con los anteriores y es obligatorio cubrir todo nivel que
// tenga opciones.

// Las opciones del nivel k con lo elegido en los anteriores, sin repetir ni vacías, por orden
export const opcionesDelNivel = (filas, elegido, k) => [...new Set(filas
  .filter((fila) => elegido.slice(0, k).every((valor, i) => fila[i] === valor))
  .map((fila) => fila[k])
  .filter(Boolean))].sort((a, b) => a.localeCompare(b));

// Los niveles que faltan o no valen → [k]: desde el primero que falla, también los de debajo que tengan opciones
export const nivelesQueFaltan = (filas, elegido) => {
  let casan = filas;
  let bien = true;
  return elegido.flatMap((valor, k) => {
    const opciones = new Set(casan.map((fila) => fila[k]).filter(Boolean));
    if (!bien) return opciones.size ? [k] : [];
    if (opciones.size ? !opciones.has(valor) : valor !== '') {
      bien = false;
      return [k];
    }
    casan = casan.filter((fila) => fila[k] === valor);
    return [];
  });
};

// Lo que falta de todo, con su nombre («Producto · Nivel 2», «Categoría operacional»)
export const loQueFalta = (catalogo, valores) => GRUPOS.flatMap((grupo) => nivelesQueFaltan(catalogo[grupo.clave], valores[grupo.clave])
  .map((k) => (grupo.clave === 'product' ? `Producto · ${grupo.niveles[k]}` : 'Categoría operacional')));

// lo que se dice de BUG DEL SISTEMA bajo la operacional: ya puesta por SIA (datos.bug), que no se cambia; elegida sin
// estar escalada, que hay que elegir otra; si no, nada
export const pistaDelBug = (datos, valor) => {
  if (datos.bug) return BUG_PUESTO;
  return valor === BUG_DEL_SISTEMA ? BUG_SIN_ESCALAR : '';
};

export const tipoDeTicket = (tipo) => TIPOS_DE_TICKET[tipo] ?? (tipo || SIN_TIPO);

// Elegir valor en el nivel k: los de debajo se vacían y el que solo tiene una opción se elige solo
export const elegir = (filas, elegido, k, valor) => {
  const despues = elegido.map((antes, i) => {
    if (i < k) return antes;
    return i === k ? valor : '';
  });
  for (let i = k + 1; i < despues.length; i += 1) {
    const opciones = opcionesDelNivel(filas, despues, i);
    if (opciones.length !== 1) break;
    [despues[i]] = opciones;
  }
  return despues;
};

// Lo que tiene la issue ahora → { title, product: [4], operational: [1] }
export const valoresDe = (issue, titulo) => {
  const c = issue.categorization ?? {};
  return { title: titulo, product: [...(c.product ?? ['', '', '']), c.productName ?? ''], operational: [c.operational ?? ''] };
};

// El nombre del campo de cada nivel («cat:product:2»), y de qué grupo y nivel es uno → { grupo, k } o null
export const nombreDelCampo = (grupo, k) => `cat:${grupo}:${k}`;

export const campoDe = (nombre) => {
  const encaje = String(nombre).match(CAMPO);
  return encaje ? { grupo: encaje[1], k: Number(encaje[2]) } : null;
};

// Las opciones operacionales por tipo y con lo que significa cada una; las que no se conocen, en «Otras»; las retiradas
// se ven, pero no se eligen
export const gruposOperacionales = (opciones) => {
  const grupos = [...CATEGORIAS_OPERACIONALES.map(({ tipo }) => ({ label: tipo, options: [] })), { label: OTRAS, options: [] }];
  for (const valor of opciones) {
    const significado = significadoDe(valor);
    const grupo = significado ? grupos.find(({ label }) => label === significado.tipo) : grupos.at(-1);
    grupo.options.push({ value: valor, label: valor, hint: significado?.pista, disabled: Boolean(significado?.retirada) });
  }
  return grupos.filter(({ options }) => options.length);
};

// La categorización que ya tiene, para verla mientras llega el catálogo (o si no se puede leer): sin ella (una foto de
// antes), los niveles de producto de su categoría
export const lineasFijas = (issue) => {
  const c = issue.categorization ?? { product: String(issue.category ?? '').split('›').map((nivel) => nivel.trim()), productName: '', operational: '' };
  const producto = [0, 1, 2].map((k) => c.product[k] ?? '');
  return [
    { titulo: GRUPOS[0].titulo, lineas: [...producto, c.productName].map((valor, k) => [GRUPOS[0].niveles[k], valor]) },
    { titulo: GRUPOS[1].titulo, lineas: [[GRUPOS[1].niveles[0], c.operational]] },
  ];
};

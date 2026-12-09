import { BUG_A_MANO, BUG_DEL_SISTEMA, BUG_FIJO, CATEGORIAS_DE_PETICION, ETIQUETA_N3, MAX_RESUMEN, NOMBRE_DE_PRODUCTO_SIMULADO, SEPARADOR, TIPOS_DE_PETICION } from './constantes-categorizacion.js';

export const esPeticion = (tipo) => TIPOS_DE_PETICION.has(tipo?.trim());

const claveDe = (fila) => JSON.stringify(fila);

// si las etiquetas de Remedy (el campo TAGS: «SIGLO_TIP_SOL=1;ITD») llevan una, por su nombre
const tieneEtiqueta = (etiquetas, nombre) => String(etiquetas).split(';').some((e) => e.trim().split('=')[0] === nombre);

// cada producto (sus tres niveles, sin repetir) con el nombre simulado, detrás de lo que traiga el catálogo
export const conNombreSimulado = (filas) => {
  const conocidas = new Set(filas.map(claveDe));
  const productos = new Map(filas.filter((fila) => fila[0]).map((fila) => [claveDe(fila.slice(0, 3)), fila.slice(0, 3)]));
  const simuladas = [...productos.values()].map((producto) => [...producto, NOMBRE_DE_PRODUCTO_SIMULADO]).filter((fila) => !conocidas.has(claveDe(fila)));
  return [...filas, ...simuladas];
};

// BUG DEL SISTEMA no se elige a mano: la pone SIA al escalar a un N3 o al unirla a un escalado de un N3, junto con la
// etiqueta ITD, que es la que dice que está escalada a un N3. No hay bug sin ella ni sin su ticket en el número de
// proveedor. Con los dos, ya no se cambia (bugBloqueado); sin ellos, es un error que hay que corregir: no vale como
// categoría (no está en su catálogo, así que falta) y se elige otra.
export const bugBloqueado = (issue) => issue?.categorization?.operational === BUG_DEL_SISTEMA && tieneEtiqueta(issue.tags, ETIQUETA_N3) && /\S/.test(issue.vendorTicket ?? '');

// lo elegido como categoría operacional contra eso → el rechazo, o null
export const problemaDelBug = (issue, elegida) => {
  if (bugBloqueado(issue)) return elegida === BUG_DEL_SISTEMA ? null : BUG_FIJO;
  return elegida === BUG_DEL_SISTEMA ? BUG_A_MANO : null;
};

// El catálogo de un ticket: el de producto, con el nombre simulado; el operacional, solo con las categorías de su tipo
// y, de BUG DEL SISTEMA, solo ella si ya es un bug escalado y, si no, sin ella
export const catalogoPara = (catalogo, tipo, { bug = false } = {}) => {
  const peticion = esPeticion(tipo);
  const suyas = catalogo.operational.filter((fila) => CATEGORIAS_DE_PETICION.has(fila[0]) === peticion);
  return { product: conNombreSimulado(catalogo.product), operational: suyas.filter((fila) => (fila[0] === BUG_DEL_SISTEMA) === bug) };
};

// el de una issue: el de su tipo de ticket, y si es un bug escalado
export const catalogoDeLaIssue = (catalogo, issue) => catalogoPara(catalogo, issue.serviceType, { bug: bugBloqueado(issue) });

// «base - título» → { base, title }; sin « - », todo es base
export const partirElResumen = (resumen) => {
  const texto = String(resumen ?? '').trim();
  const donde = texto.indexOf(SEPARADOR);
  return donde < 0 ? { base: texto, title: '' } : { base: texto.slice(0, donde).trim(), title: texto.slice(donde + SEPARADOR.length).trim() };
};

export const resumenCon = (base, titulo) => (titulo ? `${base}${SEPARADOR}${titulo}` : base);

// lo que cabe de título detrás de la base
export const maxDelTitulo = (base) => Math.max(0, MAX_RESUMEN - base.length - SEPARADOR.length);

// Las entradas de un catálogo de Remedy → [[nivel1, nivel2, …]], con '' en lo vacío
export const filasDelCatalogo = (entradas, campos) => entradas.map((entrada) => campos.map((campo) => String(entrada[campo] ?? '').trim()));

// Lo que falta o no vale de una categorización → [etiqueta]: cada nivel con opciones, elegido entre ellas; uno sin
// opciones, vacío. Desde el primero que falla, los de debajo se piden si alguna entrada bajo lo bien elegido los tiene:
// así se dice de una vez todo lo que falta.
export const nivelesQueFaltan = (filas, elegido, etiquetas) => {
  let casan = filas;
  let bien = true;
  return etiquetas.filter((_, k) => {
    const opciones = new Set(casan.map((fila) => fila[k]).filter(Boolean));
    if (!bien) return opciones.size > 0;
    if (opciones.size ? !opciones.has(elegido[k]) : elegido[k] !== '') {
      bien = false;
      return true;
    }
    casan = casan.filter((fila) => fila[k] === elegido[k]);
    return false;
  });
};

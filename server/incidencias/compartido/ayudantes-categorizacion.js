import { CATEGORIAS_DE_PETICION, MAX_RESUMEN, NOMBRE_DE_PRODUCTO_SIMULADO, SEPARADOR, TIPOS_DE_PETICION } from './constantes-categorizacion.js';

export const esPeticion = (tipo) => TIPOS_DE_PETICION.has(String(tipo ?? '').trim());

const claveDe = (fila) => JSON.stringify(fila);

// cada producto (sus tres niveles, sin repetir) con el nombre simulado, detrás de lo que traiga el catálogo
export const conNombreSimulado = (filas) => {
  const conocidas = new Set(filas.map(claveDe));
  const productos = new Map(filas.filter((fila) => fila[0]).map((fila) => [claveDe(fila.slice(0, 3)), fila.slice(0, 3)]));
  const simuladas = [...productos.values()].map((producto) => [...producto, NOMBRE_DE_PRODUCTO_SIMULADO]).filter((fila) => !conocidas.has(claveDe(fila)));
  return [...filas, ...simuladas];
};

// El catálogo de un ticket: el de producto, con el nombre simulado; el operacional, solo con las categorías de su tipo
export const catalogoPara = (catalogo, tipo) => {
  const peticion = esPeticion(tipo);
  return { product: conNombreSimulado(catalogo.product), operational: catalogo.operational.filter((fila) => CATEGORIAS_DE_PETICION.has(fila[0]) === peticion) };
};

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

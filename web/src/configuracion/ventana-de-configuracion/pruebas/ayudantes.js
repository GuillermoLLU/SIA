import { conDom, vaciarColas } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { montarLaVentanaDeConfiguracion } from '../ventana-de-configuracion.js';
import { HTML } from './constantes.js';

export const pieza = (marca) => document.querySelector(conMarca(marca));

export const montar = (t, respuesta, movimiento = 'reduce') => {
  conDom(t, HTML, { movimiento });
  const pasos = [];
  const api = async () => { if (respuesta instanceof Error) throw respuesta; return respuesta; };
  const ventana = montarLaVentanaDeConfiguracion({ api });
  ventana.onOpen(() => pasos.push('abre'));
  ventana.onPane((seccion) => pasos.push(`entra en ${seccion}`));
  return { ventana, pasos };
};

export const abrir = async (marca = 'boton-de-configuracion') => {
  pieza(marca).click();
  await vaciarColas();
};

export const estado = () => ({
  abierta: !pieza('ventana-de-configuracion').hidden, titulo: pieza('titulo-de-configuracion').textContent, flecha: !pieza('volver-en-configuracion').hidden,
  inicio: !pieza('inicio-de-configuracion').hidden, secciones: ['conexiones', 'equipo'].filter((s) => !pieza(s).hidden), cuerpo: [...pieza('cuerpo-de-configuracion').classList].sort(), version: pieza('version-de-sia').textContent,
});

export const pulsarFuera = (detalle) => pieza('ventana-de-configuracion').dispatchEvent(new window.MouseEvent('mousedown', { detail: detalle, bubbles: true }));

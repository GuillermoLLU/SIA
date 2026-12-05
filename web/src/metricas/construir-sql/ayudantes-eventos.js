import { DIA } from '../compartido/constantes-tiempo.js';
import { diaDe } from './ayudantes-fechas.js';
import { panelDelPeriodo } from './ayudantes-panel.js';
import { pickDay, pickMonth, shiftYear, sideDay, wholeMonth } from './ayudantes-periodo.js';

const seguir = (panel) => {
  panel.shown = { from: panel.modelo.monthAt(sideDay(panel.modelo, 'from')), to: panel.modelo.monthAt(sideDay(panel.modelo, 'to')) };
};

const pintar = (panel) => {
  panel.el.innerHTML = panelDelPeriodo(panel.modelo, panel.shown);
};

const elegir = (panel, rango) => {
  panel.modelo.setPeriod(...rango);
  seguir(panel);
  pintar(panel);
  panel.alCambiar();
};

const ladoYNumero = (texto) => {
  const [lado, n] = texto.split(':');
  return [lado, Number(n)];
};

const rangoDelMes = (modelo, lado, mes, clics) => (clics >= 2 ? wholeMonth(modelo, mes) : pickMonth(modelo, lado, mes));

const alCambiarDeAno = (panel, evento) => {
  const boton = evento.target.closest('[data-year]');
  if (!boton) return;
  const [lado, paso] = ladoYNumero(boton.dataset.year);
  panel.shown[lado] = shiftYear(panel.modelo, panel.shown[lado], paso);
  pintar(panel);
};

const alElegirMes = (panel, evento) => {
  const boton = evento.target.closest('[data-pick-month]');
  if (!boton) return;
  const [lado, mes] = ladoYNumero(boton.dataset.pickMonth);
  elegir(panel, rangoDelMes(panel.modelo, lado, mes, evento.detail));
};

const alElegirDia = (panel, evento) => {
  const boton = evento.target.closest('[data-pick-day]');
  if (!boton) return;
  const [lado, dia] = ladoYNumero(boton.dataset.pickDay);
  elegir(panel, pickDay(panel.modelo, lado, dia));
};

export const montarElPanel = (el, modelo, alCambiar) => {
  const panel = { el, modelo, alCambiar, shown: { from: 0, to: 0 } };
  el.addEventListener('click', (evento) => alCambiarDeAno(panel, evento));
  el.addEventListener('click', (evento) => alElegirMes(panel, evento));
  el.addEventListener('click', (evento) => alElegirDia(panel, evento));
  seguir(panel);
  pintar(panel);
  return () => ({ desde: diaDe(modelo.S.d0, modelo.BASE), hasta: diaDe(modelo.S.d1 - DIA, modelo.BASE) });
};

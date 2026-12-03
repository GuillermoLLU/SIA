import './gestionar-reglas.css';
import { sinRepetir } from '../../ui/sin-repetir.js';
import { borrar, guardar, irA, irANueva } from './ayudantes-acciones.js';
import { alArrastrar, alPasarPorEncima, alSoltar, alTerminarDeArrastrar } from './ayudantes-arrastre.js';
import { alEscribirElNombre, alPulsarUnaFicha, alPulsarUnBoton, alTeclear } from './ayudantes-clics.js';
import { elegir, mostrar } from './ayudantes-pantalla.js';
import { REGLA_NUEVA } from './constantes.js';

export const montarGestionDeReglas = (host, { api, dialogos, avisar, alCambiar }) => {
  const p = { host, api, dialogos, avisar, alCambiar, catalogo: [], reglas: [], actual: null, borrador: { ...REGLA_NUEVA }, error: null, ocupado: false, arrastrando: null };
  const acciones = {
    rule: (boton) => irA(p, boton.dataset.rule),
    new: () => irANueva(p),
    discard: () => elegir(p, p.actual),
    save: sinRepetir(() => guardar(p)),
    delete: sinRepetir(() => borrar(p)),
  };
  host.addEventListener('click', (evento) => alPulsarUnaFicha(p, evento));
  host.addEventListener('click', (evento) => alPulsarUnBoton(acciones, evento));
  host.addEventListener('keydown', (evento) => alTeclear(p, evento));
  host.addEventListener('input', (evento) => alEscribirElNombre(p, evento));
  host.addEventListener('dragstart', (evento) => alArrastrar(p, evento));
  host.addEventListener('dragend', () => alTerminarDeArrastrar(p));
  host.addEventListener('dragover', (evento) => alPasarPorEncima(p, evento));
  host.addEventListener('drop', (evento) => alSoltar(p, evento));
  return { mostrar: () => mostrar(p) };
};

import { NO_ES_CSV } from './constantes.js';
import { esCsv } from './ayudantes-reglas.js';
import { subir } from './ayudantes-subida.js';

const piezasDe = (fondo) => ({
  zona: fondo.querySelector('[data-drop]'),
  entrada: fondo.querySelector('[data-file]'),
  titulo: fondo.querySelector('[data-drop-title]'),
  cargar: fondo.querySelector('[data-go]'),
  error: fondo.querySelector('[data-err]'),
});

const rechazar = (ventana) => {
  ventana.piezas.cargar.disabled = true;
  ventana.piezas.error.textContent = NO_ES_CSV;
  ventana.piezas.error.hidden = false;
};

const aceptar = (ventana, fichero) => {
  ventana.fichero = fichero;
  ventana.piezas.cargar.disabled = false;
  ventana.piezas.titulo.textContent = fichero.name;
};

const elegir = (ventana, fichero) => {
  ventana.piezas.error.hidden = true;
  if (!fichero) return;
  if (esCsv(fichero.name)) aceptar(ventana, fichero);
  else rechazar(ventana);
};

const alTeclear = (evento, entrada) => {
  if (evento.key !== 'Enter' && evento.key !== ' ') return;
  evento.preventDefault();
  entrada.click();
};

const alArrastrar = (evento, zona) => {
  evento.preventDefault();
  zona.classList.add('mt-drop-on');
};

const alSoltar = (evento, ventana) => {
  evento.preventDefault();
  ventana.piezas.zona.classList.remove('mt-drop-on');
  elegir(ventana, evento.dataTransfer.files[0]);
};

const alCargar = (ventana) => {
  ventana.cerrar();
  subir(ventana.dependencias, ventana.fichero);
};

export const prepararElFichero = (fondo, cerrar, dependencias) => {
  const ventana = { piezas: piezasDe(fondo), fichero: null, cerrar, dependencias };
  const { zona, entrada, cargar } = ventana.piezas;
  entrada.addEventListener('change', () => elegir(ventana, entrada.files[0]));
  zona.addEventListener('keydown', (evento) => alTeclear(evento, entrada));
  zona.addEventListener('dragover', (evento) => alArrastrar(evento, zona));
  zona.addEventListener('dragleave', () => zona.classList.remove('mt-drop-on'));
  zona.addEventListener('drop', (evento) => alSoltar(evento, ventana));
  cargar.addEventListener('click', () => alCargar(ventana));
};

import '../compartido/aparecer.css';
import '../compartido/ventana.css';
import './resolver-issue.css';
import { alAcabarDeArrastrar, alEmpezarAArrastrar, alPasarUnaFicha, alSalirConUnaFicha, alSoltarUnaFicha, prepararArrastre } from './ayudantes-arrastre.js';
import { abrir, alPedirAyuda, cerrar, soltar } from './ayudantes-abrir.js';
import { alBuscarCategoria, alElegirCategoria, alPulsarLaLista, alSalirDeLaBusqueda } from './ayudantes-categoria.js';
import { alEnviar } from './ayudantes-enviar.js';
import { alElegirFicheros, alEnfocar, alEscribir, alPasarFicheros, alPegar, alPulsarEnElFormulario, alSalirConFicheros, alSoltarFicheros, ignorarSoltar } from './ayudantes-eventos.js';
import { quitarExtra, quitarLaImagen } from './ayudantes-imagenes.js';
import { descargarPdf, generar, restaurarInforme } from './ayudantes-informe.js';
import { restaurarNota } from './ayudantes-nota.js';
import { moverA, saltarA, siguiente } from './ayudantes-pasos.js';

export const crearResolver = (raiz, { api, dialogos, avisar, alResolver }) => {
  const r = { raiz, api, dialogos, avisar, alResolver, abierta: null, categorias: [], imagenes: [], extras: [], alEscape: null, autoguardado: null, guardando: Promise.resolve(), ultimoCampo: null, generando: null, informeOriginal: '', ficha: null };
  const acciones = [
    ['[data-step-next]', (f) => siguiente(r, f)],
    ['[data-step-mark], [data-go]', (f, el) => saltarA(r, f, Number(el.dataset.stepMark ?? el.dataset.go))],
    ['[data-step-back]', (f) => moverA(r, f, Number(f.dataset.step) - 1)],
    ['[data-restore-note]', (f) => restaurarNota(f)],
    ['[data-generate]', (f) => generar(r, f)],
    ['[data-pdf]', (f) => descargarPdf(r, f)],
    ['[data-rep-restore]', (f) => restaurarInforme(r, f)],
    ['[data-extra-drop]', (f, el) => quitarExtra(r, f, Number(el.dataset.extraDrop))],
    ['[data-img-drop]', (f, el) => quitarLaImagen(r, f, Number(el.dataset.imgDrop))],
  ];
  const ignorar = (evento) => ignorarSoltar(r, evento);
  prepararArrastre(r);
  raiz.addEventListener('click', alPulsarLaLista, true);
  raiz.addEventListener('click', (evento) => alPedirAyuda(r, evento));
  raiz.addEventListener('click', (evento) => alPulsarEnElFormulario(acciones, evento));
  raiz.addEventListener('submit', (evento) => alEnviar(r, evento));
  raiz.addEventListener('input', (evento) => alEscribir(r, evento), true);
  raiz.addEventListener('input', (evento) => alBuscarCategoria(r, evento), true);
  raiz.addEventListener('input', (evento) => alElegirCategoria(r, evento), true);
  raiz.addEventListener('focusin', (evento) => alEnfocar(r, evento));
  raiz.addEventListener('focusout', (evento) => alSalirDeLaBusqueda(r, evento));
  raiz.addEventListener('change', (evento) => alElegirFicheros(r, evento));
  raiz.addEventListener('paste', (evento) => alPegar(r, evento));
  raiz.addEventListener('dragstart', (evento) => alEmpezarAArrastrar(r, evento));
  raiz.addEventListener('dragend', (evento) => alAcabarDeArrastrar(r, evento));
  raiz.addEventListener('dragover', (evento) => alPasarUnaFicha(r, evento));
  raiz.addEventListener('dragover', alPasarFicheros);
  raiz.addEventListener('dragleave', (evento) => alSalirConUnaFicha(r, evento));
  raiz.addEventListener('dragleave', alSalirConFicheros);
  raiz.addEventListener('drop', (evento) => alSoltarUnaFicha(r, evento));
  raiz.addEventListener('drop', (evento) => alSoltarFicheros(r, evento));
  document.addEventListener('dragover', ignorar);
  document.addEventListener('drop', ignorar);
  return {
    abrir: (id, enlace, alCerrar) => abrir(r, id, enlace, alCerrar),
    cerrar: () => cerrar(r),
    soltar: () => soltar(r, ignorar),
  };
};

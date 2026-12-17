import '../compartido/aparecer.css';
import '../compartido/ventana.css';
import './escalar-issue.css';
import { abrir, alPedirAyuda, cerrar } from './ayudantes-abrir.js';
import { alAcabarDeArrastrar, alEmpezarAArrastrar, alPasarUnaFicha, alSalirConUnaFicha, alSoltarUnaFicha, prepararArrastre } from './ayudantes-arrastre.js';
import { ayudaDelDestino, ayudaParaElegir, verDetalle } from './ayudantes-ayuda.js';
import { alEscribir, restaurarMotivo } from './ayudantes-cambios.js';
import { copiar } from './ayudantes-copiar.js';
import { cerrarDetalle } from './ayudantes-detalle.js';
import { alEnviar, terminar } from './ayudantes-enviar.js';
import { abrirPorFuera, alEscribirPorFuera, alPulsarIntroPorFuera, cerrarPorFuera, registrarPorFuera } from './ayudantes-fuera.js';
import { alElegirFicheros, alPasarFicheros, alPegar, alPulsarEnElFormulario, alSalirConFicheros, alSoltarFicheros, alSoltarUnaCoincidencia } from './ayudantes-eventos.js';
import { quitarFichero } from './ayudantes-ficheros.js';
import { atras, saltarA, siguiente } from './ayudantes-pasos.js';
import { DESTINOS, TICKETS_ABIERTOS } from './constantes-catalogo.js';

export const crearEscalador = (raiz, { api, dialogos, avisar, alEscalar }) => {
  const e = { raiz, api, dialogos, avisar, alEscalar, destinos: DESTINOS, abiertos: TICKETS_ABIERTOS, abierta: null, issue: null, comprobado: null, encontrados: [], alEscape: null, alCerrarse: null, alCerrar: null, temporizador: null, hecho: null, ficheros: [], ultimaImagen: 0, vez: 0, autoguardado: null, guardando: Promise.resolve(), alEscapeDelDetalle: null, temporizadorDelDetalle: null, alEscapeDePorFuera: null, ficha: null };
  const acciones = [
    ['[data-esc-help]', () => ayudaParaElegir(e)],
    ['[data-ticket-detail]', (f, boton, evento) => verDetalle(e, f, boton, evento)],
    ['[data-detail-back]', (f) => cerrarDetalle(e, f)],
    ['[data-dest-help]', (f, boton, evento) => ayudaDelDestino(e, boton, evento)],
    ['[data-esc-close]', (f) => terminar(e, f)],
    ['[data-copy]', (f, boton) => copiar(e, boton)],
    ['[data-file-drop]', (f, boton) => quitarFichero(e, f, Number(boton.dataset.fileDrop))],
    ['[data-step-next]', (f) => siguiente(e, f)],
    ['[data-step-mark]', (f, marca) => saltarA(e, f, Number(marca.dataset.stepMark))],
    ['[data-step-back]', (f) => atras(e, f)],
    ['[data-restore-note]', (f) => restaurarMotivo(f)],
    ['[data-marca="abrir-escalado-por-fuera"]', (f) => abrirPorFuera(e, f)],
    ['[data-marca="volver-del-escalado-por-fuera"]', (f) => cerrarPorFuera(e, f)],
    ['[data-marca="registrar-el-escalado-por-fuera"]', (f) => registrarPorFuera(e, f)],
  ];
  prepararArrastre(e);
  raiz.addEventListener('click', (evento) => alPedirAyuda(e, evento));
  raiz.addEventListener('click', (evento) => alPulsarEnElFormulario(acciones, evento));
  raiz.addEventListener('click', alSoltarUnaCoincidencia);
  raiz.addEventListener('submit', (evento) => alEnviar(e, evento));
  raiz.addEventListener('input', (evento) => alEscribir(e, evento));
  raiz.addEventListener('input', alEscribirPorFuera);
  raiz.addEventListener('keydown', (evento) => alPulsarIntroPorFuera(e, evento));
  raiz.addEventListener('paste', (evento) => alPegar(e, evento));
  raiz.addEventListener('change', (evento) => alElegirFicheros(e, evento));
  raiz.addEventListener('dragstart', (evento) => alEmpezarAArrastrar(e, evento));
  raiz.addEventListener('dragend', (evento) => alAcabarDeArrastrar(e, evento));
  raiz.addEventListener('dragover', alPasarFicheros);
  raiz.addEventListener('dragover', (evento) => alPasarUnaFicha(e, evento));
  raiz.addEventListener('dragleave', alSalirConFicheros);
  raiz.addEventListener('dragleave', (evento) => alSalirConUnaFicha(e, evento));
  raiz.addEventListener('drop', (evento) => alSoltarFicheros(e, evento));
  raiz.addEventListener('drop', (evento) => alSoltarUnaFicha(e, evento));
  return {
    abrir: (issue, enlace, alCerrar) => abrir(e, issue, enlace, alCerrar),
    cerrar: () => cerrar(e),
  };
};

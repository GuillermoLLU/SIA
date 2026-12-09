import { test } from 'node:test';
import assert from 'node:assert/strict';
import { atendidoDelBacklog, entradasDeCadaDia } from '../ayudantes-flujo.js';
import { anchosDeLasBarras, matrizDe, pintar } from './ayudantes.js';
import { ATENDIDA_ANTES, ATENDIDA_DE_TRES_FORMAS_AL_ENTRAR, ATENDIDA_DOS_VECES_EL_MISMO_DIA, DIA_A_DIA, DOS_PERSONAS_EN_LA_EMPRESA, EMPRESAS, FOTO_LEJANA, HASTA_LA_FOTO, MAS_TIPOS, PERSONA_Y_EMPRESA, SIN_DIAS_DE_CAMBIO, SIN_ENTRADAS, TRESCIENTOS_DIAS, UN_DIA } from './constantes.js';
import * as S from './constantes-salidas.js';

test('Entrantes de un lado: las cifras, lo que entra frente a lo atendido, mes a mes con lo de después del periodo y qué entra cada mes', () => {
  assert.equal(pintar(), S.SALIDA_DE_UN_LADO);
});

test('comparando empresas: cada dato en dos columnas, en relación a lo que entra, y qué recibe cada una, sin tarjetas', () => {
  assert.equal(pintar({ lados: EMPRESAS }), S.SALIDA_EMPRESAS);
});

test('una persona frente a su empresa: el volumen por persona y la media del equipo', () => {
  assert.equal(pintar({ lados: PERSONA_Y_EMPRESA, porPersona: true }), S.SALIDA_POR_PERSONA);
});

test('un periodo de días: día a día, también comparando, y sin días en el periodo cuenta uno', () => {
  assert.deepEqual([pintar({ periodo: DIA_A_DIA, dias: 0 }), pintar({ lados: EMPRESAS, periodo: DIA_A_DIA })], [S.SALIDA_DIA_A_DIA, S.SALIDA_DIA_A_DIA_EMPRESAS]);
});

test('frente a todo lo atendido: lo del backlog encima; con el foco en una serie, las demás apagadas y fuera de las cifras', () => {
  assert.deepEqual([pintar({}, { evo: 'flowAll' }), pintar({}, { evo: 'flowAll', flowFocus: ['res'] }), pintar({ lados: EMPRESAS }, { evo: 'flowAll', flowFocus: ['bkl'] })], [S.SALIDA_TODO_LO_ATENDIDO, S.SALIDA_CON_EL_BACKLOG, S.SALIDA_SIN_EL_BACKLOG]);
});

test('el tramo de después del periodo: solo si el periodo acaba antes de la foto o justo en ella', () => {
  assert.deepEqual([pintar({ foto: HASTA_LA_FOTO - 1 }), pintar({ foto: HASTA_LA_FOTO })], [S.SALIDA_HASTA_LA_FOTO, S.SALIDA_JUSTO_EN_LA_FOTO]);
});

test('sin filas: las cifras sin dato', () => {
  assert.equal(pintar({ filas: [] }), S.SALIDA_SIN_FILAS);
});

test('sin los días en que pasaron a Resuelta, a proveedor o a cliente: nada atendido el día que entró', () => {
  assert.equal(pintar({ columnas: SIN_DIAS_DE_CAMBIO }), S.SALIDA_SIN_DIAS_DE_CAMBIO);
});

test('un periodo en el que no entra nada: lo atendido el día que entró, sin porcentaje', () => {
  assert.equal(pintar({ periodo: SIN_ENTRADAS }), S.SALIDA_SIN_ENTRADAS);
});

test('al límite: un periodo de un día; por persona, lo recibido redondeado; y con más tipos de servicio y de operación de los que caben, el resto', () => {
  assert.deepEqual([pintar({ periodo: UN_DIA }), pintar({ lados: PERSONA_Y_EMPRESA, porPersona: true, personas: DOS_PERSONAS_EN_LA_EMPRESA }), matrizDe(pintar({ columnas: MAS_TIPOS }))],
    [S.SALIDA_UN_DIA, S.SALIDA_DOS_PERSONAS_EN_LA_EMPRESA, S.MATRIZ_CON_MAS_TIPOS]);
});

test('con muchos días, cada barra mide al menos un punto', () => {
  assert.deepEqual(anchosDeLasBarras(pintar({ periodo: TRESCIENTOS_DIAS, foto: FOTO_LEJANA })), ['1.0']);
});

test('lo que entra cada día y lo atendido del backlog, cada uno por su lado: lo atendido antes del periodo de algo que entró antes no cuenta, y del backlog solo los tipos que se piden', () => {
  assert.deepEqual([entradasDeCadaDia(ATENDIDA_ANTES, [0, 1], 5 * 1440, 3), atendidoDelBacklog(ATENDIDA_ANTES, [0, 1, 2], 5 * 1440, 3, ['res', 'ven', 'cli']), atendidoDelBacklog(ATENDIDA_ANTES, [0, 1, 2], 5 * 1440, 3, ['ven'])],
    [{ inc: [1, 0, 0], res: [0, 0, 0], ven: [0, 0, 0], cli: [0, 0, 0] }, [0, 0, 2], [0, 0, 0]]);
});

test('lo atendido del backlog cuenta una vez por incidencia y día, aunque ese día pasara por varios estados; y sin filas, cada día a cero', () => {
  assert.deepEqual([atendidoDelBacklog(ATENDIDA_DOS_VECES_EL_MISMO_DIA, [0], 0, 3, ['res', 'ven', 'cli']), atendidoDelBacklog(ATENDIDA_ANTES, [], 5 * 1440, 3, ['res', 'ven', 'cli']), entradasDeCadaDia(ATENDIDA_ANTES, [], 5 * 1440, 3)],
    [[0, 0, 1], [0, 0, 0], { inc: [0, 0, 0], res: [0, 0, 0], ven: [0, 0, 0], cli: [0, 0, 0] }]);
});

test('lo atendido el día que entra cuenta una vez, en lo más avanzado: resuelta, luego proveedor, luego cliente', () => {
  assert.deepEqual(entradasDeCadaDia(ATENDIDA_DE_TRES_FORMAS_AL_ENTRAR, [0, 1, 2], 0, 3), { inc: [1, 1, 1], res: [1, 0, 0], ven: [0, 1, 0], cli: [0, 0, 1] });
});

import { parte } from '../compartido/ayudantes-parte.js';

export const parteDeCadaLado = (T, cumple) => T.map((l) => ({ n: l.length, v: parte(l, cumple) }));

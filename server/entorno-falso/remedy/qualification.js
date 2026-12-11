// La «qualification» de AR System, el parámetro q de la API REST de Remedy:
// 'Campo' op "valor", unidas con AND, OR y NOT y con paréntesis. Solo lo que
// usa SIA: = != < > <= >= y LIKE (% como comodín); $NULL$ es el campo vacío.
// Los campos de selección (enums: Status) se ordenan por su posición, como en
// Remedy: 'Status' < "Resolved" son las abiertas. Dominio puro.
import { remedyError } from './errors.js';

const TOKEN = /\s*(?:'((?:[^']|'')*)'|"((?:[^"]|"")*)"|(<=|>=|!=|=|<|>|\(|\))|([A-Za-z$][\w$]*)|(-?\d+(?:\.\d+)?))/y;
const WORDS = new Set(['AND', 'OR', 'NOT', 'LIKE']);

const bad = (q) => remedyError('BAD_VALUE', `q: ${q}`);

const tokenize = (q) => {
  const out = [];
  TOKEN.lastIndex = 0;
  while (q.slice(TOKEN.lastIndex).trim()) {
    const m = TOKEN.exec(q);
    if (!m) throw bad(q);
    const [, field, text, sign, word, number] = m;
    if (field !== undefined) out.push({ field: field.replace(/''/g, "'") });
    else if (text !== undefined) out.push({ value: text.replace(/""/g, '"') });
    else if (sign) out.push({ op: sign });
    else if (word === '$NULL$') out.push({ value: null });
    else if (word) {
      if (!WORDS.has(word.toUpperCase())) throw bad(q);
      out.push({ op: word.toUpperCase() });
    } else out.push({ value: Number(number) });
  }
  return out;
};

const blank = (x) => (x === '' || x === undefined ? null : x);
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// a frente a b por el orden del campo (rank): -1, 0, 1, o NaN si alguno está vacío
export const compare = (a, b, rank = (x) => x) => {
  if (blank(a) === null || blank(b) === null) return NaN;
  const [x, y] = [rank(a), rank(b)];
  return x < y ? -1 : x > y ? 1 : 0;
};
const rankOf = (enums, field) => (enums[field] ? (x) => enums[field].indexOf(x) : (x) => x);

const OPS = {
  '=': (a, b) => blank(a) === b || (typeof b === 'number' && Number(a) === b),
  '!=': (a, b) => !OPS['='](a, b),
  '<': (a, b, rank) => compare(a, b, rank) < 0,
  '>': (a, b, rank) => compare(a, b, rank) > 0,
  '<=': (a, b, rank) => compare(a, b, rank) <= 0,
  '>=': (a, b, rank) => compare(a, b, rank) >= 0,
  LIKE: (a, b) => blank(a) !== null && new RegExp(`^${String(b).split('%').map(escape).join('.*')}$`, 'is').test(a),
};

// q → (valores de una entrada) → si cumple
export const compile = (q, enums = {}) => {
  const t = tokenize(q);
  let i = 0;
  const at = (op) => t[i]?.op === op;
  const or = () => {
    let f = and();
    while (at('OR')) { i++; const [a, b] = [f, and()]; f = (r) => a(r) || b(r); }
    return f;
  };
  const and = () => {
    let f = not();
    while (at('AND')) { i++; const [a, b] = [f, not()]; f = (r) => a(r) && b(r); }
    return f;
  };
  const not = () => {
    if (at('NOT')) { i++; const f = not(); return (r) => !f(r); }
    if (at('(')) {
      i++;
      const f = or();
      if (!at(')')) throw bad(q);
      i++;
      return f;
    }
    return condition();
  };
  const condition = () => {
    const [{ field } = {}, { op } = {}, value] = t.slice(i, i + 3);
    if (field === undefined || !OPS[op] || !value || !('value' in value)) throw bad(q);
    i += 3;
    const rank = rankOf(enums, field);
    return (r) => OPS[op](r[field], value.value, rank);
  };
  const f = or();
  if (i !== t.length) throw bad(q);
  return f;
};

// Si q es solo 'Campo' = "a" OR 'Campo' = "b" OR … (un mismo campo, valores de texto; lo que pide SIA por lotes de
// incidencias) → { field, values: Set }, para buscarlo sin evaluar cada condición en cada fila; si no, null.
export const equalsAny = (q) => {
  let t;
  try { t = tokenize(q); } catch { return null; }
  if (t.length % 4 !== 3) return null;
  const field = t[0].field;
  const values = new Set();
  for (let i = 0; i < t.length; i += 4) {
    const [f, op, v, join] = t.slice(i, i + 4);
    if (f.field !== field || op.op !== '=' || typeof v.value !== 'string' || (join && join.op !== 'OR')) return null;
    values.add(v.value);
  }
  return field === undefined ? null : { field, values };
};

// sort de la API («Campo.asc,Otro.desc») → comparador de entradas
export const sorter = (sort, enums = {}) => {
  const keys = sort.split(',').map((s) => s.trim()).filter(Boolean).map((s) => {
    const m = s.match(/^(.*)\.(asc|desc)$/i);
    return { field: m ? m[1] : s, dir: m && m[2].toLowerCase() === 'desc' ? -1 : 1 };
  });
  return (a, b) => {
    for (const { field, dir } of keys) {
      const c = compare(a[field], b[field], rankOf(enums, field));
      if (c) return c * dir;
      if (Number.isNaN(c) && blank(a[field]) !== blank(b[field])) return blank(a[field]) === null ? dir : -dir;
    }
    return 0;
  };
};

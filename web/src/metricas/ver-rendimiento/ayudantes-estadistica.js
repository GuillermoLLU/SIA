export const suma = (v) => v.reduce((a, b) => a + b, 0);

export const media = (v) => (v.length ? suma(v) / v.length : null);

export const mediana = (v) => {
  if (!v.length) return null;
  const s = [...v].sort((a, b) => a - b), h = s.length >> 1;
  return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2;
};

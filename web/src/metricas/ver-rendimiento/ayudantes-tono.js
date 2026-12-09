export const quienVaMejor = (a, b, mejor) => {
  if (!mejor || a == null || b == null || a === b) return ['', ''];
  return (mejor === 'high' ? a > b : a < b) ? ['good', 'bad'] : ['bad', 'good'];
};

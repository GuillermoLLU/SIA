export const fallo = (mensaje) => {
  console.error(`✗ ${mensaje}`);
  process.exitCode = 1;
};

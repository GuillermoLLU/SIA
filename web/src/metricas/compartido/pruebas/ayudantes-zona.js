export const enZona = (zona, hacer) => {
  const antes = process.env.TZ;
  process.env.TZ = zona;
  try {
    return hacer();
  } finally {
    if (antes === undefined) delete process.env.TZ;
    else process.env.TZ = antes;
  }
};

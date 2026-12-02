const conTope = (cupo) => Boolean(cupo) && !cupo.isUnlimitedEntitlement && cupo.entitlementRequests > 0;

const enPorcentaje = (valor) => Math.max(0, Math.min(100, Math.round(valor)));

export const cupoDe = (cupos, ahora) => {
  const cupo = [cupos?.quotaSnapshots?.premium_interactions, cupos?.quotaSnapshots?.chat].find(conTope);
  if (!cupo) return null;
  const renovacion = Date.parse(cupo.resetDate);
  return {
    usedPercent: enPorcentaje(100 - (Number(cupo.remainingPercentage) || 0)),
    used: Number(cupo.usedRequests) || 0,
    total: Number(cupo.entitlementRequests),
    resetsAt: renovacion > ahora ? renovacion : null,
  };
};

// Camera offsets in optical space. Scientific meters are sampled by the journey engine.
export function cameraDrift(time: number, travel: number) {
  const afloat = Math.exp(-6 * Math.abs(travel))
  return {
    x:
      Math.sin(time * 0.19) * 0.005 +
      Math.sin(time * 0.071 + 1.2) * 0.004 +
      Math.sin(travel * 1.8) * 0.034,
    y:
      Math.sin(time * 0.61 + Math.sin(time * 0.13)) * 0.0038 * afloat +
      Math.sin(time * 0.14) * 0.003 -
      travel * 0.012,
    roll:
      (Math.sin(time * 0.48) * 0.0017 + Math.sin(time * 0.23 + 1.1) * 0.0012) *
      afloat,
  }
}

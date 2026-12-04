/** The top of a chart axis: never below 1, so an empty chart still has a scale. */
export function axisMax(values: readonly (number | null)[], fixedMax?: number): number {
  if (fixedMax !== undefined) return Math.max(1, fixedMax);
  return Math.max(1, ...values.map((value) => value ?? 0));
}

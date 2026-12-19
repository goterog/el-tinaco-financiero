import { calculateCycle, type Scenario, type CycleResult } from './finance';

export type WealthDirection = 'up' | 'flat' | 'down';
export const MAX_PROJECTION_MONTHS = 360;
export const netWorth = (scenario: Scenario) => scenario.savings + scenario.assets.balance
  + scenario.liabilities.value - Object.values(scenario.debts).reduce((sum, debt) => sum + debt.balance, 0);

/** Projection is derived from a copy. Moving through time never changes saved balances. */
export function projectWealth(input: Scenario, horizon: number) {
  const months = Number.isFinite(horizon) ? Math.min(MAX_PROJECTION_MONTHS, Math.max(1, Math.floor(horizon))) : 36;
  let scenario = { ...input, period: 'monthly' as const, cycle: 0 };
  const initial = netWorth(scenario);
  const points = [{ month: 0, wealth: initial }];
  const snapshots: Scenario[] = [scenario];
  const flows: CycleResult[] = [];
  const consumed = [0];
  for (let month = 1; month <= months; month++) {
    const result = calculateCycle(scenario);
    flows.push(result);
    scenario = { ...result.nextScenario, period: 'monthly' };
    const wealth = netWorth(scenario);
    snapshots.push(scenario);
    consumed.push(consumed[month - 1] + result.expenseCategories);
    points.push({ month, wealth });
  }
  const final = points[months].wealth;
  const tail = points[Math.max(0, months - 12)];
  const monthlyTrend = (final - tail.wealth) / (months - tail.month);
  // Maintenance = less than 0.1% of starting wealth per year (at least $1/month).
  const tolerance = Math.max(1, Math.abs(initial) * 0.001 / 12);
  const direction: WealthDirection = monthlyTrend > tolerance ? 'up' : monthlyTrend < -tolerance ? 'down' : 'flat';
  return { points, snapshots, flows, consumed, initial, final, change: final - initial, monthlyTrend, tolerance, direction, months };
}

export type WealthProjection = ReturnType<typeof projectWealth>;

/** Interpolated balances share the monthly projection's exact closing values. */
export function frameAtTime(projection: WealthProjection, requestedTime: number) {
  const time = Math.max(0, Math.min(projection.months, Number.isFinite(requestedTime) ? requestedTime : 0));
  const month = Math.max(1, Math.ceil(time));
  const index = month - 1;
  const fraction = time - index;
  const opening = projection.snapshots[index];
  const closing = projection.snapshots[index + 1];
  const mix = (a: number, b: number) => a + (b - a) * fraction;
  const scenario: Scenario = {
    ...opening,
    savings: mix(opening.savings, closing.savings),
    assets: { ...opening.assets, balance: mix(opening.assets.balance, closing.assets.balance) },
    liabilities: { ...opening.liabilities, value: mix(opening.liabilities.value, closing.liabilities.value) },
    debts: {
      good: { ...opening.debts.good, balance: mix(opening.debts.good.balance, closing.debts.good.balance) },
      neutral: { ...opening.debts.neutral, balance: mix(opening.debts.neutral.balance, closing.debts.neutral.balance) },
      bad: { ...opening.debts.bad, balance: mix(opening.debts.bad.balance, closing.debts.bad.balance) },
    },
  };
  return { time, month, scenario, wealth: mix(projection.points[index].wealth, projection.points[index + 1].wealth), flow: projection.flows[index], consumed: mix(projection.consumed[index], projection.consumed[index + 1]) };
}

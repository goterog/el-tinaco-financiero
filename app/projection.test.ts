import { describe, expect, it } from 'vitest';
import { cloneDefaultScenario, type Scenario } from './finance';
import { netWorth, projectWealth, frameAtTime } from './projection';

function base(): Scenario {
  const value = cloneDefaultScenario();
  value.salaryMonthly = 0;
  value.savings = 100_000;
  value.assets = { balance: 0, annualAppreciationRate: 0, monthlyPassiveIncome: 0 };
  value.distribution.mode = 'off';
  value.liabilities = { value: 0, monthlyMaintenance: 0, annualDepreciation: 0 };
  value.expenses = [];
  Object.values(value.debts).forEach(debt => { debt.balance = 0; debt.annualRate = 0; debt.monthlyPrincipal = 0; });
  return value;
}

describe('wealth projection', () => {
  it('compone el cambio de valor durante un horizonte de 30 años', () => {
    const scenario = base();
    scenario.assets = { balance: 320_000, annualAppreciationRate: 8, monthlyPassiveIncome: 0 };
    const projection = projectWealth(scenario, 500);
    expect(projection.months).toBe(360);
    expect(frameAtTime(projection, 360).scenario.assets.balance).toBeCloseTo(320_000 * 1.08 ** 30, -1);
    expect(projection.flows[359].passiveIncome).toBe(0);
  });
  it.each([
    { name: 'acciones sin dividendos', rate: 8, cash: 0, change: 2_058.89, flow: -1_500, assetBalance: 322_058.89 },
    { name: 'renta neta sin apreciación', rate: 0, cash: 8_000, change: 0, flow: 6_500, assetBalance: 320_000 },
    { name: 'apreciación y cobro', rate: 8, cash: 2_058.89, change: 2_058.89, flow: 558.89, assetBalance: 322_058.89 },
    { name: 'pérdida de valor y cobro', rate: -100, cash: 8_000, change: -320_000, flow: 6_500, assetBalance: 0 },
  ])('separa el saldo y el efectivo del primer mes: $name', ({ rate, cash, change, flow, assetBalance }) => {
    const scenario = base();
    scenario.salaryMonthly = 10_000;
    scenario.expenses = [{ id: 'living', name: 'Vida', kind: 'vital', monthlyAmount: 11_500 }];
    scenario.assets = { ...scenario.assets, balance: 320_000, annualAppreciationRate: rate, monthlyPassiveIncome: cash };
    scenario.allocationSavings = 100;

    const projection = projectWealth(scenario, 12);
    const close = frameAtTime(projection, 1);
    expect(close.month).toBe(1);
    expect(close.scenario.assets.balance).toBeCloseTo(assetBalance, 2);
    expect(close.flow).toMatchObject({ passiveIncome: cash, assetAppreciation: change, netFlow: flow });
    expect(close.scenario.savings).toBeCloseTo(scenario.savings + flow, 2);
    expect(close.wealth).toBeCloseTo(projection.initial + change + flow, 2);
    expect(close.wealth).toBe(projection.points[1].wealth);
  });

  it('matches every monthly tank snapshot to the wealth chart, including the last month', () => {
    const projection = projectWealth(cloneDefaultScenario(), 60);
    projection.points.forEach(point => {
      const frame = frameAtTime(projection, point.month);
      expect(frame.wealth).toBeCloseTo(point.wealth, 6);
      expect(frame.scenario.savings).toBe(projection.snapshots[point.month].savings);
    });
  });
  it('interpolates continuously, supports seeking backward and leaves initial values intact', () => {
    const scenario = cloneDefaultScenario();
    const before = JSON.stringify(scenario);
    const projection = projectWealth(scenario, 36);
    const start = frameAtTime(projection, 4);
    const end = frameAtTime(projection, 5);
    const middle = frameAtTime(projection, 4.5);
    expect(middle.scenario.savings).toBeCloseTo((start.scenario.savings + end.scenario.savings) / 2, 6);
    expect(middle.wealth).toBeCloseTo((start.wealth + end.wealth) / 2, 6);
    expect(frameAtTime(projection, 0).scenario.savings).toBe(scenario.savings);
    expect(frameAtTime(projection, -5).time).toBe(0);
    expect(frameAtTime(projection, 100).time).toBe(36);
    expect(frameAtTime(projection, Number.NaN).time).toBe(0);
    expect(JSON.stringify(scenario)).toBe(before);
  });
  it('shows exhausted savings, growing debt, consumed expenses and stopped paid-off flows', () => {
    const scenario = base();
    scenario.savings = 1000;
    scenario.expenses = [{ id: 'living', name: 'Vida', kind: 'vital', monthlyAmount: 2000 }];
    scenario.debts.good.balance = 1000;
    scenario.debts.good.monthlyPrincipal = 1000;
    const projection = projectWealth(scenario, 12);
    const frame = frameAtTime(projection, 2);
    expect(frame.scenario.savings).toBe(0);
    expect(frame.scenario.debts.bad.balance).toBe(4000);
    expect(frame.consumed).toBe(4000);
    expect(frame.flow.debtPrincipal.good).toBe(0);
    expect(frame.scenario.debts.good.balance).toBe(0);
  });
  it('distinguishes growth, maintenance and decline over monthly horizons', () => {
    const scenario = base();
    expect(projectWealth(scenario, 12).direction).toBe('flat');
    scenario.salaryMonthly = 1000;
    expect(projectWealth(scenario, 36).final).toBe(136_000);
    expect(projectWealth(scenario, 36).direction).toBe('up');
    scenario.expenses = [{ id: 'living', name: 'Vida', kind: 'vital', monthlyAmount: 2000 }];
    expect(projectWealth(scenario, 60).final).toBe(40_000);
    expect(projectWealth(scenario, 60).direction).toBe('down');
  });
  it('does not count principal repayment or asset transfers as wealth loss', () => {
    const scenario = base();
    scenario.debts.neutral.balance = 12000;
    scenario.debts.neutral.monthlyPrincipal = 1000;
    expect(projectWealth(scenario, 12).final).toBe(netWorth(scenario));
    scenario.salaryMonthly = 2000;
    scenario.allocationSavings = 0;
    expect(projectWealth(scenario, 12).final - netWorth(scenario)).toBe(24000);
  });
  it('counts depreciation even with positive cash flow', () => {
    const scenario = base();
    scenario.salaryMonthly = 100;
    scenario.liabilities.value = 100000;
    scenario.liabilities.annualDepreciation = 20;
    const result = projectWealth(scenario, 12);
    expect(result.flows[0].netFlow).toBeGreaterThan(0);
    expect(result.final).toBeCloseTo(181200, 0);
    expect(result.direction).toBe('down');
  });
  it('tracks negative wealth after savings run out without mutating inputs', () => {
    const scenario = base();
    scenario.savings = 0;
    scenario.expenses = [{ id: 'living', name: 'Vida', kind: 'vital', monthlyAmount: 1000 }];
    const before = JSON.stringify(scenario);
    expect(projectWealth(scenario, 12).final).toBe(-12000);
    expect(JSON.stringify(scenario)).toBe(before);
  });
  it('stops charging a manual debt cost after the debt is paid off', () => {
    const scenario = base();
    scenario.salaryMonthly = 2000;
    scenario.debts.good = { balance: 1000, monthlyPrincipal: 1000, mode: 'manual', annualRate: 0, manualMonthlyCost: 100 };
    const result = projectWealth(scenario, 12);
    expect(result.flows[0].debtCosts.good).toBe(100);
    expect(result.flows[1].debtCosts.good).toBe(0);
    expect(result.final - result.initial).toBe(23900);
  });
  it('uses monthly math regardless of imported legacy period and reconciles every close', () => {
    const scenario = cloneDefaultScenario();
    scenario.period = 'annual';
    const result = projectWealth(scenario, 36);
    expect(result.flows[0].salary).toBe(scenario.salaryMonthly);
    result.points.slice(1).forEach((point, index) => {
      const prior = result.points[index];
      const flow = result.flows[index];
      const principal = Object.values(flow.debtPrincipal).reduce((sum, amount) => sum + amount, 0);
      expect(point.wealth - prior.wealth).toBeCloseTo(flow.netFlow + principal + flow.assetAppreciation - flow.depreciation, 1);
    });
  });
});

import { describe, expect, it } from 'vitest';
import { calculateCycle, cloneDefaultScenario, parseScenario, type Debt, type Scenario } from './finance';

const emptyDebt = (): Debt => ({ balance: 0, monthlyPrincipal: 0, mode: 'rate', annualRate: 0, manualMonthlyCost: 0 });

function minimalScenario(patch: Partial<Scenario> = {}): Scenario {
  return {
    ...cloneDefaultScenario(),
    salaryMonthly: 0,
    savings: 0,
    assets: { balance: 0, annualAppreciationRate: 0, monthlyPassiveIncome: 0 },
    distribution: { ...cloneDefaultScenario().distribution, mode: 'off' },
    expenses: [],
    liabilities: { value: 0, monthlyMaintenance: 0, annualDepreciation: 0 },
    debts: { good: emptyDebt(), neutral: emptyDebt(), bad: emptyDebt() },
    allocationSavings: 40,
    ...patch,
  };
}

describe('calculateCycle', () => {
  it('escala los flujos manuales por semana, mes y año', () => {
    const base = minimalScenario({
      salaryMonthly: 5_200,
      assets: { ...minimalScenario().assets, monthlyPassiveIncome: 520 },
    });

    expect(calculateCycle({ ...base, period: 'weekly' }).salary).toBe(1_200);
    expect(calculateCycle({ ...base, period: 'monthly' }).passiveIncome).toBe(520);
    expect(calculateCycle({ ...base, period: 'annual' }).salary).toBe(62_400);
  });

  it('calcula el cambio de valor y el costo financiero mediante tasas efectivas', () => {
    const scenario = minimalScenario({
      period: 'annual',
      assets: { ...minimalScenario().assets, balance: 100_000, annualAppreciationRate: 12 },
      debts: {
        good: { balance: 50_000, monthlyPrincipal: 0, mode: 'rate', annualRate: 10, manualMonthlyCost: 0 },
        neutral: emptyDebt(),
        bad: emptyDebt(),
      },
    });
    const result = calculateCycle(scenario);

    expect(result.assetAppreciation).toBe(12_000);
    expect(result.passiveIncome).toBe(0);
    expect(result.debtCosts.good).toBeCloseTo(5_000, 2);
  });

  it('prioriza la aportación programada y reparte el resto del excedente al 100%', () => {
    const scenario = minimalScenario({
      salaryMonthly: 10_000,
      distribution: { ...cloneDefaultScenario().distribution, monthlyAmount: 1_000 },
      allocationSavings: 40,
    });
    const result = calculateCycle(scenario);

    expect(result.netFlow).toBe(10_000);
    expect(result.toSavings).toBe(3_600);
    expect(result.toAssets).toBe(6_400);
    expect(result.toSavings + result.toAssets).toBe(result.netFlow);
  });

  it('consume ahorro antes de convertir el faltante en deuda mala', () => {
    const scenario = minimalScenario({
      savings: 3_000,
      expenses: [{ id: 'rent', name: 'Renta', kind: 'vital', monthlyAmount: 10_000 }],
    });
    const result = calculateCycle(scenario);

    expect(result.savingsUsed).toBe(3_000);
    expect(result.badDebtIncrease).toBe(7_000);
    expect(result.nextScenario.savings).toBe(0);
    expect(result.nextScenario.debts.bad.balance).toBe(7_000);
    expect(result.status).toBe('danger');
  });

  it('separa la aportación antes de pagar y muestra el faltante que genera', () => {
    const scenario = minimalScenario({
      salaryMonthly: 10_000,
      savings: 400,
      expenses: [{ id: 'home', name: 'Hogar', kind: 'vital', monthlyAmount: 9_000 }],
      distribution: { ...cloneDefaultScenario().distribution, timing: 'before', mode: 'percent', percent: 20 },
    });
    const before = calculateCycle(scenario);
    expect(before).toMatchObject({ netFlow: 1_000, contributionPaid: 2_000, fundingGap: 1_000, savingsUsed: 400, badDebtIncrease: 600, toAssets: 2_000 });
    const after = calculateCycle({ ...scenario, distribution: { ...scenario.distribution, timing: 'after' } });
    expect(after).toMatchObject({ contributionTarget: 2_000, contributionPaid: 1_000, fundingGap: 0, toAssets: 1_000 });
  });

  it('permite reinvertir todo el pasivo cobrado y mantener disponible el ahorro líquido', () => {
    const base = minimalScenario();
    const scenario = {
      ...base,
      salaryMonthly: 4_000,
      assets: { ...base.assets, monthlyPassiveIncome: 2_000 },
      expenses: [{ id: 'home', name: 'Hogar', kind: 'vital' as const, monthlyAmount: 5_000 }],
      distribution: { ...base.distribution, timing: 'before' as const, source: 'passive' as const, mode: 'percent' as const, percent: 100 },
    };
    expect(calculateCycle(scenario)).toMatchObject({ toAssets: 2_000, fundingGap: 1_000, passiveSurplus: -3_000 });
    expect(calculateCycle({ ...scenario, distribution: { ...scenario.distribution, destination: 'savings' } }))
      .toMatchObject({ toSavings: 2_000, savingsUsed: 1_000, badDebtIncrease: 0, nextScenario: { savings: 1_000 } });
  });

  it('reduce el principal sin permitir saldos negativos', () => {
    const scenario = minimalScenario({
      salaryMonthly: 10_000,
      debts: {
        good: { balance: 2_000, monthlyPrincipal: 5_000, mode: 'manual', annualRate: 0, manualMonthlyCost: 200 },
        neutral: emptyDebt(),
        bad: emptyDebt(),
      },
    });
    const result = calculateCycle(scenario);

    expect(result.debtPrincipal.good).toBe(2_000);
    expect(result.nextScenario.debts.good.balance).toBe(0);
    expect(result.totalExpenses).toBe(2_200);
  });

  it('no declara libertad cuando ingreso pasivo y gastos son iguales', () => {
    const scenario = minimalScenario({
      assets: { ...minimalScenario().assets, monthlyPassiveIncome: 1_000 },
      expenses: [{ id: 'all', name: 'Gasto total', kind: 'vital', monthlyAmount: 1_000 }],
    });
    expect(calculateCycle(scenario).status).not.toBe('freedom');

    scenario.assets.monthlyPassiveIncome = 1_001;
    expect(calculateCycle(scenario).status).toBe('freedom');
    expect(calculateCycle(scenario).freedomWithMargin).toBe(false);
    scenario.assets.monthlyPassiveIncome = 1_200;
    expect(calculateCycle(scenario)).toMatchObject({ freedomWithMargin: true, passiveSurplus: 200 });
  });

  it('separa la depreciación de las salidas de efectivo', () => {
    const scenario = minimalScenario({
      period: 'annual',
      liabilities: { value: 100_000, monthlyMaintenance: 0, annualDepreciation: 10 },
    });
    const result = calculateCycle(scenario);

    expect(result.depreciation).toBeCloseTo(10_000, 2);
    expect(result.totalExpenses).toBe(0);
    expect(result.nextScenario.liabilities.value).toBeCloseTo(90_000, 2);
  });
});

describe('parseScenario', () => {
  it('rechaza JSON sin versión compatible', () => {
    expect(() => parseScenario({ version: 3, expenses: [] })).toThrow(/versión/i);
  });

  it('conserva la tasa o el cobro que estaba activo en los escenarios anteriores', () => {
    const { distribution, ...legacy } = cloneDefaultScenario();
    const source = {
      ...legacy,
      version: 1,
      assets: { balance: 320_000, monthlyContribution: 3_000, mode: 'rate', annualRate: 8, manualMonthlyIncome: 2_800 },
    };
    const fromRate = parseScenario(source);
    expect(fromRate.version).toBe(2);
    expect(fromRate.assets).toEqual({
      balance: 320_000, annualAppreciationRate: 8, monthlyPassiveIncome: 0,
    });
    expect(parseScenario({ ...source, assets: { ...source.assets, mode: 'manual' } }).assets).toEqual({
      balance: 320_000, annualAppreciationRate: 0, monthlyPassiveIncome: 2_800,
    });
    expect(parseScenario(JSON.parse(JSON.stringify(fromRate)))).toEqual(fromRate);
    expect(fromRate.distribution).toEqual(distribution);
    expect(parseScenario({ ...source, version: 2, assets: { monthlyContribution: 750 } }).distribution.monthlyAmount).toBe(750);
  });

  it('normaliza montos negativos y conserva categorías válidas', () => {
    const source = { ...cloneDefaultScenario(), salaryMonthly: -10, expenses: [{ id: 'x', name: 'Prueba', kind: 'vital', monthlyAmount: -5 }] };
    const parsed = parseScenario(source);
    expect(parsed.salaryMonthly).toBe(0);
    expect(parsed.expenses[0].monthlyAmount).toBe(0);
  });
});

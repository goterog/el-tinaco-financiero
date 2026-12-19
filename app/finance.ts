export type Period = 'weekly' | 'monthly' | 'annual';
export type CalculationMode = 'rate' | 'manual';
export type ExpenseKind = 'vital' | 'consumption';
export type DebtKind = 'good' | 'neutral' | 'bad';
export type ViewportKind = 'desktop' | 'mobile';

export type Point = { x: number; y: number };

export type ExpenseCategory = {
  id: string;
  name: string;
  kind: ExpenseKind;
  monthlyAmount: number;
};

export type Debt = {
  balance: number;
  monthlyPrincipal: number;
  mode: CalculationMode;
  annualRate: number;
  manualMonthlyCost: number;
};

export type Distribution = {
  timing: 'before' | 'after';
  mode: 'off' | 'fixed' | 'percent';
  source: 'income' | 'passive';
  destination: 'savings' | 'assets';
  monthlyAmount: number;
  percent: number;
};

export type Scenario = {
  version: 2;
  period: Period;
  cycle: number;
  salaryMonthly: number;
  savings: number;
  assets: {
    balance: number;
    annualAppreciationRate: number;
    monthlyPassiveIncome: number;
  };
  expenses: ExpenseCategory[];
  liabilities: {
    value: number;
    monthlyMaintenance: number;
    annualDepreciation: number;
  };
  debts: Record<DebtKind, Debt>;
  allocationSavings: number;
  distribution: Distribution;
  freedomMarginPercent: number;
  positions: Record<ViewportKind, Record<string, Point>>;
};

export type FinancialStatus = 'freedom' | 'healthy' | 'warning' | 'danger';

export type CycleResult = {
  factor: number;
  salary: number;
  passiveIncome: number;
  assetAppreciation: number;
  expenseCategories: number;
  liabilityMaintenance: number;
  depreciation: number;
  debtCosts: Record<DebtKind, number>;
  debtPrincipal: Record<DebtKind, number>;
  totalExpenses: number;
  netFlow: number;
  contributionTarget: number;
  contributionPaid: number;
  fundingGap: number;
  passiveSurplus: number;
  freedomWithMargin: boolean;
  toSavings: number;
  toAssets: number;
  savingsUsed: number;
  badDebtIncrease: number;
  reserveMonths: number;
  status: FinancialStatus;
  nextScenario: Scenario;
};

export const DEFAULT_SCENARIO: Scenario = {
  version: 2,
  period: 'monthly',
  cycle: 0,
  salaryMonthly: 48_000,
  savings: 96_000,
  assets: {
    balance: 320_000,
    annualAppreciationRate: 8,
    monthlyPassiveIncome: 0,
  },
  expenses: [
    { id: 'home', name: 'Alimentos y hogar', kind: 'vital', monthlyAmount: 12_000 },
    { id: 'health', name: 'Salud y seguros', kind: 'vital', monthlyAmount: 3_500 },
    { id: 'services', name: 'Servicios y transporte', kind: 'vital', monthlyAmount: 7_000 },
    { id: 'fun', name: 'Entretenimiento', kind: 'consumption', monthlyAmount: 3_800 },
    { id: 'subscriptions', name: 'Suscripciones y gustos', kind: 'consumption', monthlyAmount: 2_200 },
  ],
  liabilities: {
    value: 420_000,
    monthlyMaintenance: 3_500,
    annualDepreciation: 12,
  },
  debts: {
    good: { balance: 120_000, monthlyPrincipal: 3_000, mode: 'rate', annualRate: 12, manualMonthlyCost: 1_200 },
    neutral: { balance: 18_000, monthlyPrincipal: 1_500, mode: 'rate', annualRate: 0, manualMonthlyCost: 0 },
    bad: { balance: 42_000, monthlyPrincipal: 2_500, mode: 'rate', annualRate: 29, manualMonthlyCost: 1_050 },
  },
  allocationSavings: 40,
  distribution: { timing: 'after', mode: 'fixed', source: 'income', destination: 'assets', monthlyAmount: 3_000, percent: 10 },
  freedomMarginPercent: 10,
  positions: { desktop: {}, mobile: {} },
};

export const PERIOD_FACTORS: Record<Period, number> = {
  weekly: 12 / 52,
  monthly: 1,
  annual: 12,
};

const finiteNonNegative = (value: unknown, fallback = 0) => {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? Math.max(0, parsed) : fallback;
};

function normalizePositionMap(value: unknown): Record<string, Point> {
  if (typeof value !== 'object' || value === null) return {};
  const normalized: Record<string, Point> = {};
  Object.entries(value).forEach(([key, point]) => {
    if (typeof point !== 'object' || point === null) return;
    const candidate = point as Partial<Point>;
    if (!Number.isFinite(candidate.x) || !Number.isFinite(candidate.y)) return;
    normalized[key] = {
      x: Math.min(800, Math.max(-800, candidate.x as number)),
      y: Math.min(800, Math.max(-800, candidate.y as number)),
    };
  });
  return normalized;
}

const effectiveAmount = (balance: number, annualRate: number, factor: number) => {
  if (balance <= 0 || annualRate === 0) return 0;
  return balance * (Math.pow(1 + annualRate / 100, factor / 12) - 1);
};

const debtCostFor = (debt: Debt, factor: number) =>
  debt.balance <= 0 ? 0 : debt.mode === 'rate'
    ? effectiveAmount(debt.balance, Math.max(0, debt.annualRate), factor)
    : debt.manualMonthlyCost * factor;

const periodPrincipalFor = (debt: Debt, factor: number) =>
  Math.min(debt.balance, Math.max(0, debt.monthlyPrincipal * factor));

const roundMoney = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;

export function calculateCycle(scenario: Scenario): CycleResult {
  const factor = PERIOD_FACTORS[scenario.period];
  const salary = scenario.salaryMonthly * factor;
  const passiveIncome = scenario.assets.monthlyPassiveIncome * factor;
  const assetAppreciation = roundMoney(
    effectiveAmount(scenario.assets.balance, scenario.assets.annualAppreciationRate, factor),
  );

  const expenseCategories = scenario.expenses.reduce(
    (total, expense) => total + Math.max(0, expense.monthlyAmount) * factor,
    0,
  );
  const liabilityMaintenance = scenario.liabilities.monthlyMaintenance * factor;
  const depreciation = scenario.liabilities.value <= 0
    ? 0
    : scenario.liabilities.value * (
      1 - Math.pow(1 - Math.min(100, scenario.liabilities.annualDepreciation) / 100, factor / 12)
    );

  const debtCosts = {
    good: debtCostFor(scenario.debts.good, factor),
    neutral: debtCostFor(scenario.debts.neutral, factor),
    bad: debtCostFor(scenario.debts.bad, factor),
  };
  const debtPrincipal = {
    good: periodPrincipalFor(scenario.debts.good, factor),
    neutral: periodPrincipalFor(scenario.debts.neutral, factor),
    bad: periodPrincipalFor(scenario.debts.bad, factor),
  };
  const totalDebtCost = debtCosts.good + debtCosts.neutral + debtCosts.bad;
  const totalDebtPrincipal = debtPrincipal.good + debtPrincipal.neutral + debtPrincipal.bad;
  const totalExpenses = expenseCategories + liabilityMaintenance + totalDebtCost + totalDebtPrincipal;
  const income = salary + passiveIncome;
  const netFlow = income - totalExpenses;
  const rule = scenario.distribution;
  const sourceIncome = rule.source === 'passive' ? passiveIncome : income;
  const contributionTarget = rule.mode === 'off' ? 0 : rule.mode === 'fixed'
    ? rule.monthlyAmount * factor : sourceIncome * rule.percent / 100;
  const availableForContribution = rule.timing === 'before' ? sourceIncome : Math.min(sourceIncome, Math.max(0, netFlow));
  const contributionPaid = Math.min(contributionTarget, availableForContribution);
  const toSavingsFirst = rule.destination === 'savings' ? contributionPaid : 0;
  const afterContribution = netFlow - contributionPaid;
  const remainder = Math.max(0, afterContribution);
  const reserveShare = Math.min(100, Math.max(0, scenario.allocationSavings)) / 100;
  const toSavings = toSavingsFirst + remainder * reserveShare;
  const toAssets = contributionPaid - toSavingsFirst + remainder * (1 - reserveShare);
  const fundingGap = Math.max(0, -afterContribution);
  const savingsUsed = Math.min(scenario.savings + toSavingsFirst, fundingGap);
  const badDebtIncrease = fundingGap - savingsUsed;
  const passiveSurplus = roundMoney(passiveIncome - totalExpenses);
  const freedomWithMargin = passiveSurplus > 0 && passiveSurplus >= roundMoney(passiveIncome * scenario.freedomMarginPercent / 100);

  const nextDebts: Record<DebtKind, Debt> = {
    good: { ...scenario.debts.good, balance: Math.max(0, scenario.debts.good.balance - debtPrincipal.good) },
    neutral: { ...scenario.debts.neutral, balance: Math.max(0, scenario.debts.neutral.balance - debtPrincipal.neutral) },
    bad: {
      ...scenario.debts.bad,
      balance: Math.max(0, scenario.debts.bad.balance - debtPrincipal.bad + badDebtIncrease),
    },
  };

  const nextSavings = Math.max(0, scenario.savings - savingsUsed + toSavings);
  const monthlyExpenseEquivalent = totalExpenses / factor;
  const reserveMonths = monthlyExpenseEquivalent > 0 ? nextSavings / monthlyExpenseEquivalent : Number.POSITIVE_INFINITY;
  const status: FinancialStatus = fundingGap > 0
    ? 'danger'
    : passiveSurplus > 0
      ? 'freedom'
      : reserveMonths >= 3
        ? 'healthy'
        : 'warning';

  const nextScenario: Scenario = {
    ...scenario,
    cycle: scenario.cycle + 1,
    savings: roundMoney(nextSavings),
    assets: { ...scenario.assets, balance: roundMoney(scenario.assets.balance + assetAppreciation + toAssets) },
    liabilities: {
      ...scenario.liabilities,
      value: roundMoney(Math.max(0, scenario.liabilities.value - depreciation)),
    },
    debts: {
      good: { ...nextDebts.good, balance: roundMoney(nextDebts.good.balance) },
      neutral: { ...nextDebts.neutral, balance: roundMoney(nextDebts.neutral.balance) },
      bad: { ...nextDebts.bad, balance: roundMoney(nextDebts.bad.balance) },
    },
  };

  return {
    factor,
    salary: roundMoney(salary),
    passiveIncome: roundMoney(passiveIncome),
    assetAppreciation,
    expenseCategories: roundMoney(expenseCategories),
    liabilityMaintenance: roundMoney(liabilityMaintenance),
    depreciation: roundMoney(depreciation),
    debtCosts: {
      good: roundMoney(debtCosts.good),
      neutral: roundMoney(debtCosts.neutral),
      bad: roundMoney(debtCosts.bad),
    },
    debtPrincipal: {
      good: roundMoney(debtPrincipal.good),
      neutral: roundMoney(debtPrincipal.neutral),
      bad: roundMoney(debtPrincipal.bad),
    },
    totalExpenses: roundMoney(totalExpenses),
    netFlow: roundMoney(netFlow),
    contributionTarget: roundMoney(contributionTarget),
    contributionPaid: roundMoney(contributionPaid),
    fundingGap: roundMoney(fundingGap),
    passiveSurplus,
    freedomWithMargin,
    toSavings: roundMoney(toSavings),
    toAssets: roundMoney(toAssets),
    savingsUsed: roundMoney(savingsUsed),
    badDebtIncrease: roundMoney(badDebtIncrease),
    reserveMonths,
    status,
    nextScenario,
  };
}

function normalizeDebt(value: unknown, fallback: Debt): Debt {
  const input = typeof value === 'object' && value !== null ? value as Partial<Debt> : {};
  return {
    balance: finiteNonNegative(input.balance, fallback.balance),
    monthlyPrincipal: finiteNonNegative(input.monthlyPrincipal, fallback.monthlyPrincipal),
    mode: input.mode === 'manual' ? 'manual' : 'rate',
    annualRate: finiteNonNegative(input.annualRate, fallback.annualRate),
    manualMonthlyCost: finiteNonNegative(input.manualMonthlyCost, fallback.manualMonthlyCost),
  };
}

export function parseScenario(value: unknown): Scenario {
  if (typeof value !== 'object' || value === null) throw new Error('El archivo no contiene un escenario válido.');
  const input = value as Partial<Omit<Scenario, 'version' | 'assets' | 'distribution'>> & {
    version?: number;
    assets?: Partial<Scenario['assets']> & {
      mode?: CalculationMode;
      monthlyContribution?: number;
      annualRate?: number;
      manualMonthlyIncome?: number;
    };
    distribution?: Partial<Distribution>;
  };
  if (input.version !== 1 && input.version !== 2) throw new Error('La versión del escenario no es compatible.');
  if (!Array.isArray(input.expenses)) throw new Error('El escenario no incluye categorías de gastos válidas.');

  const expenses = input.expenses.map((expense, index) => {
    if (typeof expense !== 'object' || expense === null) throw new Error('Hay una categoría de gasto inválida.');
    const item = expense as Partial<ExpenseCategory>;
    return {
      id: typeof item.id === 'string' && item.id ? item.id : `expense-${index}`,
      name: typeof item.name === 'string' && item.name.trim() ? item.name.slice(0, 80) : `Gasto ${index + 1}`,
      kind: item.kind === 'vital' ? 'vital' as const : 'consumption' as const,
      monthlyAmount: finiteNonNegative(item.monthlyAmount),
    };
  });

  const assets = typeof input.assets === 'object' && input.assets !== null ? input.assets : {};
  const legacy = input.version === 1;
  const savedRate = assets.annualAppreciationRate ?? 0;
  const annualAppreciationRate = legacy
    ? assets.mode === 'manual' ? 0 : finiteNonNegative(assets.annualRate, DEFAULT_SCENARIO.assets.annualAppreciationRate)
    : Math.max(-100, Number.isFinite(savedRate) ? savedRate : 0);
  const monthlyPassiveIncome = legacy
    ? assets.mode === 'manual' ? finiteNonNegative(assets.manualMonthlyIncome, 2_800) : 0
    : finiteNonNegative(assets.monthlyPassiveIncome);
  const liabilities = typeof input.liabilities === 'object' && input.liabilities !== null
    ? input.liabilities
    : DEFAULT_SCENARIO.liabilities;
  const debts = typeof input.debts === 'object' && input.debts !== null ? input.debts : DEFAULT_SCENARIO.debts;
  const positions = typeof input.positions === 'object' && input.positions !== null ? input.positions : DEFAULT_SCENARIO.positions;
  const distribution = input.distribution;
  const defaultDistribution = DEFAULT_SCENARIO.distribution;

  return {
    version: 2,
    period: input.period === 'weekly' || input.period === 'annual' ? input.period : 'monthly',
    cycle: Math.floor(finiteNonNegative(input.cycle)),
    salaryMonthly: finiteNonNegative(input.salaryMonthly, DEFAULT_SCENARIO.salaryMonthly),
    savings: finiteNonNegative(input.savings, DEFAULT_SCENARIO.savings),
    assets: {
      balance: finiteNonNegative(assets.balance, DEFAULT_SCENARIO.assets.balance),
      annualAppreciationRate,
      monthlyPassiveIncome,
    },
    expenses,
    liabilities: {
      value: finiteNonNegative(liabilities.value, DEFAULT_SCENARIO.liabilities.value),
      monthlyMaintenance: finiteNonNegative(liabilities.monthlyMaintenance, DEFAULT_SCENARIO.liabilities.monthlyMaintenance),
      annualDepreciation: Math.min(100, finiteNonNegative(liabilities.annualDepreciation, DEFAULT_SCENARIO.liabilities.annualDepreciation)),
    },
    debts: {
      good: normalizeDebt(debts.good, DEFAULT_SCENARIO.debts.good),
      neutral: normalizeDebt(debts.neutral, DEFAULT_SCENARIO.debts.neutral),
      bad: normalizeDebt(debts.bad, DEFAULT_SCENARIO.debts.bad),
    },
    allocationSavings: Math.min(100, finiteNonNegative(input.allocationSavings, DEFAULT_SCENARIO.allocationSavings)),
    freedomMarginPercent: Math.min(100, finiteNonNegative(input.freedomMarginPercent, DEFAULT_SCENARIO.freedomMarginPercent)),
    distribution: {
      timing: distribution?.timing === 'before' ? 'before' : 'after',
      mode: distribution?.mode === 'off' || distribution?.mode === 'percent' ? distribution.mode : 'fixed',
      source: distribution?.source === 'passive' ? 'passive' : 'income',
      destination: distribution?.destination === 'savings' ? 'savings' : 'assets',
      monthlyAmount: finiteNonNegative(distribution?.monthlyAmount ?? assets.monthlyContribution, defaultDistribution.monthlyAmount),
      percent: Math.min(100, finiteNonNegative(distribution?.percent, defaultDistribution.percent)),
    },
    positions: {
      desktop: normalizePositionMap(positions.desktop),
      mobile: normalizePositionMap(positions.mobile),
    },
  };
}

export function cloneDefaultScenario(): Scenario {
  return JSON.parse(JSON.stringify(DEFAULT_SCENARIO)) as Scenario;
}

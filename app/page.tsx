'use client';

import WealthChart from './wealth-chart';
import { TimeControls } from './time-controls';
import { projectWealth, frameAtTime } from './projection';
import {
  AnimatePresence,
  motion,
  useMotionValue,
} from 'framer-motion';
import {
  ArrowDownToLine,
  BadgeDollarSign,
  Banknote,
  BrainCircuit,
  CarFront,
  CircleDollarSign,
  CloudSun,
  Download,
  Droplets,

  HandCoins,

  IceCreamBowl,
  Info,
  Landmark,
  Pause,
  PiggyBank,
  Play,
  Plus,
  RotateCcw,
  Settings2,
  ShieldAlert,
  Sparkles,
  Trash2,
  TrendingUp,
  Upload,
  WalletCards,
  Waves,
  type LucideIcon,
} from 'lucide-react';
import {
  cloneDefaultScenario,
  parseScenario,
  type CalculationMode,
  type CycleResult,
  type DebtKind,
  type Distribution,

  type Point,
  type Scenario,
  type ViewportKind,
} from './finance';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from 'react';

type TankId =
  | 'salary'
  | 'savings'
  | 'assets'
  | 'user'
  | 'expenses'
  | 'liabilities'
  | 'debt-good'
  | 'debt-neutral'
  | 'debt-bad';

type TankTone = 'positive' | 'central' | 'negative' | 'debt-good' | 'debt-neutral' | 'debt-bad';

type TankRect = { left: number; top: number; right: number; bottom: number; width: number; height: number };

type Flow = {
  id: string;
  from: TankId;
  to: TankId;
  amount: number;
  color: string;
  step: number;
  relation?: boolean;
  lane?: -1 | 1;
};

const STORAGE_KEY = 'tinaco-financiero:scenario:v2';
const LEGACY_STORAGE_KEY = 'tinaco-financiero:scenario:v1';
const MIGRATION_NOTICE = 'Escenario anterior actualizado. Revisa el cambio de valor y los cobros en Activos.';
const numberFormatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });


const TANK_HELP: Record<TankId, string> = {
  salary: 'Ingreso activo: intercambias tiempo, conocimiento o trabajo por dinero.',
  savings: 'Agua líquida disponible. Protege tu sistema de imprevistos y evita deuda innecesaria.',
  assets: 'El cambio de valor se refleja aquí. Solo el ingreso efectivamente cobrado fluye al centro.',
  user: 'El único elemento que decide. Tú planificas, priorizas y diriges cada flujo del sistema.',
  expenses: 'Agua que sale para sostener tu vida o financiar consumo. No todos los gastos tienen el mismo valor.',
  liabilities: 'Posesiones que consumen efectivo, requieren mantenimiento o pierden valor con el tiempo.',
  'debt-good': 'Apalancamiento positivo: el rendimiento generado debe superar su costo financiero.',
  'debt-neutral': 'Liquidez sin costo adicional, siempre que se pague de manera puntual y disciplinada.',
  'debt-bad': 'Financia consumo o pasivos y aumenta el costo futuro de tus decisiones presentes.',
};

function formatMoney(value: number) {
  const safeValue = Number.isFinite(value) ? value : 0;
  return `${safeValue < 0 ? '-' : ''}$${numberFormatter.format(Math.abs(safeValue))}`;
}

function formatCompactMoney(value: number) {
  const safeValue = Number.isFinite(value) ? value : 0;
  if (Math.abs(safeValue) >= 1_000_000) return `$${(safeValue / 1_000_000).toFixed(1).replace('.0', '')} M`;
  if (Math.abs(safeValue) >= 1_000) return `$${(safeValue / 1_000).toFixed(1).replace('.0', '')} mil`;
  return `$${Math.round(safeValue)}`;
}

function clampNumber(value: number, min = 0, max = Number.POSITIVE_INFINITY) {
  return Math.min(max, Math.max(min, Number.isFinite(value) ? value : min));
}

function MoneyControl({
  label,
  value,
  onChange,
  max = 1_000_000,
  step = 500,
  hint,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  max?: number;
  step?: number;
  hint?: string;
}) {
  const sliderMax = Math.max(max, value, step);
  return (
    <label className="control-field">
      <span className="control-label"><span>{label}</span><b>{formatMoney(value)}</b></span>
      <div className="control-input-row">
        <input
          aria-label={`${label}, control deslizante`}
          className="range-control"
          type="range"
          min="0"
          max={sliderMax}
          step={step}
          value={Math.min(value, sliderMax)}
          onChange={(event) => onChange(clampNumber(Number(event.target.value)))}
        />
        <span className="number-shell">
          <span>$</span>
          <input
            aria-label={`${label}, cantidad en pesos`}
            type="number"
            min="0"
            step={step}
            value={value}
            onChange={(event) => onChange(clampNumber(Number(event.target.value)))}
          />
        </span>
      </div>
      {hint ? <small>{hint}</small> : null}
    </label>
  );
}

function PercentControl({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  hint,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  hint?: string;
}) {
  return (
    <label className="control-field">
      <span className="control-label"><span>{label}</span><b>{value.toFixed(1)}%</b></span>
      <div className="control-input-row">
        <input
          aria-label={`${label}, control deslizante`}
          className="range-control"
          type="range"
          min={min}
          max={max}
          step="0.1"
          value={value}
          onChange={(event) => onChange(clampNumber(Number(event.target.value), min, max))}
        />
        <span className="number-shell percent-shell">
          <input
            aria-label={`${label}, porcentaje`}
            type="number"
            min={min}
            max={max}
            step="0.1"
            value={value}
            onChange={(event) => onChange(clampNumber(Number(event.target.value), min, max))}
          />
          <span>%</span>
        </span>
      </div>
      {hint ? <small>{hint}</small> : null}
    </label>
  );
}

function ModeSwitch({ value, onChange }: { value: CalculationMode; onChange: (value: CalculationMode) => void }) {
  return (
    <div className="mode-switch" role="group" aria-label="Forma de cálculo">
      <button type="button" className={value === 'rate' ? 'active' : ''} onClick={() => onChange('rate')}>Por tasa</button>
      <button type="button" className={value === 'manual' ? 'active' : ''} onClick={() => onChange('manual')}>Monto manual</button>
    </div>
  );
}

function DraggableTank({
  id,
  label,
  amount,
  max,
  tone,
  icon: Icon,
  selected,
  position,
  constraintsRef,
  nodeRef,
  onSelect,
  onMove,
  onLayoutChange,
  subtitle,
  initialAmount,
  evaporating = false,
}: {
  id: TankId;
  label: string;
  amount: number;
  max: number;
  tone: TankTone;
  icon: LucideIcon;
  selected: boolean;
  position: Point;
  constraintsRef: RefObject<HTMLElement | null>;
  nodeRef: (element: HTMLButtonElement | null) => void;
  onSelect: () => void;
  onMove: (position: Point) => void;
  onLayoutChange: () => void;
  subtitle?: string;
  initialAmount?: number;
  evaporating?: boolean;
}) {
  const x = useMotionValue(position.x);
  const y = useMotionValue(position.y);
  const isCenter = id === 'user';
  const fill = isCenter ? 0.56 : Math.max(0, amount / Math.max(1, max));

  useEffect(() => {
    x.set(position.x);
    y.set(position.y);
  }, [position.x, position.y, x, y]);

  const handleDragEnd = () => {
    onMove({ x: Math.round(x.get()), y: Math.round(y.get()) });
    onLayoutChange();
  };

  return (
    <motion.button
      ref={nodeRef}
      type="button"
      className={`tank tank-${tone} ${selected ? 'tank-selected' : ''} ${amount === 0 && !isCenter ? 'tank-empty' : ''} ${id === 'assets' || id === 'liabilities' ? 'tank-solid' : ''} ${evaporating ? 'tank-evaporating' : ''}`}
      data-tank={id}
      data-amount={amount}
      style={{ x, y }}
      drag
      dragConstraints={constraintsRef}
      dragElastic={0.03}
      dragMomentum={false}
      onDrag={onLayoutChange}
      onDragEnd={handleDragEnd}
      onClick={onSelect}
      aria-pressed={selected}
      aria-label={`${label}: ${isCenter ? 'flujo antes de financiar, ' : ''}${formatMoney(amount)}. Presiona para configurar; también puedes arrastrar dentro de su zona.`}
    >
      <span className="tank-water" style={{ height: `${Math.min(100, fill * 100)}%` }} aria-hidden="true">
        <span className="water-ripple" />
      </span>
      {initialAmount !== undefined ? <span className="initial-waterline" style={{ bottom: `${Math.min(100, initialAmount / Math.max(1, max) * 100)}%` }} aria-hidden="true" /> : null}
      {evaporating ? <span className="water-steam" aria-hidden="true"><i /><i /><i /></span> : null}
      <span className="tank-content">
        <span className="tank-heading"><Icon size={17} strokeWidth={2.4} /><span>{label}</span></span>
        <strong className={isCenter && amount < 0 ? 'negative-number' : undefined}>{isCenter ? formatMoney(amount) : formatCompactMoney(amount)}</strong>
        {subtitle ? <small>{subtitle}</small> : null}
        {initialAmount !== undefined ? <small className="initial-amount">Inicio: {formatCompactMoney(initialAmount)}</small> : null}
      </span>
      <span className="tank-grip" aria-hidden="true">•••</span>
      <span className="tank-tooltip" role="tooltip">{TANK_HELP[id]}</span>
    </motion.button>
  );
}

function PipeLayer({
  rects,
  flows,
  activeStep,
  reducedMotion,
  speed,
}: {
  rects: Partial<Record<TankId, TankRect>>;
  flows: Flow[];
  activeStep: number | null;
  reducedMotion: boolean;
  speed: number;
}) {
  const paths = flows.flatMap((flow) => {
    const from = rects[flow.from];
    const to = rects[flow.to];
    if (!from || !to || (flow.lane && flow.amount <= 0)) return [];
    const fromCenter = { x: from.left + from.width / 2, y: from.top + from.height / 2 };
    const toCenter = { x: to.left + to.width / 2, y: to.top + to.height / 2 };
    const vertical = Math.abs(toCenter.y - fromCenter.y) > Math.abs(toCenter.x - fromCenter.x);
    const lane = (flow.lane ?? 0) * 0.13;
    const start = vertical
      ? { x: fromCenter.x + from.width * lane, y: toCenter.y > fromCenter.y ? from.bottom : from.top }
      : { x: toCenter.x > fromCenter.x ? from.right : from.left, y: fromCenter.y + from.height * lane };
    const end = vertical
      ? { x: toCenter.x + to.width * lane, y: toCenter.y > fromCenter.y ? to.top : to.bottom }
      : { x: toCenter.x > fromCenter.x ? to.left : to.right, y: toCenter.y + to.height * lane };
    const bend = vertical ? Math.abs(end.y - start.y) * 0.5 : Math.abs(end.x - start.x) * 0.5;
    const d = vertical
      ? `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} C ${start.x.toFixed(1)} ${(start.y + (end.y > start.y ? bend : -bend)).toFixed(1)}, ${end.x.toFixed(1)} ${(end.y + (end.y > start.y ? -bend : bend)).toFixed(1)}, ${end.x.toFixed(1)} ${end.y.toFixed(1)}`
      : `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} C ${(start.x + (end.x > start.x ? bend : -bend)).toFixed(1)} ${start.y.toFixed(1)}, ${(end.x + (end.x > start.x ? -bend : bend)).toFixed(1)} ${end.y.toFixed(1)}, ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
    return [{ flow, d }];
  });

  return (
    <svg className="pipe-layer" aria-hidden="true">
      <defs>
        <filter id="pipe-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <marker id="flow-arrow" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 0 L 8 4 L 0 8 Z" fill="context-stroke" />
        </marker>
      </defs>
      {paths.map(({ flow, d }) => {
        const active = activeStep !== null && !flow.relation && flow.amount > 0;
        const width = flow.relation ? 2.5 : 3 + Math.min(7, Math.sqrt(flow.amount / 4_000));
        return (
          <g key={flow.id} data-flow={flow.id} data-flow-amount={flow.amount}>
            <path className="pipe-base" d={d} strokeWidth={width + 5} />
            <path
              d={d}
              stroke={flow.color}
              strokeWidth={width}
              strokeDasharray={flow.relation ? '4 7' : undefined}
              opacity={active ? 0.95 : flow.lane ? 0.8 : flow.relation ? 0.38 : 0.28}
              fill="none"
              strokeLinecap="round"
              markerEnd="url(#flow-arrow)"
            />
            {active ? (
              <motion.path
                key={`${flow.id}-${activeStep}`}
                d={d}
                stroke="rgba(255,255,255,.92)"
                strokeWidth={Math.max(2, width * 0.45)}
                strokeDasharray="3 15"
                fill="none"
                strokeLinecap="round"
                filter="url(#pipe-glow)"
                initial={{ strokeDashoffset: 18 }}
                animate={{ strokeDashoffset: reducedMotion ? 0 : -72 }}
                transition={{ duration: Math.max(0.4, 1.6 - Math.sqrt(flow.amount / 50000)) / speed, repeat: reducedMotion ? 0 : Infinity, ease: 'linear' }}
              />
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}

function DistributionControls({ rule, preview, onChange }: {
  rule: Distribution;
  preview: CycleResult;
  onChange: (patch: Partial<Distribution>) => void;
}) {
  return (
    <fieldset className="distribution-controls">
      <legend>Aportación programada</legend>
      <label>Modalidad
        <select value={rule.mode} onChange={(event) => onChange({ mode: event.target.value as Distribution['mode'] })}>
          <option value="fixed">Monto fijo mensual</option>
          <option value="percent">Porcentaje del ingreso</option>
          <option value="off">Sin aportación programada</option>
        </select>
      </label>
      {rule.mode !== 'off' ? <>
        <label>Momento de aportar
          <select value={rule.timing} onChange={(event) => onChange({ timing: event.target.value as Distribution['timing'] })}>
            <option value="before">Antes de cubrir los pagos</option>
            <option value="after">Después de cubrir los pagos</option>
          </select>
        </label>
        <label>Origen de la aportación
          <select value={rule.source} onChange={(event) => onChange({ source: event.target.value as Distribution['source'] })}>
            <option value="income">Sueldo e ingreso pasivo</option>
            <option value="passive">Solo ingreso pasivo cobrado</option>
          </select>
        </label>
        <label>Destino de la aportación
          <select value={rule.destination} onChange={(event) => onChange({ destination: event.target.value as Distribution['destination'] })}>
            <option value="assets">Activos</option>
            <option value="savings">Ahorro</option>
          </select>
        </label>
        {rule.mode === 'fixed'
          ? <MoneyControl label="Aportación mensual" value={rule.monthlyAmount} max={50_000} onChange={(monthlyAmount) => onChange({ monthlyAmount })} />
          : <PercentControl label="Porcentaje a aportar" value={rule.percent} onChange={(percent) => onChange({ percent })} />}
        <p>Primer mes: se apartan <b>{formatMoney(preview.contributionPaid)}</b> de <b>{formatMoney(preview.contributionTarget)}</b>{preview.fundingGap > 0 ? `. Quedan ${formatMoney(preview.fundingGap)} por cubrir con ahorro o deuda.` : '.'}</p>
      </> : null}
    </fieldset>
  );
}

function ControlPanel({
  scenario,
  selected,
  preview,
  onScenario,
}: {
  scenario: Scenario;
  selected: TankId;
  preview: CycleResult;
  onScenario: (updater: (current: Scenario) => Scenario) => void;
}) {
  const updateDebt = (kind: DebtKind, patch: Partial<Scenario['debts'][DebtKind]>) => {
    onScenario((current) => ({
      ...current,
      debts: { ...current.debts, [kind]: { ...current.debts[kind], ...patch } },
    }));
  };

  const tankTitle: Record<TankId, string> = {
    salary: 'Sueldo', savings: 'Ahorro', assets: 'Activos', user: 'Usuario / Sistema', expenses: 'Gastos',
    liabilities: 'Pasivos', 'debt-good': 'Deuda buena', 'debt-neutral': 'Deuda neutra', 'debt-bad': 'Deuda mala',
  };

  const debtKind = selected.startsWith('debt-') ? selected.replace('debt-', '') as DebtKind : null;

  return (
    <aside className="control-panel">
      <div className="panel-kicker"><Settings2 size={14} /><span>Configurar valores iniciales</span></div>
      <h2>{tankTitle[selected]}</h2>
      <p className="panel-explanation">{TANK_HELP[selected]}</p>

      <div className="panel-controls">
        {selected === 'salary' ? (
          <MoneyControl label="Ingreso activo mensual" value={scenario.salaryMonthly} max={200_000} onChange={(salaryMonthly) => onScenario((current) => ({ ...current, salaryMonthly }))} />
        ) : null}

        {selected === 'savings' ? (
          <>
            <MoneyControl label="Saldo líquido" value={scenario.savings} max={1_500_000} onChange={(savings) => onScenario((current) => ({ ...current, savings }))} />
            <div className="insight-box"><Droplets size={17} /><span>Tu reserva actual cubre aproximadamente <b>{Number.isFinite(preview.reserveMonths) ? preview.reserveMonths.toFixed(1) : '∞'} meses</b> de salidas.</span></div>
          </>
        ) : null}

        {selected === 'assets' ? (
          <>
            <MoneyControl label="Valor de activos" value={scenario.assets.balance} max={5_000_000} step={1_000} onChange={(balance) => onScenario((current) => ({ ...current, assets: { ...current.assets, balance } }))} />
            <PercentControl label="Cambio de valor anual" value={scenario.assets.annualAppreciationRate} min={-100} max={Math.max(50, scenario.assets.annualAppreciationRate)} onChange={(annualAppreciationRate) => onScenario((current) => ({ ...current, assets: { ...current.assets, annualAppreciationRate } }))} hint="Una tasa positiva aumenta el valor de tus activos. Una negativa lo reduce." />
            <MoneyControl label="Ingreso pasivo neto mensual" value={scenario.assets.monthlyPassiveIncome} max={100_000} step={100} onChange={(monthlyPassiveIncome) => onScenario((current) => ({ ...current, assets: { ...current.assets, monthlyPassiveIncome } }))} hint="Efectivo que llega al centro después de los costos del activo. Déjalo en cero si el activo no paga." />
            <div className="insight-box"><TrendingUp size={17} /><span>Primer mes: <b>{formatMoney(preview.assetAppreciation)}</b> de cambio de valor y <b>{formatMoney(preview.passiveIncome)}</b> cobrados.</span></div>
          </>
        ) : null}

        {selected === 'user' ? (
          <>
            <DistributionControls rule={scenario.distribution} preview={preview} onChange={(patch) => {
              onScenario((current) => ({ ...current, distribution: { ...current.distribution, ...patch } }));
            }} />
            <PercentControl label="Excedente hacia ahorro" value={scenario.allocationSavings} onChange={(allocationSavings) => onScenario((current) => ({ ...current, allocationSavings }))} />
            <div className="allocation-bar" aria-label={`Distribución: ${scenario.allocationSavings}% ahorro y ${100 - scenario.allocationSavings}% activos`}>
              <span style={{ width: `${scenario.allocationSavings}%` }}>Ahorro {scenario.allocationSavings.toFixed(0)}%</span>
              <span style={{ width: `${100 - scenario.allocationSavings}%` }}>Activos {(100 - scenario.allocationSavings).toFixed(0)}%</span>
            </div>
            <div className="insight-box"><BrainCircuit size={17} /><span>El excedente que quede después de los pagos y la aportación se reparte entre ahorro e inversión.</span></div>
            <PercentControl label="Margen para libertad holgada" value={scenario.freedomMarginPercent} onChange={(freedomMarginPercent) => onScenario((current) => ({ ...current, freedomMarginPercent }))} hint="Porcentaje del ingreso pasivo que debe sobrar después de cubrir todos los pagos sin sueldo." />
          </>
        ) : null}

        {selected === 'expenses' ? (
          <div className="expense-editor">
            <div className="expense-summary">
              <div><span>Vitales</span><b>{formatMoney(scenario.expenses.filter((item) => item.kind === 'vital').reduce((sum, item) => sum + item.monthlyAmount, 0))}</b></div>
              <div><span>Consumo</span><b>{formatMoney(scenario.expenses.filter((item) => item.kind === 'consumption').reduce((sum, item) => sum + item.monthlyAmount, 0))}</b></div>
            </div>
            <div className="expense-list">
              {scenario.expenses.map((expense) => (
                <div className="expense-row" key={expense.id}>
                  <input
                    aria-label="Nombre de categoría"
                    className="expense-name"
                    value={expense.name}
                    maxLength={80}
                    onChange={(event) => onScenario((current) => ({ ...current, expenses: current.expenses.map((item) => item.id === expense.id ? { ...item, name: event.target.value } : item) }))}
                  />
                  <select
                    aria-label={`Tipo de ${expense.name}`}
                    value={expense.kind}
                    onChange={(event) => onScenario((current) => ({ ...current, expenses: current.expenses.map((item) => item.id === expense.id ? { ...item, kind: event.target.value === 'vital' ? 'vital' : 'consumption' } : item) }))}
                  >
                    <option value="vital">Vital</option>
                    <option value="consumption">Consumo</option>
                  </select>
                  <span className="expense-amount"><span>$</span><input aria-label={`Monto mensual de ${expense.name}`} type="number" min="0" step="100" value={expense.monthlyAmount} onChange={(event) => onScenario((current) => ({ ...current, expenses: current.expenses.map((item) => item.id === expense.id ? { ...item, monthlyAmount: clampNumber(Number(event.target.value)) } : item) }))} /></span>
                  <input
                    aria-label={`Monto mensual de ${expense.name}, control deslizante`}
                    className="expense-range"
                    type="range"
                    min="0"
                    max={Math.max(50_000, expense.monthlyAmount)}
                    step="100"
                    value={expense.monthlyAmount}
                    onChange={(event) => onScenario((current) => ({ ...current, expenses: current.expenses.map((item) => item.id === expense.id ? { ...item, monthlyAmount: clampNumber(Number(event.target.value)) } : item) }))}
                  />
                  <button type="button" onClick={() => onScenario((current) => ({ ...current, expenses: current.expenses.filter((item) => item.id !== expense.id) }))} aria-label={`Eliminar ${expense.name}`}><Trash2 size={15} /></button>
                </div>
              ))}
            </div>
            <button
              type="button"
              className="add-expense"
              onClick={() => onScenario((current) => ({ ...current, expenses: [...current.expenses, { id: `expense-${Date.now()}`, name: 'Nueva categoría', kind: 'consumption', monthlyAmount: 0 }] }))}
            ><Plus size={16} /> Agregar categoría</button>
          </div>
        ) : null}

        {selected === 'liabilities' ? (
          <>
            <MoneyControl label="Valor de las posesiones" value={scenario.liabilities.value} max={5_000_000} step={1_000} onChange={(value) => onScenario((current) => ({ ...current, liabilities: { ...current.liabilities, value } }))} />
            <MoneyControl label="Costo mensual" value={scenario.liabilities.monthlyMaintenance} max={100_000} onChange={(monthlyMaintenance) => onScenario((current) => ({ ...current, liabilities: { ...current.liabilities, monthlyMaintenance } }))} />
            <PercentControl label="Depreciación anual" value={scenario.liabilities.annualDepreciation} onChange={(annualDepreciation) => onScenario((current) => ({ ...current, liabilities: { ...current.liabilities, annualDepreciation } }))} />
            <div className="insight-box evaporation"><CloudSun size={17} /><span>Este mes evaporaría <b>{formatMoney(preview.depreciation)}</b> de valor, aunque no sea salida de efectivo.</span></div>
          </>
        ) : null}

        {debtKind ? (
          <>
            <MoneyControl label="Saldo de deuda" value={scenario.debts[debtKind].balance} max={2_000_000} step={1_000} onChange={(balance) => updateDebt(debtKind, { balance })} />
            <MoneyControl label="Amortización mensual" value={scenario.debts[debtKind].monthlyPrincipal} max={100_000} onChange={(monthlyPrincipal) => updateDebt(debtKind, { monthlyPrincipal })} hint="Esta salida reduce directamente el saldo de la deuda." />
            <ModeSwitch value={scenario.debts[debtKind].mode} onChange={(mode) => updateDebt(debtKind, { mode })} />
            {scenario.debts[debtKind].mode === 'rate' ? (
              <PercentControl label="Costo anual" value={scenario.debts[debtKind].annualRate} max={100} onChange={(annualRate) => updateDebt(debtKind, { annualRate })} />
            ) : (
              <MoneyControl label="Costo mensual manual" value={scenario.debts[debtKind].manualMonthlyCost} max={100_000} onChange={(manualMonthlyCost) => updateDebt(debtKind, { manualMonthlyCost })} />
            )}
            <div className="insight-box"><Landmark size={17} /><span>Costo mensual: <b>{formatMoney(preview.debtCosts[debtKind])}</b> más <b>{formatMoney(preview.debtPrincipal[debtKind])}</b> de amortización.</span></div>
          </>
        ) : null}
      </div>
    </aside>
  );
}

export default function Home() {
  const [scenario, setScenario] = useState<Scenario>(() => cloneDefaultScenario());
  const [hydrated, setHydrated] = useState(false);
  const [selected, setSelected] = useState<TankId>('salary');
  const [months, setMonths] = useState(36);
  const [playing, setPlaying] = useState(true);
  const [time, setTime] = useState(0);
  const [speed, setSpeed] = useState(1);
  const timeRef = useRef(0);
  const [toast, setToast] = useState<string | null>(null);
  const [viewport, setViewport] = useState<ViewportKind>('desktop');
  const [rects, setRects] = useState<Partial<Record<TankId, TankRect>>>({});
  const [reducedMotion, setReducedMotion] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const positiveZoneRef = useRef<HTMLDivElement>(null);
  const centralZoneRef = useRef<HTMLDivElement>(null);
  const negativeZoneRef = useRef<HTMLDivElement>(null);
  const debtLeftRef = useRef<HTMLDivElement>(null);
  const debtRightRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Partial<Record<TankId, HTMLButtonElement | null>>>({});
  const measureFrame = useRef<number | null>(null);
  const projection = useMemo(() => projectWealth(scenario, months), [scenario, months]);
  const preview = projection.flows[0];
  const frame = useMemo(() => frameAtTime(projection, time), [projection, time]);
  const displayed = frame.scenario;
  const flowing = frame.flow;
  const hasEarlyContribution = scenario.distribution.timing === 'before' && flowing.contributionPaid > 0;
  const centerBalance = flowing.netFlow - (hasEarlyContribution ? flowing.contributionPaid : 0);
  const vitalExpenses = scenario.expenses.reduce((total, item) => total + (item.kind === 'vital' ? item.monthlyAmount : 0), 0);
  const coverage = (expense: number) => expense > 0 ? flowing.passiveIncome / expense * 100 : 100;
  const coverageText = (expense: number) => expense > 0 ? `${Math.floor(coverage(expense)).toLocaleString('es-MX')} %` : 'Sin pagos';
  const paused = !playing || reducedMotion || time >= months;

  const seek = useCallback((value: number) => {
    const next = Math.min(months, Math.max(0, value));
    timeRef.current = next;
    setTime(next);
    setPlaying(false);
  }, [months]);

  const toggleTime = () => {
    if (timeRef.current >= months) { timeRef.current = 0; setTime(0); }
    setPlaying(value => !value);
  };

  const changeHorizon = (value: number) => {
    seek(Math.min(timeRef.current, value));
    setMonths(value);
  };

  useEffect(() => {
    if (!hydrated || !playing || reducedMotion) return;
    let animation = 0;
    let previous = 0;
    let accumulated = 0;
    const tick = (now: number) => {
      if (document.hidden) { previous = 0; accumulated = 0; }
      else {
        if (previous) accumulated += Math.min(100, now - previous);
        previous = now;
        if (accumulated >= 40) {
          timeRef.current = Math.min(months, timeRef.current + accumulated / 3000 * speed);
          accumulated = 0;
          setTime(timeRef.current);
          if (timeRef.current >= months) { setPlaying(false); return; }
        }
      }
      animation = window.requestAnimationFrame(tick);
    };
    animation = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(animation);
  }, [hydrated, playing, speed, months, reducedMotion]);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(preference.matches);
    update();
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      try {
        const current = window.localStorage.getItem(STORAGE_KEY);
        const saved = current ?? window.localStorage.getItem(LEGACY_STORAGE_KEY);
        if (saved) {
          setScenario(parseScenario(JSON.parse(saved)));
          if (!current) setToast(MIGRATION_NOTICE);
        }
      } catch {
        setToast('No se pudo recuperar el escenario guardado; cargamos el ejemplo inicial.');
      } finally {
        setHydrated(true);
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(scenario)); } catch { /* Scenario remains usable when browser storage is unavailable. */ }
  }, [hydrated, scenario]);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 760px)');
    const syncViewport = () => setViewport(media.matches ? 'mobile' : 'desktop');
    syncViewport();
    media.addEventListener('change', syncViewport);
    return () => media.removeEventListener('change', syncViewport);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const measureNodes = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const canvasBox = canvas.getBoundingClientRect();
    const next: Partial<Record<TankId, TankRect>> = {};
    (Object.entries(nodeRefs.current) as [TankId, HTMLButtonElement | null][]).forEach(([id, node]) => {
      if (!node) return;
      const box = node.getBoundingClientRect();
      next[id] = {
        left: box.left - canvasBox.left,
        top: box.top - canvasBox.top,
        right: box.right - canvasBox.left,
        bottom: box.bottom - canvasBox.top,
        width: box.width,
        height: box.height,
      };
    });
    setRects(next);
  }, []);

  const scheduleMeasure = useCallback(() => {
    if (measureFrame.current !== null) return;
    measureFrame.current = window.requestAnimationFrame(() => {
      measureFrame.current = null;
      measureNodes();
    });
  }, [measureNodes]);

  useLayoutEffect(() => {
    scheduleMeasure();
  }, [scenario, viewport, scheduleMeasure]);

  useEffect(() => {
    const observer = new ResizeObserver(scheduleMeasure);
    if (canvasRef.current) observer.observe(canvasRef.current);
    window.addEventListener('resize', scheduleMeasure, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', scheduleMeasure);
      if (measureFrame.current !== null) window.cancelAnimationFrame(measureFrame.current);
    };
  }, [scheduleMeasure]);

  const updateScenario = useCallback((updater: (current: Scenario) => Scenario) => {
    setScenario((current) => updater(current));
    timeRef.current = 0;
    setTime(0);
    setPlaying(false);
  }, []);

  const positionFor = (id: TankId) => scenario.positions[viewport][id] ?? { x: 0, y: 0 };

  const savePosition = (id: TankId, position: Point) => {
    setScenario((current) => ({
      ...current,
      positions: {
        ...current.positions,
        [viewport]: { ...current.positions[viewport], [id]: position },
      },
    }));
  };

  const totalExpensesMonthly = scenario.expenses.reduce((sum, item) => sum + item.monthlyAmount, 0);
  const tankMax = useMemo(() => ({
    salary: Math.max(1, scenario.salaryMonthly) * 1.15,
    savings: Math.max(1, ...projection.snapshots.map(value => value.savings)) * 1.15,
    assets: Math.max(1, ...projection.snapshots.map(value => value.assets.balance)) * 1.15,
    expenses: Math.max(1, projection.consumed[months]) * 1.15,
    liabilities: Math.max(1, scenario.liabilities.value) * 1.15,
    good: Math.max(1, ...projection.snapshots.map(value => value.debts.good.balance)) * 1.15,
    neutral: Math.max(1, ...projection.snapshots.map(value => value.debts.neutral.balance)) * 1.15,
    bad: Math.max(1, ...projection.snapshots.map(value => value.debts.bad.balance)) * 1.15,
  }), [projection, scenario, months]);

  const flows: Flow[] = useMemo(() => [
    { id: 'salary-user', from: 'salary', to: 'user', amount: flowing.salary, color: '#10b981', step: 0 },
    { id: 'assets-user', from: 'assets', to: 'user', amount: flowing.passiveIncome, color: '#0891b2', step: 0, lane: -1 },
    { id: 'user-expenses', from: 'user', to: 'expenses', amount: flowing.expenseCategories, color: '#f43f5e', step: 1 },
    { id: 'user-liabilities', from: 'user', to: 'liabilities', amount: flowing.liabilityMaintenance, color: '#ef4444', step: 1 },
    { id: 'user-good-debt', from: 'user', to: 'debt-good', amount: flowing.debtCosts.good + flowing.debtPrincipal.good, color: '#eab308', step: 1 },
    { id: 'user-neutral-debt', from: 'user', to: 'debt-neutral', amount: flowing.debtCosts.neutral + flowing.debtPrincipal.neutral, color: '#f59e0b', step: 1 },
    { id: 'user-bad-debt', from: 'user', to: 'debt-bad', amount: flowing.debtCosts.bad + flowing.debtPrincipal.bad, color: '#fb7185', step: 1 },
    { id: 'reserve-user', from: 'savings', to: 'user', amount: flowing.savingsUsed, color: '#38bdf8', step: 0 },
    { id: 'deficit-user', from: 'debt-bad', to: 'user', amount: flowing.badDebtIncrease, color: '#fb7185', step: 0 },
    { id: 'user-savings', from: 'user', to: 'savings', amount: flowing.toSavings, color: '#34d399', step: 2 },
    { id: 'user-assets', from: 'user', to: 'assets', amount: flowing.toAssets, color: '#2563eb', step: 2, lane: 1 },
    { id: 'good-assets-relation', from: 'debt-good', to: 'assets', amount: displayed.debts.good.balance, color: '#facc15', step: 0, relation: true },
    { id: 'neutral-user-relation', from: 'debt-neutral', to: 'user', amount: displayed.debts.neutral.balance, color: '#fbbf24', step: 0, relation: true },
  ], [flowing, displayed.debts.good.balance, displayed.debts.neutral.balance]);

  const exportScenario = () => {
    const blob = new Blob([JSON.stringify(scenario, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'tinaco-financiero-escenario.json';
    anchor.click();
    URL.revokeObjectURL(url);
    setToast('Escenario exportado correctamente.');
  };

  const importScenario = async (file: File | undefined) => {
    if (!file) return;
    try {
      const input = JSON.parse(await file.text());
      setScenario(parseScenario(input));
      seek(0);
      setToast(input.version === 1 ? MIGRATION_NOTICE : 'Escenario importado correctamente.');
    } catch (error) {
      setToast(error instanceof Error ? error.message : 'No se pudo importar el archivo.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const resetScenario = () => {
    if (!window.confirm('¿Reiniciar todos los valores, categorías y posiciones al escenario educativo inicial?')) return;
    setScenario(cloneDefaultScenario());
    seek(0);
    setSelected('user');
    setToast('Escenario reiniciado.');
  };

  return (
    <main className={`app-shell ${paused || reducedMotion ? 'motion-paused' : ''}`}>
      <header className="app-header">
        <div className="brand-block">
          <span className="brand-mark"><Waves size={24} /></span>
          <div><p>Laboratorio de riqueza</p><h1>El Tinaco Financiero</h1></div>
        </div>
        <div className="header-actions">
<button type="button" className="simulate-button" aria-pressed={paused} onClick={toggleTime} disabled={reducedMotion}>{paused ? <><Play size={17} /> Reproducir tiempo</> : <><Pause size={17} /> Pausar tiempo</>}</button><span className="live-label">Proyección en vivo · MXN</span>
          <button type="button" className="icon-action" onClick={exportScenario} aria-label="Exportar escenario" title="Exportar escenario"><Download size={17} /></button>
          <button type="button" className="icon-action" onClick={() => fileInputRef.current?.click()} aria-label="Importar escenario" title="Importar escenario"><Upload size={17} /></button>
          <input ref={fileInputRef} className="visually-hidden" type="file" accept="application/json,.json" onChange={(event) => void importScenario(event.target.files?.[0])} />
          <button type="button" className="icon-action" onClick={resetScenario} aria-label="Reiniciar escenario" title="Reiniciar escenario"><RotateCcw size={17} /></button>
        </div>
      </header>

      <div className="app-layout">
        <div className="visual-column">
          <WealthChart projection={projection} frame={frame} onMonths={changeHorizon} paused={paused} onSeek={seek} />
          <section className="map-card" aria-label="Mapa interactivo de flujos financieros">
          <div className="map-toolbar">
            <div><p>Mapa del dinero</p><span>Observa cómo cambia tu sistema. Selecciona un tinaco para ajustar sus valores iniciales.</span></div>
            
          </div>

          <TimeControls time={time} months={months} playing={!paused} speed={speed} reducedMotion={reducedMotion} onSeek={seek} onToggle={toggleTime} onSpeed={setSpeed} />
          <div className="map-time-summary">
            <span>Patrimonio en este momento <b>{formatMoney(frame.wealth)}</b></span>
            <span>Flujo del mes {frame.month} antes de financiar <b className={flowing.netFlow < 0 ? 'negative-number' : undefined}>{formatMoney(flowing.netFlow)}</b></span>
            {hasEarlyContribution
              ? <span>Apartado antes de pagar <b>{formatMoney(flowing.contributionPaid)}</b></span> : null}
            {flowing.fundingGap > Math.max(0, -flowing.netFlow)
              ? <span>Faltante después de apartar <b className="negative-number">{formatMoney(flowing.fundingGap)}</b></span> : null}
          </div>
          <div className="asset-flow-summary" role="group" aria-label={`Movimientos de activos del mes ${frame.month}`}>
            <span>Activos → Centro <b>{formatMoney(flowing.passiveIncome)}</b></span>
            <span>Centro → Activos <b>{formatMoney(flowing.toAssets)}</b></span>
            <span>Cambio de valor <b>{formatMoney(flowing.assetAppreciation)}</b></span>
          </div>
          <div className="finance-map finance-map-live" ref={canvasRef}>
            <PipeLayer rects={rects} flows={flows} activeStep={paused ? null : -1} reducedMotion={reducedMotion} speed={speed} />

            <div className="positive-zone live-zone" ref={positiveZoneRef}>
              <span className="zone-label"><TrendingUp size={13} /> Crecimiento · agua que sube</span>
              <div className="positive-grid live-grid">
                <DraggableTank id="salary" label="Sueldo" amount={scenario.salaryMonthly} max={tankMax.salary} tone="positive" icon={Banknote} selected={selected === 'salary'} position={positionFor('salary')} constraintsRef={positiveZoneRef} nodeRef={(node) => { nodeRefs.current.salary = node; }} onSelect={() => setSelected('salary')} onMove={(position) => savePosition('salary', position)} onLayoutChange={scheduleMeasure} subtitle="Entrada mensual" />
                <DraggableTank id="savings" label="Ahorro" amount={displayed.savings} max={tankMax.savings} initialAmount={scenario.savings} tone="positive" icon={PiggyBank} selected={selected === 'savings'} position={positionFor('savings')} constraintsRef={positiveZoneRef} nodeRef={(node) => { nodeRefs.current.savings = node; }} onSelect={() => setSelected('savings')} onMove={(position) => savePosition('savings', position)} onLayoutChange={scheduleMeasure} subtitle="Saldo líquido proyectado" />
                <DraggableTank id="assets" label="Activos" amount={displayed.assets.balance} max={tankMax.assets} initialAmount={scenario.assets.balance} tone="positive" icon={TrendingUp} selected={selected === 'assets'} position={positionFor('assets')} constraintsRef={positiveZoneRef} nodeRef={(node) => { nodeRefs.current.assets = node; }} onSelect={() => setSelected('assets')} onMove={(position) => savePosition('assets', position)} onLayoutChange={scheduleMeasure} subtitle={`Cambio de valor del mes: ${formatMoney(flowing.assetAppreciation)}`} />
              </div>
            </div>

            <div className="middle-zone live-middle" ref={centralZoneRef}>
              <div className="debt-rail debt-rail-left" ref={debtLeftRef}>
                <span className="zone-label"><Landmark size={13} /> Deuda estratégica</span>
                <DraggableTank id="debt-good" label="Deuda buena" amount={displayed.debts.good.balance} max={tankMax.good} initialAmount={scenario.debts.good.balance} tone="debt-good" icon={HandCoins} selected={selected === 'debt-good'} position={positionFor('debt-good')} constraintsRef={debtLeftRef} nodeRef={(node) => { nodeRefs.current['debt-good'] = node; }} onSelect={() => setSelected('debt-good')} onMove={(position) => savePosition('debt-good', position)} onLayoutChange={scheduleMeasure} subtitle="Apalanca activos" />
                <DraggableTank id="debt-neutral" label="Deuda neutra" amount={displayed.debts.neutral.balance} max={tankMax.neutral} initialAmount={scenario.debts.neutral.balance} tone="debt-neutral" icon={WalletCards} selected={selected === 'debt-neutral'} position={positionFor('debt-neutral')} constraintsRef={debtLeftRef} nodeRef={(node) => { nodeRefs.current['debt-neutral'] = node; }} onSelect={() => setSelected('debt-neutral')} onMove={(position) => savePosition('debt-neutral', position)} onLayoutChange={scheduleMeasure} subtitle="Liquidez controlada" />
              </div>

              <div className="central-core-area">
                <DraggableTank id="user" label="Usuario / Sistema" amount={centerBalance} max={1} tone="central" icon={BrainCircuit} selected={selected === 'user'} position={positionFor('user')} constraintsRef={centralZoneRef} nodeRef={(node) => { nodeRefs.current.user = node; }} onSelect={() => setSelected('user')} onMove={(position) => savePosition('user', position)} onLayoutChange={scheduleMeasure} subtitle={hasEarlyContribution ? 'Saldo después de apartar y pagar' : 'Flujo antes de usar ahorro o deuda'} />
              </div>

              <div className="debt-rail debt-rail-right" ref={debtRightRef}>
                <span className="zone-label"><ShieldAlert size={13} /> Deuda de consumo</span>
                <DraggableTank id="debt-bad" label="Deuda mala" amount={displayed.debts.bad.balance} max={tankMax.bad} initialAmount={scenario.debts.bad.balance} tone="debt-bad" icon={BadgeDollarSign} selected={selected === 'debt-bad'} position={positionFor('debt-bad')} constraintsRef={debtRightRef} nodeRef={(node) => { nodeRefs.current['debt-bad'] = node; }} onSelect={() => setSelected('debt-bad')} onMove={(position) => savePosition('debt-bad', position)} onLayoutChange={scheduleMeasure} subtitle="Financia consumo" />
              </div>
            </div>

            <div className="negative-zone live-zone" ref={negativeZoneRef}>
              <span className="zone-label"><ArrowDownToLine size={13} /> Salidas · agua que se evapora</span>
              <div className="negative-grid live-grid">
                <DraggableTank id="expenses" label="Gastos" amount={frame.consumed} max={tankMax.expenses} evaporating={flowing.expenseCategories > 0} tone="negative" icon={CircleDollarSign} selected={selected === 'expenses'} position={positionFor('expenses')} constraintsRef={negativeZoneRef} nodeRef={(node) => { nodeRefs.current.expenses = node; }} onSelect={() => setSelected('expenses')} onMove={(position) => savePosition('expenses', position)} onLayoutChange={scheduleMeasure} subtitle={`Consumido desde el inicio · ${formatCompactMoney(totalExpensesMonthly)}/mes`} />
                <DraggableTank id="liabilities" label="Pasivos" amount={displayed.liabilities.value} max={tankMax.liabilities} initialAmount={scenario.liabilities.value} evaporating={flowing.depreciation > 0} tone="negative" icon={CarFront} selected={selected === 'liabilities'} position={positionFor('liabilities')} constraintsRef={negativeZoneRef} nodeRef={(node) => { nodeRefs.current.liabilities = node; }} onSelect={() => setSelected('liabilities')} onMove={(position) => savePosition('liabilities', position)} onLayoutChange={scheduleMeasure} subtitle={`Costo: ${formatCompactMoney(scenario.liabilities.monthlyMaintenance)}/mes`} />
              </div>
            </div>
          </div>

          <div className="map-footer">
            <div className="water-legend"><span>Escala propia y fija por tinaco · línea punteada = inicio</span>
              <span><IceCreamBowl size={16} /> <b>Sólido</b> activos ilíquidos</span>
              <span><Droplets size={16} /> <b>Líquido</b> dinero disponible</span>
              <span><CloudSun size={16} /> <b>Gaseoso</b> gasto y depreciación</span>
            </div>
            <div className={`freedom-meter ${flowing.freedomWithMargin ? 'freedom-on' : ''}`} role="group" aria-label="Cobertura sin sueldo">
              <span><Sparkles size={15} /> {flowing.freedomWithMargin ? 'Libertad holgada' : 'Cobertura sin sueldo'}</span>
              <b>{coverageText(flowing.totalExpenses)}</b>
              <div aria-hidden="true"><span style={{ width: `${Math.min(100, coverage(flowing.totalExpenses))}%` }} /></div>
              <small>Gastos vitales cubiertos: {coverageText(vitalExpenses)}</small>
              <small>{flowing.passiveSurplus < 0
                ? `Faltan ${formatMoney(-flowing.passiveSurplus)} para todos los pagos`
                : `${formatMoney(flowing.passiveSurplus)} disponibles para ahorrar o reinvertir sin sueldo`}</small>
              <small>Meta de margen: {scenario.freedomMarginPercent}% de los cobros pasivos</small>
            </div>
          </div>
        </section>

        </div><div className="side-column">
          <nav className="tank-picker" aria-label="Configurar tu flujo">{(['salary', 'expenses', 'savings', 'assets', 'liabilities', 'debt-good', 'debt-neutral', 'debt-bad', 'user'] as TankId[]).map(id => <button key={id} type="button" aria-pressed={selected === id} onClick={() => setSelected(id)}>{{ salary: 'Ingresos', expenses: 'Gastos', savings: 'Ahorro', assets: 'Activos', liabilities: 'Posesiones', 'debt-good': 'Deuda buena', 'debt-neutral': 'Deuda neutra', 'debt-bad': 'Deuda mala', user: 'Distribución' }[id]}</button>)}</nav>
          <ControlPanel scenario={scenario} selected={selected} preview={preview} onScenario={updateScenario} />
          <section className="wealth-note"><div><Info size={17} /></div><p><b>La riqueza verdadera no es consumo ni apariencia.</b> Es libertad, dominio propio y capacidad de generar valor de forma sostenida.</p></section>
        </div>
      </div>

      <AnimatePresence>{toast ? <motion.div className="toast" role="status" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }}>{toast}</motion.div> : null}</AnimatePresence>
    </main>
  );
}





'use client';

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { gsap } from 'gsap';
import { ArrowDownRight, ArrowUpRight, Minus, Waves } from 'lucide-react';
import { MAX_PROJECTION_MONTHS, type frameAtTime, type WealthProjection } from './projection';

const money = (value: number) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(value);
const compact = (value: number) => new Intl.NumberFormat('es-MX', { notation: 'compact', maximumFractionDigits: 1 }).format(value);
const states = {
  up: { title: 'Tu patrimonio crece', label: 'Crecimiento', icon: ArrowUpRight },
  flat: { title: 'Tu patrimonio se mantiene', label: 'Mantenimiento', icon: Minus },
  down: { title: 'Tu patrimonio disminuye', label: 'Pérdida de patrimonio', icon: ArrowDownRight },
};

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

function axisMarks(min: number, max: number, count: number) {
  const approximate = (max - min) / count;
  if (!Number.isFinite(approximate) || approximate <= 0) return [];
  const magnitude = 10 ** Math.floor(Math.log10(approximate));
  const step = Math.max(1, ([1, 2, 5, 10].find(value => value * magnitude >= approximate) ?? 10) * magnitude);
  const first = Math.ceil(min / step) * step;
  const marks: number[] = [];
  for (let value = first; value <= max; value += step) marks.push(value || 0);
  return marks;
}

export default function WealthChart({ projection, frame, onMonths, paused, onSeek }: {
  projection: WealthProjection;
  frame: ReturnType<typeof frameAtTime>;
  onMonths: (months: number) => void;
  paused: boolean;
  onSeek: (time: number) => void;
}) {
  const [compactView, setCompactView] = useState(false);
  const [timeWindow, setTimeWindow] = useState<{ start: number; span: number } | null>(null);
  const [capitalZoom, setCapitalZoom] = useState(1);
  const [capitalOffset, setCapitalOffset] = useState(0);
  const drawing = useRef<SVGSVGElement>(null);
  const wealthPath = useRef<SVGPathElement>(null);
  const drag = useRef<{ x: number; start: number; moved: boolean } | null>(null);
  const { months } = projection;
  const { time, wealth, flow } = frame;
  const status = states[projection.direction];
  const Icon = status.icon;
  const width = compactView ? 480 : 960, height = 330, left = 78, right = 32, top = 30, bottom = 44;
  const plotWidth = width - left - right;
  const span = Math.min(months, timeWindow?.span ?? months);
  const start = clamp(timeWindow?.start ?? 0, 0, months - span);
  const end = start + span;
  const values = projection.points.slice(Math.floor(start), Math.ceil(end) + 1).map(point => point.wealth);
  const low = Math.min(...values), high = Math.max(...values);
  const spread = Math.max(high - low, 1000);
  const center = (low + high) / 2 + spread * capitalOffset / 100;
  const halfHeight = spread * .65 / capitalZoom;
  const min = center - halfHeight, max = center + halfHeight;
  const x = (month: number) => left + (month - start) / span * plotWidth;
  const y = (wealth: number) => top + (max - wealth) / (max - min) * (height - top - bottom);
  const curve = projection.points.map((point, index) => `${index ? 'L' : 'M'} ${x(point.month)} ${y(point.wealth)}`).join(' ');
  const band = Math.max(spread * .035, projection.tolerance * months);
  const bandTop = clamp(y(projection.initial + band), top, height - bottom);
  const bandBottom = clamp(y(projection.initial - band), top, height - bottom);
  const signed = (value: number) => `${value > 0 ? '+' : ''}${money(value)}`;
  const timeMarks = axisMarks(start, end, compactView ? 3 : 6);
  const capitalMarks = axisMarks(min, max, compactView ? 4 : 6);

  const resetView = () => {
    setTimeWindow(null);
    setCapitalZoom(1);
    setCapitalOffset(0);
  };

  const changeHorizon = (value: number) => {
    resetView();
    onMonths(clamp(value, 1, MAX_PROJECTION_MONTHS));
  };

  const zoomTime = (multiplier: number) => {
    const nextSpan = clamp(span * multiplier, Math.min(3, months), months);
    const anchor = time >= start && time <= end ? time : (start + end) / 2;
    setTimeWindow({ start: clamp(anchor - (anchor - start) / span * nextSpan, 0, months - nextSpan), span: nextSpan });
  };

  const pointerX = (event: PointerEvent<SVGSVGElement>) => {
    const matrix = event.currentTarget.getScreenCTM();
    return matrix ? new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse()).x : left;
  };

  useEffect(() => {
    const media = window.matchMedia('(max-width: 600px)');
    const update = () => setCompactView(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (paused || !drawing.current || !wealthPath.current) return;
    const path = wealthPath.current;
    const length = path.getTotalLength();
    const drops = drawing.current.querySelectorAll<SVGCircleElement>('.flow-drop');
    const cursor = { progress: 0 };
    const context = gsap.context(() => {
      gsap.to(cursor, {
        progress: 1, duration: 22, repeat: -1, ease: 'none',
        onUpdate: () => drops.forEach((drop, index) => {
          const point = path.getPointAtLength(((cursor.progress + index / drops.length) % 1) * length);
          drop.setAttribute('cx', String(point.x));
          drop.setAttribute('cy', String(point.y));
        }),
      });
      gsap.to('.water-shimmer', { strokeDashoffset: -80, duration: 2.8, repeat: -1, ease: 'none' });
    }, drawing);
    return () => context.revert();
  }, [curve, paused]);

  return <section className={`trajectory trajectory-${projection.direction} ${paused ? 'motion-paused' : ''}`} aria-labelledby="trajectory-title">
    <div className="trajectory-heading">
      <div><p className="eyebrow"><Waves size={15} /> Tu dinero en el tiempo</p><h2 id="trajectory-title">¿Hacia dónde fluye tu riqueza?</h2></div>
      <div className="horizon-options">
        <div className="horizon" aria-label="Horizontes rápidos">{[12, 36, 60, 120, 360].map(value => <button key={value} type="button" aria-label={value < 120 ? `${value} meses` : `${value / 12} años`} aria-pressed={months === value} onClick={() => changeHorizon(value)}>{value < 120 ? `${value} m` : `${value / 12} a`}</button>)}</div>
        <form key={months} className="horizon-custom" onSubmit={(event) => {
          event.preventDefault();
          changeHorizon(Number(new FormData(event.currentTarget).get('months')));
        }}>
          <label>Horizonte en meses <input name="months" type="number" min="1" max={MAX_PROJECTION_MONTHS} defaultValue={months} required /></label>
          <button type="submit">Aplicar</button>
        </form>
      </div>
    </div>
    <div className="trajectory-stats">
      <div><span>Patrimonio hoy</span><strong>{money(projection.initial)}</strong></div>
      <div><span>Proyección a {months} meses</span><strong>{money(projection.final)}</strong></div>
      <div className="trajectory-change"><span>Cambio de patrimonio</span><strong>{signed(projection.change)}</strong></div>
    </div>
    <div className="chart-status" aria-live="polite"><Icon size={20} /><b>{status.title}</b><span>{signed(projection.monthlyTrend)}/mes · tendencia final</span></div>
    <div className="chart-navigation" role="group" aria-label="Explorar la gráfica">
      <div><span>Tiempo</span>
        <button type="button" aria-label="Acercar tiempo" disabled={span <= Math.min(3, months)} onClick={() => zoomTime(.5)}>+</button>
        <button type="button" aria-label="Alejar tiempo" disabled={span >= months} onClick={() => zoomTime(2)}>−</button>
        <input type="range" aria-label="Desplazar eje temporal" min="0" max={months - span} step="any" value={start} disabled={span >= months} onChange={event => setTimeWindow({ start: Number(event.target.value), span })} />
      </div>
      <div><span>Capital</span>
        <button type="button" aria-label="Acercar capital" disabled={capitalZoom >= 16} onClick={() => setCapitalZoom(value => value * 2)}>+</button>
        <button type="button" aria-label="Alejar capital" disabled={capitalZoom <= .5} onClick={() => setCapitalZoom(value => value / 2)}>−</button>
        <input type="range" aria-label="Desplazar eje de capital" min="-100" max="100" value={capitalOffset} onChange={event => setCapitalOffset(Number(event.target.value))} />
      </div>
      <button type="button" onClick={resetView}>Restablecer vista</button>
      <span className="chart-visible-range">Meses {start.toFixed(1)}–{end.toFixed(1)}</span>
    </div>
    <div className="chart-scroll">
      <svg ref={drawing} className={`wealth-svg${span < months ? ' wealth-pannable' : ''}`} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`Patrimonio neto en pesos. Vista del mes ${start.toFixed(1)} al ${end.toFixed(1)} de ${months}.`}
        onPointerDown={event => {
          if (event.button !== 0) return;
          drag.current = { x: pointerX(event), start, moved: false };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={event => {
          const gesture = drag.current;
          if (!gesture || span >= months) return;
          const shift = pointerX(event) - gesture.x;
          if (!gesture.moved && Math.abs(shift) < 8) return;
          gesture.moved = true;
          setTimeWindow({ start: clamp(gesture.start - shift / plotWidth * span, 0, months - span), span });
        }}
        onPointerUp={event => {
          if (drag.current && !drag.current.moved) onSeek(clamp(start + (pointerX(event) - left) / plotWidth * span, start, end));
          drag.current = null;
        }}
        onPointerCancel={() => { drag.current = null; }}>
        <defs>
          <linearGradient id="wealth-fill" x1="0" y1="0" x2="0" y2="1"><stop stopColor="var(--trajectory-color)" stopOpacity=".23" /><stop offset="1" stopColor="var(--trajectory-color)" stopOpacity="0" /></linearGradient>
          <clipPath id="wealth-clip"><rect x={left} y={top} width={width-left-right} height={height-top-bottom} /></clipPath>
        </defs>
        <g clipPath="url(#wealth-clip)">
          <rect x={left} y={top} width={width-left-right} height={Math.max(0, bandTop-top)} fill="#2dd4a4" opacity=".065" />
          <rect x={left} y={bandTop} width={width-left-right} height={bandBottom-bandTop} fill="#a8b7c6" opacity=".13" />
          <rect x={left} y={bandBottom} width={width-left-right} height={Math.max(0,height-bottom-bandBottom)} fill="#fb7185" opacity=".075" />
          <path d={`${curve} L ${x(months)} ${height-bottom} L ${x(0)} ${height-bottom} Z`} fill="url(#wealth-fill)" />
        </g>
        {capitalMarks.map(value => <g key={value}><line x1={left} x2={width-right} y1={y(value)} y2={y(value)} stroke="#c8e0e9" opacity=".2" /><text x={left-12} y={y(value)+5} textAnchor="end">{compact(value)}</text></g>)}
        <text x={left} y={16}>Patrimonio neto · MXN</text>
        {timeMarks.map(value => <g key={value}><line x1={x(value)} x2={x(value)} y1={top} y2={height-bottom} stroke="#c8e0e9" opacity=".16" /><text x={x(value)} y={height-16} textAnchor="middle">{value ? `Mes ${value}` : 'Hoy'}</text></g>)}
        <g clipPath="url(#wealth-clip)">
        <line x1={left} x2={width-right} y1={y(projection.initial)} y2={y(projection.initial)} stroke="#adb8c6" strokeDasharray="3 7" opacity=".6" />
        <path ref={wealthPath} d={curve} className="wealth-curve" fill="none" stroke="var(--trajectory-color)" strokeWidth="2.5" />
        <path d={curve} className="water-shimmer" fill="none" stroke="#fff" opacity=".4" strokeWidth="2" strokeDasharray="3 77" />
        {!paused ? Array.from({ length: 9 }, (_, index) => <circle key={index} className="flow-drop" cx={left} cy={y(projection.initial)} r={index % 3 === 0 ? 3 : 2} fill="#d6fff1" opacity=".85" />) : null}
        <circle className="wealth-current" cx={x(time)} cy={y(wealth)} r="5" fill="#fff" stroke="var(--trajectory-color)" strokeWidth="3" />
        <line x1={x(time)} x2={x(time)} y1={top} y2={height-bottom} stroke="#fff" opacity=".18" />
        </g>
      </svg>
    </div>
    <div className="chart-key"><span><i /> Patrimonio proyectado</span><span><i className="key-neutral" /> Referencia: patrimonio inicial</span></div>
    <div className="month-inspector"><label htmlFor="inspect-month">Tiempo: <b>mes {time.toFixed(1)}</b></label><input id="inspect-month" type="range" min="0" max={months} step="0.01" value={time} onChange={event => onSeek(Number(event.target.value))} /><output>{money(wealth)}</output></div>
    {time > 0 ? <div className="month-breakdown" role="group" aria-label={`Resultados del mes ${frame.month}`}>
      <span>Entradas de efectivo <b>{money(flow.salary + flow.passiveIncome)}</b></span>
      <span>Pagos de efectivo <b>{money(flow.totalExpenses)}</b></span>
      <span>Cambio de valor de activos <b>{signed(flow.assetAppreciation)}</b></span>
      <span>Depreciación de posesiones <b>{money(flow.depreciation)}</b></span>
      <span>Flujo antes de financiar <b>{signed(flow.netFlow)}</b></span>
    </div> : null}
    <details className="projection-explainer">
      <summary>La ecuación detrás del agua</summary>
      <p><b>Patrimonio = ahorro + activos + valor de posesiones − deudas.</b></p>
      <p>El cambio de valor de tus activos modifica el patrimonio. Los cobros de tus activos se suman al efectivo disponible. Pagar capital de deuda reduce el efectivo y la deuda por igual.</p>
      <p>La línea conecta los cierres mensuales. La gráfica y los tinacos interpolan los mismos saldos entre cierres. Las franjas comparan con tu patrimonio inicial. El color indica la tendencia promedio de los últimos {Math.min(12, months)} meses.</p>
      <p>Proyección educativa en pesos nominales. Mantiene los supuestos de cobros, gastos y tasas. Si falta liquidez, usa ahorro y después aumenta la deuda de consumo.</p>
    </details>
  </section>;
}

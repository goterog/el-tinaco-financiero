'use client';

import { Pause, Play, RotateCcw } from 'lucide-react';

export function TimeControls({ time, months, playing, speed, reducedMotion, onSeek, onToggle, onSpeed }: {
  time: number; months: number; playing: boolean; speed: number; reducedMotion: boolean;
  onSeek: (time: number) => void; onToggle: () => void; onSpeed: (speed: number) => void;
}) {
  return <section className="time-controls" aria-label="Reloj del sistema financiero">
    <div className="time-controls-top">
      <div><span className="time-kicker">El tiempo de tu sistema</span><strong>Mes {time.toFixed(1)} <small>de {months}</small></strong></div>
      <div className="time-buttons">
        <button type="button" className="time-play" onClick={onToggle} disabled={reducedMotion} aria-label={playing ? 'Pausar tiempo' : time >= months ? 'Reproducir desde el inicio' : 'Reproducir tiempo'}>{playing ? <Pause size={17} /> : <Play size={17} />} {playing ? 'Pausar' : time >= months ? 'Repetir' : 'Reproducir'}</button>
        <button type="button" onClick={() => onSeek(0)} aria-label="Volver al mes cero" title="Volver al inicio"><RotateCcw size={17} /></button>
        <label>Velocidad<select value={speed} onChange={event => onSpeed(Number(event.target.value))} aria-label="Velocidad del tiempo">{[0.5, 1, 2, 4].map(value => <option key={value} value={value}>{value}×</option>)}</select></label>
      </div>
    </div>
    <input type="range" min={0} max={months} step={0.01} value={time} onChange={event => onSeek(Number(event.target.value))} aria-label="Tiempo de los tinacos en meses" aria-valuetext={`Mes ${time.toFixed(1)} de ${months}`} />
    <div className="time-scale"><span>Inicio</span><span>{reducedMotion ? 'Movimiento reducido · explora con la barra' : time >= months ? 'Fin de la proyección' : `1 mes cada ${(3 / speed).toLocaleString('es-MX')} segundos`}</span><span>Mes {months}</span></div>
    <p>Gráfica y tinacos comparten este reloj. Los niveles entre cierres mensuales son interpolados.</p>
  </section>;
}

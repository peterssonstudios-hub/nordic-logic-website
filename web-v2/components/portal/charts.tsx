"use client";

import { useState, type KeyboardEvent } from "react";
import p from "./Portal.module.css";
import c from "./Charts.module.css";
import { axisMoney, money } from "./portalData";

/* ═══ The portal's two charts, as SVG + HTML ═══

   Emil's portal draws them with Chart.js (static/portal/charts.js): a frost
   grid, slate axis labels, an ink tooltip in the mono face; a Signal line
   that shows its point under the pointer; pale bars (#c9d5ff) that turn
   Signal under it. Same look here, no library. Overview and Savings share
   them. */

/* Keyboard: the plot takes focus; ← → step through the months and show
   each one's tooltip, as the pointer does. A screen reader hears the whole
   chart at once, from the plot's label. */
function keys(n: number, on: number | null, set: (i: number | null) => void) {
  return {
    tabIndex: 0,
    onFocus: () => set(n - 1),
    onBlur: () => set(null),
    onKeyDown: (e: KeyboardEvent) => {
      const i = on ?? n - 1;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        set(Math.min(n - 1, Math.max(0, i + (e.key === "ArrowRight" ? 1 : -1))));
      } else if (e.key === "Home" || e.key === "End") {
        e.preventDefault();
        set(e.key === "Home" ? 0 : n - 1);
      }
    },
  };
}

/* Axis labels (left of the plot) and gridlines (in it): `steps` + 1 of
   each, every label centred on its line. */
const at = (i: number, steps: number) => `${(i / steps) * 100}%`;
function Ticks({ max, steps }: { max: number; steps: number }) {
  return (
    <div className={c.ticks} aria-hidden="true">
      {Array.from({ length: steps + 1 }, (_, i) => (
        <span key={i} style={{ top: at(i, steps) }}>
          {axisMoney(max - (max / steps) * i)}
        </span>
      ))}
    </div>
  );
}
function Grid({ steps }: { steps: number }) {
  return (
    <div className={c.gridlines} aria-hidden="true">
      {Array.from({ length: steps + 1 }, (_, i) => (
        <i key={i} style={{ top: at(i, steps) }} />
      ))}
    </div>
  );
}

/** A monotone curve through the points, in a 100 × 100 box. */
function curve(values: readonly number[], max: number) {
  const pts = values.map((v, i) => ({ x: (i / (values.length - 1)) * 100, y: 100 - (v / max) * 100 }));
  let d = `M${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const cx = (a.x + b.x) / 2;
    d += ` C ${cx} ${a.y}, ${cx} ${b.y}, ${b.x} ${b.y}`;
  }
  return { d, pts };
}

export function LineChart({
  values,
  labels,
  max,
  steps = 3,
  height,
  xLabels = false,
  label,
  name,
}: {
  values: readonly number[];
  labels: string[];
  max: number;
  steps?: number;
  height: number;
  /** what the chart is, for a screen reader: "Total recovered all-time" */
  name: string;
  /** month names under the plot (Savings); Overview's has none */
  xLabels?: boolean;
  /** the tooltip's second line: "$X to date" */
  label: (v: number) => string;
}) {
  const [on, setOn] = useState<number | null>(null);
  const line = curve(values, max);
  return (
    <div className={c.chart} style={{ gridTemplateRows: `${height}px auto` }}>
      <div className={c.axisCol}>
        <Ticks max={max} steps={steps} />
      </div>
      <div
        className={c.plot}
        role="img"
        aria-label={`${name}: ${labels.map((l, i) => `${l}, ${label(values[i])}`).join("; ")}`}
        {...keys(values.length, on, setOn)}
      >
        <Grid steps={steps} />
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={c.lineSvg} aria-hidden="true">
          <path d={line.d} className={c.line} vectorEffect="non-scaling-stroke" />
        </svg>
        {line.pts.map((pt, i) => (
          <span
            key={i}
            className={`${c.point} ${on === i ? c.pointOn : ""}`}
            style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
            aria-hidden="true"
          />
        ))}
        {/* the hover: whichever month's column the pointer is in */}
        <div className={c.hits} onMouseLeave={() => setOn(null)}>
          {values.map((_, i) => (
            <span key={i} onMouseEnter={() => setOn(i)} />
          ))}
        </div>
        {line.pts.map((pt, i) => (
          <span
            key={i}
            className={`${p.tip} ${c.lineTip} ${on === i ? p.tipOn : ""}`}
            style={{ left: `${Math.min(Math.max(pt.x, 14), 86)}%`, top: `${pt.y}%` }}
            aria-hidden="true"
            suppressHydrationWarning
          >
            <b>{labels[i]}</b>
            {label(values[i])}
          </span>
        ))}
      </div>
      {xLabels && <XLabels labels={labels} on={on} points />}
    </div>
  );
}

export function BarChart({
  values,
  labels,
  max,
  steps = 3,
  height,
  width = "62%",
  name,
}: {
  values: readonly number[];
  labels: string[];
  max: number;
  steps?: number;
  height: number;
  /** the bar's share of its column: Chart.js' categoryPercentage */
  width?: string;
  /** what the chart is, for a screen reader */
  name: string;
}) {
  const [on, setOn] = useState<number | null>(null);
  return (
    <div className={c.chart} style={{ gridTemplateRows: `${height}px auto` }}>
      <div className={c.axisCol}>
        <Ticks max={max} steps={steps} />
      </div>
      <div
        className={c.plot}
        role="img"
        aria-label={`${name}: ${labels.map((l, i) => `${l}, ${money(values[i])}`).join("; ")}`}
        {...keys(values.length, on, setOn)}
      >
        <Grid steps={steps} />
        <div className={c.cols}>
          {values.map((v, i) => (
            <div key={i} className={c.col} onMouseEnter={() => setOn(i)} onMouseLeave={() => setOn(null)}>
              <span
                className={`${c.bar} ${on === i ? c.barOn : ""}`}
                style={{ height: `${(v / max) * 100}%`, width }}
              >
                <span className={`${p.tip} ${c.barTip} ${on === i ? p.tipOn : ""}`} suppressHydrationWarning>
                  {labels[i]} · {money(v)}
                </span>
              </span>
            </div>
          ))}
        </div>
      </div>
      <XLabels labels={labels} on={on} />
    </div>
  );
}

/** Month names: centred under each bar, or — `points` — under each point of
    a line, which runs edge to edge. */
function XLabels({ labels, on, points = false }: { labels: string[]; on: number | null; points?: boolean }) {
  return (
    <div className={`${c.labels} ${points ? c.atPoints : ""}`} aria-hidden="true">
      {labels.map((l, i) => (
        <span
          key={i}
          className={on === i ? c.labelOn : ""}
          style={points ? { left: `${(i / (labels.length - 1)) * 100}%` } : undefined}
          suppressHydrationWarning
        >
          {l}
        </span>
      ))}
    </div>
  );
}

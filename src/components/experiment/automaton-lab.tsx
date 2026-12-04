"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import {
  EPS,
  simulate,
  type Automaton,
  type Transition,
} from "@/engine/automata/automaton";
import { normalizeTransitionSymbol } from "@/lib/transition-symbol";

/* ------------------------------------------------------------------ *
 * Types & constants
 * ------------------------------------------------------------------ */

interface Node {
  id: string;
  x: number;
  y: number;
  label: string;
  start: boolean;
  accept: boolean;
}

type Mode = "select" | "state" | "transition" | "delete";

type Drag =
  | { type: "move"; id: string; dx: number; dy: number }
  | { type: "transition"; from: string; x: number; y: number };

interface Preset {
  nodes: Node[];
  transitions: Transition[];
}

const R = 22;
const W = 960;
const H = 560;

function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v));
}

/* ------------------------------------------------------------------ *
 * Presets
 * ------------------------------------------------------------------ */

const presets: Record<string, Preset> = {
  "dfa-ab": {
    nodes: [
      { id: "q0", x: 150, y: 300, label: "q0", start: true, accept: false },
      { id: "q1", x: 410, y: 300, label: "q1", start: false, accept: false },
      { id: "q2", x: 660, y: 300, label: "q2", start: false, accept: true },
    ],
    transitions: [
      { from: "q0", symbol: "a", to: "q1" },
      { from: "q0", symbol: "b", to: "q0" },
      { from: "q1", symbol: "a", to: "q1" },
      { from: "q1", symbol: "b", to: "q2" },
      { from: "q2", symbol: "a", to: "q1" },
      { from: "q2", symbol: "b", to: "q0" },
    ],
  },
  "nfa-ab": {
    nodes: [
      { id: "q0", x: 170, y: 320, label: "q0", start: true, accept: false },
      { id: "q1", x: 470, y: 170, label: "q1", start: false, accept: false },
      { id: "q2", x: 680, y: 320, label: "q2", start: false, accept: true },
    ],
    transitions: [
      { from: "q0", symbol: "a", to: "q0" },
      { from: "q0", symbol: "a", to: "q1" },
      { from: "q0", symbol: "b", to: "q0" },
      { from: "q1", symbol: "b", to: "q2" },
    ],
  },
  "enfa-ab": {
    nodes: [
      { id: "q0", x: 180, y: 300, label: "q0", start: true, accept: false },
      { id: "q1", x: 480, y: 150, label: "q1", start: false, accept: false },
      { id: "q2", x: 480, y: 330, label: "q2", start: false, accept: false },
      { id: "q3", x: 720, y: 300, label: "q3", start: false, accept: true },
    ],
    transitions: [
      { from: "q0", symbol: EPS, to: "q1" },
      { from: "q0", symbol: EPS, to: "q2" },
      { from: "q1", symbol: "b", to: "q3" },
      { from: "q2", symbol: "a", to: "q2" },
      { from: "q2", symbol: EPS, to: "q1" },
    ],
  },
};

/* ------------------------------------------------------------------ *
 * Geometry helpers (pure)
 * ------------------------------------------------------------------ */

function quad(p0: number, c: number, p1: number, t: number) {
  const a = (1 - t) * (1 - t);
  const b = 2 * (1 - t) * t;
  const d = t * t;
  return a * p0 + b * c + d * p1;
}

function quadTan(p0: number, c: number, p1: number, t: number) {
  return 2 * (1 - t) * (c - p0) + 2 * t * (p1 - c);
}

function arrowPoints(x: number, y: number, angle: number, size = 9) {
  const a1 = angle + Math.PI * 0.8;
  const a2 = angle - Math.PI * 0.8;
  const x1 = x + Math.cos(a1) * size;
  const y1 = y + Math.sin(a1) * size;
  const x2 = x + Math.cos(a2) * size;
  const y2 = y + Math.sin(a2) * size;
  return `${x},${y} ${x1},${y1} ${x2},${y2}`;
}

interface EdgeViz {
  d: string;
  arrow: { x: number; y: number; angle: number };
  label: { x: number; y: number };
}

function normalEdgeViz(f: Node, t: Node, reverse: boolean): EdgeViz {
  const dx = t.x - f.x;
  const dy = t.y - f.y;
  const dist = Math.hypot(dx, dy) || 1;
  const nx = -dy / dist;
  const ny = dx / dist;
  const off = reverse ? -34 : 30;
  const mx = (f.x + t.x) / 2;
  const my = (f.y + t.y) / 2;
  const cx = mx + nx * off;
  const cy = my + ny * off;
  const d = `M ${f.x} ${f.y} Q ${cx} ${cy} ${t.x} ${t.y}`;
  const ht = 0.8;
  const hx = quad(f.x, cx, t.x, ht);
  const hy = quad(f.y, cy, t.y, ht);
  const angle = Math.atan2(quadTan(f.y, cy, t.y, ht), quadTan(f.x, cx, t.x, ht));
  const lx = quad(f.x, cx, t.x, 0.5);
  const ly = quad(f.y, cy, t.y, 0.5);
  const lpad = off > 0 ? 12 : -12;
  return {
    d,
    arrow: { x: hx, y: hy, angle },
    label: { x: lx + nx * lpad, y: ly + ny * lpad },
  };
}

interface SelfViz {
  cx: number;
  cy: number;
  r: number;
  arrow: { x: number; y: number; angle: number };
  label: { x: number; y: number };
}

function selfLoopViz(f: Node): SelfViz {
  const cx = f.x;
  const cy = f.y - 34;
  const r = 15;
  return {
    cx,
    cy,
    r,
    arrow: { x: cx, y: cy - r, angle: 0 },
    label: { x: cx, y: cy - r - 8 },
  };
}

interface EdgeGroup {
  key: string;
  from: string;
  to: string;
  symbols: string[];
  transitions: Transition[];
}

function buildEdgeGroups(transitions: Transition[]): EdgeGroup[] {
  const groups = new Map<string, EdgeGroup>();
  for (const tr of transitions) {
    const key = tr.from + "->" + tr.to;
    if (!groups.has(key)) groups.set(key, { key, from: tr.from, to: tr.to, symbols: [], transitions: [] });
    const g = groups.get(key)!;
    g.symbols.push(tr.symbol);
    g.transitions.push(tr);
  }
  return [...groups.values()];
}

/* ------------------------------------------------------------------ *
 * Component
 * ------------------------------------------------------------------ */

export function AutomatonLab() {
  const [nodes, setNodes] = useState<Node[]>(presets["dfa-ab"].nodes);
  const [transitions, setTransitions] = useState<Transition[]>(presets["dfa-ab"].transitions);
  const [mode, setMode] = useState<Mode>("select");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [symbol, setSymbol] = useState("a");
  const normalizedSymbol = normalizeTransitionSymbol(symbol);
  const [input, setInput] = useState("aab");
  const [stepIndex, setStepIndex] = useState(0);
  const [running, setRunning] = useState(false);
  const [drag, setDrag] = useState<Drag | null>(null);
  const labelCounter = useRef(3);
  const svgRef = useRef<SVGSVGElement>(null);

  const automaton: Automaton = useMemo(() => {
    const start = nodes.find((n) => n.start)?.id ?? "";
    return {
      states: nodes.map((n) => n.id),
      alphabet: [...new Set(transitions.map((t) => t.symbol).filter((s) => s !== EPS))],
      start,
      accepts: nodes.filter((n) => n.accept).map((n) => n.id),
      transitions,
    };
  }, [nodes, transitions]);

  const sim = useMemo(() => (automaton.start ? simulate(automaton, input) : null), [automaton, input]);
  const idx = sim ? Math.min(stepIndex, sim.steps.length - 1) : 0;
  const active = sim ? sim.steps[idx].active : [];
  const activeSet = new Set(active);
  const usedKeys = useMemo(
    () => new Set((sim ? sim.steps[idx].used : []).map((t) => `${t.from}\u0000${t.symbol}\u0000${t.to}`)),
    [sim, idx],
  );

  const nodeMap = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);
  const groups = useMemo(() => buildEdgeGroups(transitions), [transitions]);

  const edgeLabels = useMemo(() => {
    const out: { x: number; y: number; key: string }[] = [];
    for (const g of groups) {
      const f = nodeMap.get(g.from);
      const t = nodeMap.get(g.to);
      if (!f || !t) continue;
      if (f.id === t.id) {
        const v = selfLoopViz(f);
        out.push({ x: v.label.x, y: v.label.y, key: g.key });
      } else {
        const v = normalEdgeViz(f, t, groups.some((o) => o.from === t.id && o.to === f.id));
        out.push({ x: v.label.x, y: v.label.y, key: g.key });
      }
    }
    return out;
  }, [groups, nodeMap]);

  /* ----- interactions ----- */

  function toLocal(e: ReactPointerEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (W / rect.width),
      y: (e.clientY - rect.top) * (H / rect.height),
    };
  }

  function stateAt(p: { x: number; y: number }) {
    let best: Node | null = null;
    let bestD = 26;
    for (const n of nodes) {
      const d = Math.hypot(p.x - n.x, p.y - n.y);
      if (d <= bestD) {
        best = n;
        bestD = d;
      }
    }
    return best;
  }

  function resetPlayback() {
    setStepIndex(0);
    setRunning(false);
  }

  function addNode(x: number, y: number) {
    resetPlayback();
    const label = "q" + labelCounter.current++;
    setNodes((ns) => [
      ...ns,
      { id: label, x: clamp(x, R, W - R), y: clamp(y, R, H - R), label, start: ns.length === 0, accept: false },
    ]);
  }

  function removeState(id: string) {
    resetPlayback();
    setNodes((ns) => ns.filter((n) => n.id !== id));
    setTransitions((ts) => ts.filter((t) => t.from !== id && t.to !== id));
    setSelectedId((s) => (s === id ? null : s));
  }

  function loadPreset(name: keyof typeof presets) {
    const p = presets[name];
    setNodes(p.nodes);
    setTransitions(p.transitions);
    setSelectedId(null);
    setDrag(null);
    setStepIndex(0);
    setRunning(false);
    labelCounter.current = p.nodes.length;
  }

  function onPointerDown(e: ReactPointerEvent<SVGSVGElement>) {
    if (e.button !== 0) return;
    e.preventDefault();
    const p = toLocal(e);
    const hit = stateAt(p);

    if (mode === "delete") {
      if (hit) {
        removeState(hit.id);
        return;
      }
      const el = edgeLabels.find((l) => Math.hypot(p.x - l.x, p.y - l.y) <= 18);
      if (el) {
        resetPlayback();
        setTransitions((ts) => ts.filter((t) => t.from + "->" + t.to !== el.key));
      }
      return;
    }
    if (mode === "state") {
      if (!hit) addNode(p.x, p.y);
      return;
    }
    if (mode === "transition") {
      if (hit && normalizedSymbol !== null) setDrag({ type: "transition", from: hit.id, x: p.x, y: p.y });
      return;
    }
    // select / move
    if (hit) {
      setSelectedId(hit.id);
      setDrag({ type: "move", id: hit.id, dx: p.x - hit.x, dy: p.y - hit.y });
    } else {
      setSelectedId(null);
    }
  }

  function onPointerMove(e: ReactPointerEvent<SVGSVGElement>) {
    if (!drag) return;
    const p = toLocal(e);
    if (drag.type === "move") {
      setNodes((ns) =>
        ns.map((n) =>
          n.id === drag.id ? { ...n, x: clamp(p.x - drag.dx, R, W - R), y: clamp(p.y - drag.dy, R, H - R) } : n,
        ),
      );
    } else if (drag.type === "transition") {
      setDrag({ ...drag, x: p.x, y: p.y });
    }
  }

  function onPointerUp(e: ReactPointerEvent<SVGSVGElement>) {
    if (!drag) return;
    if (drag.type === "transition") {
      const p = toLocal(e);
      const hit = stateAt(p);
      if (hit && normalizedSymbol !== null) {
        resetPlayback();
        setTransitions((ts) => [...ts, { from: drag.from, symbol: normalizedSymbol, to: hit.id }]);
      }
    }
    setDrag(null);
  }

  /* ----- simulation controls ----- */

  function stepForward() {
    if (!sim) return;
    setRunning(false);
    setStepIndex((i) => Math.min(i + 1, sim.steps.length - 1));
  }

  function run() {
    if (running || !sim) return;
    setStepIndex(0);
    setRunning(sim.steps.length > 1);
  }

  useEffect(() => {
    if (!running || !sim || stepIndex >= sim.steps.length - 1) return;
    const t = setTimeout(() => {
      const next = Math.min(stepIndex + 1, sim.steps.length - 1);
      setStepIndex(next);
      if (next === sim.steps.length - 1) setRunning(false);
    }, 650);
    return () => clearTimeout(t);
  }, [running, stepIndex, sim]);

  const finalStep = sim ? idx === sim.steps.length - 1 : false;
  const statusText = !sim
    ? "Draw a start state and a few transitions, then simulate."
    : input.length === 0
      ? `${sim.accepted ? "ACCEPT ✅" : "REJECT ❌"} · input is ε (empty string)`
      : `${finalStep ? (sim.accepted ? "ACCEPT ✅" : "REJECT ❌") : "running…"} · read ${Math.min(idx, input.length)}/${input.length} · active {${active.slice().sort().join(", ") || "∅"}}`;

  const selected = selectedId ? nodeMap.get(selectedId) : null;

  /* ----- render ----- */

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
      {/* canvas */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="relative aspect-[12/7] w-full">
          <svg
            ref={svgRef}
            viewBox="0 0 960 560"
            className="lab-grid absolute inset-0 h-full w-full touch-none"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerLeave={() => setDrag(null)}
            style={{ cursor: mode === "select" ? "default" : mode === "delete" ? "not-allowed" : "crosshair" }}
          >
            {/* edges */}
            {groups.map((g) => {
              const f = nodeMap.get(g.from);
              const t = nodeMap.get(g.to);
              if (!f || !t) return null;
              const isActive = g.transitions.some((tr) => usedKeys.has(`${tr.from}\u0000${tr.symbol}\u0000${tr.to}`));
              const color = isActive ? "#16a34a" : "#64748b";
              const label = g.symbols.slice().sort().join(",");
              if (f.id === t.id) {
                const v = selfLoopViz(f);
                return (
                  <g key={g.key}>
                    <circle cx={v.cx} cy={v.cy} r={v.r} fill="none" stroke={color} strokeWidth={2} />
                    <polygon points={arrowPoints(v.arrow.x, v.arrow.y, v.arrow.angle)} fill={color} />
                    <text
                      x={v.label.x}
                      y={v.label.y - 2}
                      textAnchor="middle"
                      fontSize={13}
                      fontFamily="ui-monospace, Consolas, monospace"
                      fill={color}
                    >
                      {label}
                    </text>
                  </g>
                );
              }
              const v = normalEdgeViz(f, t, groups.some((o) => o.from === t.id && o.to === f.id));
              return (
                <g key={g.key}>
                  <path d={v.d} fill="none" stroke={color} strokeWidth={2} />
                  <polygon points={arrowPoints(v.arrow.x, v.arrow.y, v.arrow.angle)} fill={color} />
                  <text
                    x={v.label.x}
                    y={v.label.y}
                    textAnchor="middle"
                    fontSize={13}
                    fontFamily="ui-monospace, Consolas, monospace"
                    fill={color}
                  >
                    {label}
                  </text>
                </g>
              );
            })}

            {/* temp transition line while dragging */}
            {drag && drag.type === "transition" && nodeMap.get(drag.from) && (
              <line
                x1={nodeMap.get(drag.from)!.x}
                y1={nodeMap.get(drag.from)!.y}
                x2={drag.x}
                y2={drag.y}
                stroke="#6366f1"
                strokeWidth={2}
                strokeDasharray="5 5"
              />
            )}

            {/* nodes */}
            {nodes.map((n) => {
              const isActive = activeSet.has(n.id);
              const isSel = n.id === selectedId;
              const fill = isActive ? "#bbf7d0" : "#ffffff";
              const stroke = isSel ? "#2563eb" : isActive ? "#16a34a" : "#475569";
              const sw = isSel ? 3 : isActive ? 2.5 : 2;
              return (
                <g key={n.id}>
                  {n.accept && <circle cx={n.x} cy={n.y} r={R + 6} fill="none" stroke={stroke} strokeWidth={sw} />}
                  <circle cx={n.x} cy={n.y} r={R} fill={fill} stroke={stroke} strokeWidth={sw} />
                  <text
                    x={n.x}
                    y={n.y + 4}
                    textAnchor="middle"
                    fontSize={14}
                    fontFamily="ui-monospace, Consolas, monospace"
                    fill="#0f172a"
                  >
                    {n.label}
                  </text>
                </g>
              );
            })}

            {/* start arrows */}
            {nodes
              .filter((n) => n.start)
              .map((n) => (
                <g key={"start-" + n.id}>
                  <line x1={n.x - R - 22} y1={n.y} x2={n.x - R} y2={n.y} stroke="#0f172a" strokeWidth={2} />
                  <polygon points={arrowPoints(n.x - R, n.y, 0)} fill="#0f172a" />
                </g>
              ))}
          </svg>
        </div>
      </div>

      {/* controls */}
      <div className="flex flex-col gap-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ["select", "Select / Move"],
                ["state", "＋ Add state"],
                ["transition", "→ Transition"],
                ["delete", "✕ Delete"],
              ] as [Mode, string][]
            ).map(([m, label]) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`rounded-md border px-2.5 py-1.5 text-xs font-medium ${
                  mode === m ? "border-accent bg-accent text-white" : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <label className="mt-3 flex items-center gap-2 text-sm text-slate-600">
            symbol
            <input
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              className="w-16 rounded-md border border-slate-300 px-2 py-1 text-sm"
              aria-invalid={normalizedSymbol === null}
              aria-describedby={normalizedSymbol === null ? "transition-symbol-error" : undefined}
              title="Symbol for the next transition. Leave empty (or type ε / eps) for an epsilon transition."
            />
          </label>
          {normalizedSymbol === null && (
            <p id="transition-symbol-error" role="alert" className="mt-2 text-xs text-red-600">
              Use one symbol, or leave empty / type ε for an epsilon transition.
            </p>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex flex-wrap gap-1.5">
            {(["dfa-ab", "nfa-ab", "enfa-ab"] as const).map((p) => (
              <button
                key={p}
                onClick={() => loadPreset(p)}
                className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                {p === "dfa-ab" ? "Ends with ab · DFA" : p === "nfa-ab" ? "Ends with ab · NFA" : "a*b · ε-NFA"}
              </button>
            ))}
          </div>
          <button
            onClick={() => {
              resetPlayback();
              setNodes([]);
              setTransitions([]);
              setSelectedId(null);
              labelCounter.current = 0;
            }}
            className="mt-2 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            Clear all
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <label className="flex items-center gap-2 text-sm text-slate-600">
            Input string
            <input
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setStepIndex(0);
                setRunning(false);
              }}
              placeholder="e.g. aab"
              className="w-28 rounded-md border border-slate-300 px-2 py-1 text-sm"
            />
          </label>
          <div className="mt-3 flex gap-2">
            <button
              disabled={!sim}
              onClick={stepForward}
              className="flex-1 rounded-md bg-accent px-2 py-1.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-40"
            >
              Step
            </button>
            <button
              disabled={!sim || running}
              onClick={run}
              className="flex-1 rounded-md bg-accent px-2 py-1.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-40"
            >
              Run ▶
            </button>
            <button
              onClick={() => {
                setStepIndex(0);
                setRunning(false);
              }}
              className="flex-1 rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              Reset
            </button>
          </div>
          <div
            className={`mt-3 min-h-[3rem] rounded-md border p-2 font-mono text-xs leading-relaxed ${
              finalStep
                ? sim?.accepted
                  ? "border-green-200 bg-green-50 text-green-800"
                  : "border-red-200 bg-red-50 text-red-800"
                : "border-indigo-100 bg-indigo-50 text-indigo-900"
            }`}
          >
            {statusText}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="font-mono text-sm">{selected ? `${selected.label}${selected.start ? " · start" : ""}${selected.accept ? " · accept" : ""}` : "no state selected"}</div>
          <div className="mt-2 flex flex-col gap-1.5">
            <button
              disabled={!selected}
              onClick={() => {
                resetPlayback();
                setNodes((ns) => ns.map((n) => ({ ...n, start: n.id === selectedId })));
              }}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40"
            >
              Make start
            </button>
            <button
              disabled={!selected}
              onClick={() => {
                resetPlayback();
                setNodes((ns) => ns.map((n) => (n.id === selectedId ? { ...n, accept: !n.accept } : n)));
              }}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40"
            >
              Toggle accept
            </button>
            <button
              disabled={!selected}
              onClick={() => selectedId && removeState(selectedId)}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-40"
            >
              Delete state
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

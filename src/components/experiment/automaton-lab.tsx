"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  EPS,
  isDeterministic,
  simulate,
  type Automaton,
  type Transition,
} from "@/engine/automata/automaton";
import { Icon, type IconName } from "@/components/site/icon";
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
  const angle = Math.atan2(
    quadTan(f.y, cy, t.y, ht),
    quadTan(f.x, cx, t.x, ht),
  );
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
    if (!groups.has(key))
      groups.set(key, {
        key,
        from: tr.from,
        to: tr.to,
        symbols: [],
        transitions: [],
      });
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
  const [transitions, setTransitions] = useState<Transition[]>(
    presets["dfa-ab"].transitions,
  );
  const [presetName, setPresetName] = useState("dfa-ab");
  const [targetId, setTargetId] = useState("");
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
      alphabet: [
        ...new Set(transitions.map((t) => t.symbol).filter((s) => s !== EPS)),
      ],
      start,
      accepts: nodes.filter((n) => n.accept).map((n) => n.id),
      transitions,
    };
  }, [nodes, transitions]);

  const sim = useMemo(
    () => (automaton.start ? simulate(automaton, input) : null),
    [automaton, input],
  );
  const idx = sim ? Math.min(stepIndex, sim.steps.length - 1) : 0;
  const active = sim ? sim.steps[idx].active : [];
  const activeSet = new Set(active);
  const usedKeys = useMemo(
    () =>
      new Set(
        (sim ? sim.steps[idx].used : []).map(
          (t) => `${t.from}\u0000${t.symbol}\u0000${t.to}`,
        ),
      ),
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
        const v = normalEdgeViz(
          f,
          t,
          groups.some((o) => o.from === t.id && o.to === f.id),
        );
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
    setPresetName("");
    setStepIndex(0);
    setRunning(false);
  }

  function addNode(x: number, y: number) {
    resetPlayback();
    const label = "q" + labelCounter.current++;
    setSelectedId(label);
    setNodes((ns) => [
      ...ns,
      {
        id: label,
        x: clamp(x, R, W - R),
        y: clamp(y, R, H - R),
        label,
        start: ns.length === 0,
        accept: false,
      },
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
    setPresetName(name);
    setTargetId("");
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
        setTransitions((ts) =>
          ts.filter((t) => t.from + "->" + t.to !== el.key),
        );
      }
      return;
    }
    if (mode === "state") {
      if (!hit) addNode(p.x, p.y);
      return;
    }
    if (mode === "transition") {
      if (hit && normalizedSymbol !== null)
        setDrag({ type: "transition", from: hit.id, x: p.x, y: p.y });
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
          n.id === drag.id
            ? {
                ...n,
                x: clamp(p.x - drag.dx, R, W - R),
                y: clamp(p.y - drag.dy, R, H - R),
              }
            : n,
        ),
      );
    } else if (drag.type === "transition") {
      setDrag({ ...drag, x: p.x, y: p.y });
    }
  }

  function addTransition(from: string, to: string) {
    if (normalizedSymbol === null) return;
    resetPlayback();
    setTransitions((ts) =>
      ts.some(
        (t) => t.from === from && t.to === to && t.symbol === normalizedSymbol,
      )
        ? ts
        : [...ts, { from, to, symbol: normalizedSymbol }],
    );
  }

  function onPointerUp(e: ReactPointerEvent<SVGSVGElement>) {
    if (!drag) return;
    if (drag.type === "transition") {
      const p = toLocal(e);
      const hit = stateAt(p);
      if (hit && normalizedSymbol !== null) {
        addTransition(drag.from, hit.id);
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
    if (!sim) return;
    if (running) {
      setRunning(false);
      return;
    }
    if (stepIndex >= sim.steps.length - 1) setStepIndex(0);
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
  const selected = selectedId ? nodeMap.get(selectedId) : null;

  /* ----- render ----- */

  return (
    <section className="lab-shell" aria-label="Automaton editor and simulator">
      <div className="lab-toolbar">
        <div className="tool-group" role="group" aria-label="Canvas tools">
          {(
            [
              ["select", "Select", "cursor"],
              ["state", "Add state", "circle"],
              ["transition", "Connect", "connect"],
              ["delete", "Delete", "trash"],
            ] as [Mode, string, IconName][]
          ).map(([value, label, icon]) => (
            <button
              key={value}
              className="tool-button"
              aria-pressed={mode === value}
              onClick={() => setMode(value)}
            >
              <Icon name={icon} size={18} />
              {label}
            </button>
          ))}
        </div>
        <label className="lab-preset">
          Example machine
          <select
            value={presetName}
            onChange={(e) => loadPreset(e.target.value)}
          >
            <option value="" disabled>
              Custom machine
            </option>
            <option value="dfa-ab">Ends with ab · DFA</option>
            <option value="nfa-ab">Ends with ab · NFA</option>
            <option value="enfa-ab">a*b · ε-NFA</option>
          </select>
        </label>
      </div>
      <div className="lab-workspace">
        <div className="lab-canvas-column">
          <div className="canvas-heading">
            <span>
              <Icon name="connect" size={17} />
              Your machine
              <span className="badge">
                {nodes.length
                  ? transitions.some((t) => t.symbol === EPS)
                    ? "ε-NFA"
                    : isDeterministic(automaton)
                      ? "DFA"
                      : "NFA"
                  : "New machine"}
              </span>
            </span>
            <span className="canvas-count">
              {nodes.length} states · {transitions.length} transitions
            </span>
          </div>
          <div className="canvas-scroll">
            <div className="canvas-surface">
              <svg
                aria-label="Automaton drawing canvas. Use the state and connection controls for keyboard editing."
                ref={svgRef}
                viewBox="0 0 960 560"
                className="lab-grid absolute inset-0 h-full w-full touch-none"
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerLeave={() => setDrag(null)}
                style={{
                  cursor:
                    mode === "select"
                      ? "default"
                      : mode === "delete"
                        ? "not-allowed"
                        : "crosshair",
                }}
              >
                {/* edges */}
                {groups.map((g) => {
                  const f = nodeMap.get(g.from);
                  const t = nodeMap.get(g.to);
                  if (!f || !t) return null;
                  const isActive = g.transitions.some((tr) =>
                    usedKeys.has(`${tr.from}\u0000${tr.symbol}\u0000${tr.to}`),
                  );
                  const color = isActive ? "#17765a" : "#64748b";
                  const label = g.symbols.slice().sort().join(",");
                  if (f.id === t.id) {
                    const v = selfLoopViz(f);
                    return (
                      <g key={g.key}>
                        <circle
                          cx={v.cx}
                          cy={v.cy}
                          r={v.r}
                          fill="none"
                          stroke={color}
                          strokeWidth={2}
                        />
                        <polygon
                          points={arrowPoints(
                            v.arrow.x,
                            v.arrow.y,
                            v.arrow.angle,
                          )}
                          fill={color}
                        />
                        <text
                          x={v.label.x}
                          y={v.label.y - 2}
                          textAnchor="middle"
                          fontSize={18}
                          fontFamily="var(--font-jetbrains), monospace"
                          fill={color}
                        >
                          {label}
                        </text>
                      </g>
                    );
                  }
                  const v = normalEdgeViz(
                    f,
                    t,
                    groups.some((o) => o.from === t.id && o.to === f.id),
                  );
                  return (
                    <g key={g.key}>
                      <path
                        d={v.d}
                        fill="none"
                        stroke={color}
                        strokeWidth={2}
                      />
                      <polygon
                        points={arrowPoints(
                          v.arrow.x,
                          v.arrow.y,
                          v.arrow.angle,
                        )}
                        fill={color}
                      />
                      <text
                        x={v.label.x}
                        y={v.label.y}
                        textAnchor="middle"
                        fontSize={18}
                        fontFamily="var(--font-jetbrains), monospace"
                        fill={color}
                      >
                        {label}
                      </text>
                    </g>
                  );
                })}

                {/* temp transition line while dragging */}
                {drag &&
                  drag.type === "transition" &&
                  nodeMap.get(drag.from) && (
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
                  const fill = isActive ? "#e3f4ec" : "#ffffff";
                  const stroke = isSel
                    ? "#5750d7"
                    : isActive
                      ? "#17765a"
                      : "#475569";
                  const sw = isSel ? 3 : isActive ? 2.5 : 2;
                  return (
                    <g
                      key={n.id}
                      tabIndex={0}
                      role="button"
                      aria-label={
                        n.label +
                        (n.start ? ", start state" : "") +
                        (n.accept ? ", accepting state" : "")
                      }
                      aria-pressed={isSel}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedId(n.id);
                        }
                      }}
                    >
                      {n.accept && (
                        <circle
                          cx={n.x}
                          cy={n.y}
                          r={R + 6}
                          fill="none"
                          stroke={stroke}
                          strokeWidth={sw}
                        />
                      )}
                      <circle
                        cx={n.x}
                        cy={n.y}
                        r={R}
                        fill={fill}
                        stroke={stroke}
                        strokeWidth={sw}
                      />
                      <text
                        x={n.x}
                        y={n.y + 4}
                        textAnchor="middle"
                        fontSize={18}
                        fontFamily="var(--font-jetbrains), monospace"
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
                      <line
                        x1={n.x - R - 22}
                        y1={n.y}
                        x2={n.x - R}
                        y2={n.y}
                        stroke="#0f172a"
                        strokeWidth={2}
                      />
                      <polygon
                        points={arrowPoints(n.x - R, n.y, 0)}
                        fill="#0f172a"
                      />
                    </g>
                  ))}
              </svg>
            </div>
          </div>
          <div className="canvas-hint">
            <Icon name="info" size={15} />
            {mode === "select"
              ? "Select a state to edit it. Drag to move it."
              : mode === "state"
                ? "Click an empty spot to add a state. The first state is the start."
                : mode === "transition"
                  ? "Drag from one state to another. Use the same state for a loop."
                  : "Click a state or a transition label to remove it."}
          </div>
          <section className="sim-panel" aria-label="String simulation">
            <div className="sim-input-row">
              <label>
                <span className="field-label">Test a string</span>
                <input
                  className="field mono"
                  value={input}
                  onChange={(e) => {
                    setInput(e.target.value);
                    setStepIndex(0);
                    setRunning(false);
                  }}
                  placeholder="e.g. aab"
                  spellCheck={false}
                  autoComplete="off"
                />
              </label>
              <div className="sim-controls">
                <button
                  className="button primary"
                  onClick={run}
                  disabled={!sim}
                >
                  <Icon name={running ? "pause" : "play"} size={17} />
                  {running ? "Pause" : "Run"}
                </button>
                <button
                  className="button"
                  onClick={stepForward}
                  disabled={!sim || finalStep}
                >
                  <Icon name="step" size={17} />
                  Step
                </button>
                <button
                  className="button icon-only"
                  aria-label="Reset simulation"
                  onClick={() => {
                    setStepIndex(0);
                    setRunning(false);
                  }}
                >
                  <Icon name="reset" size={18} />
                </button>
              </div>
            </div>
            <div className="sim-trace">
              <span className="muted" style={{ fontSize: ".75rem" }}>
                INPUT
              </span>
              <div
                className="demo-tape"
                aria-label={`Input: ${input || "empty string"}`}
              >
                {Array.from(input).map((ch, i) => (
                  <span
                    className={`tape-cell ${sim && i < idx ? "consumed" : sim && i === idx ? "current" : ""}`}
                    key={i}
                  >
                    {ch}
                  </span>
                ))}
                {!input && <span className="tape-cell">ε</span>}
              </div>
              <span className="sim-read">
                {idx} / {Array.from(input).length} symbols read
              </span>
            </div>
            <div
              className={`sim-status ${finalStep ? (sim?.accepted ? "success" : "failure") : ""}`}
              role="status"
            >
              <Icon
                name={finalStep ? (sim?.accepted ? "check" : "close") : "info"}
                size={19}
              />
              <div>
                <strong>
                  {!sim
                    ? "Choose a start state to begin"
                    : finalStep
                      ? sim.accepted
                        ? "String accepted"
                        : "String rejected"
                      : idx === 0
                        ? "Ready when you are"
                        : "Following the string"}
                </strong>
                <p>
                  {!sim
                    ? "Add a state, select it, and choose Make start."
                    : finalStep
                      ? sim.accepted
                        ? "All input has been read. At least one active state is accepting."
                        : "All input has been read. No active state is accepting."
                      : `Active states: {${active.join(", ") || "∅"}}. ${idx === 0 ? "Press Run to animate, or Step to go one symbol at a time." : `Just read “${sim.steps[idx].symbol}”.`}`}
                </p>
              </div>
            </div>
          </section>
        </div>
        <aside className="lab-inspector" aria-label="Machine settings">
          <section className="inspector-section">
            <h2>State settings</h2>
            <label className="field-label" htmlFor="selected-state">
              Selected state
            </label>
            <select
              className="field"
              id="selected-state"
              value={selectedId ?? ""}
              onChange={(e) => setSelectedId(e.target.value || null)}
            >
              <option value="">Select a state…</option>
              {nodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.label}
                  {n.start ? " · start" : ""}
                  {n.accept ? " · accepting" : ""}
                </option>
              ))}
            </select>
            <div className="inspector-actions">
              <button
                className={`button small ${selected?.start ? "pressed" : ""}`}
                disabled={!selected}
                onClick={() => {
                  resetPlayback();
                  setNodes((ns) =>
                    ns.map((n) => ({ ...n, start: n.id === selectedId })),
                  );
                }}
              >
                <Icon name="start" size={17} />
                {selected?.start ? "Start state" : "Make start"}
              </button>
              <button
                className={`button small ${selected?.accept ? "pressed" : ""}`}
                disabled={!selected}
                aria-pressed={!!selected?.accept}
                onClick={() => {
                  resetPlayback();
                  setNodes((ns) =>
                    ns.map((n) =>
                      n.id === selectedId ? { ...n, accept: !n.accept } : n,
                    ),
                  );
                }}
              >
                <Icon name="accept" size={17} />
                {selected?.accept ? "Accepting state" : "Make accepting"}
              </button>
              <button
                className="button small danger"
                disabled={!selected}
                onClick={() => selectedId && removeState(selectedId)}
              >
                <Icon name="trash" size={17} />
                Delete state
              </button>
            </div>
            <button
              className="text-link"
              style={{
                marginTop: 13,
                border: 0,
                background: "none",
                padding: 0,
              }}
              onClick={() =>
                addNode(
                  130 + (nodes.length % 4) * 180,
                  180 + Math.floor(nodes.length / 4) * 85,
                )
              }
            >
              <Icon name="circle" size={16} />
              Add a state here
            </button>
          </section>
          <section className="inspector-section">
            <h2>Connect states</h2>
            <label className="field-label" htmlFor="transition-symbol">
              Transition symbol
            </label>
            <input
              id="transition-symbol"
              className="field mono"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              aria-invalid={normalizedSymbol === null}
              aria-describedby={
                normalizedSymbol === null
                  ? "transition-symbol-error"
                  : "transition-symbol-help"
              }
              spellCheck={false}
              autoComplete="off"
            />
            {normalizedSymbol === null ? (
              <p
                id="transition-symbol-error"
                role="alert"
                className="field-error"
              >
                Use one symbol, or ε for an epsilon transition.
              </p>
            ) : (
              <p id="transition-symbol-help" className="field-help">
                One symbol, or leave empty for ε.
              </p>
            )}
            <label
              className="field-label"
              style={{ marginTop: 14 }}
              htmlFor="target-state"
            >
              From {selected?.label ?? "selected state"} to
            </label>
            <select
              className="field"
              id="target-state"
              value={nodes.some((n) => n.id === targetId) ? targetId : ""}
              onChange={(e) => setTargetId(e.target.value)}
            >
              <option value="">Choose target…</option>
              {nodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.label}
                </option>
              ))}
            </select>
            <button
              className="button small"
              style={{ width: "100%", marginTop: 10 }}
              disabled={
                !selected ||
                !nodes.some((n) => n.id === targetId) ||
                normalizedSymbol === null
              }
              onClick={() => selectedId && addTransition(selectedId, targetId)}
            >
              <Icon name="connect" size={17} />
              Add transition
            </button>
          </section>
          <section className="inspector-section">
            <h2>Reading the drawing</h2>
            <div className="legend">
              <span>
                <Icon name="start" size={20} />
                Start state
              </span>
              <span>
                <Icon name="accept" size={20} />
                Accepting state
              </span>
              <span>
                <span
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: "50%",
                    border: "2px solid #17765a",
                    background: "#e3f4ec",
                    marginInline: 1,
                  }}
                />
                Active state
              </span>
            </div>
            <button
              className="button small"
              style={{ width: "100%", marginTop: 22 }}
              onClick={() => {
                resetPlayback();
                setNodes([]);
                setTransitions([]);
                setSelectedId(null);
                setTargetId("");
                setDrag(null);
                labelCounter.current = 0;
              }}
            >
              <Icon name="reset" size={16} />
              Clear the canvas
            </button>
          </section>
        </aside>
      </div>
    </section>
  );
}

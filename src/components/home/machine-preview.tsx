"use client";
import { useEffect, useId, useMemo, useState } from "react";
import { simulate, type Automaton } from "@/engine/automata/automaton";
import { Icon } from "@/components/site/icon";

const machine: Automaton = {
  states: ["q0", "q1", "q2"],
  alphabet: ["a", "b"],
  start: "q0",
  accepts: ["q2"],
  transitions: [
    { from: "q0", symbol: "a", to: "q1" },
    { from: "q0", symbol: "b", to: "q0" },
    { from: "q1", symbol: "a", to: "q1" },
    { from: "q1", symbol: "b", to: "q2" },
    { from: "q2", symbol: "a", to: "q1" },
    { from: "q2", symbol: "b", to: "q0" },
  ],
};
const edges = [
  { from: "q0", to: "q1", symbol: "a", d: "M106 132H223", x: 165, y: 119 },
  { from: "q1", to: "q2", symbol: "b", d: "M277 132H394", x: 335, y: 119 },
  {
    from: "q2",
    to: "q1",
    symbol: "a",
    d: "M400 151Q335 211 270 151",
    x: 335,
    y: 190,
  },
  {
    from: "q2",
    to: "q0",
    symbol: "b",
    d: "M400 111Q250 5 100 111",
    x: 250,
    y: 62,
  },
  {
    from: "q0",
    to: "q0",
    symbol: "b",
    d: "M64 111C16 56 143 56 96 111",
    x: 80,
    y: 65,
  },
  {
    from: "q1",
    to: "q1",
    symbol: "a",
    d: "M234 111C186 56 313 56 266 111",
    x: 250,
    y: 82,
  },
];

export function MachinePreview() {
  const [input, setInput] = useState("aab");
  const [step, setStep] = useState(0);
  const [running, setRunning] = useState(false);
  const marker = useId().replaceAll(":", "");
  const trace = useMemo(() => simulate(machine, input), [input]);
  const last = trace.steps.length - 1;
  const current = trace.steps[step];
  const finished = step === last;
  useEffect(() => {
    if (!running || step >= last) return;
    const timer = setTimeout(() => {
      setStep(step + 1);
      if (step + 1 === last) setRunning(false);
    }, 800);
    return () => clearTimeout(timer);
  }, [running, step, last]);
  function choose(value: string) {
    setInput(value);
    setStep(0);
    setRunning(false);
  }
  return (
    <figure
      className="demo-frame"
      aria-label="Interactive DFA accepting strings ending in ab"
    >
      <figcaption className="demo-top">
        <span>
          <Icon name="lab" size={18} />A small machine. A big idea.
        </span>
        <span className="badge">DFA</span>
      </figcaption>
      <div className="graph-paper">
        <svg
          viewBox="0 0 500 245"
          className="demo-graph"
          role="img"
          aria-label={`Machine accepting strings ending in ab. Active state: ${current.active.join(", ")}.`}
        >
          <defs>
            <marker
              id={marker}
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path
                d="M1 1 9 5 1 9"
                fill="none"
                stroke="context-stroke"
                strokeWidth="1.5"
              />
            </marker>
          </defs>
          {edges.map((edge) => {
            const used = current.used.some(
              (t) =>
                t.from === edge.from &&
                t.to === edge.to &&
                t.symbol === edge.symbol,
            );
            const color = used ? "#5750d7" : "#9a9fb7";
            return (
              <g key={edge.from + edge.to}>
                <path
                  d={edge.d}
                  fill="none"
                  stroke={color}
                  strokeWidth={used ? 2.5 : 1.6}
                  markerEnd={`url(#${marker})`}
                />
                <text
                  x={edge.x}
                  y={edge.y}
                  textAnchor="middle"
                  fontSize="13"
                  fill={used ? "#5750d7" : "#657087"}
                >
                  {edge.symbol}
                </text>
              </g>
            );
          })}
          <path
            d="M24 132H51"
            stroke="#657087"
            strokeWidth="1.6"
            markerEnd={`url(#${marker})`}
          />
          {[80, 250, 420].map((x, i) => {
            const active = current.active.includes("q" + i);
            return (
              <g key={i}>
                {active && <circle cx={x} cy="132" r="36" fill="#5750d70c" />}
                {i === 2 && (
                  <circle
                    cx={x}
                    cy="132"
                    r="32"
                    fill="white"
                    stroke={active ? "#5750d7" : "#9297ad"}
                    strokeWidth="1.8"
                  />
                )}
                <circle
                  cx={x}
                  cy="132"
                  r="26"
                  fill={active ? "#efedff" : "white"}
                  stroke={active ? "#5750d7" : "#9297ad"}
                  strokeWidth={active ? 2.4 : 1.8}
                />
                <text
                  x={x}
                  y="137"
                  textAnchor="middle"
                  fontSize="14"
                  fill={active ? "#5750d7" : "#20283e"}
                >
                  q{i}
                </text>
                {i !== 1 && (
                  <text
                    x={x}
                    y="224"
                    textAnchor="middle"
                    fontSize="10"
                    fill="#657087"
                  >
                    {i === 0 ? "start" : "accepting"}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
      <div className="demo-controls">
        <div className="demo-controls-top">
          <span className="muted" style={{ fontSize: ".75rem" }}>
            INPUT STRING
          </span>
          <span className="badge">
            ends with <code>ab</code>
          </span>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            marginTop: 12,
          }}
        >
          <div className="demo-tape">
            {[...input].map((ch, i) => (
              <span
                key={i}
                className={`tape-cell ${i < step ? "consumed" : i === step ? "current" : ""}`}
              >
                {ch}
              </span>
            ))}
          </div>
          <span
            className="muted"
            style={{ fontSize: ".75rem", marginLeft: "auto" }}
          >
            {step} / {last} read
          </span>
        </div>
        <p className="demo-caption" aria-live="polite">
          {finished
            ? trace.accepted
              ? "Accepted. The string ends in the double circle."
              : "Rejected. The string ends outside the double circle."
            : step === 0
              ? "Press Run and follow the string, one symbol at a time."
              : `Read “${current.symbol}”. The machine is now in ${current.active[0]}.`}
        </p>
        <div className="demo-actions">
          <button
            className="button primary small"
            onClick={() => {
              if (running) {
                setRunning(false);
                return;
              }
              if (finished) setStep(0);
              setRunning(true);
            }}
          >
            <Icon name={running ? "pause" : "play"} size={16} />
            {running ? "Pause" : "Run"}
          </button>
          <button
            className="button small icon-only"
            aria-label="Step through the example"
            disabled={finished}
            onClick={() => {
              setRunning(false);
              setStep((s) => Math.min(s + 1, last));
            }}
          >
            <Icon name="step" size={17} />
          </button>
          <button
            className="button small icon-only"
            aria-label="Reset example"
            onClick={() => choose(input)}
          >
            <Icon name="reset" size={17} />
          </button>
          <div className="demo-examples" aria-label="Example strings">
            {["aab", "ab", "ba"].map((value) => (
              <button
                key={value}
                className="example-button"
                aria-pressed={input === value}
                onClick={() => choose(value)}
              >
                {value}
              </button>
            ))}
          </div>
        </div>
      </div>
    </figure>
  );
}

import type { Module } from "./types";

/**
 * The first teaching module. Each lesson ends with a "try" step that points at
 * the sandbox, so learners draw and simulate as soon as the idea lands.
 */
export const modules: Module[] = [
  {
    slug: "drawing-automata",
    title: "Drawing automata",
    blurb: "The four marks that turn a blank canvas into a machine: states, arrows, the start state and the double circle.",
    lessons: [
      {
        slug: "states-and-start",
        title: "States and the start arrow",
        blurb: "An automaton is a map of places it can be.",
        blocks: [
          {
            kind: "text",
            body: "A finite automaton is a machine that can be in exactly one of a fixed set of **states**. We draw each state as a circle with a name inside, like q0, q1, q2…",
          },
          {
            kind: "text",
            body: "One state is where the machine begins. We mark it with an **incoming arrow** from nowhere — it points at the start state and touches no other circle.",
          },
          {
            kind: "try",
            prompt: "Open the Experiment sandbox, add two states, then select one and press “Make start”. Watch the arrow appear.",
          },
        ],
      },
      {
        slug: "transitions",
        title: "Transitions: what to write on the arrow",
        blurb: "Reading a symbol moves the machine from one state to another.",
        blocks: [
          {
            kind: "text",
            body: "A **transition** is an arrow labelled with an input symbol. It says: “if I am here and I read this symbol, I move to there.”",
          },
          {
            kind: "text",
            body: "A state must know what to do for **every** symbol of the alphabet. If a symbol has no arrow out, the machine is stuck — for a DFA that usually means a missing **trap state**.",
          },
          {
            kind: "try",
            prompt: "Draw two states and drag a transition from one to the other. Type a string in the input box and press Run to watch the token follow the arrow.",
          },
        ],
      },
      {
        slug: "accepting-states",
        title: "Accepting states and the double circle",
        blurb: "The double circle decides yes or no.",
        blocks: [
          {
            kind: "text",
            body: "An **accepting state** is drawn as a double circle. After the machine has read the whole string, if it is sitting on a double circle, the string is **accepted**. Otherwise it is **rejected**.",
          },
          {
            kind: "text",
            body: "The same drawing can accept or reject the same string, depending only on which states carry the double circle. That is why marking accepts correctly is the whole game.",
          },
          {
            kind: "try",
            prompt: "Draw a two-state automaton for “a ends in the accepting state”. Toggle the accept on and off and watch ACCEPT flip to REJECT.",
          },
        ],
      },
      {
        slug: "nondeterminism",
        title: "Nondeterminism: two places at once",
        blurb: "An NFA may have several arrows for the same symbol — and ε arrows with no symbol at all.",
        blocks: [
          {
            kind: "text",
            body: "In a **DFA**, every state has exactly one arrow for each symbol. In an **NFA**, a state may have several arrows for the same symbol, so the machine is in a **set** of states at once.",
          },
          {
            kind: "text",
            body: "An **ε-transition** moves between states without reading anything. When you start, you first take every ε arrow you can — that collection of states is the ε-closure.",
          },
          {
            kind: "try",
            prompt: "Load the “Ends with ab · NFA” preset and run the string “a”. Two states light up at once. Then load the ε-NFA preset and watch the active set appear before any symbol is read.",
          },
        ],
      },
    ],
  },
];

import type { Module } from "./types";

/**
 * Teaching modules. Each lesson ends with a "try" step that points at the
 * sandbox, so learners draw and simulate as soon as the idea lands.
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
  {
    slug: "nfa-to-dfa",
    title: "From NFA to DFA",
    blurb: "Every NFA can be turned into an equivalent DFA by making each state a set of NFA states.",
    lessons: [
      {
        slug: "what-determinism-means",
        title: "What determinism means",
        blurb: "A DFA has exactly one next state for every state-and-symbol.",
        blocks: [
          {
            kind: "text",
            body: "A machine is **deterministic** when, from every state and every symbol, there is **at most one** arrow — and no ε-arrows. Given the current state and the next symbol, the next state is fully decided.",
          },
          {
            kind: "text",
            body: "An NFA breaks that rule: two arrows labelled “a” can leave the same state, so the machine can be in several places at once. The surprise is that this extra freedom buys nothing — every NFA has an equivalent DFA.",
          },
          {
            kind: "try",
            prompt: "Load the “Ends with ab · NFA” preset (two a-arrows leave q0), then the DFA preset. Run the same strings on both — they accept exactly the same language.",
          },
        ],
      },
      {
        slug: "states-made-of-sets",
        title: "States made of sets",
        blurb: "A DFA state is a set: “the NFA states I might be in right now”.",
        blocks: [
          {
            kind: "text",
            body: "Subset construction builds the DFA by tracking the **whole set** of NFA states the machine could be in. The DFA's start state is the ε-closure of the NFA's start.",
          },
          {
            kind: "text",
            body: "On each symbol, take the set of all targets, then close under ε. Each distinct set becomes one DFA state. A DFA state is accepting when its set contains at least one accepting NFA state.",
          },
          {
            kind: "try",
            prompt: "In the sandbox, watch the NFA preset light up several states at once — each of those “several states” combinations is what a single DFA state keeps track of.",
          },
        ],
      },
      {
        slug: "subset-construction-step-by-step",
        title: "The subset construction, step by step",
        blurb: "Start from the start-set and close every new set you meet.",
        blocks: [
          {
            kind: "text",
            body: "1. Start-set S = ε-closure of the start state. 2. For each symbol, compute where S goes, then ε-close. 3. Any set you haven't seen becomes a new DFA state. 4. Repeat until no new sets appear.",
          },
          {
            kind: "note",
            body: "The “Ends with ab” NFA produces exactly three sets: {q0}, {q0, q1} and {q0, q2}. Those three sets are the three states of the DFA — the same three states you see in the DFA preset.",
          },
          {
            kind: "try",
            prompt: "Load both “Ends with ab” presets and compare: the NFA has three states and the DFA has three states, but the DFA's states stand for sets like {q0, q1}.",
          },
        ],
      },
      {
        slug: "why-it-works",
        title: "Why it always works",
        blurb: "The set tracks exactly the NFA's possibilities, so the DFA never disagrees.",
        blocks: [
          {
            kind: "text",
            body: "At every step, the DFA's current set is exactly the set of NFA states reachable after reading the same input. So a string is accepted by the DFA precisely when the NFA could reach an accepting state — the same language.",
          },
          {
            kind: "text",
            body: "There is a cost: in the worst case an NFA with n states has 2ⁿ subsets, so the DFA can be exponentially larger. In practice many subsets are unreachable and never appear.",
          },
          {
            kind: "try",
            prompt: "Draw your own small NFA (one state with two a-arrows), then work out its subsets by hand — then run strings to confirm the language matches what you expect.",
          },
        ],
      },
    ],
  },
  {
    slug: "minimization",
    title: "Smaller machines",
    blurb: "Merge states that behave identically to get the smallest DFA for the same language.",
    lessons: [
      {
        slug: "equivalent-states",
        title: "Two states that do the same job",
        blurb: "Equivalent states make the same accept/reject decision for every future string.",
        blocks: [
          {
            kind: "text",
            body: "Two states are **equivalent** if, from either one, every possible remaining input leads to the same verdict (accept or reject). If two states are equivalent, they can be merged into one without changing the language.",
          },
          {
            kind: "text",
            body: "The quickest way to *not* be equivalent is to differ on accept status: an accepting state can never be equivalent to a non-accepting state.",
          },
          {
            kind: "try",
            prompt: "Draw a DFA with two accepting states that have identical arrows. Run several strings — the machine works the same if you erase one and reroute its incoming arrows.",
          },
        ],
      },
      {
        slug: "merging-equivalent-states",
        title: "Merging equivalent states",
        blurb: "Partition refinement: split by accept, then split by behaviour.",
        blocks: [
          {
            kind: "text",
            body: "Minimization starts with two groups — accepting and non-accepting — then repeatedly splits a group when its members go to different groups on the same symbol. When no group can split further, each group is one minimized state.",
          },
          {
            kind: "note",
            body: "This is the same idea the engine's `minimizeDFA` implements: keep refining a partition until it is stable, then replace each group with a single state.",
          },
          {
            kind: "try",
            prompt: "In the sandbox, add two accepting states that both loop back on every symbol — they are equivalent. Run strings before and after deleting one to see the language is unchanged.",
          },
        ],
      },
      {
        slug: "smallest-dfa",
        title: "The smallest DFA",
        blurb: "Every regular language has one unique minimal DFA.",
        blocks: [
          {
            kind: "text",
            body: "Once you remove unreachable states and merge equivalent ones, what's left is the **minimal DFA** for the language. For a given language this minimal DFA is unique up to renaming states.",
          },
          {
            kind: "text",
            body: "A minimal DFA has no two equivalent states and no unreachable states — so it is the cleanest picture of the language. It's also why “how many states does this language really need?” has a definite answer.",
          },
          {
            kind: "try",
            prompt: "Draw the smallest DFA you can for “strings ending in a”, then for “strings ending in ab”. Count the states — each language has a minimum you can't go below.",
          },
        ],
      },
    ],
  },
  {
    slug: "regex-and-automata",
    title: "Regexes and automata",
    blurb: "A regular expression and an automaton are two ways to write the same language.",
    lessons: [
      {
        slug: "regex-as-a-machine",
        title: "Reading a regex as a machine",
        blurb: "A pattern describes a language; an automaton recognises it.",
        blocks: [
          {
            kind: "text",
            body: "A **regular expression** like `a*b` describes a set of strings. A **finite automaton** recognises that same set by reading one symbol at a time and ending in a double circle. They are two notations for one idea.",
          },
          {
            kind: "text",
            body: "The operators line up: `|` is a choice (two arrows), concatenation is one machine feeding the next, `*` is looping back, `+` is loop at least once, and `?` is “skip it or take it”.",
          },
          {
            kind: "try",
            prompt: "Load the “a*b · ε-NFA” preset and run b, ab and aaab — they all accept. Now read the regex `a*b` and see it as “any number of a, then one b”.",
          },
        ],
      },
      {
        slug: "thompson-construction",
        title: "Thompson's construction",
        blurb: "Build an NFA from a pattern, one operator at a time.",
        blocks: [
          {
            kind: "text",
            body: "Thompson's construction turns a regex into an ε-NFA mechanically: each literal becomes a two-state fragment, and each operator combines fragments with ε-arrows — a new start for `|`, a loop for `*`, and so on.",
          },
          {
            kind: "text",
            body: "Because the construction is recursive, a pattern of any size is handled by the same few rules. The engine's `fromRegex` does exactly this for `a`, `ε`, `ab`, `a|b`, `a*`, `a+`, `a?` and parentheses.",
          },
          {
            kind: "try",
            prompt: "In the sandbox, draw the ε-NFA for `a*b` yourself: a start that can skip to the b-arrow or enter an a-loop. Compare with the preset.",
          },
        ],
      },
      {
        slug: "rosetta-stone",
        title: "The Rosetta Stone: regex ↔ NFA ↔ DFA",
        blurb: "One language, three notations — connected by two algorithms.",
        blocks: [
          {
            kind: "text",
            body: "The same language appears as a **regex**, as an **NFA** and as a **DFA**. Thompson's construction takes regex → NFA, and subset construction takes NFA → DFA. Minimization then shrinks the DFA to its smallest form.",
          },
          {
            kind: "text",
            body: "This triangle is the backbone of the course: if you can draw one form, you can derive the others. That is the Rosetta Stone in the Cheat codes — the same idea Truthwise shows for truth tables.",
          },
          {
            kind: "try",
            prompt: "Open Cheat codes and find “regex ↔ NFA ↔ DFA”. Then in the sandbox, load the ε-NFA preset and work out what regex it recognises.",
          },
        ],
      },
    ],
  },
];

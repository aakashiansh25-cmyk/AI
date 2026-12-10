# Grid-Based Treasure Hunt Agent

A compact React/Vite project that demonstrates a knowledge-based agent exploring a partially observed grid. It uses four-directional movement, a hand-written A* search, Manhattan distance, and explicit local inference rules. The environment's hidden map stays separate from the agent's knowledge.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. To create a production build, run `npm run build`. Run the included algorithm and knowledge-rule cases with `npm test`.

## How the AI works

`src/environment/gridWorld.js` generates the hidden world and exposes only a one-cell observation. A two-cell-wide L-shaped corridor is guaranteed free of walls and hazards; this gives every generated map a discoverable safe route to the treasure. Difficulty changes obstacle density outside that corridor.

`src/agent/knowledgeBase.js` stores visited cells, confirmed safe cells, confirmed hazards, walls, clues, and possible hazards. A breeze means at least one orthogonal neighbour may contain a hazard. No breeze rules out hazards in all orthogonal neighbours. If a breezy clue has only one unresolved adjacent candidate left, that cell is inferred to be a hazard. Unknown cells remain unknown and are never selected for travel.

`src/agent/treasureAgent.js` chooses the nearest reachable known-safe unexplored objective and replans from the current position. Once treasure is observed it becomes the goal. Its `perceive` function is the only place the agent reads the environment, and it requests an observation for the current position only.

`src/algorithms/astar.js` implements A* with a small array-backed open set, four-way neighbours, unit movement costs, Manhattan heuristic, closed-set handling, and parent-map path reconstruction. Search results include `g`, `h`, and `f` for expanded cells, total path cost, and expansion count.

### A* pseudocode

```text
open = {start}; g(start) = 0
while open is not empty:
    current = open node minimizing g + Manhattan(current, goal)
    if current is goal: reconstruct and return path
    for each in-bounds orthogonal neighbour:
        skip if blocked or already closed
        if this route has a lower g cost:
            record parent and new g; add neighbour to open
return unreachable
```

### Agent cycle pseudocode

```text
observe current cell only
record observation and apply hazard inference rules
if treasure observed: finish successfully
choose nearest reachable confirmed-safe unexplored cell (or known treasure)
run A* over confirmed safe, non-wall, non-hazard cells
if no objective is reachable: stop safely
move one step along the returned path
repeat
```

## Included cases

- A* returns a shortest unobstructed path and Manhattan distance.
- A* routes around a blocked cell and reports an unreachable goal.
- Breeze-free inference marks orthogonal neighbours safe, not diagonal cells.
- Breezy adjacent unknowns remain potential hazards and are not selected as targets.
- Generated maps leave the guaranteed L corridor free of walls and hazards.

Run with `npm test`.

## Limitations and next steps

The breeze rule only indicates whether a hazard is adjacent; the agent does not yet maintain full probabilistic or SAT-based constraint solving across multiple clues. It therefore stops when it cannot prove a safe route, even if a risky route may exist. The generated world guarantees a clear corridor, but the agent's conservative policy does not take intentional risks. A future version could add explicit risk-aware exploration, a richer inference engine, keyboard navigation, and a canvas renderer for larger grids.

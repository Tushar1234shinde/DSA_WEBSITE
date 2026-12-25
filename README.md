# DSA Visualizer Lab

DSA Visualizer Lab is an interactive learning site for tracing data structures and algorithms. Learners can provide numeric input, step through modeled operations, inspect counters and pseudocode, and keep progress in browser storage.

**Live demo:** https://dsawebsite-six.vercel.app/ · **GitHub:** https://github.com/Tushar1234shinde/DSA_WEBSITE

## Features

- Animated step playback with play/pause, previous/next, restart, first/last, seeking, and 0.25x-4x speed.
- Keyboard controls: Space plays/pauses, Left/Right moves one step, R restarts, F enters/exits visualization fullscreen, and Escape exits fullscreen. Shortcuts are ignored in editable fields and focused controls. Ctrl/Cmd+K focuses algorithm search.
- Per-step comparisons, swaps, writes, visits, recursion depth, and progress statistics.
- Search range and low/mid/high pointer states, tree and graph zoom, and fit controls.
- Light/dark themes, collapsible algorithm/details panels, responsive layouts, and bookmarks.
- Watch and Predict learning modes. Questions use modeled execution states; a question is shown only when the current trace has a meaningful supported decision.
- Comparison workspace with independent dataset copies and completion reports.
- My Progress dashboard with local session restoration, quiz analytics, achievements, preferences, and JSON import/export.
- Interactive operations for arrays, linked lists, stacks, queues, BSTs, and graph traversal/editing. Inputs are validated and invalid graph edges are reported in the visualization.
- Reduced-motion support, visible keyboard focus, a skip link, accessible control labels, and a rendering error recovery screen.

## Supported algorithms and topics

| Area | Topics |
|---|---|
| Arrays | Array Traversal, Array Rotation, Kadane's Algorithm |
| Linked lists | Insert Node, Delete Node, Reverse List |
| Stacks | Push Operation, Pop Operation, Stack Applications |
| Queues | Enqueue, Dequeue, Circular Queue |
| Trees | Binary Tree Traversal, BST Insert, BST Search |
| Graphs | Breadth-First Search, Depth-First Search, Dijkstra's Algorithm |
| Sorting | Bubble Sort, Quick Sort, Merge Sort, Insertion Sort, Selection Sort |
| Searching | Linear Search, Binary Search, Jump Search |

Interactive operation controls are available for the array, linked-list, stack, queue, tree, and graph topics where modeled. Array Rotation, Kadane's Algorithm, and Stack Applications remain algorithm demonstrations rather than general-purpose editors. Linked-list and stack/queue displays use compact numeric sequences; graph editing supports up to 12 unique numeric node labels.

## Technology

- React 18, TypeScript, Vite
- Tailwind CSS 4 and Motion
- Radix UI primitives and Lucide icons
- Vitest, Testing Library, and jsdom

## Architecture

- `src/app/App.tsx` composes the workspaces, playback, progress state, and lazy-loaded Compare/Progress screens.
- `src/app/data/visualization.ts` generates algorithm traces and cumulative statistics.
- `src/app/data/interactiveOperations.ts` generates validated data-structure operations and graph/tree state snapshots.
- `src/app/data/educational.ts` contains language samples and operation-to-code highlighting mappings.
- `src/app/hooks/` contains playback, comparison playback, learning progress, and activity tracking.
- `src/app/components/` contains the responsive UI and visualization renderers.
- `src/app/data/learningStorage.ts` defines the validated, versioned browser-storage schema.

## Setup

Requires Node.js and npm.

```bash
npm install
npm run dev
```

## npm scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Create the production build in `dist/`. |
| `npm run preview` | Serve the production build locally. |
| `npm test` | Run Vitest in watch mode. |
| `npm run test:run` | Run the complete test suite once. |
| `npm run test:coverage` | Run tests and report V8 coverage across production TypeScript/TSX source. |
| `npx tsc --noEmit` | Run the TypeScript compiler without emitting files. |

## Tests and coverage

The current suite includes 59 deterministic tests across 8 files for sorting/searching traces, interactive data-structure operations, prediction questions, playback hooks, learning storage, and educational samples. The latest full-source coverage run measured 29.57% statements, 81.52% branches, and 78.30% functions. Coverage includes all `src/**/*.{ts,tsx}` production and application source; only test files, test setup, and the generated Vite environment declaration are excluded. The low statement percentage reflects UI modules without dedicated tests; it is not presented as behavioral completeness. See `PRODUCTION_READINESS.md` for measured results and manual browser scope.

## Learning data

Learning state is stored in this browser under `dsa-learning-progress`; it is not uploaded or synchronized between devices. The schema validates imported JSON and migrates version 1 records. Exports are JSON, imports are limited to 2 MB, and resetting progress requires confirmation. Corrupt stored progress is retained in a recovery key when browser storage permits. Browser storage may be cleared by the user or browser.

## Known limitations

- The visualization uses numeric input; it does not preserve identity for equal keys, so stability cannot be demonstrated with tagged records.
- Graph editing is limited to 12 unique numeric labels and the graph trace displays only the component reachable from its selected start node.
- Linked-list, stack, and queue operations are visual teaching models, not reusable collection libraries with capacity/overflow configuration.
- Some topics have demonstrations rather than general-purpose operation editors; the UI labels those topics.
- The code viewer highlights only operations with a matching language-sample mapping. Some newly interactive mutations do not have a dedicated source line in the existing educational samples.
- Manual accessibility checks cannot establish WCAG conformance; see the readiness report for coverage and tooling limitations.

## Author

**Tushar Shinde**

Portfolio: https://tushar-portfolio-2027.vercel.app/

LinkedIn: https://www.linkedin.com/in/tushar-shinde-link/

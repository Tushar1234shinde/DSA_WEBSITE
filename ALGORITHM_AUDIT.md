# Phase 7 — Algorithm Correctness Audit

## Scope and result

Audited all 26 topics listed by `algorithmCategories` in `src/app/data/algorithms.ts`, their generated visualization traces, educational samples, and the tested playback/comparison/progress paths. Existing features and the React/TypeScript/Vite/Tailwind/Motion architecture were retained. No Phase 8 work, deployment, commit, or push was performed.

The audit combines source review, deterministic tests, and limited browser checks; it is not a proof of every possible trace or input. Data-structure topics are fixed demonstrations, not general-purpose implementations. The table describes exactly what was exercised.

## Topic-by-topic results

| Category | Topic | Result and verified scope |
|---|---|---|
| Arrays | Array Traversal | Topic-specific samples and trace; indices checked; sample/output coverage repaired. |
| Arrays | Array Rotation | Right-rotation demonstration final state verified; empty input and index safety covered. |
| Arrays | Kadane's Algorithm | Known maximum-subarray example checked; trace generation and index bounds checked. |
| Linked List | Insert Node | Append-node demonstration final state checked; not arbitrary-position insertion. |
| Linked List | Delete Node | Middle-node demonstration checked; empty/single-node bounds fixed and covered. |
| Linked List | Reverse List | Final reversed state checked; visualization now shows pointer-reversal steps rather than end swaps. |
| Stack | Push Operation | Push demonstration final state checked; empty and index-safety cases covered where applicable. |
| Stack | Pop Operation | Pop demonstration final state checked; empty underflow trace checked for invalid indices. |
| Stack | Stack Applications | Reverse demonstration final state checked; topic-specific samples repaired. |
| Queue | Enqueue | Enqueue demonstration final state checked. |
| Queue | Dequeue | Dequeue demonstration final state checked; empty and one-element cases fixed and checked. |
| Queue | Circular Queue | Rotation demonstration final state checked; empty range handling fixed and checked. |
| Trees | Binary Tree Traversal | Non-empty trace generation, empty-tree termination, and index bounds checked. |
| Trees | BST Insert | Ordering/parent-child trace reviewed; duplicate-key policy (ignore duplicates) and comparison counts tested. |
| Trees | BST Search | Found and missing targets checked; comparison/visited counts and empty-tree termination tested. |
| Graphs | Breadth-First Search | Fixed cyclic graph order, unique visits, visited count, and disconnected reachable set checked. |
| Graphs | Depth-First Search | Fixed cyclic graph order, unique visits, and visited count checked. |
| Graphs | Dijkstra's Algorithm | Fixed weighted graph distances, selected-minimum operations, and comparison count checked. |
| Sorting | Bubble Sort | Required edge datasets and 100 seeded random inputs checked; final order, multiset, indices, and non-mutation checked. |
| Sorting | Selection Sort | Required edge datasets and 100 seeded random inputs checked; final order, multiset, indices, and non-mutation checked. |
| Sorting | Insertion Sort | Required edge datasets and 100 seeded random inputs checked; final order, logical held-key state, indices, and non-mutation checked. |
| Sorting | Merge Sort | Required edge datasets and 100 seeded random inputs checked; final order, trace length, indices, and non-mutation checked. Missing helper traces and educational samples repaired. |
| Sorting | Quick Sort | Required edge datasets and 100 seeded random inputs checked; final order, multiset, indices, pivot trace, and non-mutation checked. |
| Searching | Linear Search | First/last/middle, missing, duplicate, negative, zero, single and empty cases checked; original order retained. |
| Searching | Binary Search | Same search cases checked using a sorted private copy; low/mid/high and range updates checked; returned index is in that sorted copy. |
| Searching | Jump Search | Same search cases checked using the prepared sorted input and against expected membership; trace bounds checked. |

Sorting's required ten datasets were run for each of five algorithms (50 dataset/algorithm runs), plus 100 deterministic randomized inputs per algorithm (500 random runs, values bounded to -50..50 and lengths 0..25). The reference result is a separate numeric ascending sort. Automated tests check all intermediate array indices and relevant permutation/logical-state invariants; they do not prove every algorithm-specific intermediate state.

## Defects fixed

| Defect | Root cause and correction |
|---|---|
| Search questions used generic/fixed answers; unsupported algorithms could present misleading questions. | Replaced with questions derived from actual Bubble Sort/Binary Search execution state; unsupported topics now explain the limitation. |
| Skipped quiz questions could reduce accuracy; replay/navigation could duplicate credit. | Accuracy uses answered questions only; persisted attempt IDs prevent duplicate scoring and a retry gets a distinct session. |
| Jumping directly to the last step could be mistaken for sequential completion. | Completion is signaled only through playback or sequential stepping, not a direct seek. |
| Comparison graph reports and blank-target comparison could be misleading; preprocessing work was omitted. | Graph output is checked against its fixed traversal; both searches share one effective target; search result indices and preprocessing counts are reported separately. |
| BST direction/equality checks and Dijkstra minimum selection were missing from operation statistics. | Added explicit comparison deltas for those operations. |
| Linked-list deletion and empty/single queue traces could expose invalid indices; empty circular-queue ranges were invalid. | Corrected bounds and edge-state generation; added edge-case assertions. |
| Reverse List animation showed array-end swaps rather than pointer reversal. | Rebuilt its trace to show the modeled next-pointer reversal sequence. |
| Merge Sort helper traces and several Array Traversal/Stack Applications language samples were missing or inaccurate. | Added topic-specific trace/sample implementations and verified language samples are present. |
| DFS JavaScript operation-to-code mapping was absent. | Added the missing mapping; tests now check every modeled operation for every topic in all five code-view languages. |
| Initial saved playback step was reset to step zero in React development Strict Mode. | The selected-algorithm effect treated Strict Mode's second effect setup as a new selection and called restart. It now recognizes the initial saved session by algorithm/session identity; playback accepts a bounded initial/restored step. Browser reload and resume now preserve the paused step. |

## Counting rules

Visualization statistics come from explicit per-operation `metricDelta` values and cumulative values stored with each generated step, not explanation text or animation duration. Seeking backward reads the selected step's own cumulative values, so it restores the exact state without subtractive bookkeeping.

- A comparison is an explicitly modeled algorithm comparison. Search preprocessing work is reported separately from search comparisons.
- Swaps count actual exchanges; self-swaps are excluded.
- Writes count writes to the displayed array or container. Merge Sort counts writes back to the array, not temporary-buffer assignments.
- Visited counts modeled element/node visits.
- Recursion reports the observed maximum depth in the trace.
- Container mutations contribute to writes where explicitly instrumented.

These are educational operation counts, not wall-clock benchmarks. Binary/Jump Search indices refer to the sorted private working copy where preprocessing is used.

## Educational content and highlighting

`educational.test.ts` checks that all 26 topics have non-empty samples in Pseudocode, Java, C++, Python, and JavaScript; checks JavaScript syntax for every topic; executes the five JavaScript sorting samples against adversarial inputs; and checks every modeled operation in each topic's default trace has a mapping in all five languages. The mapping test covers loop/condition, comparison, swap/write, recursion, visit and return/termination operation IDs that are actually emitted by those traces.

The focused runtime check also executed the repository's Bubble Sort Python sample and compiled/executed its Java sample (JDK 17). The C++ sample compiled with g++ 6.3; execution was blocked by Windows Application Control. Other Java, C++, and Python samples were reviewed and syntax-presence checked but not all compiled or executed. Pseudocode is explanatory text and was not machine-executed. Interview content and all stated complexity claims were source-reviewed, not independently proven by a formal test.

Stability was reviewed from implementations (Bubble, Insertion, and Merge preserve equal-key order by their comparison choices; Selection and Quick are not stable), but the numeric-only visualizer cannot distinguish equal-key identities, so automated tagged-record stability tests were not possible.

## Automated verification

Final commands and actual results:

| Command | Result |
|---|---|
| `npx tsc --noEmit` | Passed. |
| `npm run test:run` | 7 test files, 47 tests passed. |
| `npm run test:coverage` | 7 files, 47 tests passed; 93.93% statements/lines, 89.89% branches, 90.76% functions overall. |
| `npm run build` | Passed; Vite reports a 533.44 kB minified JavaScript chunk above its 500 kB advisory threshold. |

Coverage is strongest for visualization/data code (97.53% statements) and lower for hooks (67.51% statements); coverage is not equivalent to behavioral completeness. Expected stderr is produced by storage tests that intentionally exercise corrupt JSON recovery and quota failure.

## Browser checks

Manual browser work used the isolated `127.0.0.1` dev origin, not the user's `localhost` origin. The Visualizer, Compare Algorithms, Predict Mode, My Progress, search filtering/shortcut, theme, bookmark persistence, and Continue Learning were exercised. Required viewport sizes 320x568, 375x812, 768x1024, 1366x768, and 1920x1080 were checked with no horizontal overflow. No runtime errors were observed in the exercised flows.

After fixing the Strict Mode restore defect, a saved Quick Sort step 1 survived reload as “Step 2” and resumed paused from My Progress. Search comparison with an empty target used a single fallback target (3) and reported the corresponding Linear/Binary indices (1/2) for the shared dataset. Sorting comparison rendered verified identical final outputs and operation counts. No screenshots were captured.

Browser coverage was not exhaustive: import/export and reset confirmation, all completion paths, every algorithm in every viewport, all keyboard shortcuts, hidden-tab timer cleanup, and cross-tab synchronization were not fully exercised in a browser. Those paths are not claimed as browser-verified.

## Unsupported operations and remaining limitations

- Linked-list topics are array-backed demonstrations; arbitrary head/tail/middle insertion/deletion and node-object pointer invariants are not exposed.
- Stack and queue topics demonstrate the listed operation on sample data; configurable capacity/overflow behavior and arbitrary operation sequences are not exposed.
- Tree/graph demonstrations use predefined structures. BST deletion, arbitrary tree construction, arbitrary graph adjacency/weights, and generalized disconnected-component traversal are unsupported by the current UI.
- Predict Mode intentionally supports meaningful state questions only for Bubble Sort and Binary Search.
- Stability cannot be empirically verified with equal numeric values lacking identity.
- Browser import/export/reset flows and comprehensive end-to-end coverage remain unverified; supported behavior has focused storage tests but not a full browser suite.
- The production bundle-size advisory remains. No unrelated optimization was attempted.
- npm reported dependency audit findings during test-tool installation (1 low, 7 moderate, 5 high, 4 critical); no dependency remediation was performed in this phase.

import { getDefaultOperation, type InteractiveOperation } from "../data/interactiveOperations";

const operationChoices: Record<string, Array<{ value: string; label: string }>> = {
  "Array Traversal": [
    { value: "traverse", label: "Traverse" },
    { value: "insert", label: "Insert" },
    { value: "delete", label: "Delete" },
    { value: "update", label: "Update" },
  ],
  "Insert Node": [
    { value: "insert", label: "Insert node" },
    { value: "delete", label: "Delete node" },
    { value: "search", label: "Search" },
    { value: "traverse", label: "Traverse" },
  ],
  "Delete Node": [
    { value: "delete", label: "Delete node" },
    { value: "insert", label: "Insert node" },
    { value: "search", label: "Search" },
    { value: "traverse", label: "Traverse" },
  ],
  "Reverse List": [
    { value: "reverse", label: "Reverse" },
    { value: "search", label: "Search" },
    { value: "traverse", label: "Traverse" },
  ],
  "Push Operation": [
    { value: "push", label: "Push" },
    { value: "pop", label: "Pop" },
    { value: "peek", label: "Peek" },
    { value: "clear", label: "Clear" },
  ],
  "Pop Operation": [
    { value: "push", label: "Push" },
    { value: "pop", label: "Pop" },
    { value: "peek", label: "Peek" },
    { value: "clear", label: "Clear" },
  ],
  Enqueue: [
    { value: "enqueue", label: "Enqueue" },
    { value: "dequeue", label: "Dequeue" },
    { value: "front", label: "Read front" },
    { value: "clear", label: "Clear" },
  ],
  Dequeue: [
    { value: "enqueue", label: "Enqueue" },
    { value: "dequeue", label: "Dequeue" },
    { value: "front", label: "Read front" },
    { value: "clear", label: "Clear" },
  ],
  "Circular Queue": [
    { value: "rotate", label: "Wrap front to rear" },
    { value: "enqueue", label: "Enqueue" },
    { value: "dequeue", label: "Dequeue" },
    { value: "front", label: "Read front" },
    { value: "clear", label: "Clear" },
  ],
  "Binary Tree Traversal": [
    { value: "preorder", label: "Preorder" },
    { value: "inorder", label: "Inorder" },
    { value: "postorder", label: "Postorder" },
  ],
  "BST Insert": [
    { value: "insert", label: "Insert" },
    { value: "delete", label: "Delete" },
    { value: "search", label: "Search" },
    { value: "inorder", label: "Inorder traversal" },
    { value: "preorder", label: "Preorder traversal" },
    { value: "postorder", label: "Postorder traversal" },
  ],
  "BST Search": [
    { value: "search", label: "Search" },
    { value: "insert", label: "Insert" },
    { value: "delete", label: "Delete" },
    { value: "inorder", label: "Inorder traversal" },
    { value: "preorder", label: "Preorder traversal" },
    { value: "postorder", label: "Postorder traversal" },
  ],
  "Breadth-First Search": [
    { value: "bfs", label: "Run BFS" },
    { value: "add-node", label: "Add node" },
    { value: "remove-node", label: "Remove node" },
    { value: "add-edge", label: "Add edge" },
    { value: "remove-edge", label: "Remove edge" },
  ],
  "Depth-First Search": [
    { value: "dfs", label: "Run DFS" },
    { value: "add-node", label: "Add node" },
    { value: "remove-node", label: "Remove node" },
    { value: "add-edge", label: "Add edge" },
    { value: "remove-edge", label: "Remove edge" },
  ],
  "Dijkstra's Algorithm": [
    { value: "dijkstra", label: "Run Dijkstra" },
    { value: "add-node", label: "Add node" },
    { value: "remove-node", label: "Remove node" },
    { value: "add-edge", label: "Add edge" },
    { value: "remove-edge", label: "Remove edge" },
  ],
};

const fieldClass = "h-10 min-w-0 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100";

export function DataStructureControls({
  algorithm,
  operation,
  onChange,
}: {
  algorithm: string;
  operation: InteractiveOperation;
  onChange: (operation: InteractiveOperation) => void;
}) {
  const choices = operationChoices[algorithm];
  if (!choices) {
    const demonstration = ["Array Rotation", "Kadane's Algorithm", "Stack Applications"].includes(algorithm);
    return demonstration ? (
      <p className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
        Demonstration-only topic: use the input above to explore the algorithm trace.
      </p>
    ) : null;
  }
  const selectedAction = algorithm === "Binary Tree Traversal"
    ? operation.traversal ?? "preorder"
    : choices.some((choice) => choice.value === operation.action)
      ? operation.action
      : getDefaultOperation(algorithm).action;
  const update = (values: Partial<InteractiveOperation>) => onChange({ ...operation, ...values });
  const updateAction = (value: string) => {
    if (algorithm === "Binary Tree Traversal") {
      update({ action: "traverse", traversal: value as InteractiveOperation["traversal"] });
      return;
    }
    update({ action: value });
  };
  const updateNumber = (field: "index" | "value" | "startNode" | "from" | "to" | "weight", raw: string) => {
    const parsed = raw === "" ? 0 : Number(raw);
    if (!Number.isSafeInteger(parsed)) return;
    const next = { ...operation };
    next[field] = parsed;
    onChange(next);
  };
  const isList = ["Insert Node", "Delete Node"].includes(algorithm);
  const isGraph = ["Breadth-First Search", "Depth-First Search", "Dijkstra's Algorithm"].includes(algorithm);
  const isTree = algorithm.includes("BST") || algorithm === "Binary Tree Traversal";
  const needsIndex = !isGraph && !isTree && (
    selectedAction === "insert" || selectedAction === "delete" || selectedAction === "update"
  );
  const needsValue = ["insert", "update", "push", "enqueue", "add-node", "remove-node"].includes(selectedAction);
  const needsTarget = (isTree && ["search", "delete"].includes(selectedAction))
    || (isList && selectedAction === "search");
  const needsEdges = isGraph && algorithm !== "Dijkstra's Algorithm";
  const needsWeightedEdges = algorithm === "Dijkstra's Algorithm";
  const needsStart = isGraph;
  const needsEndpoints = ["add-edge", "remove-edge"].includes(selectedAction);
  const needsWeight = algorithm === "Dijkstra's Algorithm" && selectedAction === "add-edge";

  return (
    <fieldset className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/60">
      <legend className="px-1 text-xs font-semibold text-slate-700 dark:text-slate-200">Interactive operation</legend>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <label className="grid gap-1 text-xs font-medium text-slate-600 dark:text-slate-300">
          Operation
          <select className={fieldClass} value={selectedAction} onChange={(event) => updateAction(event.target.value)}>
            {choices.map((choice) => <option key={choice.value} value={choice.value}>{choice.label}</option>)}
          </select>
        </label>
        {isList && ["insert", "delete"].includes(selectedAction) && (
          <label className="grid gap-1 text-xs font-medium text-slate-600 dark:text-slate-300">
            Position
            <select className={fieldClass} value={operation.position ?? "position"} onChange={(event) => update({ position: event.target.value as InteractiveOperation["position"] })}>
              <option value="head">Head</option>
              <option value="tail">Tail</option>
              <option value="position">Index</option>
            </select>
          </label>
        )}
        {needsIndex && (!isList || operation.position === "position" || !operation.position) && (
          <label className="grid gap-1 text-xs font-medium text-slate-600 dark:text-slate-300">
            Index
            <input className={fieldClass} type="number" min="0" max="50" value={operation.index ?? 0} onChange={(event) => updateNumber("index", event.target.value)} />
          </label>
        )}
        {needsValue && (
          <label className="grid gap-1 text-xs font-medium text-slate-600 dark:text-slate-300">
            {selectedAction === "add-node" ? "Node value" : "Value"}
            <input className={fieldClass} type="number" value={operation.value ?? 0} onChange={(event) => updateNumber("value", event.target.value)} />
          </label>
        )}
        {needsTarget && (
          <span className="self-end rounded-lg bg-white px-3 py-2 text-xs text-slate-500 dark:bg-slate-950 dark:text-slate-400">
            Search/delete uses the Target field above.
          </span>
        )}
        {needsStart && (
          <label className="grid gap-1 text-xs font-medium text-slate-600 dark:text-slate-300">
            Start/source node
            <input className={fieldClass} type="number" value={operation.startNode ?? 0} onChange={(event) => updateNumber("startNode", event.target.value)} />
          </label>
        )}
        {needsEndpoints && (
          <>
            <label className="grid gap-1 text-xs font-medium text-slate-600 dark:text-slate-300">
              From node
              <input className={fieldClass} type="number" value={operation.from ?? 0} onChange={(event) => updateNumber("from", event.target.value)} />
            </label>
            <label className="grid gap-1 text-xs font-medium text-slate-600 dark:text-slate-300">
              To node
              <input className={fieldClass} type="number" value={operation.to ?? 1} onChange={(event) => updateNumber("to", event.target.value)} />
            </label>
          </>
        )}
        {needsWeight && (
          <label className="grid gap-1 text-xs font-medium text-slate-600 dark:text-slate-300">
            Edge weight
            <input className={fieldClass} type="number" min="1" max="1000000000" step="1" value={operation.weight ?? 1} onChange={(event) => updateNumber("weight", event.target.value)} />
          </label>
        )}
        {isTree && ["preorder", "inorder", "postorder"].includes(selectedAction) && algorithm === "Binary Tree Traversal" && (
          <p className="self-end text-xs text-slate-500 dark:text-slate-400">Traversal order is selected above.</p>
        )}
        {(needsEdges || needsWeightedEdges) && (
          <label className="grid gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 sm:col-span-2 lg:col-span-3">
            {needsWeightedEdges ? "Weighted edges (node-node:weight)" : "Edges (node-node)"}
            <input className={fieldClass} type="text" value={operation.edges ?? ""} onChange={(event) => update({ edges: event.target.value })} />
          </label>
        )}
      </div>
      {isGraph && <p className="mt-2 text-[11px] leading-5 text-slate-500 dark:text-slate-400">
        {needsWeightedEdges ? "Dijkstra edges use node labels and weights up to 1,000,000,000, for example 0-1:3, 0-2:1." : "Graph edges use node labels, for example 0-1, 0-2."}
        {" "}Values and positions are validated when you visualize.
      </p>}
    </fieldset>
  );
}

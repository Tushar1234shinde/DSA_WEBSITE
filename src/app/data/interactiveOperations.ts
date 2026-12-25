import type { VisualizationStep } from "./visualization";

export type InteractiveOperation = {
  action: string;
  position?: "head" | "tail" | "position";
  index?: number;
  value?: number;
  startNode?: number;
  from?: number;
  to?: number;
  weight?: number;
  traversal?: "preorder" | "inorder" | "postorder";
  edges?: string;
};

const defaultEdges = "0-1, 0-2, 1-3, 1-4, 2-5, 4-5";
const weightedEdges = "0-1:3, 0-2:1, 1-3:1, 1-4:5, 2-5:2, 4-5:1";

export function getDefaultOperation(algorithm: string): InteractiveOperation {
  if (algorithm === "Array Traversal") return { action: "traverse", index: 1, value: 99 };
  if (algorithm === "Insert Node") return { action: "insert", position: "position", index: 2, value: 99 };
  if (algorithm === "Delete Node") return { action: "delete", position: "position", index: 2 };
  if (algorithm === "Reverse List") return { action: "reverse" };
  if (algorithm === "Push Operation") return { action: "push", value: 55 };
  if (algorithm === "Pop Operation") return { action: "pop" };
  if (algorithm === "Enqueue") return { action: "enqueue", value: 72 };
  if (algorithm === "Dequeue") return { action: "dequeue" };
  if (algorithm === "Circular Queue") return { action: "rotate" };
  if (algorithm === "Binary Tree Traversal") return { action: "traverse", traversal: "preorder" };
  if (algorithm === "BST Insert") return { action: "insert", value: 9 };
  if (algorithm === "BST Search") return { action: "search" };
  if (algorithm === "Breadth-First Search") return { action: "bfs", startNode: 0, edges: defaultEdges };
  if (algorithm === "Depth-First Search") return { action: "dfs", startNode: 0, edges: defaultEdges };
  if (algorithm === "Dijkstra's Algorithm") return { action: "dijkstra", startNode: 0, edges: weightedEdges };
  return { action: "" };
}

export function operationNeedsTarget(algorithm: string, operation: InteractiveOperation): boolean {
  if (["Linear Search", "Binary Search", "Jump Search", "BST Search"].includes(algorithm)) return true;
  if (algorithm === "BST Insert" && ["search", "delete"].includes(operation.action)) return true;
  return ["Insert Node", "Delete Node", "Reverse List"].includes(algorithm) && operation.action === "search";
}

function step(array: number[], currentLine: number, message: string, extra: Partial<VisualizationStep> = {}): VisualizationStep {
  return {
    array: [...array],
    currentLine,
    message,
    activeIndices: [],
    comparedIndices: [],
    sortedIndices: [],
    ...extra,
  };
}

function indexIsValid(value: number, length: number, allowEnd = false) {
  return Number.isSafeInteger(value) && value >= 0 && value <= (allowEnd ? length : length - 1);
}

function arrayOperationSteps(input: number[], operation: InteractiveOperation) {
  const values = [...input];
  const steps = [step(values, 0, `Begin array ${operation.action} operation.`)];
  const index = operation.index ?? 0;
  if (["insert", "delete", "update"].includes(operation.action)
    && !indexIsValid(index, values.length, operation.action === "insert")) {
    const maximum = operation.action === "insert" ? values.length : values.length - 1;
    return [step(values, 0, `Index ${index} is invalid; use an index from 0 to ${maximum}.`, { operationId: "invalid" })];
  }
  if (operation.action === "traverse") {
    values.forEach((value, i) => steps.push(step(values, 1, `Visit index ${i} and read ${value}.`, {
      operationId: "visit", metricDelta: { visited: 1 }, activeIndices: [i],
      visitedIndices: Array.from({ length: i + 1 }, (_, visitedIndex) => visitedIndex),
    })));
  } else if (operation.action === "insert") {
    const value = operation.value ?? 99;
    values.splice(index, 0, value);
    steps.push(step(values, 2, `Insert ${value} at array index ${index}.`, {
      operationId: "insert", metricDelta: { writes: 1 }, activeIndices: [index],
      variables: { index, value },
    }));
  } else if (operation.action === "delete") {
    if (index < 0) return [step(values, 0, "Cannot delete from an empty array.", { operationId: "underflow" })];
    const [removed] = values.splice(index, 1);
    steps.push(step(values, 2, `Delete ${removed} from array index ${index}.`, {
      operationId: "delete", metricDelta: { writes: 1 }, activeIndices: values.length ? [Math.min(index, values.length - 1)] : [],
      variables: { index, removed },
    }));
  } else if (operation.action === "update") {
    if (index < 0) return [step(values, 0, "Cannot update an empty array.", { operationId: "underflow" })];
    const previous = values[index];
    values[index] = operation.value ?? 99;
    steps.push(step(values, 2, `Update index ${index} from ${previous} to ${values[index]}.`, {
      operationId: "write", metricDelta: { writes: 1 }, activeIndices: [index],
      variables: { index, previous, value: values[index] },
    }));
  } else {
    return null;
  }
  steps.push(step(values, 3, `Array ${operation.action} complete.`, { sortedIndices: values.map((_, i) => i) }));
  return steps;
}

function linkedListSteps(algorithm: string, input: number[], target: number | undefined, operation: InteractiveOperation) {
  const values = [...input];
  const steps = [step(values, 0, `Begin linked-list ${operation.action} operation.`, { renderMode: "list" })];
  if (operation.action === "traverse" || operation.action === "search") {
    for (let index = 0; index < values.length; index += 1) {
      const current = step(values, 1, operation.action === "search"
        ? `Compare node ${values[index]} at position ${index} with target ${target ?? "not set"}.`
        : `Visit node ${values[index]} at position ${index}.`, {
        operationId: operation.action === "search" ? "compare" : "visit",
        metricDelta: { visited: 1, ...(operation.action === "search" ? { comparisons: 1 } : {}) },
        activeIndices: [index], comparedIndices: operation.action === "search" ? [index] : [],
        renderMode: "list", variables: { index, value: values[index], target: target ?? null },
      });
      steps.push(current);
      if (operation.action === "search" && values[index] === target) {
        steps.push(step(values, 2, `Found ${target} at list position ${index}.`, {
          operationId: "found", foundIndex: index, activeIndices: [index], renderMode: "list",
        }));
        return steps;
      }
    }
    if (operation.action === "search") steps.push(step(values, 3, `Target ${target ?? "not set"} was not found in the list.`, { operationId: "not-found", renderMode: "list" }));
    else steps.push(step(values, 2, "Linked-list traversal complete.", { renderMode: "list" }));
    return steps;
  }

  if (algorithm === "Reverse List" || operation.action === "reverse") return null;
  if (operation.action === "insert") {
    const index = operation.position === "head" ? 0
      : operation.position === "tail" ? values.length
        : operation.index ?? 0;
    if (!indexIsValid(index, values.length, true)) {
      return [step(values, 0, `Index ${index} is invalid; use an insertion position from 0 to ${values.length}.`, { operationId: "invalid", renderMode: "list" })];
    }
    const value = operation.value ?? 99;
    for (let current = 0; current < index; current += 1) {
      steps.push(step(values, 1, `Follow next from node ${values[current]} at position ${current}.`, {
        operationId: "visit", metricDelta: { visited: 1 }, activeIndices: [current], renderMode: "list",
      }));
    }
    values.splice(index, 0, value);
    steps.push(step(values, 2, `Insert node ${value} at ${operation.position ?? "position"} ${index}.`, {
      operationId: "insert", metricDelta: { writes: 1 }, activeIndices: [index], renderMode: "list",
      variables: { value, index, position: operation.position ?? "position" },
    }));
  } else if (operation.action === "delete") {
    if (!values.length) return [step(values, 0, "Cannot delete from an empty linked list.", { operationId: "underflow", renderMode: "list" })];
    const index = operation.position === "head" ? 0
      : operation.position === "tail" ? values.length - 1
        : operation.index ?? 0;
    if (!indexIsValid(index, values.length)) {
      return [step(values, 0, `Index ${index} is invalid; use a node index from 0 to ${values.length - 1}.`, { operationId: "invalid", renderMode: "list" })];
    }
    for (let current = 0; current <= index; current += 1) {
      steps.push(step(values, 1, `Follow next to node ${values[current]} at position ${current}.`, {
        operationId: "visit", metricDelta: { visited: 1 }, activeIndices: [current], renderMode: "list",
      }));
    }
    const [removed] = values.splice(index, 1);
    steps.push(step(values, 2, `Delete node ${removed} at position ${index} and reconnect its neighbors.`, {
      operationId: "delete", metricDelta: { writes: 1 }, activeIndices: values.length ? [Math.min(index, values.length - 1)] : [],
      renderMode: "list", variables: { index, removed },
    }));
  } else {
    return null;
  }
  steps.push(step(values, 3, "Linked-list operation complete.", { renderMode: "list", sortedIndices: values.map((_, i) => i) }));
  return steps;
}

function stackSteps(input: number[], operation: InteractiveOperation) {
  const values = [...input];
  const steps = [step(values, 0, `Begin stack ${operation.action} operation.`)];
  if (operation.action === "push") {
    const value = operation.value ?? 55;
    values.push(value);
    steps.push(step(values, 1, `Push ${value} onto the stack top.`, { operationId: "push", metricDelta: { writes: 1 }, activeIndices: [values.length - 1] }));
  } else if (operation.action === "pop") {
    if (!values.length) return [step(values, 1, "Stack underflow: cannot pop an empty stack.", { operationId: "underflow" })];
    const removed = values.pop()!;
    steps.push(step(values, 2, `Pop ${removed} from the stack top.`, { operationId: "pop", metricDelta: { writes: 1 }, activeIndices: values.length ? [values.length - 1] : [] }));
  } else if (operation.action === "peek") {
    if (!values.length) return [step(values, 1, "Stack is empty; there is no top value to peek.", { operationId: "underflow" })];
    steps.push(step(values, 1, `Peek returns ${values[values.length - 1]} without removing it.`, { operationId: "peek", metricDelta: { visited: 1 }, activeIndices: [values.length - 1] }));
  } else if (operation.action === "clear") {
    const writes = values.length;
    values.length = 0;
    steps.push(step(values, 1, `Clear the stack, removing ${writes} values.`, { operationId: "clear", metricDelta: { writes } }));
  } else {
    return null;
  }
  steps.push(step(values, 3, `Stack ${operation.action} complete.`, { sortedIndices: values.map((_, i) => i) }));
  return steps;
}

function queueSteps(input: number[], operation: InteractiveOperation) {
  const values = [...input];
  const steps = [step(values, 0, `Begin queue ${operation.action} operation.`)];
  if (operation.action === "enqueue") {
    const value = operation.value ?? 72;
    values.push(value);
    steps.push(step(values, 1, `Enqueue ${value} at the rear of the queue.`, { operationId: "enqueue", metricDelta: { writes: 1 }, activeIndices: [values.length - 1] }));
  } else if (operation.action === "dequeue") {
    if (!values.length) return [step(values, 1, "Queue underflow: cannot dequeue an empty queue.", { operationId: "underflow" })];
    const removed = values.shift()!;
    steps.push(step(values, 2, `Dequeue ${removed} from the queue front.`, { operationId: "dequeue", metricDelta: { writes: 1 }, activeIndices: values.length ? [0] : [] }));
  } else if (operation.action === "front") {
    if (!values.length) return [step(values, 1, "Queue is empty; there is no front value.", { operationId: "underflow" })];
    steps.push(step(values, 1, `Front returns ${values[0]} without removing it.`, { operationId: "front", metricDelta: { visited: 1 }, activeIndices: [0] }));
  } else if (operation.action === "clear") {
    const writes = values.length;
    values.length = 0;
    steps.push(step(values, 1, `Clear the queue, removing ${writes} values.`, { operationId: "clear", metricDelta: { writes } }));
  } else if (operation.action === "rotate") {
    if (values.length > 1) {
      const first = values.shift()!;
      values.push(first);
      steps.push(step(values, 2, `Move ${first} from the front to the rear to show circular queue wraparound.`, {
        operationId: "rotate", metricDelta: { writes: values.length }, activeIndices: [values.length - 1],
      }));
    }
  } else {
    return null;
  }
  steps.push(step(values, 3, `Queue ${operation.action} complete.`, { searchRange: values.length ? [0, values.length - 1] : undefined }));
  return steps;
}

interface TreeNode {
  id: number;
  value: number;
  parentId: number | null;
  depth: number;
  left: TreeNode | null;
  right: TreeNode | null;
}

function makeNode(id: number, value: number, parentId: number | null, depth: number): TreeNode {
  return { id, value, parentId, depth, left: null, right: null };
}

function makeTree(values: number[]) {
  let root: TreeNode | null = null;
  let id = 0;
  for (const value of values) {
    if (!root) {
      root = makeNode(id++, value, null, 0);
      continue;
    }
    let node = root;
    while (true) {
      if (value === node.value) break;
      const direction = value < node.value ? "left" : "right";
      if (node[direction]) node = node[direction]!;
      else {
        node[direction] = makeNode(id++, value, node.id, node.depth + 1);
        break;
      }
    }
  }
  return { root, nextId: id };
}

function snapshotTree(root: TreeNode | null) {
  const nodes: TreeNode[] = [];
  const pending = root ? [root] : [];
  while (pending.length) {
    const node = pending.shift()!;
    nodes.push(node);
    if (node.left) pending.push(node.left);
    if (node.right) pending.push(node.right);
  }
  return {
    array: nodes.map((node) => node.value),
    treeNodes: nodes.map(({ id, parentId, depth }) => ({ id, parentId, depth })),
  };
}

function rebalanceTreeMetadata(root: TreeNode | null, parentId: number | null = null, depth = 0) {
  if (!root) return;
  root.parentId = parentId;
  root.depth = depth;
  rebalanceTreeMetadata(root.left, root.id, depth + 1);
  rebalanceTreeMetadata(root.right, root.id, depth + 1);
}

function treeSteps(algorithm: string, input: number[], target: number | undefined, operation: InteractiveOperation) {
  const { root, nextId } = makeTree(input);
  const steps: VisualizationStep[] = [];
  const pushTree = (message: string, line: number, extra: Partial<VisualizationStep> = {}) => {
    const snapshot = snapshotTree(root);
    steps.push(step(snapshot.array, line, message, { renderMode: "tree", treeNodes: snapshot.treeNodes, ...extra }));
  };
  const action = operation.action;
  pushTree(`Begin BST ${action} operation.`, 0);
  if (["preorder", "inorder", "postorder"].includes(action)) {
    const order: TreeNode[] = [];
    const traverse = (node: TreeNode | null) => {
      if (!node) return;
      if (action === "preorder") order.push(node);
      traverse(node.left);
      if (action === "inorder") order.push(node);
      traverse(node.right);
      if (action === "postorder") order.push(node);
    };
    traverse(root);
    const snapshot = snapshotTree(root);
    for (const node of order) {
      const index = snapshot.treeNodes.findIndex((entry) => entry.id === node.id);
      steps.push(step(snapshot.array, 1, `Visit node ${node.value} in ${action} order.`, {
        operationId: "visit", metricDelta: { visited: 1 }, activeIndices: [index],
        visitedIndices: order.slice(0, order.indexOf(node) + 1).map((visitedNode) => snapshot.treeNodes.findIndex((entry) => entry.id === visitedNode.id)),
        renderMode: "tree", treeNodes: snapshot.treeNodes,
      }));
    }
    steps.push(step(snapshot.array, 2, `${action} traversal complete.`, { operationId: "complete", renderMode: "tree", treeNodes: snapshot.treeNodes }));
    return steps;
  }

  const value = action === "insert" ? operation.value ?? 9 : target ?? operation.value;
  if (value == null || !Number.isFinite(value)) return [step(snapshotTree(root).array, 0, `Enter a numeric value to ${action} in the BST.`, { renderMode: "tree", treeNodes: snapshotTree(root).treeNodes })];

  let parent: TreeNode | null = null;
  let node = root;
  let duplicate = false;
  while (node && action !== "traverse") {
    const snapshot = snapshotTree(root);
    const index = snapshot.treeNodes.findIndex((entry) => entry.id === node?.id);
    steps.push(step(snapshot.array, 1, `Compare ${value} with BST node ${node.value}.`, {
      operationId: "compare", metricDelta: { comparisons: node.value === value ? 1 : 2, visited: 1 },
      activeIndices: [index], comparedIndices: [index], renderMode: "tree", treeNodes: snapshot.treeNodes,
      variables: { value, "current node": node.value },
    }));
    if (node.value === value) {
      duplicate = true;
      break;
    }
    parent = node;
    node = value < node.value ? node.left : node.right;
  }
  if (action === "search") {
    const snapshot = snapshotTree(root);
    if (node) {
      const index = snapshot.treeNodes.findIndex((entry) => entry.id === node?.id);
      steps.push(step(snapshot.array, 2, `Found ${value} in the BST.`, { operationId: "found", foundIndex: index, activeIndices: [index], renderMode: "tree", treeNodes: snapshot.treeNodes }));
    } else steps.push(step(snapshot.array, 3, `Value ${value} not found in the BST.`, { operationId: "not-found", renderMode: "tree", treeNodes: snapshot.treeNodes }));
    return steps;
  }
  if (action === "insert") {
    if (duplicate) steps.push(step(snapshotTree(root).array, 2, `Value ${value} already exists; duplicate insertion is ignored.`, { operationId: "complete", renderMode: "tree", treeNodes: snapshotTree(root).treeNodes }));
    else {
      const inserted = makeNode(nextId, value, parent?.id ?? null, (parent?.depth ?? -1) + 1);
      if (!parent) {
        // The empty-tree case is handled separately because root is captured above.
        steps.push(step([value], 2, `Insert ${value} as the BST root.`, { operationId: "insert", metricDelta: { writes: 1 }, activeIndices: [0], renderMode: "tree", treeNodes: [{ id: inserted.id, parentId: null, depth: 0 }] }));
      } else {
        if (value < parent.value) parent.left = inserted;
        else parent.right = inserted;
        rebalanceTreeMetadata(root);
        pushTree(`Insert ${value} as a BST child.`, 2, { operationId: "insert", metricDelta: { writes: 1 }, activeIndices: [snapshotTree(root).treeNodes.findIndex((entry) => entry.id === inserted.id)] });
      }
    }
    return steps;
  }
  if (action === "delete") {
    if (!node) {
      steps.push(step(snapshotTree(root).array, 3, `Value ${value} is not in the BST; nothing was deleted.`, { operationId: "not-found", renderMode: "tree", treeNodes: snapshotTree(root).treeNodes }));
      return steps;
    }
    const removeNode = (current: TreeNode | null, targetValue: number): TreeNode | null => {
      if (!current) return null;
      if (targetValue < current.value) current.left = removeNode(current.left, targetValue);
      else if (targetValue > current.value) current.right = removeNode(current.right, targetValue);
      else if (!current.left) return current.right;
      else if (!current.right) return current.left;
      else {
        let successor = current.right;
        while (successor.left) successor = successor.left;
        current.value = successor.value;
        current.right = removeNode(current.right, successor.value);
      }
      return current;
    };
    const nextRoot = removeNode(root, value);
    if (nextRoot) rebalanceTreeMetadata(nextRoot);
    const snapshot = snapshotTree(nextRoot);
    steps.push(step(snapshot.array, 2, `Delete ${value} from the BST and reconnect its child links.`, {
      operationId: "delete", metricDelta: { writes: 1 }, renderMode: "tree", treeNodes: snapshot.treeNodes,
    }));
    return steps;
  }
  if (algorithm === "Binary Tree Traversal") return null;
  return null;
}

function binaryTreeSteps(input: number[], traversal: InteractiveOperation["traversal"] = "preorder") {
  const values = [...input];
  const order: number[] = [];
  const visit = (index: number) => {
    if (index >= values.length) return;
    if (traversal === "preorder") order.push(index);
    visit(index * 2 + 1);
    if (traversal === "inorder") order.push(index);
    visit(index * 2 + 2);
    if (traversal === "postorder") order.push(index);
  };
  visit(0);
  return [
    step(values, 0, `Use ${traversal} traversal for the binary tree.`, { renderMode: "tree" }),
    ...order.map((index, count) => step(values, 1, `Visit node ${values[index]} in ${traversal} order.`, {
      operationId: "visit", metricDelta: { visited: 1 }, activeIndices: [index],
      visitedIndices: order.slice(0, count + 1), renderMode: "tree",
    })),
    step(values, 2, `${traversal} traversal complete.`, { operationId: "complete", renderMode: "tree", visitedIndices: order }),
  ];
}

function parseEdges(input: number[], text: string | undefined, weighted = false): { edges: Array<[number, number, number]>; error?: string } {
  if (text == null || text.trim() === "") return { edges: [] };
  const labels = new Map(input.map((value, index) => [value, index]));
  const edges: Array<[number, number, number]> = [];
  for (const entry of text.split(",")) {
    const match = entry.trim().match(/^(-?\d+)\s*-\s*(-?\d+)(?:\s*:\s*(\d+))?$/);
    if (!match) return { edges: [], error: `Invalid edge "${entry.trim()}". Use node-node${weighted ? ":weight" : ""}.` };
    const from = labels.get(Number(match[1]));
    const to = labels.get(Number(match[2]));
    if (from == null || to == null) return { edges: [], error: `Edge "${entry.trim()}" references a node that is not in the input.` };
    if (from === to) return { edges: [], error: "Self-edges are not supported by this visualization." };
    const weight = Number(match[3] ?? 1);
    if (!Number.isSafeInteger(weight) || weight <= 0 || (weighted && weight > 1_000_000_000)) return { edges: [], error: "Dijkstra edge weights must be positive integers no greater than 1,000,000,000." };
    if (weighted && !match[3]) return { edges: [], error: "Dijkstra edges must include a positive weight, for example 0-1:3." };
    if (!weighted && match[3]) return { edges: [], error: "Use unweighted node-node edges for BFS and DFS." };
    edges.push([from, to, weighted ? weight : 1]);
  }
  return { edges };
}

function graphStep(array: number[], labels: string[], edges: Array<[number, number, number]>, line: number, message: string, extra: Partial<VisualizationStep> = {}) {
  return step(array, line, message, {
    renderMode: "graph",
    nodeLabels: labels,
    edges: edges.map(([from, to]) => [from, to]),
    ...extra,
  });
}

function graphMutation(input: number[], operation: InteractiveOperation, weighted = false) {
  let nodes = [...new Set(input)].slice(0, 12);
  const parsed = parseEdges(nodes, operation.edges, weighted);
  if (parsed.error) return [graphStep(nodes, nodes.map(String), [], 0, parsed.error, { operationId: "invalid" })];
  let edges = parsed.edges;
  const labels = nodes.map(String);
  const steps: VisualizationStep[] = [graphStep(nodes, labels, edges, 0, `Begin graph ${operation.action} operation.`)];
  if (operation.action === "add-node") {
    const value = operation.value ?? 0;
    if (nodes.includes(value)) return [graphStep(nodes, labels, edges, 0, `Node ${value} already exists; graph unchanged.`, { operationId: "complete" })];
    if (nodes.length >= 12) return [graphStep(nodes, labels, edges, 0, "Graph visualization supports up to 12 nodes.", { operationId: "underflow" })];
    nodes.push(value);
    steps.push(graphStep(nodes, nodes.map(String), edges, 1, `Add node ${value} to the graph.`, { operationId: "insert", metricDelta: { writes: 1 }, activeIndices: [nodes.length - 1] }));
  } else if (operation.action === "remove-node") {
    const index = nodes.indexOf(operation.value ?? Number.NaN);
    if (index < 0) return [graphStep(nodes, labels, edges, 0, `Node ${operation.value} does not exist; graph unchanged.`, { operationId: "not-found" })];
    const removed = nodes.splice(index, 1)[0];
    edges = edges.filter(([from, to]) => from !== index && to !== index).map(([from, to, weight]) => [from > index ? from - 1 : from, to > index ? to - 1 : to, weight]);
    steps.push(graphStep(nodes, nodes.map(String), edges, 2, `Remove node ${removed} and its incident edges.`, { operationId: "delete", metricDelta: { writes: 1 }, activeIndices: nodes.length ? [Math.min(index, nodes.length - 1)] : [] }));
  } else if (operation.action === "add-edge" || operation.action === "remove-edge") {
    const from = nodes.indexOf(operation.from ?? Number.NaN);
    const to = nodes.indexOf(operation.to ?? Number.NaN);
    if (from < 0 || to < 0 || from === to) return [graphStep(nodes, labels, edges, 0, "Choose two different existing nodes for the edge operation.", { operationId: "underflow" })];
    const edgeIndex = edges.findIndex(([a, b]) => (a === from && b === to) || (a === to && b === from));
    if (operation.action === "add-edge") {
      const newWeight = weighted ? operation.weight ?? 1 : 1;
      if (!Number.isSafeInteger(newWeight) || newWeight <= 0 || (weighted && newWeight > 1_000_000_000)) {
        return [graphStep(nodes, labels, edges, 0, "Dijkstra edge weights must be positive integers no greater than 1,000,000,000.", { operationId: "invalid" })];
      }
      if (edgeIndex < 0) edges.push([from, to, weighted ? operation.weight ?? 1 : 1]);
      steps.push(graphStep(nodes, labels, edges, 1, edgeIndex < 0 ? `Add edge ${nodes[from]}-${nodes[to]}.` : `Edge ${nodes[from]}-${nodes[to]} already exists.`, {
        operationId: "write", metricDelta: { writes: edgeIndex < 0 ? 1 : 0 }, activeIndices: [from, to],
      }));
    } else {
      if (edgeIndex >= 0) edges.splice(edgeIndex, 1);
      steps.push(graphStep(nodes, labels, edges, 2, edgeIndex >= 0 ? `Remove edge ${nodes[from]}-${nodes[to]}.` : `Edge ${nodes[from]}-${nodes[to]} does not exist.`, {
        operationId: "delete", metricDelta: { writes: edgeIndex >= 0 ? 1 : 0 }, activeIndices: [from, to],
      }));
    }
  } else return null;
  steps.push(graphStep(nodes, nodes.map(String), edges, 3, "Graph update complete.", { operationId: "complete" }));
  return steps;
}

function graphTraversal(algorithm: string, input: number[], operation: InteractiveOperation) {
  const nodes = [...new Set(input)].slice(0, 12);
  const labels = nodes.map(String);
  const parsed = parseEdges(nodes, operation.edges);
  if (parsed.error) return [graphStep(nodes, labels, [], 0, parsed.error, { operationId: "invalid" })];
  const edges = parsed.edges;
  const start = nodes.indexOf(operation.startNode ?? nodes[0]);
  if (start < 0) return [graphStep(nodes, labels, edges, 0, "Choose an existing node as the traversal start.", { operationId: "underflow" })];
  const adjacency = nodes.map(() => [] as number[]);
  for (const [from, to] of edges) {
    adjacency[from].push(to);
    adjacency[to].push(from);
  }
  const steps: VisualizationStep[] = [graphStep(nodes, labels, edges, 0, `Start ${algorithm === "Breadth-First Search" ? "BFS" : "DFS"} at node ${nodes[start]}.`, {
    operationId: "start", pendingIndices: [start],
  })];
  const visited = new Set<number>();
  const discovered = new Set<number>([start]);
  const pending = [start];
  while (pending.length) {
    const current = algorithm === "Breadth-First Search" ? pending.shift()! : pending.pop()!;
    if (visited.has(current)) continue;
    visited.add(current);
    steps.push(graphStep(nodes, labels, edges, 1, `Visit node ${nodes[current]}.`, {
      operationId: "visit", metricDelta: { visited: 1 }, activeIndices: [current],
      visitedIndices: [...visited], pendingIndices: [...pending],
    }));
    const neighbors = algorithm === "Breadth-First Search" ? adjacency[current] : [...adjacency[current]].reverse();
    for (const neighbor of neighbors) {
      if (discovered.has(neighbor)) continue;
      discovered.add(neighbor);
      pending.push(neighbor);
      steps.push(graphStep(nodes, labels, edges, 2, `Discover node ${nodes[neighbor]} and add it to the ${algorithm === "Breadth-First Search" ? "queue" : "stack"}.`, {
        operationId: algorithm === "Breadth-First Search" ? "enqueue" : "push",
        activeIndices: [current, neighbor], visitedIndices: [...visited], pendingIndices: [...pending],
      }));
    }
  }
  steps.push(graphStep(nodes, labels, edges, 3, `Traversal complete for the component starting at ${nodes[start]}.`, {
    operationId: "complete", visitedIndices: [...visited],
  }));
  return steps;
}

function dijkstraTraversal(input: number[], operation: InteractiveOperation) {
  const nodes = [...new Set(input)].slice(0, 12);
  const labels = nodes.map(String);
  const parsed = parseEdges(nodes, operation.edges, true);
  if (parsed.error) return [graphStep(nodes, labels, [], 0, parsed.error, { operationId: "invalid" })];
  const edges = parsed.edges;
  const source = nodes.indexOf(operation.startNode ?? nodes[0]);
  if (source < 0) return [graphStep(nodes, labels, edges, 0, "Choose an existing node as the source.", { operationId: "underflow" })];
  const adjacency = nodes.map(() => [] as Array<[number, number]>);
  for (const [from, to, weight] of edges) {
    adjacency[from].push([to, weight]);
    adjacency[to].push([from, weight]);
  }
  const distance = nodes.map((_, index) => index === source ? 0 : Number.POSITIVE_INFINITY);
  const visited = new Set<number>();
  const steps: VisualizationStep[] = [graphStep(distance, labels, edges, 0, `Set source node ${nodes[source]} to distance 0.`, { operationId: "start" })];
  while (visited.size < nodes.length) {
    let current = -1;
    for (let index = 0; index < nodes.length; index += 1) {
      if (visited.has(index)) continue;
      if (current >= 0) steps.push(graphStep(distance, labels, edges, 1, `Compare tentative distances ${distance[current]} and ${distance[index]}.`, {
        operationId: "select-min", metricDelta: { comparisons: 1 }, comparedIndices: [current, index], activeIndices: [current, index], visitedIndices: [...visited],
      }));
      if (current < 0 || distance[index] < distance[current]) current = index;
    }
    if (current < 0 || !Number.isFinite(distance[current])) break;
    visited.add(current);
    steps.push(graphStep(distance, labels, edges, 1, `Finalize node ${nodes[current]} at distance ${distance[current]}.`, {
      operationId: "finalize", metricDelta: { visited: 1 }, activeIndices: [current], visitedIndices: [...visited],
    }));
    for (const [neighbor, weight] of adjacency[current]) {
      if (visited.has(neighbor)) continue;
      const candidate = distance[current] + weight;
      const improves = candidate < distance[neighbor];
      steps.push(graphStep(distance, labels, edges, 2, `Check edge ${nodes[current]}-${nodes[neighbor]} with weight ${weight}; candidate distance is ${candidate}.`, {
        operationId: "relax", metricDelta: { comparisons: 1 }, comparedIndices: [current, neighbor], activeIndices: [current, neighbor],
      }));
      if (improves) {
        distance[neighbor] = candidate;
        steps.push(graphStep(distance, labels, edges, 3, `Update distance for node ${nodes[neighbor]} to ${candidate}.`, {
          operationId: "write", metricDelta: { writes: 1 }, activeIndices: [neighbor], visitedIndices: [...visited],
        }));
      }
    }
  }
  steps.push(graphStep(distance, labels, edges, 4, "Dijkstra's algorithm complete.", { operationId: "complete", visitedIndices: [...visited] }));
  return steps;
}

export function createInteractiveSteps(
  algorithm: string,
  input: number[],
  target: number | undefined,
  operation: InteractiveOperation,
): VisualizationStep[] | null {
  if (algorithm === "Array Traversal") return arrayOperationSteps(input, operation);
  if (["Insert Node", "Delete Node", "Reverse List"].includes(algorithm)) return linkedListSteps(algorithm, input, target, operation);
  if (["Push Operation", "Pop Operation"].includes(algorithm)) return stackSteps(input, operation);
  if (["Enqueue", "Dequeue", "Circular Queue"].includes(algorithm)) return queueSteps(input, operation);
  if (algorithm === "Binary Tree Traversal") return binaryTreeSteps(input, operation.traversal);
  if (algorithm === "BST Insert" || algorithm === "BST Search") return treeSteps(algorithm, input, target, operation);
  if (["Breadth-First Search", "Depth-First Search"].includes(algorithm)) {
    if (["add-node", "remove-node", "add-edge", "remove-edge"].includes(operation.action)) return graphMutation(input, operation);
    return graphTraversal(algorithm, input, operation);
  }
  if (algorithm === "Dijkstra's Algorithm") {
    if (["add-node", "remove-node", "add-edge", "remove-edge"].includes(operation.action)) return graphMutation(input, operation, true);
    return dijkstraTraversal(input, operation);
  }
  return null;
}

import { describe, expect, it } from "vitest";
import { getDefaultOperation, operationNeedsTarget } from "./interactiveOperations";
import { generateVisualizationSteps } from "./visualization";

const lastStep = <T>(steps: T[]) => steps[steps.length - 1];

describe("interactive data-structure operations", () => {
  it("only requests targets for search operations that use one", () => {
    expect(operationNeedsTarget("Breadth-First Search", getDefaultOperation("Breadth-First Search"))).toBe(false);
    expect(operationNeedsTarget("Reverse List", { action: "search" })).toBe(true);
    expect(operationNeedsTarget("BST Insert", { action: "delete" })).toBe(true);
    expect(operationNeedsTarget("Array Traversal", { action: "delete" })).toBe(false);
  });

  it("inserts, deletes, and traverses arrays without mutating caller data", () => {
    const input = [3, 5, 7];
    const inserted = generateVisualizationSteps("Array Traversal", input, undefined, {
      action: "insert", index: 1, value: 4,
    });
    const deleted = generateVisualizationSteps("Array Traversal", input, undefined, {
      action: "delete", index: 0,
    });
    const traversed = generateVisualizationSteps("Array Traversal", input, undefined, {
      action: "traverse",
    });

    expect(lastStep(inserted)?.array).toEqual([3, 4, 5, 7]);
    expect(lastStep(deleted)?.array).toEqual([5, 7]);
    expect(traversed.filter((step) => step.operationId === "visit").map((step) => step.activeIndices?.[0])).toEqual([0, 1, 2]);
    expect(input).toEqual([3, 5, 7]);
    expect(lastStep(inserted)?.writes).toBe(1);
  });

  it("reports out-of-range array and linked-list indices instead of clamping them", () => {
    const invalidArray = generateVisualizationSteps("Array Traversal", [1, 2], undefined, {
      action: "insert", index: 4, value: 3,
    });
    const invalidList = generateVisualizationSteps("Insert Node", [1, 2], undefined, {
      action: "insert", position: "position", index: -1, value: 3,
    });

    expect(invalidArray[0]).toMatchObject({ operationId: "invalid" });
    expect(invalidArray[0].message).toContain("Index 4 is invalid");
    expect(invalidList[0]).toMatchObject({ operationId: "invalid" });
    expect(invalidList[0].message).toContain("Index -1 is invalid");
  });

  it("supports linked-list head and tail operations plus search", () => {
    const inserted = generateVisualizationSteps("Insert Node", [2, 3], undefined, {
      action: "insert", position: "head", value: 1,
    });
    const deleted = generateVisualizationSteps("Delete Node", [1, 2, 3], undefined, {
      action: "delete", position: "tail",
    });
    const found = generateVisualizationSteps("Reverse List", [1, 2, 3], 2, {
      action: "search",
    });

    expect(lastStep(inserted)?.array).toEqual([1, 2, 3]);
    expect(lastStep(inserted)?.renderMode).toBe("list");
    expect(lastStep(deleted)?.array).toEqual([1, 2]);
    expect(lastStep(found)?.foundIndex).toBe(1);
  });

  it("preserves stack LIFO and queue FIFO semantics including underflow", () => {
    const pushed = generateVisualizationSteps("Push Operation", [10, 20], undefined, {
      action: "push", value: 30,
    });
    const popped = generateVisualizationSteps("Pop Operation", [10, 20, 30], undefined, {
      action: "pop",
    });
    const dequeued = generateVisualizationSteps("Dequeue", [10, 20, 30], undefined, {
      action: "dequeue",
    });
    const underflow = generateVisualizationSteps("Dequeue", [], undefined, {
      action: "dequeue",
    });

    expect(lastStep(pushed)?.array).toEqual([10, 20, 30]);
    expect(lastStep(popped)?.array).toEqual([10, 20]);
    expect(lastStep(dequeued)?.array).toEqual([20, 30]);
    expect(underflow[0].message).toContain("underflow");
  });

  it("enforces BST ordering for insertion, deletion and traversal", () => {
    const inserted = generateVisualizationSteps("BST Insert", [8, 3, 10], undefined, {
      action: "insert", value: 6,
    });
    const deleted = generateVisualizationSteps("BST Insert", [8, 3, 10, 1, 6, 9, 14], 8, {
      action: "delete",
    });
    const traversal = generateVisualizationSteps("BST Search", [8, 3, 10, 1, 6], undefined, {
      action: "inorder",
    });

    expect(lastStep(inserted)?.array).toEqual([8, 3, 10, 6]);
    expect(lastStep(deleted)?.array[0]).toBe(9);
    expect(traversal.filter((step) => step.operationId === "visit").map((step) => step.message.match(/node (-?\d+)/)?.[1])).toEqual(["1", "3", "6", "8", "10"]);
  });

  it("traverses a graph once per reachable node and validates edge text", () => {
    const bfs = generateVisualizationSteps("Breadth-First Search", [0, 1, 2, 3, 4], undefined, {
      action: "bfs", startNode: 0, edges: "0-1, 0-2, 1-3",
    });
    const disconnected = generateVisualizationSteps("Depth-First Search", [0, 1, 2, 3], undefined, {
      action: "dfs", startNode: 2, edges: "0-1, 2-3",
    });
    const invalid = generateVisualizationSteps("Breadth-First Search", [0, 1], undefined, {
      action: "bfs", startNode: 0, edges: "0-3",
    });
    const visits = bfs.filter((step) => step.operationId === "visit").map((step) => step.array[step.activeIndices?.[0] ?? -1]);

    expect(visits).toEqual([0, 1, 2, 3]);
    expect(disconnected.filter((step) => step.operationId === "visit")).toHaveLength(2);
    expect(invalid[0].message).toContain("not in the input");
  });

  it("computes weighted shortest paths and supports graph edits", () => {
    const dijkstra = generateVisualizationSteps("Dijkstra's Algorithm", [0, 1, 2], undefined, {
      action: "dijkstra", startNode: 0, edges: "0-1:5, 0-2:1, 2-1:1",
    });
    const edited = generateVisualizationSteps("Breadth-First Search", [0, 1], undefined, {
      action: "add-node", value: 2, edges: "0-1",
    });

    expect(lastStep(dijkstra)?.array).toEqual([0, 2, 1]);
    expect(lastStep(edited)?.nodeLabels).toEqual(["0", "1", "2"]);
    expect(lastStep(edited)?.array).toEqual([0, 1, 2]);
  });
});

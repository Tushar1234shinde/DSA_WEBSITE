export interface Algorithm {
  id: string;
  name: string;
  category: string;
  description: string;
  timeComplexity: {
    best: string;
    average: string;
    worst: string;
  };
  spaceComplexity: string;
  pseudoCode: string[];
  stability?: "Stable" | "Unstable" | "Not applicable";
  inPlace?: "Yes" | "No" | "Varies";
  advantages?: string;
  disadvantages?: string;
}

export interface AlgorithmCategory {
  name: string;
  items: string[];
}

export const algorithmCategories: AlgorithmCategory[] = [
  {
    name: "Arrays",
    items: ["Array Traversal", "Array Rotation", "Kadane's Algorithm"],
  },
  {
    name: "Linked List",
    items: ["Insert Node", "Delete Node", "Reverse List"],
  },
  {
    name: "Stack",
    items: ["Push Operation", "Pop Operation", "Stack Applications"],
  },
  {
    name: "Queue",
    items: ["Enqueue", "Dequeue", "Circular Queue"],
  },
  {
    name: "Trees",
    items: ["Binary Tree Traversal", "BST Insert", "BST Search"],
  },
  {
    name: "Graphs",
    items: ["Breadth-First Search", "Depth-First Search", "Dijkstra's Algorithm"],
  },
  {
    name: "Sorting Algorithms",
    items: [
      "Bubble Sort",
      "Quick Sort",
      "Merge Sort",
      "Insertion Sort",
      "Selection Sort",
    ],
  },
  {
    name: "Searching Algorithms",
    items: ["Linear Search", "Binary Search", "Jump Search"],
  },
];

const algorithmMap: Record<string, Algorithm> = {
  "Bubble Sort": {
    id: "bubble-sort",
    name: "Bubble Sort",
    category: "Sorting Algorithms",
    description:
      "Repeatedly compares adjacent values and swaps them until larger values bubble to the end.",
    timeComplexity: {
      best: "O(n)",
      average: "O(n^2)",
      worst: "O(n^2)",
    },
    spaceComplexity: "O(1)",
    pseudoCode: [
      "for i from 0 to n - 1",
      "  swapped = false",
      "  for j from 0 to n - i - 2",
      "    if arr[j] > arr[j + 1]",
      "      swap arr[j], arr[j + 1]",
      "      swapped = true",
      "  if swapped is false, break",
    ],
  },
  "Quick Sort": {
    id: "quick-sort",
    name: "Quick Sort",
    category: "Sorting Algorithms",
    description:
      "Chooses a pivot, partitions the array around it, then recursively sorts the two halves.",
    timeComplexity: {
      best: "O(n log n)",
      average: "O(n log n)",
      worst: "O(n^2)",
    },
    spaceComplexity: "O(log n)",
    pseudoCode: [
      "quickSort(low, high)",
      "  if low >= high, return",
      "  pivot = partition(low, high)",
      "  quickSort(low, pivot - 1)",
      "  quickSort(pivot + 1, high)",
      "partition places pivot in final position",
    ],
  },
  "Merge Sort": {
    id: "merge-sort",
    name: "Merge Sort",
    category: "Sorting Algorithms",
    description:
      "Splits the array into halves, sorts both halves, and merges them in sorted order.",
    timeComplexity: {
      best: "O(n log n)",
      average: "O(n log n)",
      worst: "O(n log n)",
    },
    spaceComplexity: "O(n)",
    pseudoCode: [
      "mergeSort(arr)",
      "  if length <= 1, return arr",
      "  split into left and right halves",
      "  sort left and sort right",
      "  merge the two sorted halves",
    ],
  },
  "Insertion Sort": {
    id: "insertion-sort",
    name: "Insertion Sort",
    category: "Sorting Algorithms",
    description:
      "Builds a sorted section one value at a time by inserting each element into the right position.",
    timeComplexity: {
      best: "O(n)",
      average: "O(n^2)",
      worst: "O(n^2)",
    },
    spaceComplexity: "O(1)",
    pseudoCode: [
      "for i from 1 to n - 1",
      "  key = arr[i]",
      "  j = i - 1",
      "  while j >= 0 and arr[j] > key",
      "    arr[j + 1] = arr[j]",
      "    j = j - 1",
      "  arr[j + 1] = key",
    ],
  },
  "Selection Sort": {
    id: "selection-sort",
    name: "Selection Sort",
    category: "Sorting Algorithms",
    description:
      "Finds the smallest remaining value in each pass and places it at the next sorted position.",
    timeComplexity: {
      best: "O(n^2)",
      average: "O(n^2)",
      worst: "O(n^2)",
    },
    spaceComplexity: "O(1)",
    pseudoCode: [
      "for i from 0 to n - 1",
      "  minIndex = i",
      "  for j from i + 1 to n - 1",
      "    if arr[j] < arr[minIndex]",
      "      minIndex = j",
      "  swap arr[i], arr[minIndex]",
    ],
  },
  "Binary Search": {
    id: "binary-search",
    name: "Binary Search",
    category: "Searching Algorithms",
    description:
      "Sorts a private copy with insertion sort, then cuts the sorted search range in half. Returned indices refer to the sorted copy.",
    timeComplexity: {
      best: "O(n) preprocessing + O(1) search",
      average: "O(n^2) preprocessing + O(log n) search",
      worst: "O(n^2) preprocessing + O(log n) search",
    },
    spaceComplexity: "O(n) sorted copy",
    pseudoCode: [
      "left = 0, right = n - 1",
      "while left <= right",
      "  mid = floor((left + right) / 2)",
      "  if arr[mid] == target, return mid",
      "  if arr[mid] < target, left = mid + 1",
      "  else right = mid - 1",
    ],
  },
  "Linear Search": {
    id: "linear-search",
    name: "Linear Search",
    category: "Searching Algorithms",
    description:
      "Scans the array from left to right until the target value is found or the list ends.",
    timeComplexity: {
      best: "O(1)",
      average: "O(n)",
      worst: "O(n)",
    },
    spaceComplexity: "O(1)",
    pseudoCode: [
      "for each index i in arr",
      "  if arr[i] == target",
      "    return i",
      "return -1",
    ],
  },
  "Breadth-First Search": {
    id: "breadth-first-search",
    name: "Breadth-First Search",
    category: "Graphs",
    description:
      "Traverses graph nodes level by level using a queue.",
    timeComplexity: {
      best: "O(V + E)",
      average: "O(V + E)",
      worst: "O(V + E)",
    },
    spaceComplexity: "O(V)",
    pseudoCode: [
      "queue = [start]",
      "visited = {start}",
      "while queue not empty",
      "  node = queue.dequeue()",
      "  visit node",
      "  enqueue unvisited neighbors",
    ],
  },
  "Depth-First Search": {
    id: "depth-first-search",
    name: "Depth-First Search",
    category: "Graphs",
    description:
      "Traverses as deep as possible along each branch before backtracking.",
    timeComplexity: {
      best: "O(V + E)",
      average: "O(V + E)",
      worst: "O(V + E)",
    },
    spaceComplexity: "O(V)",
    pseudoCode: [
      "stack = [start]",
      "visited = {}",
      "while stack not empty",
      "  node = stack.pop()",
      "  if node not visited, visit it",
      "  push unvisited neighbors",
    ],
  },
};

function createFallbackAlgorithm(name: string, category: string): Algorithm {
  const topic = topicDetails[name];
  if (!topic) throw new Error(`Missing audited algorithm metadata for "${name}".`);
  return {
    id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    name,
    category,
    ...topic,
  };
}

const topicDetails: Record<string, Omit<Algorithm, "id" | "name" | "category">> = {
  "Array Traversal": {
    description: "Reads each element of the input array once from the first index to the last.",
    timeComplexity: { best: "O(n)", average: "O(n)", worst: "O(n)" }, spaceComplexity: "O(1)",
    pseudoCode: ["for i = 0 to n - 1", "  visit arr[i]"], stability: "Not applicable", inPlace: "Yes",
    advantages: "Simple and touches every element exactly once.", disadvantages: "Requires linear time regardless of the values.",
  },
  "Array Rotation": {
    description: "Moves the final element to the front once, shifting the other elements one position right.",
    timeComplexity: { best: "O(n)", average: "O(n)", worst: "O(n)" }, spaceComplexity: "O(1)",
    pseudoCode: ["save arr[n - 1]", "shift values right", "write saved value at arr[0]"], stability: "Not applicable", inPlace: "Yes",
    advantages: "Uses constant extra space.", disadvantages: "A one-position array implementation writes a linear number of slots.",
  },
  "Kadane's Algorithm": {
    description: "Finds the maximum sum of a non-empty contiguous subarray in one pass.",
    timeComplexity: { best: "O(n)", average: "O(n)", worst: "O(n)" }, spaceComplexity: "O(1)",
    pseudoCode: ["current = best = arr[0]", "for each remaining value x", "  current = max(x, current + x)", "  best = max(best, current)"], stability: "Not applicable", inPlace: "Yes",
    advantages: "Linear-time maximum-subarray result with constant auxiliary space.", disadvantages: "The empty input has no non-empty subarray and is rejected by the walkthrough.",
  },
  "Jump Search": {
    description: "Searches an ascending sorted array by checking block boundaries, then linearly scans the candidate block.",
    timeComplexity: { best: "O(n) preprocessing + O(1) search", average: "O(n^2) preprocessing + O(√n) search", worst: "O(n^2) preprocessing + O(√n) search" }, spaceComplexity: "O(n) sorted copy",
    pseudoCode: ["sort a private copy if needed", "jump = floor(sqrt(n))", "find the first block whose end is >= target", "scan that block for target"], stability: "Not applicable", inPlace: "No",
    advantages: "Uses fewer block checks than a linear scan on sorted data.", disadvantages: "Requires sorted input; this app sorts a private copy and reports that preprocessing separately.",
  },
  "Insert Node": {
    description: "Inserts a new node after a selected node in a singly linked list by reconnecting next pointers.",
    timeComplexity: { best: "O(1)", average: "O(n)", worst: "O(n)" }, spaceComplexity: "O(1)",
    pseudoCode: ["find insertion predecessor", "newNode.next = current.next", "current.next = newNode"], stability: "Not applicable", inPlace: "Yes",
    advantages: "Only a constant number of links change after locating the predecessor.", disadvantages: "Finding an indexed insertion position requires traversal.",
  },
  "Delete Node": {
    description: "Removes a node from a singly linked list by connecting its predecessor to its successor.",
    timeComplexity: { best: "O(1)", average: "O(n)", worst: "O(n)" }, spaceComplexity: "O(1)",
    pseudoCode: ["find predecessor", "removed = current.next", "current.next = removed.next"], stability: "Not applicable", inPlace: "Yes",
    advantages: "Constant pointer changes once the predecessor is known.", disadvantages: "The walkthrough represents links with an ordered value list rather than actual node objects.",
  },
  "Reverse List": {
    description: "Reverses a singly linked list by redirecting each node's next pointer toward its predecessor.",
    timeComplexity: { best: "O(n)", average: "O(n)", worst: "O(n)" }, spaceComplexity: "O(1)",
    pseudoCode: ["previous = null", "while current != null", "  save next", "  current.next = previous", "  advance previous and current"], stability: "Not applicable", inPlace: "Yes",
    advantages: "Reverses links in one pass without allocating another list.", disadvantages: "The current visual trace shows value order, not actual link arrows.",
  },
  "Push Operation": {
    description: "Adds one item to the top of a stack.",
    timeComplexity: { best: "O(1)", average: "O(1)", worst: "O(1)" }, spaceComplexity: "O(1) auxiliary",
    pseudoCode: ["stack.push(value)", "top = stack.size - 1"], stability: "Not applicable", inPlace: "Yes",
    advantages: "Constant-time insertion at the top.", disadvantages: "A bounded stack can overflow; the demo uses an unbounded array.",
  },
  "Pop Operation": {
    description: "Removes and returns the top stack value, reporting underflow for an empty stack.",
    timeComplexity: { best: "O(1)", average: "O(1)", worst: "O(1)" }, spaceComplexity: "O(1) auxiliary",
    pseudoCode: ["if stack is empty, report underflow", "return stack.pop()"], stability: "Not applicable", inPlace: "Yes",
    advantages: "Constant-time removal from the top.", disadvantages: "The value is unavailable after it is popped.",
  },
  "Stack Applications": {
    description: "Uses a last-in-first-out helper stack to reverse the input values.",
    timeComplexity: { best: "O(n)", average: "O(n)", worst: "O(n)" }, spaceComplexity: "O(n)",
    pseudoCode: ["push every input value", "pop values into output", "return output"], stability: "Not applicable", inPlace: "No",
    advantages: "Demonstrates LIFO ordering with a simple reversal.", disadvantages: "Uses an auxiliary stack proportional to the input.",
  },
  Enqueue: {
    description: "Adds an element at the rear of a queue; the demo uses array append.",
    timeComplexity: { best: "O(1)", average: "O(1) amortized", worst: "O(n) resize" }, spaceComplexity: "O(1) auxiliary",
    pseudoCode: ["queue.append(value)", "rear = rear + 1"], stability: "Not applicable", inPlace: "Yes",
    advantages: "Preserves FIFO ordering and appends at the rear.", disadvantages: "Array growth may occasionally resize the backing storage.",
  },
  Dequeue: {
    description: "Removes the front element; this walkthrough uses array shift, which moves the remaining values.",
    timeComplexity: { best: "O(n)", average: "O(n)", worst: "O(n)" }, spaceComplexity: "O(1) auxiliary",
    pseudoCode: ["if queue is empty, report underflow", "value = queue[0]", "shift remaining values left"], stability: "Not applicable", inPlace: "Yes",
    advantages: "Clearly demonstrates FIFO removal.", disadvantages: "Array shift is linear; a ring buffer or linked queue gives constant-time removal.",
  },
  "Circular Queue": {
    description: "Demonstrates front-to-rear wraparound; the current visualization rotates the value array rather than modeling fixed-capacity indices.",
    timeComplexity: { best: "O(n)", average: "O(n)", worst: "O(n)" }, spaceComplexity: "O(1)",
    pseudoCode: ["remove the front value", "append it at the rear", "preserve order through wraparound"], stability: "Not applicable", inPlace: "Yes",
    advantages: "Makes wraparound behavior visible.", disadvantages: "This is an explanatory rotation, not a capacity-aware ring-buffer execution.",
  },
  "Binary Tree Traversal": {
    description: "Performs preorder traversal of the array-backed binary tree: root, left subtree, then right subtree.",
    timeComplexity: { best: "O(n)", average: "O(n)", worst: "O(n)" }, spaceComplexity: "O(h) recursion",
    pseudoCode: ["preorder(node)", "  if node is null, return", "  visit node", "  preorder(left)", "  preorder(right)"], stability: "Not applicable", inPlace: "No",
    advantages: "Visits every node once in a deterministic root-left-right order.", disadvantages: "Recursive call space grows with tree height.",
  },
  "BST Insert": {
    description: "Builds a BST from input keys, ignores duplicate keys, then inserts the demonstration value 9.",
    timeComplexity: { best: "O(log n)", average: "O(n log n) build plus O(log n) insert", worst: "O(n^2) build plus O(n) insert" }, spaceComplexity: "O(n) tree storage",
    pseudoCode: ["build BST from input keys; ignore duplicates", "compare 9 at each node", "insert at the first missing child"], stability: "Not applicable", inPlace: "No",
    advantages: "Shows ordered search paths and insertion placement.", disadvantages: "Unbalanced input can make the tree and operation path linear.",
  },
  "BST Search": {
    description: "Builds a BST from input keys, then follows one child per comparison to find the selected target.",
    timeComplexity: { best: "O(1)", average: "O(log n)", worst: "O(n)" }, spaceComplexity: "O(n) tree storage",
    pseudoCode: ["build BST from input keys; ignore duplicates", "while node exists", "  return if node.value == target", "  choose left or right child"], stability: "Not applicable", inPlace: "No",
    advantages: "Uses the BST ordering invariant to prune one subtree per comparison.", disadvantages: "An unbalanced BST degrades to linear search.",
  },
  "Dijkstra's Algorithm": {
    description: "Computes non-negative shortest-path distances with a linear minimum-distance scan and a fixed weighted graph.",
    timeComplexity: { best: "O(V^2 + E)", average: "O(V^2 + E)", worst: "O(V^2 + E)" }, spaceComplexity: "O(V + E)",
    pseudoCode: ["distance[start] = 0", "select unvisited node with minimum distance", "relax each outgoing edge", "stop when no finite unvisited distance remains"], stability: "Not applicable", inPlace: "No",
    advantages: "Finds shortest paths for all reachable vertices with non-negative weights.", disadvantages: "The visual graph uses fixed edges and weights and does not support custom graph editing.",
  },
};

export const algorithms: Algorithm[] = algorithmCategories.flatMap((category) =>
  category.items.map(
    (item) => {
      const algorithm = algorithmMap[item] ?? createFallbackAlgorithm(item, category.name);
      if (algorithm.category === "Sorting Algorithms") {
        return {
          ...algorithm,
          stability: ["Bubble Sort", "Insertion Sort", "Merge Sort"].includes(item) ? "Stable" : "Unstable",
          inPlace: item === "Merge Sort" ? "No" : "Yes",
          advantages: item === "Merge Sort" ? "Predictable O(n log n) time and stable output." : "Requires only constant auxiliary array storage.",
          disadvantages: item === "Quick Sort" ? "Last-element pivot can cause O(n^2) work on ordered inputs." : "The quadratic-time algorithms scale poorly for large arrays.",
        };
      }
      if (algorithm.category === "Searching Algorithms") {
        return {
          ...algorithm,
          stability: "Not applicable",
          inPlace: item === "Linear Search" ? "Yes" : "No",
          advantages: "Returns a matching index or an explicit not-found result.",
          disadvantages: item === "Linear Search" ? "May inspect every item." : "This visualizer sorts a private copy first; preprocessing is reported separately.",
        };
      }
      return algorithm;
    },
  ),
);

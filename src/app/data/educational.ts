import { type VisualizationStep } from "./visualization";

export type CodeLanguage = "Pseudocode" | "Java" | "C++" | "Python" | "JavaScript";
export type CodeSamples = Record<CodeLanguage, string>;

const sortInput = (name: string) => ({
  Pseudocode: `for i = 0 to n - 1\n  for j = 0 to n - i - 2\n    if arr[j] > arr[j + 1]\n      swap(arr[j], arr[j + 1])`,
  Java: `void ${name.toLowerCase().replace(/[^a-z]/g, "")}(int[] arr) {\n    for (int i = 0; i < arr.length - 1; i++) {\n        for (int j = 0; j < arr.length - i - 1; j++) {\n            if (arr[j] > arr[j + 1]) {\n                int temp = arr[j];\n                arr[j] = arr[j + 1];\n                arr[j + 1] = temp;\n            }\n        }\n    }\n}`,
  "C++": `void sortArray(vector<int>& arr) {\n    for (int i = 0; i < (int)arr.size() - 1; i++) {\n        for (int j = 0; j < (int)arr.size() - i - 1; j++) {\n            if (arr[j] > arr[j + 1])\n                swap(arr[j], arr[j + 1]);\n        }\n    }\n}`,
  Python: `def sort_array(arr):\n    for i in range(len(arr) - 1):\n        for j in range(len(arr) - i - 1):\n            if arr[j] > arr[j + 1]:\n                arr[j], arr[j + 1] = arr[j + 1], arr[j]\n    return arr`,
  JavaScript: `function sortArray(arr) {\n  for (let i = 0; i < arr.length - 1; i++) {\n    for (let j = 0; j < arr.length - i - 1; j++) {\n      if (arr[j] > arr[j + 1]) {\n        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];\n      }\n    }\n  }\n  return arr;\n}`,
});

export function getCodeSamples(algorithm: string): CodeSamples {
  if (algorithm === "Bubble Sort") return sortInput(algorithm);
  if (algorithm === "Insertion Sort") return {
    Pseudocode: "for i = 1 to n - 1\n  key = arr[i]\n  j = i - 1\n  while j >= 0 and arr[j] > key\n    arr[j + 1] = arr[j]\n    j = j - 1\n  arr[j + 1] = key",
    Java: "void insertionSort(int[] arr) {\n    for (int i = 1; i < arr.length; i++) {\n        int key = arr[i];\n        int j = i - 1;\n        while (j >= 0 && arr[j] > key) {\n            arr[j + 1] = arr[j];\n            j--;\n        }\n        arr[j + 1] = key;\n    }\n}",
    "C++": "void insertionSort(vector<int>& arr) {\n    for (int i = 1; i < (int)arr.size(); i++) {\n        int key = arr[i];\n        int j = i - 1;\n            while (j >= 0 && arr[j] > key) {\n            arr[j + 1] = arr[j];\n            j--;\n        }\n        arr[j + 1] = key;\n    }\n}",
    Python: "def insertion_sort(arr):\n    for i in range(1, len(arr)):\n        key = arr[i]\n        j = i - 1\n        while j >= 0 and arr[j] > key:\n            arr[j + 1] = arr[j]\n            j -= 1\n        arr[j + 1] = key\n    return arr",
    JavaScript: "function insertionSort(arr) {\n  for (let i = 1; i < arr.length; i++) {\n    const key = arr[i];\n    let j = i - 1;\n    while (j >= 0 && arr[j] > key) {\n      arr[j + 1] = arr[j];\n      j--;\n    }\n    arr[j + 1] = key;\n  }\n  return arr;\n}",
  };
  if (algorithm === "Selection Sort") return {
    Pseudocode: "for i = 0 to n - 1\n  minIndex = i\n  for j = i + 1 to n - 1\n    if arr[j] < arr[minIndex]\n      minIndex = j\n  swap(arr[i], arr[minIndex])",
    Java: "void selectionSort(int[] arr) {\n    for (int i = 0; i < arr.length - 1; i++) {\n        int min = i;\n        for (int j = i + 1; j < arr.length; j++)\n            if (arr[j] < arr[min]) min = j;\n        int temp = arr[min]; arr[min] = arr[i]; arr[i] = temp;\n    }\n}",
    "C++": "void selectionSort(vector<int>& arr) {\n    for (int i = 0; i < (int)arr.size() - 1; i++) {\n        int min = i;\n        for (int j = i + 1; j < (int)arr.size(); j++)\n            if (arr[j] < arr[min]) min = j;\n        swap(arr[i], arr[min]);\n    }\n}",
    Python: "def selection_sort(arr):\n    for i in range(len(arr) - 1):\n        min_index = i\n        for j in range(i + 1, len(arr)):\n            if arr[j] < arr[min_index]: min_index = j\n        arr[i], arr[min_index] = arr[min_index], arr[i]\n    return arr",
    JavaScript: "function selectionSort(arr) {\n  for (let i = 0; i < arr.length - 1; i++) {\n    let min = i;\n    for (let j = i + 1; j < arr.length; j++)\n      if (arr[j] < arr[min]) min = j;\n    [arr[i], arr[min]] = [arr[min], arr[i]];\n  }\n  return arr;\n}",
  };
  if (algorithm === "Binary Search") return {
    Pseudocode: "low = 0\nhigh = n - 1\nwhile low <= high\n  mid = (low + high) / 2\n  if arr[mid] == target return mid\n  if arr[mid] < target low = mid + 1\n  else high = mid - 1\nreturn -1",
    Java: "int binarySearch(int[] arr, int target) {\n    int low = 0, high = arr.length - 1;\n    while (low <= high) {\n        int mid = low + (high - low) / 2;\n        if (arr[mid] == target) return mid;\n        if (arr[mid] < target) low = mid + 1;\n        else high = mid - 1;\n    }\n    return -1;\n}",
    "C++": "int binarySearch(const vector<int>& arr, int target) {\n    int low = 0, high = (int)arr.size() - 1;\n    while (low <= high) {\n        int mid = low + (high - low) / 2;\n        if (arr[mid] == target) return mid;\n        if (arr[mid] < target) low = mid + 1;\n        else high = mid - 1;\n    }\n    return -1;\n}",
    Python: "def binary_search(arr, target):\n    low, high = 0, len(arr) - 1\n    while low <= high:\n        mid = low + (high - low) // 2\n        if arr[mid] == target:\n            return mid\n        if arr[mid] < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return -1",
    JavaScript: "function binarySearch(arr, target) {\n  let low = 0, high = arr.length - 1;\n  while (low <= high) {\n    const mid = Math.floor(low + (high - low) / 2);\n    if (arr[mid] === target) return mid;\n    if (arr[mid] < target) low = mid + 1;\n    else high = mid - 1;\n  }\n  return -1;\n}",
  };
  if (algorithm === "Linear Search") return {
    Pseudocode: "for i = 0 to n - 1\n  if arr[i] == target\n    return i\nreturn -1",
    Java: "int linearSearch(int[] arr, int target) {\n    for (int i = 0; i < arr.length; i++)\n        if (arr[i] == target) return i;\n    return -1;\n}",
    "C++": "int linearSearch(const vector<int>& arr, int target) {\n    for (int i = 0; i < (int)arr.size(); i++)\n        if (arr[i] == target) return i;\n    return -1;\n}",
    Python: "def linear_search(arr, target):\n    for i, value in enumerate(arr):\n        if value == target:\n            return i\n    return -1",
    JavaScript: "function linearSearch(arr, target) {\n  for (let i = 0; i < arr.length; i++)\n    if (arr[i] === target) return i;\n  return -1;\n}",
  };
  if (algorithm === "Jump Search") return {
    Pseudocode: "jump = sqrt(n)\nwhile arr[min(step,n)-1] < target\n  prev = step\n  step += jump\nfor i = prev to min(step,n)-1\n  if arr[i] == target return i\nreturn -1",
    Java: "int jumpSearch(int[] arr, int target) {\n    int n = arr.length, step = (int)Math.sqrt(n), prev = 0;\n    while (arr[Math.min(step, n) - 1] < target) {\n        prev = step; step += (int)Math.sqrt(n);\n        if (prev >= n) return -1;\n    }\n    for (int i = prev; i < Math.min(step, n); i++)\n        if (arr[i] == target) return i;\n    return -1;\n}",
    "C++": "int jumpSearch(const vector<int>& arr, int target) {\n    int n = arr.size(), step = sqrt(n), prev = 0;\n    while (arr[min(step, n) - 1] < target) { prev = step; step += sqrt(n); if (prev >= n) return -1; }\n    for (int i = prev; i < min(step, n); i++) if (arr[i] == target) return i;\n    return -1;\n}",
    Python: "import math\n\ndef jump_search(arr, target):\n    n = len(arr)\n    jump = int(math.sqrt(n))\n    prev = 0\n    while prev < n and arr[min(jump, n) - 1] < target:\n        prev = jump\n        jump += int(math.sqrt(n))\n    for i in range(prev, min(jump, n)):\n        if arr[i] == target:\n            return i\n    return -1",
    JavaScript: "function jumpSearch(arr, target) {\n  const n = arr.length;\n  const jumpSize = Math.floor(Math.sqrt(n));\n  let prev = 0;\n  while (arr[Math.min(prev + jumpSize, n) - 1] < target) prev += jumpSize;\n  for (let i = prev; i < Math.min(prev + jumpSize, n); i++)\n    if (arr[i] === target) return i;\n  return -1;\n}",
  };
  if (algorithm === "Merge Sort") return {
    Pseudocode: "mergeSort(arr, left, right)\n  if left >= right return\n  mid = (left + right) / 2\n  mergeSort(left, mid)\n  mergeSort(mid + 1, right)\n  merge sorted halves",
    Java: "void mergeSort(int[] arr, int l, int r) {\n    if (l >= r) return;\n    int m = l + (r - l) / 2;\n    mergeSort(arr, l, m);\n    mergeSort(arr, m + 1, r);\n    merge(arr, l, m, r);\n}",
    "C++": "void mergeSort(vector<int>& arr, int l, int r) {\n    if (l >= r) return;\n    int m = l + (r - l) / 2;\n    mergeSort(arr, l, m);\n    mergeSort(arr, m + 1, r);\n    merge(arr, l, m, r);\n}",
    Python: "def merge_sort(arr):\n    if len(arr) <= 1:\n        return arr\n    mid = len(arr) // 2\n    left = merge_sort(arr[:mid])\n    right = merge_sort(arr[mid:])\n    return merge(left, right)",
    JavaScript: "function mergeSort(arr) {\n  if (arr.length <= 1) return arr;\n  const mid = Math.floor(arr.length / 2);\n  return merge(mergeSort(arr.slice(0, mid)), mergeSort(arr.slice(mid)));\n}",
  };
  if (algorithm === "Quick Sort") return {
    Pseudocode: "quickSort(arr, low, high)\n  if low >= high return\n  pivotIndex = partition(arr, low, high)\n  quickSort(low, pivotIndex - 1)\n  quickSort(pivotIndex + 1, high)",
    Java: "void quickSort(int[] arr, int low, int high) {\n    if (low >= high) return;\n    int pivot = arr[high], i = low;\n    for (int j = low; j < high; j++)\n        if (arr[j] <= pivot) swap(arr, i++, j);\n    swap(arr, i, high);\n    quickSort(arr, low, i - 1);\n    quickSort(arr, i + 1, high);\n}",
    "C++": "void quickSort(vector<int>& arr, int low, int high) {\n    if (low >= high) return;\n    int pivot = arr[high], i = low;\n    for (int j = low; j < high; j++) if (arr[j] <= pivot) swap(arr[i++], arr[j]);\n    swap(arr[i], arr[high]);\n    quickSort(arr, low, i - 1); quickSort(arr, i + 1, high);\n}",
    Python: "def quick_sort(arr, low=0, high=None):\n    if high is None: high = len(arr) - 1\n    if low >= high: return arr\n    pivot, i = arr[high], low\n    for j in range(low, high):\n        if arr[j] <= pivot:\n            arr[i], arr[j] = arr[j], arr[i]; i += 1\n    arr[i], arr[high] = arr[high], arr[i]\n    quick_sort(arr, low, i - 1); quick_sort(arr, i + 1, high)\n    return arr",
    JavaScript: "function quickSort(arr, low = 0, high = arr.length - 1) {\n  if (low >= high) return arr;\n  const pivot = arr[high]; let i = low;\n  for (let j = low; j < high; j++) if (arr[j] <= pivot) [arr[i], arr[j]] = [arr[j], arr[i]], i++;\n  [arr[i], arr[high]] = [arr[high], arr[i]];\n  quickSort(arr, low, i - 1); quickSort(arr, i + 1, high);\n  return arr;\n}",
  };

  if (algorithm === "Array Traversal") return {
    Pseudocode: "for i = 0 to n - 1\n  visit arr[i]",
    Java: "for (int i = 0; i < arr.length; i++) {\n    System.out.println(arr[i]);\n}",
    "C++": "for (int i = 0; i < (int)arr.size(); i++) {\n    cout << arr[i] << '\\n';\n}",
    Python: "for i, value in enumerate(arr):\n    visit(i, value)",
    JavaScript: "arr.forEach((value, index) => {\n  visit(index, value);\n});",
  };
  if (algorithm === "Array Rotation") return {
    Pseudocode: "last = arr[n - 1]\nremove last\ninsert last at front",
    Java: "void rotateRight(int[] arr) {\n    int last = arr[arr.length - 1];\n    for (int i = arr.length - 1; i > 0; i--) arr[i] = arr[i - 1];\n    arr[0] = last;\n}",
    "C++": "void rotateRight(vector<int>& arr) {\n    int last = arr.back(); arr.pop_back(); arr.insert(arr.begin(), last);\n}",
    Python: "def rotate_right(arr):\n    if arr:\n        arr.insert(0, arr.pop())\n    return arr",
    JavaScript: "function rotateRight(arr) {\n  if (arr.length) arr.unshift(arr.pop());\n  return arr;\n}",
  };
  if (algorithm === "Kadane's Algorithm") return {
    Pseudocode: "current = arr[0]\nbest = arr[0]\nfor i = 1 to n - 1\n  current = max(arr[i], current + arr[i])\n  best = max(best, current)",
    Java: "int kadane(int[] arr) {\n    int current = arr[0], best = arr[0];\n    for (int i = 1; i < arr.length; i++) {\n        current = Math.max(arr[i], current + arr[i]);\n        best = Math.max(best, current);\n    }\n    return best;\n}",
    "C++": "int kadane(const vector<int>& arr) {\n    int current = arr[0], best = arr[0];\n    for (int i = 1; i < (int)arr.size(); i++) {\n        current = max(arr[i], current + arr[i]); best = max(best, current);\n    }\n    return best;\n}",
    Python: "def kadane(arr):\n    current = best = arr[0]\n    for value in arr[1:]:\n        current = max(value, current + value)\n        best = max(best, current)\n    return best",
    JavaScript: "function kadane(arr) {\n  let current = arr[0], best = arr[0];\n  for (let i = 1; i < arr.length; i++) {\n    current = Math.max(arr[i], current + arr[i]);\n    best = Math.max(best, current);\n  }\n  return best;\n}",
  };
  if (algorithm.includes("Node") || algorithm.includes("List")) return {
    Pseudocode: "traverse to the target\nupdate the previous pointer\nreconnect the next pointer",
    Java: "class Node { int value; Node next; }",
    "C++": "struct Node { int value; Node* next; };",
    Python: "class Node:\n    def __init__(self, value):\n        self.value = value\n        self.next = None",
    JavaScript: "class Node {\n  constructor(value) {\n    this.value = value;\n    this.next = null;\n  }\n}",
  };
  if (algorithm.includes("Stack")) return {
    Pseudocode: "push: top = top + 1\npop: value = arr[top]; top = top - 1",
    Java: "stack.push(value);\nint top = stack.pop();",
    "C++": "stack.push(value);\nint top = stack.top(); stack.pop();",
    Python: "stack.append(value)\ntop = stack.pop()",
    JavaScript: "stack.push(value);\nconst top = stack.pop();",
  };
  if (algorithm.includes("Queue") || algorithm === "Enqueue" || algorithm === "Dequeue") return {
    Pseudocode: "enqueue: rear = rear + 1\ndequeue: front = front + 1",
    Java: "queue.offer(value);\nint front = queue.poll();",
    "C++": "queue.push(value);\nint front = queue.front(); queue.pop();",
    Python: "queue.append(value)\nfront = queue.popleft()",
    JavaScript: "queue.push(value);\nconst front = queue.shift();",
  };
  if (algorithm.includes("Tree") || algorithm.includes("BST")) return {
    Pseudocode: "if value < node.value\n  search or insert in left subtree\nelse\n  search or insert in right subtree",
    Java: "boolean search(Node node, int target) {\n    if (node == null) return false;\n    if (node.value == target) return true;\n    return target < node.value ? search(node.left, target) : search(node.right, target);\n}",
    "C++": "bool search(Node* node, int target) {\n    if (!node) return false;\n    if (node->value == target) return true;\n    return target < node->value ? search(node->left, target) : search(node->right, target);\n}",
    Python: "def search(node, target):\n    if node is None:\n        return False\n    if node.value == target:\n        return True\n    return search(node.left if target < node.value else node.right, target)",
    JavaScript: "function search(node, target) {\n  if (!node) return false;\n  if (node.value === target) return true;\n  return search(target < node.value ? node.left : node.right, target);\n}",
  };
  if (algorithm === "Breadth-First Search") return {
    Pseudocode: "queue = [start]\nvisited = {start}\nwhile queue not empty\n  node = dequeue(queue)\n  visit node\n  enqueue unvisited neighbors",
    Java: "Queue<Integer> queue = new LinkedList<>();\nqueue.offer(start);\nwhile (!queue.isEmpty()) {\n    int node = queue.poll();\n    for (int next : graph[node]) if (!visited[next]) queue.offer(next);\n}",
    "C++": "queue<int> q; q.push(start);\nwhile (!q.empty()) {\n    int node = q.front(); q.pop();\n    for (int next : graph[node]) if (!visited[next]) q.push(next);\n}",
    Python: "from collections import deque\nqueue = deque([start])\nwhile queue:\n    node = queue.popleft()\n    for next_node in graph[node]:\n        if next_node not in visited:\n            visited.add(next_node); queue.append(next_node)",
    JavaScript: "const queue = [start];\nwhile (queue.length) {\n  const node = queue.shift();\n  for (const next of graph[node]) if (!visited.has(next)) queue.push(next);\n}",
  };
  if (algorithm === "Depth-First Search") return {
    Pseudocode: "stack = [start]\nwhile stack not empty\n  node = pop(stack)\n  if not visited\n    visit node\n    push unvisited neighbors",
    Java: "Stack<Integer> stack = new Stack<>(); stack.push(start);\nwhile (!stack.isEmpty()) {\n    int node = stack.pop();\n    if (!visited[node]) { visited[node] = true; for (int next : graph[node]) stack.push(next); }\n}",
    "C++": "stack<int> st; st.push(start);\nwhile (!st.empty()) { int node = st.top(); st.pop(); if (!visited[node]) { visited[node]=true; for(int next:graph[node]) st.push(next); }}",
    Python: "stack = [start]\nwhile stack:\n    node = stack.pop()\n    if node not in visited:\n        visited.add(node)\n        stack.extend(neighbor for neighbor in graph[node] if neighbor not in visited)",
    JavaScript: "const stack = [start];\nwhile (stack.length) {\n  const node = stack.pop();\n  if (!visited.has(node)) { visited.add(node); stack.push(...graph[node]); }\n}",
  };
  if (algorithm === "Dijkstra's Algorithm") return {
    Pseudocode: "distance[start] = 0\nrepeat\n  select unvisited node with minimum distance\n  relax edges to neighbors",
    Java: "PriorityQueue<Node> q = new PriorityQueue<>();\ndistance[start] = 0; q.offer(new Node(start, 0));\nwhile (!q.isEmpty()) { int u = q.poll().node; for (Edge e : graph[u]) if (distance[u] + e.weight < distance[e.to]) q.offer(...); }",
    "C++": "priority_queue<pair<int,int>,vector<pair<int,int>>,greater<>> q;\ndistance[start]=0; q.push({0,start});\nwhile(!q.empty()) { auto [d,u]=q.top(); q.pop(); for(auto [v,w]:graph[u]) if(d+w<distance[v]) q.push({distance[v]=d+w,v}); }",
    Python: "import heapq\nqueue=[(0,start)]\ndistance={start:0}\nwhile queue:\n    d,u=heapq.heappop(queue)\n    for v,w in graph[u]:\n        if d+w<distance.get(v, inf): distance[v]=d+w; heapq.heappush(queue,(distance[v],v))",
    JavaScript: "const distance = new Map([[start, 0]]);\nconst queue = [{ node: start, distance: 0 }];\nwhile (queue.length) {\n  const { node } = queue.shift();\n  for (const [next, weight] of graph[node]) updateMinimum(distance, next, distance.get(node) + weight);\n}",
  };

  const pseudo = "observe the input state\ntrace the next operation\nupdate state\nrepeat until complete";
  return {
    Pseudocode: pseudo,
    Java: `// ${algorithm}\nvoid execute() {\n    // Follow the algorithm state shown in the visualization.\n}`,
    "C++": `// ${algorithm}\nvoid execute() {\n    // Follow the algorithm state shown in the visualization.\n}`,
    Python: `# ${algorithm}\ndef execute():\n    # Follow the algorithm state shown in the visualization.\n    return None`,
    JavaScript: `// ${algorithm}\nfunction execute() {\n  // Follow the algorithm state shown in the visualization.\n}`,
  };
}

export function getActiveCodeLine(algorithm: string, language: CodeLanguage, step: VisualizationStep): number | null {
  const operation = step.operationId ?? "step";
  const pseudoMap: Record<string, number[]> = {
    start: [0], compare: [2, 3], swap: [4], found: [3], "not-found": [6], pivot: [2],
    merge: [3, 4], visit: [1], push: [1], pop: [1], enqueue: [1], dequeue: [1],
    insert: [2], delete: [2], complete: [5],
  };
  const indexes = pseudoMap[operation] ?? [0];
  if (language === "Pseudocode") return indexes[0] ?? null;
  if (operation === "start") return 0;
  if (operation === "compare" || operation === "visit") return 1;
  if (operation === "swap") return language === "Python" ? 3 : 3;
  if (operation === "found") return 2;
  if (operation === "complete") return null;
  return null;
}

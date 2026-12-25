import { type VisualizationStep } from "./visualization";

export type CodeLanguage = "Pseudocode" | "Java" | "C++" | "Python" | "JavaScript";
export type CodeSamples = Record<CodeLanguage, string>;

export function getCodeSamples(algorithm: string): CodeSamples {
  if (algorithm === "Bubble Sort") return {
    Pseudocode: "for i = 0 to n - 2\n  swapped = false\n  for j = 0 to n - i - 2\n    if arr[j] > arr[j + 1]\n      swap(arr[j], arr[j + 1])\n      swapped = true\n  if not swapped, stop",
    Java: `void bubbleSort(int[] arr) {\n    for (int i = 0; i < arr.length - 1; i++) {\n        boolean swapped = false;\n        for (int j = 0; j < arr.length - i - 1; j++) {\n            if (arr[j] > arr[j + 1]) {\n                int temp = arr[j];\n                arr[j] = arr[j + 1];\n                arr[j + 1] = temp;\n                swapped = true;\n            }\n        }\n        if (!swapped) break;\n    }\n}`,
    "C++": `void bubbleSort(vector<int>& arr) {\n    for (int i = 0; i < (int)arr.size() - 1; i++) {\n        bool swapped = false;\n        for (int j = 0; j < (int)arr.size() - i - 1; j++) {\n            if (arr[j] > arr[j + 1]) {\n                swap(arr[j], arr[j + 1]);\n                swapped = true;\n            }\n        }\n        if (!swapped) break;\n    }\n}`,
    Python: `def bubble_sort(arr):\n    for i in range(len(arr) - 1):\n        swapped = False\n        for j in range(len(arr) - i - 1):\n            if arr[j] > arr[j + 1]:\n                arr[j], arr[j + 1] = arr[j + 1], arr[j]\n                swapped = True\n        if not swapped:\n            break\n    return arr`,
    JavaScript: `function bubbleSort(arr) {\n  for (let i = 0; i < arr.length - 1; i++) {\n    let swapped = false;\n    for (let j = 0; j < arr.length - i - 1; j++) {\n      if (arr[j] > arr[j + 1]) {\n        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];\n        swapped = true;\n      }\n    }\n    if (!swapped) break;\n  }\n  return arr;\n}`,
  };
  if (algorithm === "Insertion Sort") return {
    Pseudocode: "for i = 1 to n - 1\n  key = arr[i]\n  j = i - 1\n  while j >= 0 and arr[j] > key\n    arr[j + 1] = arr[j]\n    j = j - 1\n  arr[j + 1] = key",
    Java: "void insertionSort(int[] arr) {\n    for (int i = 1; i < arr.length; i++) {\n        int key = arr[i];\n        int j = i - 1;\n        while (j >= 0 && arr[j] > key) {\n            arr[j + 1] = arr[j];\n            j--;\n        }\n        arr[j + 1] = key;\n    }\n}",
    "C++": "void insertionSort(vector<int>& arr) {\n    for (int i = 1; i < (int)arr.size(); i++) {\n        int key = arr[i];\n        int j = i - 1;\n        while (j >= 0 && arr[j] > key) {\n            arr[j + 1] = arr[j];\n            j--;\n        }\n        arr[j + 1] = key;\n    }\n}",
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
    Pseudocode: "if n == 0, return -1\njump = max(1, floor(sqrt(n)))\nstep = jump\nprev = 0\nwhile prev < n and arr[min(step, n) - 1] < target\n  prev = step\n  step += jump\nfor i = prev to min(step, n) - 1\n  if arr[i] == target, return i\nreturn -1",
    Java: "int jumpSearch(int[] arr, int target) {\n    int n = arr.length;\n    if (n == 0) return -1;\n    int jump = Math.max(1, (int)Math.sqrt(n)), step = jump, prev = 0;\n    while (prev < n && arr[Math.min(step, n) - 1] < target) {\n        prev = step; step += jump;\n    }\n    for (int i = prev; i < Math.min(step, n); i++)\n        if (arr[i] == target) return i;\n    return -1;\n}",
    "C++": "int jumpSearch(const vector<int>& arr, int target) {\n    int n = (int)arr.size();\n    if (n == 0) return -1;\n    int jump = max(1, (int)sqrt(n)), step = jump, prev = 0;\n    while (prev < n && arr[min(step, n) - 1] < target) {\n        prev = step; step += jump;\n    }\n    for (int i = prev; i < min(step, n); i++) if (arr[i] == target) return i;\n    return -1;\n}",
    Python: "import math\n\ndef jump_search(arr, target):\n    n = len(arr)\n    jump = int(math.sqrt(n))\n    prev = 0\n    while prev < n and arr[min(jump, n) - 1] < target:\n        prev = jump\n        jump += int(math.sqrt(n))\n    for i in range(prev, min(jump, n)):\n        if arr[i] == target:\n            return i\n    return -1",
    JavaScript: "function jumpSearch(arr, target) {\n  const n = arr.length;\n  if (n === 0) return -1;\n  const jumpSize = Math.max(1, Math.floor(Math.sqrt(n)));\n  let prev = 0, step = jumpSize;\n  while (prev < n && arr[Math.min(step, n) - 1] < target) {\n    prev = step;\n    step += jumpSize;\n  }\n  for (let i = prev; i < Math.min(step, n); i++)\n    if (arr[i] === target) return i;\n  return -1;\n}",
  };
  if (algorithm === "Merge Sort") return {
    Pseudocode: "mergeSort(arr, left, right)\n  if left >= right, return\n  mid = floor((left + right) / 2)\n  mergeSort(arr, left, mid)\n  mergeSort(arr, mid + 1, right)\n  while both halves remain\n    compare left and right values; append the smaller\n  append remaining values\n  write merged values back to arr",
    Java: `void mergeSort(int[] arr, int left, int right) {\n    if (left >= right) return;\n    int mid = left + (right - left) / 2;\n    mergeSort(arr, left, mid);\n    mergeSort(arr, mid + 1, right);\n    int[] temp = new int[right - left + 1];\n    int i = left, j = mid + 1, k = 0;\n    while (i <= mid && j <= right) temp[k++] = arr[i] <= arr[j] ? arr[i++] : arr[j++];\n    while (i <= mid) temp[k++] = arr[i++];\n    while (j <= right) temp[k++] = arr[j++];\n    System.arraycopy(temp, 0, arr, left, temp.length);\n}`,
    "C++": `void mergeSort(vector<int>& arr, int left, int right) {\n    if (left >= right) return;\n    int mid = left + (right - left) / 2;\n    mergeSort(arr, left, mid);\n    mergeSort(arr, mid + 1, right);\n    vector<int> temp;\n    int i = left, j = mid + 1;\n    while (i <= mid && j <= right) temp.push_back(arr[i] <= arr[j] ? arr[i++] : arr[j++]);\n    while (i <= mid) temp.push_back(arr[i++]);\n    while (j <= right) temp.push_back(arr[j++]);\n    copy(temp.begin(), temp.end(), arr.begin() + left);\n}`,
    Python: "def merge_sort(arr):\n    if len(arr) <= 1:\n        return arr\n    mid = len(arr) // 2\n    left = merge_sort(arr[:mid])\n    right = merge_sort(arr[mid:])\n    merged = []\n    i = j = 0\n    while i < len(left) and j < len(right):\n        if left[i] <= right[j]:\n            merged.append(left[i])\n            i += 1\n        else:\n            merged.append(right[j])\n            j += 1\n    return merged + left[i:] + right[j:]",
    JavaScript: "function mergeSort(arr) {\n  if (arr.length <= 1) return arr;\n  const mid = Math.floor(arr.length / 2);\n  const left = mergeSort(arr.slice(0, mid));\n  const right = mergeSort(arr.slice(mid));\n  const merged = [];\n  let i = 0, j = 0;\n  while (i < left.length && j < right.length) {\n    if (left[i] <= right[j]) merged.push(left[i++]);\n    else merged.push(right[j++]);\n  }\n  return merged.concat(left.slice(i), right.slice(j));\n}",
  };
  if (algorithm === "Quick Sort") return {
    Pseudocode: "quickSort(arr, low, high)\n  if low >= high return\n  pivot = arr[high]\n  i = low\n  for j = low to high - 1\n    if arr[j] <= pivot\n      swap arr[i], arr[j]\n      i = i + 1\n  swap arr[i], arr[high]\n  quickSort(arr, low, i - 1)\n  quickSort(arr, i + 1, high)",
    Java: "void quickSort(int[] arr, int low, int high) {\n    if (low >= high) return;\n    int pivot = arr[high], i = low;\n    for (int j = low; j < high; j++) {\n        if (arr[j] <= pivot) {\n            int temp = arr[i]; arr[i] = arr[j]; arr[j] = temp; i++;\n        }\n    }\n    int temp = arr[i]; arr[i] = arr[high]; arr[high] = temp;\n    quickSort(arr, low, i - 1);\n    quickSort(arr, i + 1, high);\n}",
    "C++": "void quickSort(vector<int>& arr, int low, int high) {\n    if (low >= high) return;\n    int pivot = arr[high], i = low;\n    for (int j = low; j < high; j++) if (arr[j] <= pivot) swap(arr[i++], arr[j]);\n    swap(arr[i], arr[high]);\n    quickSort(arr, low, i - 1); quickSort(arr, i + 1, high);\n}",
    Python: "def quick_sort(arr, low=0, high=None):\n    if high is None: high = len(arr) - 1\n    if low >= high: return arr\n    pivot, i = arr[high], low\n    for j in range(low, high):\n        if arr[j] <= pivot:\n            arr[i], arr[j] = arr[j], arr[i]; i += 1\n    arr[i], arr[high] = arr[high], arr[i]\n    quick_sort(arr, low, i - 1); quick_sort(arr, i + 1, high)\n    return arr",
    JavaScript: "function quickSort(arr, low = 0, high = arr.length - 1) {\n  if (low >= high) return arr;\n  const pivot = arr[high]; let i = low;\n  for (let j = low; j < high; j++) if (arr[j] <= pivot) [arr[i], arr[j]] = [arr[j], arr[i]], i++;\n  [arr[i], arr[high]] = [arr[high], arr[i]];\n  quickSort(arr, low, i - 1); quickSort(arr, i + 1, high);\n  return arr;\n}",
  };

  if (algorithm === "Array Traversal") return {
    Pseudocode: "for i = 0 to n - 1\n  visit arr[i]",
    Java: "for (int i = 0; i < arr.length; i++) {\n    System.out.println(arr[i]);\n}",
    "C++": "for (int i = 0; i < (int)arr.size(); i++) {\n    cout << arr[i] << '\\n';\n}",
    Python: "def traverse(arr):\n    output = []\n    for index, value in enumerate(arr):\n        output.append(value)\n    return output",
    JavaScript: "function traverse(arr) {\n  const output = [];\n  arr.forEach((value, index) => {\n    output.push(value);\n  });\n  return output;\n}",
  };
  if (algorithm === "Array Rotation") return {
    Pseudocode: "last = arr[n - 1]\nremove last\ninsert last at front",
    Java: "void rotateRight(int[] arr) {\n    if (arr.length < 2) return;\n    int last = arr[arr.length - 1];\n    for (int i = arr.length - 1; i > 0; i--) arr[i] = arr[i - 1];\n    arr[0] = last;\n}",
    "C++": "void rotateRight(vector<int>& arr) {\n    if (arr.size() < 2) return;\n    int last = arr.back();\n    for (int i = (int)arr.size() - 1; i > 0; i--) arr[i] = arr[i - 1];\n    arr[0] = last;\n}",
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
  if (algorithm === "Insert Node") return {
    Pseudocode: "newNode.next = current.next\ncurrent.next = newNode",
    Java: "Node insertAfter(Node current, int value) {\n    if (current == null) throw new IllegalArgumentException();\n    Node node = new Node(value);\n    node.next = current.next;\n    current.next = node;\n    return node;\n}",
    "C++": "Node* insertAfter(Node* current, int value) {\n    if (current == nullptr) return nullptr;\n    Node* node = new Node{value, current->next};\n    current->next = node;\n    return node;\n}",
    Python: "def insert_after(current, value):\n    if current is None:\n        raise ValueError('current node is required')\n    node = Node(value)\n    node.next = current.next\n    current.next = node\n    return node",
    JavaScript: "function insertAfter(current, value) {\n  if (!current) throw new Error('current node is required');\n  const node = new Node(value);\n  node.next = current.next;\n  current.next = node;\n  return node;\n}",
  };
  if (algorithm === "Delete Node") return {
    Pseudocode: "if current.next is null, stop\nremoved = current.next\ncurrent.next = removed.next",
    Java: "Node deleteAfter(Node current) {\n    if (current == null || current.next == null) return null;\n    Node removed = current.next;\n    current.next = removed.next;\n    return removed;\n}",
    "C++": "Node* deleteAfter(Node* current) {\n    if (current == nullptr || current->next == nullptr) return nullptr;\n    Node* removed = current->next;\n    current->next = removed->next;\n    return removed;\n}",
    Python: "def delete_after(current):\n    if current is None or current.next is None:\n        return None\n    removed = current.next\n    current.next = removed.next\n    return removed",
    JavaScript: "function deleteAfter(current) {\n  if (!current || !current.next) return null;\n  const removed = current.next;\n  current.next = removed.next;\n  return removed;\n}",
  };
  if (algorithm === "Reverse List") return {
    Pseudocode: "previous = null\nwhile current is not null\n  next = current.next\n  current.next = previous\n  previous = current\n  current = next\nreturn previous",
    Java: "Node reverseList(Node head) {\n    Node previous = null, current = head;\n    while (current != null) {\n        Node next = current.next;\n        current.next = previous;\n        previous = current;\n        current = next;\n    }\n    return previous;\n}",
    "C++": "Node* reverseList(Node* head) {\n    Node* previous = nullptr;\n    Node* current = head;\n    while (current != nullptr) {\n        Node* next = current->next;\n        current->next = previous;\n        previous = current;\n        current = next;\n    }\n    return previous;\n}",
    Python: "def reverse_list(head):\n    previous, current = None, head\n    while current is not None:\n        next_node = current.next\n        current.next = previous\n        previous = current\n        current = next_node\n    return previous",
    JavaScript: "function reverseList(head) {\n  let previous = null, current = head;\n  while (current !== null) {\n    const next = current.next;\n    current.next = previous;\n    previous = current;\n    current = next;\n  }\n  return previous;\n}",
  };
  if (algorithm === "Push Operation") return {
    Pseudocode: "stack.push(value)\ntop = stack.size - 1",
    Java: "void push(Stack<Integer> stack, int value) {\n    stack.push(value);\n}",
    "C++": "void push(stack<int>& values, int value) {\n    values.push(value);\n}",
    Python: "def push(stack, value):\n    stack.append(value)",
    JavaScript: "function push(stack, value) {\n  stack.push(value);\n}",
  };
  if (algorithm === "Pop Operation") return {
    Pseudocode: "if stack is empty, report underflow\nvalue = stack.pop()",
    Java: "Integer pop(Stack<Integer> stack) {\n    if (stack.isEmpty()) return null;\n    return stack.pop();\n}",
    "C++": "bool pop(stack<int>& values, int& result) {\n    if (values.empty()) return false;\n    result = values.top();\n    values.pop();\n    return true;\n}",
    Python: "def pop(stack):\n    if not stack:\n        return None\n    return stack.pop()",
    JavaScript: "function pop(stack) {\n  if (stack.length === 0) return null;\n  return stack.pop();\n}",
  };
  if (algorithm === "Stack Applications") return {
    Pseudocode: "for each value in input\n  stack.push(value)\nwhile stack is not empty\n  output.append(stack.pop())",
    Java: "List<Integer> reverse(List<Integer> input) {\n    Deque<Integer> stack = new ArrayDeque<>();\n    for (int value : input) stack.push(value);\n    List<Integer> output = new ArrayList<>();\n    while (!stack.isEmpty()) output.add(stack.pop());\n    return output;\n}",
    "C++": "vector<int> reverseWithStack(const vector<int>& input) {\n    stack<int> values;\n    for (int value : input) values.push(value);\n    vector<int> output;\n    while (!values.empty()) { output.push_back(values.top()); values.pop(); }\n    return output;\n}",
    Python: "def reverse_with_stack(values):\n    stack = []\n    for value in values:\n        stack.append(value)\n    output = []\n    while stack:\n        output.append(stack.pop())\n    return output",
    JavaScript: "function reverseWithStack(values) {\n  const stack = [];\n  for (const value of values) stack.push(value);\n  const output = [];\n  while (stack.length) output.push(stack.pop());\n  return output;\n}",
  };
  if (algorithm === "Enqueue") return {
    Pseudocode: "queue.pushBack(value)\nrear = (rear + 1) mod capacity",
    Java: "void enqueue(Deque<Integer> queue, int value) {\n    queue.addLast(value);\n}",
    "C++": "void enqueue(queue<int>& values, int value) {\n    values.push(value);\n}",
    Python: "def enqueue(queue, value):\n    queue.append(value)",
    JavaScript: "function enqueue(queue, value) {\n  queue.push(value);\n}",
  };
  if (algorithm === "Dequeue") return {
    Pseudocode: "if queue is empty, report underflow\nvalue = queue.popFront()",
    Java: "Integer dequeue(Deque<Integer> queue) {\n    if (queue.isEmpty()) return null;\n    return queue.removeFirst();\n}",
    "C++": "bool dequeue(queue<int>& values, int& result) {\n    if (values.empty()) return false;\n    result = values.front();\n    values.pop();\n    return true;\n}",
    Python: "from collections import deque\n\ndef dequeue(queue):\n    if not queue:\n        return None\n    return queue.popleft()",
    JavaScript: "function dequeue(queue) {\n  if (queue.length === 0) return null;\n  return queue.shift();\n}",
  };
  if (algorithm === "Circular Queue") return {
    Pseudocode: "if size == capacity, report full\nitems[rear] = value\nrear = (rear + 1) mod capacity\nsize = size + 1\nif size == 0, report underflow\nvalue = items[front]\nfront = (front + 1) mod capacity\nsize = size - 1\nreturn value",
    Java: "final class RingQueue {\n    private final int[] items;\n    private int front = 0, size = 0;\n    RingQueue(int capacity) { items = new int[capacity]; }\n    boolean enqueue(int value) {\n        if (size == items.length) return false;\n        items[(front + size) % items.length] = value;\n        size++;\n        return true;\n    }\n    Integer dequeue() {\n        if (size == 0) return null;\n        int value = items[front];\n        front = (front + 1) % items.length;\n        size--;\n        return value;\n    }\n}",
    "C++": "class RingQueue {\n    vector<int> items; int front = 0, size = 0;\npublic:\n    explicit RingQueue(int capacity) : items(capacity) {}\n    bool enqueue(int value) {\n        if (size == (int)items.size()) return false;\n        items[(front + size) % items.size()] = value; size++; return true;\n    }\n    bool dequeue(int& result) {\n        if (size == 0) return false;\n        result = items[front]; front = (front + 1) % items.size(); size--; return true;\n    }\n}",
    Python: "class CircularQueue:\n    def __init__(self, capacity):\n        self.items = [None] * capacity\n        self.front = self.size = 0\n    def enqueue(self, value):\n        if self.size == len(self.items):\n            return False\n        self.items[(self.front + self.size) % len(self.items)] = value\n        self.size += 1\n        return True\n    def dequeue(self):\n        if self.size == 0:\n            return None\n        value = self.items[self.front]\n        self.front = (self.front + 1) % len(self.items)\n        self.size -= 1\n        return value",
    JavaScript: "class CircularQueue {\n  constructor(capacity) { this.items = Array(capacity); this.front = 0; this.size = 0; }\n  enqueue(value) {\n    if (this.size === this.items.length) return false;\n    this.items[(this.front + this.size) % this.items.length] = value;\n    this.size++;\n    return true;\n  }\n  dequeue() {\n    if (this.size === 0) return null;\n    const value = this.items[this.front];\n    this.front = (this.front + 1) % this.items.length;\n    this.size--;\n    return value;\n  }\n}",
  };
  if (algorithm === "Binary Tree Traversal") return {
    Pseudocode: "preorder(node)\n  if node is null, return\n  visit node\n  preorder(node.left)\n  preorder(node.right)",
    Java: "void preorder(Node node, List<Integer> output) {\n    if (node == null) return;\n    output.add(node.value);\n    preorder(node.left, output);\n    preorder(node.right, output);\n}",
    "C++": "void preorder(Node* node, vector<int>& output) {\n    if (node == nullptr) return;\n    output.push_back(node->value);\n    preorder(node->left, output);\n    preorder(node->right, output);\n}",
    Python: "def preorder(node, output):\n    if node is None:\n        return\n    output.append(node.value)\n    preorder(node.left, output)\n    preorder(node.right, output)",
    JavaScript: "function preorder(node, output) {\n  if (node === null) return;\n  output.push(node.value);\n  preorder(node.left, output);\n  preorder(node.right, output);\n}",
  };
  if (algorithm === "BST Insert") return {
    Pseudocode: "if node is null, create node\nif value == node.value, ignore duplicate\nif value < node.value, insert left\nelse insert right",
    Java: "Node insert(Node node, int value) {\n    if (node == null) return new Node(value);\n    if (value < node.value) node.left = insert(node.left, value);\n    else if (value > node.value) node.right = insert(node.right, value);\n    return node;\n}",
    "C++": "Node* insert(Node* node, int value) {\n    if (node == nullptr) return new Node{value, nullptr, nullptr};\n    if (value < node->value) node->left = insert(node->left, value);\n    else if (value > node->value) node->right = insert(node->right, value);\n    return node;\n}",
    Python: "def insert(node, value):\n    if node is None:\n        return Node(value)\n    if value < node.value:\n        node.left = insert(node.left, value)\n    elif value > node.value:\n        node.right = insert(node.right, value)\n    return node",
    JavaScript: "function insert(node, value) {\n  if (node === null) return new Node(value);\n  if (value < node.value) node.left = insert(node.left, value);\n  else if (value > node.value) node.right = insert(node.right, value);\n  return node;\n}",
  };
  if (algorithm === "BST Search") return {
    Pseudocode: "while node is not null\n  if target == node.value, return node\n  choose left or right child\nreturn not found",
    Java: "Node search(Node node, int target) {\n    while (node != null && node.value != target)\n        node = target < node.value ? node.left : node.right;\n    return node;\n}",
    "C++": "Node* search(Node* node, int target) {\n    while (node != nullptr && node->value != target)\n        node = target < node->value ? node->left : node->right;\n    return node;\n}",
    Python: "def search(node, target):\n    while node is not None and node.value != target:\n        node = node.left if target < node.value else node.right\n    return node",
    JavaScript: "function search(node, target) {\n  while (node !== null && node.value !== target)\n    node = target < node.value ? node.left : node.right;\n  return node;\n}",
  };
  if (algorithm === "Breadth-First Search") return {
    Pseudocode: "queue = [start]\nvisited = {start}\nwhile queue not empty\n  node = dequeue(queue)\n  visit node\n  enqueue unvisited neighbors",
    Java: "List<Integer> bfs(List<List<Integer>> graph, int start) {\n    boolean[] visited = new boolean[graph.size()];\n    Queue<Integer> queue = new ArrayDeque<>();\n    List<Integer> order = new ArrayList<>();\n    visited[start] = true; queue.offer(start);\n    while (!queue.isEmpty()) {\n        int node = queue.poll(); order.add(node);\n        for (int next : graph.get(node)) if (!visited[next]) { visited[next] = true; queue.offer(next); }\n    }\n    return order;\n}",
    "C++": "vector<int> bfs(const vector<vector<int>>& graph, int start) {\n    vector<bool> visited(graph.size(), false);\n    queue<int> pending; vector<int> order;\n    visited[start] = true; pending.push(start);\n    while (!pending.empty()) {\n        int node = pending.front(); pending.pop(); order.push_back(node);\n        for (int next : graph[node]) if (!visited[next]) { visited[next] = true; pending.push(next); }\n    }\n    return order;\n}",
    Python: "from collections import deque\n\ndef bfs(graph, start):\n    visited = {start}\n    queue = deque([start])\n    order = []\n    while queue:\n        node = queue.popleft()\n        order.append(node)\n        for neighbor in graph[node]:\n            if neighbor not in visited:\n                visited.add(neighbor)\n                queue.append(neighbor)\n    return order",
    JavaScript: "function bfs(graph, start) {\n  const visited = new Set([start]), queue = [start], order = [];\n  for (let head = 0; head < queue.length; head++) {\n    const node = queue[head]; order.push(node);\n    for (const next of graph[node]) if (!visited.has(next)) { visited.add(next); queue.push(next); }\n  }\n  return order;\n}",
  };
  if (algorithm === "Depth-First Search") return {
    Pseudocode: "stack = [start]\nwhile stack not empty\n  node = pop(stack)\n  if not visited\n    visit node\n    push unvisited neighbors",
    Java: "List<Integer> dfs(List<List<Integer>> graph, int start) {\n    boolean[] visited = new boolean[graph.size()];\n    Deque<Integer> stack = new ArrayDeque<>();\n    List<Integer> order = new ArrayList<>(); stack.push(start);\n    while (!stack.isEmpty()) {\n        int node = stack.pop();\n        if (visited[node]) continue;\n        visited[node] = true; order.add(node);\n        List<Integer> neighbors = graph.get(node);\n        for (int i = neighbors.size() - 1; i >= 0; i--) if (!visited[neighbors.get(i)]) stack.push(neighbors.get(i));\n    }\n    return order;\n}",
    "C++": "vector<int> dfs(const vector<vector<int>>& graph, int start) {\n    vector<bool> visited(graph.size(), false);\n    stack<int> pending; vector<int> order; pending.push(start);\n    while (!pending.empty()) {\n        int node = pending.top(); pending.pop();\n        if (visited[node]) continue;\n        visited[node] = true; order.push_back(node);\n        for (auto it = graph[node].rbegin(); it != graph[node].rend(); ++it) if (!visited[*it]) pending.push(*it);\n    }\n    return order;\n}",
    Python: "def dfs(graph, start):\n    visited = set()\n    stack = [start]\n    order = []\n    while stack:\n        node = stack.pop()\n        if node in visited:\n            continue\n        visited.add(node)\n        order.append(node)\n        stack.extend(reversed([n for n in graph[node] if n not in visited]))\n    return order",
    JavaScript: "function dfs(graph, start) {\n  const visited = new Set(), stack = [start], order = [];\n  while (stack.length) {\n    const node = stack.pop();\n    if (visited.has(node)) continue;\n    visited.add(node); order.push(node);\n    for (const next of [...graph[node]].reverse()) if (!visited.has(next)) stack.push(next);\n  }\n  return order;\n}",
  };
  if (algorithm === "Dijkstra's Algorithm") return {
    Pseudocode: "distance[start] = 0\nwhile an unvisited finite-distance node exists\n  choose the unvisited node with smallest distance\n  mark it visited\n  for each edge (node, neighbor, weight)\n    if distance[node] + weight < distance[neighbor]\n      update distance[neighbor]",
    Java: "int[] dijkstra(List<List<int[]>> graph, int start) {\n    int n = graph.size();\n    int[] distance = new int[n]; boolean[] visited = new boolean[n];\n    Arrays.fill(distance, Integer.MAX_VALUE); distance[start] = 0;\n    for (int count = 0; count < n; count++) {\n        int node = -1;\n        for (int i = 0; i < n; i++) if (!visited[i] && (node < 0 || distance[i] < distance[node])) node = i;\n        if (node < 0 || distance[node] == Integer.MAX_VALUE) break;\n        visited[node] = true;\n        for (int[] edge : graph.get(node)) {\n            int next = edge[0], weight = edge[1];\n            if (!visited[next] && distance[node] + weight < distance[next]) distance[next] = distance[node] + weight;\n        }\n    }\n    return distance;\n}",
    "C++": "vector<long long> dijkstra(const vector<vector<pair<int,int>>>& graph, int start) {\n    const long long inf = LLONG_MAX;\n    vector<long long> distance(graph.size(), inf); vector<bool> visited(graph.size(), false);\n    distance[start] = 0;\n    for (size_t count = 0; count < graph.size(); count++) {\n        int node = -1;\n        for (int i = 0; i < (int)graph.size(); i++) if (!visited[i] && (node < 0 || distance[i] < distance[node])) node = i;\n        if (node < 0 || distance[node] == inf) break;\n        visited[node] = true;\n        for (auto [next, weight] : graph[node]) if (!visited[next] && distance[node] + weight < distance[next]) distance[next] = distance[node] + weight;\n    }\n    return distance;\n}",
    Python: "from math import inf\n\ndef dijkstra(graph, start):\n    distance = [inf] * len(graph)\n    visited = [False] * len(graph)\n    distance[start] = 0\n    for _ in graph:\n        node = min((i for i in range(len(graph)) if not visited[i]), key=lambda i: distance[i], default=None)\n        if node is None or distance[node] == inf:\n            break\n        visited[node] = True\n        for neighbor, weight in graph[node]:\n            if not visited[neighbor] and distance[node] + weight < distance[neighbor]:\n                distance[neighbor] = distance[node] + weight\n    return distance",
    JavaScript: "function dijkstra(graph, start) {\n  const distance = Array(graph.length).fill(Infinity), visited = Array(graph.length).fill(false);\n  distance[start] = 0;\n  for (let count = 0; count < graph.length; count++) {\n    let node = -1;\n    for (let i = 0; i < graph.length; i++) if (!visited[i] && (node < 0 || distance[i] < distance[node])) node = i;\n    if (node < 0 || distance[node] === Infinity) break;\n    visited[node] = true;\n    for (const [next, weight] of graph[node])\n      if (!visited[next] && distance[node] + weight < distance[next]) distance[next] = distance[node] + weight;\n  }\n  return distance;\n}",
  };

  throw new Error(`No code sample is registered for "${algorithm}".`);
}

export function getActiveCodeLine(algorithm: string, language: CodeLanguage, step: VisualizationStep): number | null {
  const operation = step.operationId;
  if (!operation || operation.startsWith("line-") || operation === "complete" || operation === "not-found") return null;
  const patterns: Record<string, Partial<Record<string, RegExp>>> = {
    "Bubble Sort": {
      pass: /for .*i|for i/,
      compare: /if .*arr\[j\].*>/,
      swap: /swap\(arr\[j\]|int temp = arr\[j\]|arr\[j\], arr\[j \+ 1\]/,
    },
    "Insertion Sort": {
      select: /key = arr\[i\]/,
      compare: /while .*arr\[j\].*>/,
      shift: /arr\[j \+ 1\] = arr\[j\]/,
      write: step.currentLine === 4 ? /arr\[j \+ 1\] = arr\[j\]/ : /arr\[j \+ 1\] = key/,
    },
    "Selection Sort": {
      select: /min(?:Index|_index)? = i|int min = i/,
      compare: /arr\[j\] < arr\[(?:min|minIndex|min_index)\]/,
      minimum: /(?:min|minIndex|min_index) = j/,
      swap: /swap\(arr\[i\]|int temp = arr\[min\]|arr\[i\], arr\[min(?:Index|_index)?\]/,
      place: /(?:min|minIndex|min_index) = i|swap\(arr\[i\]|int temp = arr\[min\]/,
    },
    "Quick Sort": {
      recurse: /quickSort\(arr, low, i|quickSort\(arr, i \+ 1|quick_sort\(arr, low|quick_sort\(arr, i \+ 1|quickSort\(low, pivotIndex/,
      return: /if .*low >= high/,
      pivot: /pivot(?:, i)? = arr\[high\]/,
      compare: /arr\[j\] <= pivot/,
      swap: /swap\(arr\[i(?:\+\+)?\], arr\[j\]\)|int temp = arr\[i\]|arr\[i\], arr\[j\]/,
      "pivot-place": /swap\(arr, i, high\)|swap\(arr\[i\], arr\[high\]\)|arr\[high\] = temp|arr\[i\], arr\[high\]/,
    },
    "Merge Sort": {
      recurse: /mergeSort\(arr, left, mid\)|mergeSort\(arr, mid \+ 1|mergeSort\(arr\.slice|merge_sort\(arr\[:|left = mergeSort\(arr\.slice/,
      return: /if .*left >= right|if len\(arr\) <= 1|if \(arr\.length <= 1\)/,
      split: /mid =|int mid/,
      compare: /arr\[i\] <= arr\[j\]|left\[i\] <= right\[j\]|while both halves remain/,
      merge: /while both halves remain|while \(i <= mid && j <= right\)|while i <= mid and j <= right|while i < len\(left\)|while \(i < left\.length/,
      write: /System\.arraycopy|copy\(temp|return merged \+|merged\.concat|write merged values back/,
    },
    "Binary Search": {
      start: /low = 0|left = 0/,
      compare: /arr\[mid\].*(?:==|===).*target/,
      found: /return mid/,
      "update-low": /low = mid \+ 1/,
      "update-high": /high = mid - 1/,
    },
    "Linear Search": {
      start: /for .*i|for i/,
      compare: /arr\[i\].*(?:==|===).*target|value == target/,
      found: /return i/,
    },
    "Jump Search": {
      start: /jump =|int jump|const jump/,
      "block-compare": /while .*arr\[|while prev < n/,
      compare: /arr\[i\].*(?:==|===).*target/,
      found: /return i/,
    },
    "Array Traversal": { visit: /visit|System\.out\.println|cout <<|output\.(?:append|push)/ },
    "Array Rotation": { rotate: /arr\.pop|arr\.back|last = arr/ },
    "Kadane's Algorithm": { compare: /current = max|current = Math\.max/ },
    "Insert Node": {
      insert: /node\.next = current\.next|node->next = current->next|current->next = node|newNode\.next = current\.next/,
      reconnect: /current(?:->|\.)next = node/,
    },
    "Delete Node": { visit: /current(?:->|\.)next|while .*current/, delete: /current(?:->|\.)next = removed(?:->|\.)next/ },
    "Reverse List": { "reverse-step": /current(?:->|\.)next = previous/ },
    "Push Operation": { push: /stack\.push|values\.push|stack\.append/ },
    "Pop Operation": { pop: /stack\.pop|values\.pop/ },
    "Stack Applications": { push: /stack\.push|values\.push|stack\.append\(value\)|stack\.extend|for \(const value/, pop: /output\.add|output\.push|output\.append/ },
    Enqueue: { enqueue: /addLast|values\.push|queue\.append|queue\.push/ },
    Dequeue: { dequeue: /popFront|removeFirst|values\.pop|queue\.popleft|queue\.shift/ },
    "Circular Queue": {
      enqueue: /items\[.*%.*\].*= value|items\[rear\] = value/,
      dequeue: /(?:int )?value = (?:this|self)?\.?items\[front\]|(?:int )?value = (?:this|self)\.items\[(?:this|self)\.front\]|result = items\[front\]|const value = this\.items\[this\.front\]/,
    },
    "Binary Tree Traversal": { visit: /visit node|output\.add|output\.push|output\.append/ },
    "BST Insert": {
      compare: /value == node\.value|value < node(?:->|\.)value/,
      insert: /node\.left = insert|node->left = insert|return new Node|new Node\{/,
    },
    "BST Search": { compare: /if target == node\.value|while \(node|while node is not None/ },
    "Breadth-First Search": {
      visit: /visit node|order\.add|order\.push|order\.append/,
      enqueue: /enqueue unvisited|queue\.offer|pending\.push|queue\.append|queue\.push/,
    },
    "Depth-First Search": {
      visit: /visit node|order\.add|order\.push|order\.append/,
      push: /push unvisited|neighbors.*stack\.push|graph\[node\].*(?:pending|stack)\.push|stack\.extend/,
    },
    "Dijkstra's Algorithm": {
      "select-min": /choose the unvisited node with smallest distance|distance\[i\] < distance\[node\]|node = min\(/,
      finalize: /mark it visited|visited\[node\] = true|visited\[node\] = True/,
      relax: /distance\[node\].*weight.*distance\[(?:next|neighbor)\]/,
      write: /distance\[(?:next|neighbor)\] = distance\[node\] \+ weight|update distance\[neighbor\]/,
    },
  };
  const pattern = patterns[algorithm]?.[operation];
  if (!pattern) return null;
  const lines = getCodeSamples(algorithm)[language].split("\n");
  const index = lines.findIndex((line) => pattern.test(line));
  return index < 0 ? null : index;
}

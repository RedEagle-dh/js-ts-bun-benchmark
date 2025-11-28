// CPU-intensive workload for benchmarking
// This file will be used both as .ts (native) and compiled to .js

interface TestResult {
  name: string;
  time: number;
  result: number | string;
}

interface BenchmarkOutput {
  totalTime: number;
  tests: TestResult[];
}

// 1. Prime number calculation (CPU-intensive math)
function testPrimes(): TestResult {
  const start = performance.now();
  let count = 0;
  const limit = 15000;
  for (let num = 2; num <= limit; num++) {
    let isPrime = true;
    for (let i = 2; i * i <= num; i++) {
      if (num % i === 0) {
        isPrime = false;
        break;
      }
    }
    if (isPrime) count++;
  }
  return { name: "primes", time: performance.now() - start, result: count };
}

// 2. Fibonacci with memoization (recursion + Map)
function testFibonacci(): TestResult {
  const start = performance.now();
  const memo = new Map<number, number>();
  function fib(n: number): number {
    if (n <= 1) return n;
    if (memo.has(n)) return memo.get(n)!;
    const result = fib(n - 1) + fib(n - 2);
    memo.set(n, result);
    return result;
  }
  const result = fib(40);
  return { name: "fibonacci", time: performance.now() - start, result };
}

// 3. Array sorting (array operations)
function testSorting(): TestResult {
  const start = performance.now();
  const arr: number[] = [];
  for (let i = 0; i < 100000; i++) {
    arr.push(Math.random() * 100000);
  }
  arr.sort((a, b) => a - b);
  return { name: "sorting", time: performance.now() - start, result: arr.length };
}

// 4. String hashing (string operations)
function testStringHash(): TestResult {
  const start = performance.now();
  let hash = 0;
  const str = "benchmark-string-for-hashing-operations";
  for (let i = 0; i < 150000; i++) {
    for (let j = 0; j < str.length; j++) {
      hash = ((hash << 5) - hash + str.charCodeAt(j)) | 0;
    }
  }
  return { name: "stringHash", time: performance.now() - start, result: hash };
}

// 5. Matrix multiplication (nested loops + arrays)
function testMatrixMultiply(): TestResult {
  const start = performance.now();
  const size = 150;
  const a: number[][] = [];
  const b: number[][] = [];
  const c: number[][] = [];

  for (let i = 0; i < size; i++) {
    a[i] = [];
    b[i] = [];
    c[i] = [];
    for (let j = 0; j < size; j++) {
      a[i][j] = Math.random();
      b[i][j] = Math.random();
      c[i][j] = 0;
    }
  }

  for (let i = 0; i < size; i++) {
    for (let j = 0; j < size; j++) {
      for (let k = 0; k < size; k++) {
        c[i][j] += a[i][k] * b[k][j];
      }
    }
  }
  return { name: "matrixMultiply", time: performance.now() - start, result: c[0][0] };
}

// 6. Object creation and manipulation
function testObjectOps(): TestResult {
  const start = performance.now();
  const objects: Record<string, unknown>[] = [];
  for (let i = 0; i < 50000; i++) {
    const obj = {
      id: i,
      name: `item-${i}`,
      value: Math.random(),
      nested: { a: 1, b: 2, c: { d: 3 } },
      tags: ["tag1", "tag2", "tag3"],
    };
    objects.push(obj);
  }
  const filtered = objects.filter((o) => (o.value as number) > 0.5);
  return { name: "objectOps", time: performance.now() - start, result: filtered.length };
}

// 7. JSON parse/stringify
function testJson(): TestResult {
  const start = performance.now();
  const data = {
    users: Array.from({ length: 1000 }, (_, i) => ({
      id: i,
      name: `User ${i}`,
      email: `user${i}@example.com`,
      active: i % 2 === 0,
      scores: [Math.random(), Math.random(), Math.random()],
    })),
  };
  let result = 0;
  for (let i = 0; i < 100; i++) {
    const str = JSON.stringify(data);
    const parsed = JSON.parse(str);
    result += parsed.users.length;
  }
  return { name: "jsonOps", time: performance.now() - start, result };
}

// 8. Regular expressions
function testRegex(): TestResult {
  const start = performance.now();
  const text = "The quick brown fox jumps over the lazy dog. ".repeat(1000);
  const patterns = [
    /\b\w{4,}\b/g,
    /[aeiou]/gi,
    /\s+/g,
    /(\w+)\s+\1/g,
    /^The/gm,
  ];
  let matchCount = 0;
  for (let i = 0; i < 50; i++) {
    for (const pattern of patterns) {
      const matches = text.match(pattern);
      matchCount += matches ? matches.length : 0;
    }
  }
  return { name: "regex", time: performance.now() - start, result: matchCount };
}

// 9. Array methods (map, filter, reduce)
function testArrayMethods(): TestResult {
  const start = performance.now();
  const arr = Array.from({ length: 100000 }, (_, i) => i);

  const mapped = arr.map((x) => x * 2);
  const filtered = mapped.filter((x) => x % 3 === 0);
  const reduced = filtered.reduce((acc, x) => acc + x, 0);

  const result = arr
    .map((x) => x * x)
    .filter((x) => x % 2 === 0)
    .reduce((acc, x) => acc + x, 0);

  return { name: "arrayMethods", time: performance.now() - start, result: reduced + result };
}

// 10. Set and Map operations
function testSetMap(): TestResult {
  const start = performance.now();
  const set = new Set<number>();
  const map = new Map<number, string>();

  for (let i = 0; i < 100000; i++) {
    set.add(i);
    map.set(i, `value-${i}`);
  }

  let found = 0;
  for (let i = 0; i < 100000; i++) {
    if (set.has(i)) found++;
    if (map.get(i)) found++;
  }

  set.forEach((v) => {
    if (v % 2 === 0) found++;
  });

  return { name: "setMap", time: performance.now() - start, result: found };
}

// 11. Recursive tree operations
function testRecursiveTree(): TestResult {
  const start = performance.now();

  interface TreeNode {
    value: number;
    children: TreeNode[];
  }

  function createTree(depth: number, breadth: number): TreeNode {
    if (depth === 0) return { value: Math.random(), children: [] };
    return {
      value: Math.random(),
      children: Array.from({ length: breadth }, () => createTree(depth - 1, breadth)),
    };
  }

  function sumTree(node: TreeNode): number {
    return node.value + node.children.reduce((acc, child) => acc + sumTree(child), 0);
  }

  const tree = createTree(8, 3);
  const sum = sumTree(tree);

  return { name: "recursiveTree", time: performance.now() - start, result: sum };
}

// 12. String manipulation
function testStringManipulation(): TestResult {
  const start = performance.now();
  let str = "";

  for (let i = 0; i < 10000; i++) {
    str += `item-${i},`;
  }

  const parts = str.split(",");
  const joined = parts.join("-");
  const upper = joined.toUpperCase();
  const replaced = upper.replace(/-/g, "_");
  const trimmed = replaced.trim();

  return { name: "stringManip", time: performance.now() - start, result: trimmed.length };
}

// Run all tests
function runAllTests(): BenchmarkOutput {
  const tests: TestResult[] = [
    testPrimes(),
    testFibonacci(),
    testSorting(),
    testStringHash(),
    testMatrixMultiply(),
    testObjectOps(),
    testJson(),
    testRegex(),
    testArrayMethods(),
    testSetMap(),
    testRecursiveTree(),
    testStringManipulation(),
  ];

  const totalTime = tests.reduce((acc, t) => acc + t.time, 0);

  return { totalTime, tests };
}

// Execute and output results
const output = runAllTests();
console.log(JSON.stringify(output));

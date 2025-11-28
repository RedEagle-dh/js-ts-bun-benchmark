// Main Benchmark Runner
// Runs both cold start and runtime benchmarks
// Configure via environment variables: SUITES, ITERATIONS

import { spawn } from "bun";

const SUITES = parseInt(process.env.SUITES || "10", 10);
const ITERATIONS = parseInt(process.env.ITERATIONS || "5", 10);

const TESTS = [
  "primes        - Prime number calculation (CPU math)",
  "fibonacci     - Recursive fibonacci with memoization",
  "sorting       - Array sorting (100k elements)",
  "stringHash    - String hashing iterations",
  "matrixMultiply- Matrix multiplication (150x150)",
  "objectOps     - Object creation & manipulation",
  "jsonOps       - JSON parse/stringify cycles",
  "regex         - Regular expression matching",
  "arrayMethods  - Array map/filter/reduce chains",
  "setMap        - Set and Map operations",
  "recursiveTree - Recursive tree creation & traversal",
  "stringManip   - String concatenation & manipulation",
];

async function ensureCompiled() {
  console.log("Preparing benchmark...\n");

  console.log("Compiling src/workload.ts -> dist/workload.js");
  const proc = spawn({
    cmd: ["bun", "build", "src/workload.ts", "--outfile", "dist/workload.js", "--target", "bun"],
    stdout: "pipe",
    stderr: "pipe",
  });
  await proc.exited;
  console.log("Compilation complete.\n");
}

async function runBenchmark(script: string) {
  console.log("\n" + "=".repeat(70) + "\n");

  const proc = spawn({
    cmd: ["bun", "run", script],
    stdout: "inherit",
    stderr: "inherit",
    env: {
      ...process.env,
      SUITES: SUITES.toString(),
      ITERATIONS: ITERATIONS.toString(),
    },
  });

  await proc.exited;
}

async function main() {
  console.log("╔══════════════════════════════════════════════════════════════════╗");
  console.log("║       Bun JavaScript vs TypeScript Performance Benchmark         ║");
  console.log("╚══════════════════════════════════════════════════════════════════╝\n");

  console.log(`Bun version: ${Bun.version}`);
  console.log(`Platform:    ${process.platform} ${process.arch}`);
  console.log(`Date:        ${new Date().toISOString()}\n`);

  console.log("Configuration:");
  console.log(`  SUITES:     ${SUITES}`);
  console.log(`  ITERATIONS: ${ITERATIONS}`);
  console.log(`  Total runs: ${SUITES * ITERATIONS * 2} per benchmark\n`);

  console.log("Tests included (12):");
  TESTS.forEach((t) => console.log(`  - ${t}`));
  console.log("");

  await ensureCompiled();

  // Run cold start benchmark
  await runBenchmark("src/benchmark-cold.ts");

  // Run runtime benchmark
  await runBenchmark("src/benchmark-runtime.ts");

  console.log("\n" + "=".repeat(70));
  console.log("\nFINAL SUMMARY");
  console.log("=".repeat(70) + "\n");

  console.log("Cold Start Benchmark:");
  console.log("  Measures total time to spawn and execute a fresh Bun process.");
  console.log("  Includes: process startup, file loading, parsing, and execution.\n");

  console.log("Runtime Benchmark:");
  console.log("  Measures internal execution time of the workload only.");
  console.log("  Excludes: process startup overhead.\n");

  console.log("Expected Results:");
  console.log("  - Cold Start: TypeScript may be slightly slower due to transpilation");
  console.log("  - Runtime: Should be nearly identical (same JIT-compiled bytecode)");
  console.log("\n" + "=".repeat(70) + "\n");
}

main().catch(console.error);

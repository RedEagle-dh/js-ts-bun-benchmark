// Runtime Benchmark
// Runs N test suites, measuring internal execution time per test
// Configure via environment variables: SUITES, ITERATIONS

import { spawn } from "bun";

const SUITES = parseInt(process.env.SUITES || "10", 10);
const ITERATIONS_PER_SUITE = parseInt(process.env.ITERATIONS || "3", 10);

interface TestResult {
  name: string;
  time: number;
}

interface RunOutput {
  totalTime: number;
  tests: TestResult[];
}

interface TestStats {
  name: string;
  tsAvg: number;
  jsAvg: number;
  diff: number;
}

interface SuiteResult {
  suite: number;
  tsTotal: number;
  jsTotal: number;
  tsTests: Map<string, number[]>;
  jsTests: Map<string, number[]>;
}

interface FinalResults {
  suites: SuiteResult[];
  testStats: TestStats[];
  tsOverallAvg: number;
  jsOverallAvg: number;
  difference: number;
}

async function runWorkload(file: string): Promise<RunOutput | null> {
  const proc = spawn({
    cmd: ["bun", "run", file],
    stdout: "pipe",
    stderr: "pipe",
  });

  const output = await new Response(proc.stdout).text();
  await proc.exited;

  try {
    return JSON.parse(output.trim());
  } catch {
    console.error(`Failed to parse output: ${output}`);
    return null;
  }
}

function avg(arr: number[]): number {
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

async function runRuntimeBenchmark(): Promise<FinalResults> {
  console.log("\n=== Runtime Benchmark ===\n");
  console.log(`Running ${SUITES} test suites with ${ITERATIONS_PER_SUITE} iterations each...`);
  console.log("(Measures internal execution time, excludes process startup)\n");

  const suites: SuiteResult[] = [];
  const allTsTests = new Map<string, number[]>();
  const allJsTests = new Map<string, number[]>();

  const padWidth = SUITES.toString().length;
  for (let suite = 1; suite <= SUITES; suite++) {
    process.stdout.write(`  Suite ${suite.toString().padStart(padWidth)}/${SUITES}: `);

    const tsTests = new Map<string, number[]>();
    const jsTests = new Map<string, number[]>();
    let tsTotalSum = 0;
    let jsTotalSum = 0;

    // Run TypeScript iterations
    for (let i = 0; i < ITERATIONS_PER_SUITE; i++) {
      const result = await runWorkload("src/workload.ts");
      if (result) {
        tsTotalSum += result.totalTime;
        for (const test of result.tests) {
          if (!tsTests.has(test.name)) tsTests.set(test.name, []);
          tsTests.get(test.name)!.push(test.time);

          if (!allTsTests.has(test.name)) allTsTests.set(test.name, []);
          allTsTests.get(test.name)!.push(test.time);
        }
      }
    }
    process.stdout.write("TS ");

    // Run JavaScript iterations
    for (let i = 0; i < ITERATIONS_PER_SUITE; i++) {
      const result = await runWorkload("dist/workload.js");
      if (result) {
        jsTotalSum += result.totalTime;
        for (const test of result.tests) {
          if (!jsTests.has(test.name)) jsTests.set(test.name, []);
          jsTests.get(test.name)!.push(test.time);

          if (!allJsTests.has(test.name)) allJsTests.set(test.name, []);
          allJsTests.get(test.name)!.push(test.time);
        }
      }
    }
    process.stdout.write("JS ");

    const tsTotal = tsTotalSum / ITERATIONS_PER_SUITE;
    const jsTotal = jsTotalSum / ITERATIONS_PER_SUITE;

    suites.push({ suite, tsTotal, jsTotal, tsTests, jsTests });

    const diff = ((tsTotal - jsTotal) / jsTotal) * 100;
    console.log(`done (${diff > 0 ? "TS" : "JS"} ${diff > 0 ? "+" : ""}${diff.toFixed(1)}%)`);

    await new Promise((resolve) => setTimeout(resolve, 50));
  }

  // Calculate per-test statistics
  const testStats: TestStats[] = [];
  for (const [name, tsTimes] of allTsTests) {
    const jsTimes = allJsTests.get(name) || [];
    const tsAvg = avg(tsTimes);
    const jsAvg = avg(jsTimes);
    const diff = ((tsAvg - jsAvg) / jsAvg) * 100;
    testStats.push({ name, tsAvg, jsAvg, diff });
  }

  const tsOverallAvg = avg(suites.map((s) => s.tsTotal));
  const jsOverallAvg = avg(suites.map((s) => s.jsTotal));
  const difference = ((tsOverallAvg - jsOverallAvg) / jsOverallAvg) * 100;

  return { suites, testStats, tsOverallAvg, jsOverallAvg, difference };
}

function printResults(results: FinalResults) {
  console.log("\n" + "=".repeat(60));
  console.log("RUNTIME RESULTS");
  console.log("=".repeat(60));

  // Per-test breakdown table
  console.log("\nPer-Test Comparison (ms, averaged across all suites):");
  const testTable = results.testStats.map((t) => ({
    Test: t.name,
    TypeScript: t.tsAvg.toFixed(2),
    JavaScript: t.jsAvg.toFixed(2),
    "Diff %": (t.diff > 0 ? "+" : "") + t.diff.toFixed(1) + "%",
    Faster: Math.abs(t.diff) < 1 ? "=" : t.diff < 0 ? "TS" : "JS"
  }));
  console.table(testTable);

  // Per-suite totals table
  console.log("Per-Suite Total Times (ms):");
  const suiteTable = results.suites.map((s) => ({
    Suite: s.suite,
    TypeScript: s.tsTotal.toFixed(2),
    JavaScript: s.jsTotal.toFixed(2),
    "Diff %": ((s.tsTotal - s.jsTotal) / s.jsTotal * 100).toFixed(1) + "%",
    Faster: s.tsTotal < s.jsTotal ? "TS" : s.tsTotal > s.jsTotal ? "JS" : "="
  }));
  console.table(suiteTable);

  // Overall statistics table
  console.log("Overall Statistics (ms):");
  const statsTable = [
    {
      Metric: "Average Total",
      TypeScript: results.tsOverallAvg.toFixed(2),
      JavaScript: results.jsOverallAvg.toFixed(2),
      Difference: (results.difference > 0 ? "+" : "") + results.difference.toFixed(2) + "%"
    }
  ];
  console.table(statsTable);

  // Conclusion
  console.log("Conclusion:");
  if (Math.abs(results.difference) < 2) {
    console.log(`  No significant difference (${results.difference.toFixed(2)}%)\n`);
  } else if (results.difference > 0) {
    console.log(`  JavaScript is ${results.difference.toFixed(2)}% FASTER than TypeScript\n`);
  } else {
    console.log(`  TypeScript is ${Math.abs(results.difference).toFixed(2)}% FASTER than JavaScript\n`);
  }
}

runRuntimeBenchmark()
  .then(printResults)
  .catch(console.error);

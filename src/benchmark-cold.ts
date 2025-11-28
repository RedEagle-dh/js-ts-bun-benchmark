// Cold Start Benchmark
// Runs N test suites, measuring time to spawn a fresh Bun process
// Configure via environment variables: SUITES, ITERATIONS

import { spawn } from "bun";

const SUITES = parseInt(process.env.SUITES || "10", 10);
const ITERATIONS_PER_SUITE = parseInt(process.env.ITERATIONS || "5", 10);

interface SuiteResult {
  suite: number;
  tsAvg: number;
  jsAvg: number;
  tsTimes: number[];
  jsTimes: number[];
}

interface FinalResults {
  suites: SuiteResult[];
  tsOverallAvg: number;
  jsOverallAvg: number;
  tsMin: number;
  tsMax: number;
  jsMin: number;
  jsMax: number;
  difference: number;
}

async function measureColdStart(file: string, iterations: number): Promise<number[]> {
  const times: number[] = [];

  for (let i = 0; i < iterations; i++) {
    const startTime = performance.now();

    const proc = spawn({
      cmd: ["bun", "run", file],
      stdout: "pipe",
      stderr: "pipe",
    });

    await proc.exited;
    times.push(performance.now() - startTime);

    await new Promise((resolve) => setTimeout(resolve, 20));
  }

  return times;
}

function avg(arr: number[]): number {
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

async function runColdStartBenchmark(): Promise<FinalResults> {
  console.log("\n=== Cold Start Benchmark ===\n");
  console.log(`Running ${SUITES} test suites with ${ITERATIONS_PER_SUITE} iterations each...\n`);

  const suites: SuiteResult[] = [];

  const padWidth = SUITES.toString().length;
  for (let suite = 1; suite <= SUITES; suite++) {
    process.stdout.write(`  Suite ${suite.toString().padStart(padWidth)}/${SUITES}: `);

    const tsTimes = await measureColdStart("src/workload.ts", ITERATIONS_PER_SUITE);
    process.stdout.write("TS ");

    const jsTimes = await measureColdStart("dist/workload.js", ITERATIONS_PER_SUITE);
    process.stdout.write("JS ");

    const tsAvg = avg(tsTimes);
    const jsAvg = avg(jsTimes);

    suites.push({ suite, tsAvg, jsAvg, tsTimes, jsTimes });

    const diff = ((tsAvg - jsAvg) / jsAvg) * 100;
    console.log(`done (${diff > 0 ? "TS" : "JS"} ${diff > 0 ? "+" : ""}${diff.toFixed(1)}%)`);

    await new Promise((resolve) => setTimeout(resolve, 100));
  }

  const allTsTimes = suites.flatMap((s) => s.tsTimes);
  const allJsTimes = suites.flatMap((s) => s.jsTimes);

  const tsOverallAvg = avg(allTsTimes);
  const jsOverallAvg = avg(allJsTimes);
  const difference = ((tsOverallAvg - jsOverallAvg) / jsOverallAvg) * 100;

  return {
    suites,
    tsOverallAvg,
    jsOverallAvg,
    tsMin: Math.min(...allTsTimes),
    tsMax: Math.max(...allTsTimes),
    jsMin: Math.min(...allJsTimes),
    jsMax: Math.max(...allJsTimes),
    difference,
  };
}

function printResults(results: FinalResults) {
  console.log("\n" + "=".repeat(60));
  console.log("COLD START RESULTS");
  console.log("=".repeat(60));

  // Per-suite table
  console.log("\nPer-Suite Averages (ms):");
  const suiteTable = results.suites.map((s) => ({
    Suite: s.suite,
    "TypeScript": s.tsAvg.toFixed(2),
    "JavaScript": s.jsAvg.toFixed(2),
    "Diff %": ((s.tsAvg - s.jsAvg) / s.jsAvg * 100).toFixed(1) + "%",
    "Faster": s.tsAvg < s.jsAvg ? "TS" : s.tsAvg > s.jsAvg ? "JS" : "="
  }));
  console.table(suiteTable);

  // Statistics table
  console.log("Overall Statistics (ms):");
  const statsTable = [
    {
      Metric: "Average",
      TypeScript: results.tsOverallAvg.toFixed(2),
      JavaScript: results.jsOverallAvg.toFixed(2),
    },
    {
      Metric: "Min",
      TypeScript: results.tsMin.toFixed(2),
      JavaScript: results.jsMin.toFixed(2),
    },
    {
      Metric: "Max",
      TypeScript: results.tsMax.toFixed(2),
      JavaScript: results.jsMax.toFixed(2),
    },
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

runColdStartBenchmark()
  .then(printResults)
  .catch(console.error);

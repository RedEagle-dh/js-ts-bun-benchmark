# Bun JavaScript vs TypeScript Performance Benchmark

A comprehensive benchmark comparing native JavaScript execution vs TypeScript execution with [Bun](https://bun.sh). This project answers the question: **How much faster is pre-compiled JavaScript compared to running TypeScript natively with Bun?**

## TL;DR Results

**No significant difference.** Bun's TypeScript transpilation is so fast that there's virtually no overhead compared to running pre-compiled JavaScript.

| Benchmark | TypeScript | JavaScript | Difference |
|-----------|------------|------------|------------|
| Cold Start | 465.21 ms | 461.27 ms | **+0.85%** |
| Runtime | 452.25 ms | 452.26 ms | **-0.00%** |

## Test System

| Component | Specification |
|-----------|---------------|
| **OS** | Fedora 42 (Adams) |
| **Kernel** | 6.17.8-200.fc42.x86_64 |
| **CPU** | AMD Ryzen 7 5800X3D 8-Core (16 threads) @ 3.4 GHz |
| **RAM** | 32 GB DDR4 |
| **GPU** | NVIDIA GeForce RTX 4080 |
| **Bun** | 1.3.0 |

## Benchmark Tests

The benchmark runs **10 test suites** with multiple iterations each, covering 12 different workload types:

| Test | Description |
|------|-------------|
| `primes` | Prime number calculation (CPU-intensive math) |
| `fibonacci` | Recursive fibonacci with memoization |
| `sorting` | Array sorting (100,000 elements) |
| `stringHash` | String hashing iterations |
| `matrixMultiply` | Matrix multiplication (150x150) |
| `objectOps` | Object creation & manipulation |
| `jsonOps` | JSON parse/stringify cycles |
| `regex` | Regular expression matching |
| `arrayMethods` | Array map/filter/reduce chains |
| `setMap` | Set and Map operations |
| `recursiveTree` | Recursive tree creation & traversal |
| `stringManip` | String concatenation & manipulation |

## Benchmark Types

### Cold Start Benchmark
Measures the total time to spawn a fresh Bun process and execute the workload. This includes:
- Process startup
- File loading
- TypeScript parsing/transpilation (for .ts files)
- Code execution

### Runtime Benchmark
Measures only the internal execution time of the workload, excluding process startup overhead. This isolates the pure execution performance after JIT compilation.

## Results

### Cold Start Results (ms)

| Suite | TypeScript | JavaScript | Diff | Faster |
|-------|------------|------------|------|--------|
| 1 | 459.76 | 457.69 | +0.5% | JS |
| 2 | 457.04 | 454.94 | +0.5% | JS |
| 3 | 461.44 | 455.07 | +1.4% | JS |
| 4 | 462.37 | 453.30 | +2.0% | JS |
| 5 | 459.03 | 455.75 | +0.7% | JS |
| 6 | 467.08 | 476.06 | -1.9% | TS |
| 7 | 474.12 | 477.02 | -0.6% | TS |
| 8 | 466.72 | 461.60 | +1.1% | JS |
| 9 | 468.63 | 460.97 | +1.7% | JS |
| 10 | 475.92 | 460.33 | +3.4% | JS |

**Average: TypeScript 465.21ms vs JavaScript 461.27ms (+0.85%)**

### Runtime Results by Test (ms)

| Test | TypeScript | JavaScript | Diff | Faster |
|------|------------|------------|------|--------|
| primes | 1.34 | 1.32 | +1.0% | JS |
| fibonacci | 0.09 | 0.09 | +3.3% | JS |
| sorting | 36.35 | 36.62 | -0.7% | = |
| stringHash | 12.80 | 13.04 | -1.9% | TS |
| matrixMultiply | 23.18 | 20.77 | +11.6% | JS |
| objectOps | 11.86 | 11.78 | +0.7% | = |
| jsonOps | 91.79 | 92.14 | -0.4% | = |
| regex | 222.80 | 222.92 | -0.1% | = |
| arrayMethods | 16.40 | 16.91 | -3.0% | TS |
| setMap | 30.02 | 30.50 | -1.6% | TS |
| recursiveTree | 2.73 | 3.07 | -11.1% | TS |
| stringManip | 2.89 | 3.10 | -6.7% | TS |

**Average Total: TypeScript 452.25ms vs JavaScript 452.26ms (-0.00%)**

## Conclusion

Bun's native TypeScript support is **effectively zero-cost**:

1. **Cold Start**: Only ~0.85% slower, which is within noise margin
2. **Runtime**: Identical performance (-0.00% difference)

This is because Bun:
- **Does not type-check at runtime** - it simply strips types during parsing
- **Uses the same JIT compiler** for both JS and TS
- **Has highly optimized transpilation** that adds negligible overhead

**You can safely use TypeScript directly with Bun without any performance concerns.**

## Usage

```bash
# Install Bun (if not already installed)
curl -fsSL https://bun.sh/install | bash

# Run full benchmark (default: 10 suites, 5 iterations)
bun run benchmark

# Preset configurations
bun run benchmark:quick      # 1 suite, 3 iterations (~30 sec)
bun run benchmark:normal     # 10 suites, 5 iterations (~5 min)
bun run benchmark:thorough   # 50 suites, 5 iterations (~25 min)
bun run benchmark:extensive  # 100 suites, 10 iterations (~1 hour)

# Custom configuration via environment variables
SUITES=20 ITERATIONS=10 bun run benchmark

# Run individual benchmarks
bun run benchmark:cold     # Cold start only
bun run benchmark:runtime  # Runtime only

# Recompile TypeScript to JavaScript
bun run compile
```

### Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `SUITES` | 10 | Number of test suites to run |
| `ITERATIONS` | 5 (cold) / 3 (runtime) | Iterations per suite |

More suites = more statistically significant results, but longer runtime.

## Project Structure

```
js-ts-bun-benchmark/
├── src/
│   ├── workload.ts          # CPU-intensive workload (12 tests)
│   ├── benchmark.ts         # Main runner
│   ├── benchmark-cold.ts    # Cold start benchmark
│   └── benchmark-runtime.ts # Runtime benchmark
├── dist/
│   └── workload.js          # Compiled JavaScript
├── package.json
└── README.md
```

## License

MIT

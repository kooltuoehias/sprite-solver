Build a TypeScript npm package called sprite-solver that implements 
the SPRITE algorithm from Brown & Heathers (2017).

SPRITE checks whether any set of integers within a range [min, max] 
of size n can produce a given mean and standard deviation simultaneously.

Core algorithm: branch and bound search with pruning
- Track running sum and running sum-of-squares
- Prune branches where constraints cannot be satisfied
- Enforce sorted order to avoid duplicate distributions
- Stop after maxSolutions found (default 10)

Public API:
  sprite(params: SpriteParams): SpriteResult
  
SpriteParams:
  mean: number
  sd: number  
  n: number
  min: number
  max: number
  decimals: number (precision of reported mean/sd)
  maxSolutions?: number (default 10)
  timeoutMs?: number (default 5000)

SpriteResult:
  possible: boolean
  nSolutions: number
  solutions: number[][]  (example distributions found)
  searchTime: number
  verdict: 'PASS' | 'FAIL' | 'TIMEOUT'
  explanation: string

Requirements:
- Pure TypeScript, zero runtime dependencies
- Works in Node.js and browser
- Floating point precision handling for mean/sd comparison
- Test suite reproducing all cases from Brown & Heathers (2017)
- Benchmark suite
- JSDoc on all public APIs
- package.json ready for npm publish
- README explaining SPRITE with research integrity context

Precision handling is critical:
  3.2 × 20 = 64.00000000000001 in floating point
  Use epsilon comparison not exact equality
  Document the precision approach clearly

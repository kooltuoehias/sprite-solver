/**
 * Parameters for the SPRITE algorithm.
 */
export interface SpriteParams {
  /** Sample size */
  n: number;
  /** Reported mean */
  mean: number;
  /** Reported standard deviation */
  sd: number;
  /** Minimum possible value in the distribution */
  min: number;
  /** Maximum possible value in the distribution */
  max: number;
  /** Precision of the reported mean and sd (number of decimal places) */
  decimals: number;
  /** Maximum number of solutions to find (default 10) */
  maxSolutions?: number;
  /** Timeout in milliseconds (default 5000) */
  timeoutMs?: number;
}

/**
 * Result of the SPRITE algorithm.
 */
export interface SpriteResult {
  /** Whether at least one valid distribution was found */
  possible: boolean;
  /** Number of solutions found (up to maxSolutions) */
  nSolutions: number;
  /** Array of valid distributions found */
  solutions: number[][];
  /** Time taken for the search in milliseconds */
  searchTime: number;
  /** Final status of the search */
  // TODO: add 'PASS_SUSPECT' for cases where solutions exist but all distributions look pathological
  verdict: 'PASS' | 'FAIL' | 'TIMEOUT';
  /** Human-readable explanation of the result */
  explanation: string;
}

/**
 * Checks whether any set of integers within a range [min, max] of size n 
 * can produce a given mean and standard deviation simultaneously.
 * 
 * Implements the SPRITE algorithm from Brown & Heathers (2017).
 */
export function sprite(params: SpriteParams): SpriteResult {
  const startTime = Date.now();
  const {
    n,
    mean,
    sd,
    min,
    max,
    decimals,
    maxSolutions = 10,
    timeoutMs = 5000,
  } = params;

  // 1. Determine the possible range of the total sum S
  const precision = Math.pow(10, -decimals);
  const halfPrecision = precision / 2;

  // To avoid floating point issues, we use a small epsilon for boundaries
  const EPSILON = 1e-10;

  const minSum = Math.ceil(n * (mean - halfPrecision) - EPSILON);
  const maxSum = Math.floor(n * (mean + halfPrecision) + EPSILON);

  const solutions: number[][] = [];
  let verdict: 'PASS' | 'FAIL' | 'TIMEOUT' = 'FAIL';

  // Iterate over each possible integer sum S
  for (let S = minSum; S <= maxSum; S++) {
    if (Date.now() - startTime > timeoutMs) {
      verdict = 'TIMEOUT';
      break;
    }

    // 2. Determine the possible range of the sum of squares SS
    // Formula: (n-1)s^2 = SS - S^2/n  =>  SS = (n-1)s^2 + S^2/n
    const sdMin = Math.max(0, sd - halfPrecision);
    const sdMax = sd + halfPrecision;

    const minSS = Math.ceil((n - 1) * Math.pow(sdMin, 2) + (S * S) / n - EPSILON);
    const maxSS = Math.floor((n - 1) * Math.pow(sdMax, 2) + (S * S) / n + EPSILON);

    if (minSS > maxSS) continue;

    const currentDistribution = new Array(n);
    
    // Internal recursive search function
    function search(index: number, currentSum: number, currentSS: number, lastValue: number): boolean {
      if (Date.now() - startTime > timeoutMs) {
        verdict = 'TIMEOUT';
        return true; // Stop searching
      }

      if (index === n) {
        if (currentSum === S && currentSS >= minSS && currentSS <= maxSS) {
          solutions.push([...currentDistribution]);
          if (solutions.length >= maxSolutions) {
            verdict = 'PASS';
            return true; // Found enough solutions
          }
        }
        return false;
      }

      const remaining = n - index;
      
      // Pruning constraints
      // Enforce sorted order: lastValue <= val <= max
      for (let val = lastValue; val <= max; val++) {
        const nextSum = currentSum + val;
        const nextSS = currentSS + val * val;

        // Sum pruning
        if (nextSum + (remaining - 1) * val > S) break; // Too large (since we are sorted, all subsequent values >= val)
        if (nextSum + (remaining - 1) * max < S) continue; // Too small

        // Sum of squares pruning
        if (nextSS + (remaining - 1) * val * val > maxSS) break; // Too large
        if (nextSS + (remaining - 1) * max * max < minSS) continue; // Too small

        currentDistribution[index] = val;
        if (search(index + 1, nextSum, nextSS, val)) return true;
      }

      return false;
    }

    if (search(0, 0, 0, min)) break;
  }

  if (verdict !== 'TIMEOUT' && solutions.length > 0) {
    verdict = 'PASS';
  }

  const searchTime = Date.now() - startTime;
  let explanation = '';
  if (verdict === 'PASS') {
    explanation = `Found ${solutions.length} valid distribution(s). The reported statistics are mathematically possible.`;
  } else if (verdict === 'TIMEOUT') {
    if (solutions.length > 0) {
      explanation = `Search timed out after ${searchTime}ms with ${solutions.length} solution(s) found. Result is possible but search was incomplete.`;
    } else {
      explanation = `Search timed out after ${searchTime}ms. No solutions found within the time limit — possibility cannot be determined.`;
    }
  } else {
    explanation = `No valid distributions found. The reported statistics are mathematically impossible for an integer distribution within [${min}, ${max}] of size ${n}.`;
  }

  return {
    possible: solutions.length > 0,
    nSolutions: solutions.length,
    solutions,
    searchTime,
    verdict,
    explanation,
  };
}

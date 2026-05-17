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
export declare function sprite(params: SpriteParams): SpriteResult;
//# sourceMappingURL=index.d.ts.map
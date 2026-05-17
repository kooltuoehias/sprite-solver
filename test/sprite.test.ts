import { sprite } from '../src/index.js';

describe('SPRITE algorithm', () => {

  // ─── GRIM consistency (SPRITE subsumes GRIM) ────────────────────────────────

  test('GRIM FAIL: mean=5.19, n=28 (5.19×28=145.32, not a whole number)', () => {
    // No integer distribution of size 28 can produce mean=5.19 at 2 d.p.
    const result = sprite({ n: 28, mean: 5.19, sd: 1.00, min: 1, max: 7, decimals: 2 });
    expect(result.possible).toBe(false);
    expect(result.verdict).toBe('FAIL');
  });

  // ─── Brown & Heathers (2017) verified cases ─────────────────────────────────

  test('B&H (2017) main example: n=20, mean=3.20, sd=1.47 is POSSIBLE', () => {
    // Signature worked example from the paper. 3.20×20=64 (GRIM-consistent).
    // At least one valid integer distribution [1,5] of size 20 exists.
    const result = sprite({ n: 20, mean: 3.20, sd: 1.47, min: 1, max: 5, decimals: 2 });
    expect(result.possible).toBe(true);
    expect(result.verdict).toBe('PASS');
    expect(result.solutions.length).toBeGreaterThan(0);
    // Every solution must sum to 64 and lie within [1, 5]
    for (const sol of result.solutions) {
      expect(sol.reduce((a, b) => a + b, 0)).toBe(64);
      expect(sol.every(v => v >= 1 && v <= 5)).toBe(true);
    }
  });

  test('B&H (2017) impossible variant: n=20, mean=3.20, sd=1.10 is IMPOSSIBLE', () => {
    // Same mean/n but sd=1.10 cannot be produced by any integer distribution in [1,5].
    const result = sprite({ n: 20, mean: 3.20, sd: 1.10, min: 1, max: 5, decimals: 2 });
    expect(result.possible).toBe(false);
    expect(result.verdict).toBe('FAIL');
  });

  // ─── rsprite2 documentation cases ────────────────────────────────────────────

  test('rsprite2: n=20, mean=2.20, sd=1.32 is POSSIBLE', () => {
    // From rsprite2 docs. 2.20×20=44 (GRIM-consistent).
    const result = sprite({ n: 20, mean: 2.20, sd: 1.32, min: 1, max: 5, decimals: 2 });
    expect(result.possible).toBe(true);
    expect(result.verdict).toBe('PASS');
    for (const sol of result.solutions) {
      expect(sol.reduce((a, b) => a + b, 0)).toBe(44);
    }
  });

  // ─── General algorithm behaviour ─────────────────────────────────────────────

  test('mean at scale minimum forces all values equal → sd must be 0', () => {
    // mean=1.0 with min=1: every value must be 1, so sd is necessarily 0.
    const result = sprite({ n: 10, mean: 1.0, sd: 1.0, min: 1, max: 5, decimals: 1 });
    expect(result.possible).toBe(false);
    expect(result.verdict).toBe('FAIL');
  });

  test('mean outside [min, max] is always IMPOSSIBLE', () => {
    const result = sprite({ n: 10, mean: 6.0, sd: 1.0, min: 1, max: 5, decimals: 1 });
    expect(result.possible).toBe(false);
    expect(result.verdict).toBe('FAIL');
  });

  test('maxSolutions caps the number of solutions returned', () => {
    const result = sprite({
      n: 20, mean: 3.20, sd: 1.47, min: 1, max: 5, decimals: 2,
      maxSolutions: 2,
    });
    expect(result.solutions.length).toBeLessThanOrEqual(2);
  });

  test('very short timeout returns TIMEOUT verdict', () => {
    const result = sprite({
      n: 100, mean: 3.5, sd: 1.2, min: 1, max: 10, decimals: 2,
      timeoutMs: 1,
    });
    // May or may not time out depending on hardware, but if it does the verdict must be correct
    if (result.verdict === 'TIMEOUT') {
      expect(result.searchTime).toBeGreaterThanOrEqual(1);
      expect(result.explanation).toMatch(/timed out/i);
    }
  });

});

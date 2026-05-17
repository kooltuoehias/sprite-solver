import Benchmark from 'benchmark';
import { sprite } from '../src/index.js';
const suite = new Benchmark.Suite();
console.log('Running SPRITE Benchmarks...');
suite
    .add('SPRITE - Small (n=10)', () => {
    sprite({
        n: 10,
        mean: 3.0,
        sd: 1.15,
        min: 1,
        max: 5,
        decimals: 2
    });
})
    .add('SPRITE - Medium (n=30)', () => {
    sprite({
        n: 30,
        mean: 3.2,
        sd: 0.75,
        min: 1,
        max: 5,
        decimals: 2
    });
})
    .add('SPRITE - Large n, small range (n=100)', () => {
    sprite({
        n: 100,
        mean: 3.5,
        sd: 1.2,
        min: 1,
        max: 10,
        decimals: 2
    });
})
    .on('cycle', (event) => {
    console.log(String(event.target));
})
    .on('complete', function () {
    console.log('Benchmark suite complete.');
})
    .run({ async: false });
//# sourceMappingURL=index.js.map
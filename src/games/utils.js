import { L } from '../i18n/lang';

// ══════════════════════════════════════════════════════
//                    SHARED UTILITIES
// ══════════════════════════════════════════════════════

// Random source: Math.random normally, a seeded generator during the daily
// challenge so everyone gets exactly the same puzzles that day.
let rand = Math.random;
export const rnd = () => rand();
export function setSeed(seed) { rand = seed == null ? Math.random : mulberry32(seed); }
export function seedFromString(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const R = (a, b) => Math.floor(rand() * (b - a + 1)) + a;
export const pick = (a) => a[R(0, a.length - 1)];
export const shuf = (a) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = R(0, i);
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

// Answer options around `ans`. The correct answer lands at a random rank
// (smallest, middle, largest …) so "always pick the middle one" doesn't work.
// `gap()` returns a positive distance between neighbouring options.
// Distractors stay positive when the answer is positive.
export function spreadChoices(ans, count, gap) {
  let below = R(0, count - 1);
  for (;;) {
    const opts = [ans];
    let lo = ans, hi = ans;
    for (let i = 0; i < below; i++) { lo -= gap(); opts.push(lo); }
    for (let i = below; i < count - 1; i++) { hi += gap(); opts.push(hi); }
    if (lo > 0 || ans <= 0 || below === 0) return shuf(opts);
    below--;
  }
}

// ── Helpers for the digit-trick and hidden-sequence patterns (48–63) ──
const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47];
const FIB = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55];
const digitSum = n => String(n).split('').reduce((s, d) => s + Number(d), 0);
const digitProduct = n => String(n).split('').filter(d => d !== '0').reduce((p, d) => p * Number(d), 1);
const reverseNum = n => Number(String(n).split('').reverse().join(''));
const digitRuns = n => String(n).match(/(\d)\1*/g);
const lookSay = n => Number(digitRuns(n).map(run => `${run.length}${run[0]}`).join(''));
const hl = v => `<span class="hl">${v}</span>`;
// Sequence whose differences are `diffs` (used by the "differences are …" patterns)
const fromDiffs = (start, diffs) => diffs.reduce((q, d) => [...q, q[q.length - 1] + d], [start]);
const diffSteps = (q, diffs) => q.slice(1).map((v, i) => `${q[i]} + ${diffs[i]} = ${hl(v)}`);

// ── Sequence generators for Number Series ──
export const seqGens = [
  // 1. Simple addition (+d)
  () => {
    const d = R(2, 8), s = R(1, 20), q = [];
    for (let i = 0; i < 6; i++) q.push(s + d * i);
    return {
      seq: q, rule: L(`+${d} per step`, `+${d} pro Schritt`),
      ex: () => {
        const df = [];
        for (let i = 1; i < q.length; i++) df.push(q[i] - q[i - 1]);
        return { steps: [L(`Differences: ${df.map(x => `<span class="hl">+${x}</span>`).join(', ')}`, `Differenzen: ${df.map(x => `<span class="hl">+${x}</span>`).join(', ')}`), L(`Each number +${d}`, `Jede Zahl +${d}`)], f: `a(n) = ${s} + ${d}n` };
      }
    };
  },
  // 2. Simple subtraction (−d)
  () => {
    const d = R(2, 6), s = R(30, 60), q = [];
    for (let i = 0; i < 6; i++) q.push(s - d * i);
    return { seq: q, rule: `−${d}`, ex: () => ({ steps: [L(`Each number −${d}`, `Jede Zahl −${d}`)], f: `a(n) = ${s} − ${d}n` }) };
  },
  // 3. Multiply (×m)
  () => {
    const m = R(2, 4), s = R(1, 5), q = [];
    let v = s;
    for (let i = 0; i < 6; i++) { q.push(v); v *= m; }
    return {
      seq: q, rule: `×${m}`,
      ex: () => ({ steps: q.slice(1).map((val, i) => `${q[i]} × ${m} = <span class="hl">${val}</span>`), f: `a(n) = ${s} × ${m}ⁿ` })
    };
  },
  // 4. Perfect squares
  () => {
    const o = R(1, 5), q = [];
    for (let i = 0; i < 6; i++) q.push((i + o) ** 2);
    return {
      seq: q, rule: L('Perfect squares', 'Quadratzahlen'),
      ex: () => ({ steps: q.map((val, i) => `${i + o}² = <span class="hl">${val}</span>`), f: 'a(n) = n²' })
    };
  },
  // 5. Fibonacci-style
  () => {
    let a = R(1, 5), b = R(1, 5);
    const q = [a, b];
    for (let i = 2; i < 6; i++) { const c = a + b; q.push(c); a = b; b = c; }
    return {
      seq: q, rule: 'Fibonacci',
      ex: () => ({ steps: [L(`Start: ${q[0]}, ${q[1]}`, `Start: ${q[0]}, ${q[1]}`), ...q.slice(2).map((val, i) => `${q[i]}+${q[i + 1]}=<span class="hl">${val}</span>`)], f: 'a(n) = a(n-1) + a(n-2)' })
    };
  },
  // 6. Increasing differences
  () => {
    const s = R(1, 10), b = R(1, 3), q = [s];
    for (let i = 1; i < 6; i++) q.push(q[i - 1] + b + i);
    return {
      seq: q, rule: L('Increasing diff.', 'Wachsende Differenz'),
      ex: () => {
        const df = [];
        for (let i = 1; i < q.length; i++) df.push(q[i] - q[i - 1]);
        return { steps: [L(`Diff: ${df.map(x => `<span class="hl">${x}</span>`).join(', ')}`, `Differenz: ${df.map(x => `<span class="hl">${x}</span>`).join(', ')}`)], f: `+${b + 1}, +${b + 2}, +${b + 3}...` };
      }
    };
  },
  // 7. Primes
  () => {
    const P = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37];
    const s = R(0, 6);
    return {
      seq: P.slice(s, s + 6), rule: L('Primes', 'Primzahlen'),
      ex: () => ({ steps: P.slice(s, s + 6).map(v => L(`<span class="hl">${v}</span> = prime`, `<span class="hl">${v}</span> = Primzahl`)), f: L('Prime sequence', 'Primzahlfolge') })
    };
  },
  // 8. ×2 + c
  () => {
    const c = R(1, 3), s = R(1, 4), q = [s];
    for (let i = 1; i < 6; i++) q.push(q[i - 1] * 2 + c);
    return {
      seq: q, rule: `×2+${c}`,
      ex: () => ({ steps: q.slice(1).map((val, i) => `${q[i]}×2+${c} = <span class="hl">${val}</span>`), f: `a(n) = a(n-1)×2+${c}` })
    };
  },
  // 9. Alternating +a / −b
  () => {
    const a = R(3, 8), b = R(1, a - 1), s = R(5, 20), q = [s];
    for (let i = 1; i < 6; i++) q.push(q[i - 1] + (i % 2 === 1 ? a : -b));
    return {
      seq: q, rule: L(`+${a}, −${b} alternating`, `+${a}, −${b} abwechselnd`),
      ex: () => {
        const df = [];
        for (let i = 1; i < q.length; i++) df.push(q[i] - q[i - 1]);
        return { steps: [L(`Pattern: ${df.map(x => `<span class="hl">${x > 0 ? '+' : ''}${x}</span>`).join(', ')}`, `Muster: ${df.map(x => `<span class="hl">${x > 0 ? '+' : ''}${x}</span>`).join(', ')}`), L(`Alternating +${a} then −${b}`, `Abwechselnd +${a}, dann −${b}`)], f: `+${a}, −${b}, +${a}, −${b}...` };
      }
    };
  },
  // 10. Alternating ×m / ÷d (stay integer)
  () => {
    const m = R(2, 3), d = pick([2, 3]);
    let s = d * R(2, 5);
    const q = [s];
    for (let i = 1; i < 6; i++) {
      if (i % 2 === 1) q.push(q[i - 1] * m);
      else q.push(q[i - 1] / d);
    }
    // verify integer
    if (q.some(v => !Number.isInteger(v) || v > 5000)) return seqGens[0]();
    return {
      seq: q, rule: L(`×${m}, ÷${d} alternating`, `×${m}, ÷${d} abwechselnd`),
      ex: () => {
        const steps = q.slice(1).map((val, i) => {
          const op = i % 2 === 0 ? `×${m}` : `÷${d}`;
          return `${q[i]} ${op} = <span class="hl">${val}</span>`;
        });
        return { steps, f: `×${m}, ÷${d}, ×${m}, ÷${d}...` };
      }
    };
  },
  // 11. Cubes
  () => {
    const o = R(1, 4), q = [];
    for (let i = 0; i < 6; i++) q.push((i + o) ** 3);
    return {
      seq: q, rule: L('Perfect cubes', 'Kubikzahlen'),
      ex: () => ({ steps: q.map((val, i) => `${i + o}³ = <span class="hl">${val}</span>`), f: 'a(n) = n³' })
    };
  },
  // 12. Triangular numbers
  () => {
    const o = R(1, 4), q = [];
    for (let i = 0; i < 6; i++) { const n = i + o; q.push(n * (n + 1) / 2); }
    return {
      seq: q, rule: L('Triangular numbers', 'Dreieckszahlen'),
      ex: () => ({ steps: q.map((val, i) => `T(${i + o}) = ${i + o}×${i + o + 1}/2 = <span class="hl">${val}</span>`), f: 'T(n) = n(n+1)/2' })
    };
  },
  // 13. Interleaved: two separate +d sequences mixed
  () => {
    const d1 = R(2, 5), d2 = R(2, 5), s1 = R(1, 10), s2 = R(15, 30), q = [];
    for (let i = 0; i < 6; i++) {
      if (i % 2 === 0) q.push(s1 + d1 * (i / 2));
      else q.push(s2 + d2 * ((i - 1) / 2));
    }
    return {
      seq: q, rule: L(`Two interleaved series (+${d1} and +${d2})`, `Zwei verschränkte Reihen (+${d1} und +${d2})`),
      ex: () => ({
        steps: [
          L(`Odd positions: ${q.filter((_, i) => i % 2 === 0).map(v => `<span class="hl">${v}</span>`).join(', ')} (+${d1})`, `Ungerade Stellen: ${q.filter((_, i) => i % 2 === 0).map(v => `<span class="hl">${v}</span>`).join(', ')} (+${d1})`),
          L(`Even positions: ${q.filter((_, i) => i % 2 === 1).map(v => `<span class="hl">${v}</span>`).join(', ')} (+${d2})`, `Gerade Stellen: ${q.filter((_, i) => i % 2 === 1).map(v => `<span class="hl">${v}</span>`).join(', ')} (+${d2})`),
        ],
        f: L(`Two sequences: ${s1}+${d1}n and ${s2}+${d2}n`, `Zwei Folgen: ${s1}+${d1}n und ${s2}+${d2}n`)
      })
    };
  },
  // 14. Decreasing differences
  () => {
    const s = R(1, 10), base = R(6, 10), q = [s];
    for (let i = 1; i < 6; i++) q.push(q[i - 1] + Math.max(1, base - i));
    return {
      seq: q, rule: L('Decreasing differences', 'Kleiner werdende Differenzen'),
      ex: () => {
        const df = [];
        for (let i = 1; i < q.length; i++) df.push(q[i] - q[i - 1]);
        return { steps: [L(`Diff: ${df.map(x => `<span class="hl">+${x}</span>`).join(', ')}`, `Differenz: ${df.map(x => `<span class="hl">+${x}</span>`).join(', ')}`), L('Differences decrease by 1', 'Die Differenzen werden um 1 kleiner')], f: `+${base - 1}, +${base - 2}, +${base - 3}...` };
      }
    };
  },
  // 15. ×m − c
  () => {
    const m = R(2, 3), c = R(1, 4), s = R(2, 5), q = [s];
    for (let i = 1; i < 6; i++) q.push(q[i - 1] * m - c);
    if (q.some(v => v > 3000 || v < 0)) return seqGens[0]();
    return {
      seq: q, rule: `×${m}−${c}`,
      ex: () => ({ steps: q.slice(1).map((val, i) => `${q[i]}×${m}−${c} = <span class="hl">${val}</span>`), f: `a(n) = a(n-1)×${m}−${c}` })
    };
  },
  // 16. Add previous difference + constant (second order)
  () => {
    const s = R(1, 5), d0 = R(1, 4), inc = R(1, 3), q = [s, s + d0];
    let diff = d0;
    for (let i = 2; i < 6; i++) { diff += inc; q.push(q[i - 1] + diff); }
    return {
      seq: q, rule: L(`Diff increases by ${inc}`, `Differenz wächst um ${inc}`),
      ex: () => {
        const df = [], dd = [];
        for (let i = 1; i < q.length; i++) df.push(q[i] - q[i - 1]);
        for (let i = 1; i < df.length; i++) dd.push(df[i] - df[i - 1]);
        return {
          steps: [
            L(`1st diff: ${df.map(x => `<span class="hl">+${x}</span>`).join(', ')}`, `1. Differenz: ${df.map(x => `<span class="hl">+${x}</span>`).join(', ')}`),
            L(`2nd diff: ${dd.map(x => `<span class="hl">+${x}</span>`).join(', ')} (constant ${inc})`, `2. Differenz: ${dd.map(x => `<span class="hl">+${x}</span>`).join(', ')} (konstant ${inc})`),
          ],
          f: L(`Differences: +${d0}, +${d0 + inc}, +${d0 + 2 * inc}...`, `Differenzen: +${d0}, +${d0 + inc}, +${d0 + 2 * inc} …`)
        };
      }
    };
  },
  // 17. Alternating +a, +b (two different adds)
  () => {
    const a = R(2, 6), b = R(2, 6);
    if (a === b) return seqGens[0]();
    const s = R(1, 15), q = [s];
    for (let i = 1; i < 6; i++) q.push(q[i - 1] + (i % 2 === 1 ? a : b));
    return {
      seq: q, rule: L(`+${a}, +${b} alternating`, `+${a}, +${b} abwechselnd`),
      ex: () => {
        const df = [];
        for (let i = 1; i < q.length; i++) df.push(q[i] - q[i - 1]);
        return { steps: [L(`Differences: ${df.map(x => `<span class="hl">+${x}</span>`).join(', ')}`, `Differenzen: ${df.map(x => `<span class="hl">+${x}</span>`).join(', ')}`), L(`Alternating +${a} and +${b}`, `Abwechselnd +${a} und +${b}`)], f: `+${a}, +${b}, +${a}, +${b}...` };
      }
    };
  },
  // 18. Powers of n
  () => {
    const base = R(2, 4), q = [];
    for (let i = 0; i < 6; i++) q.push(base ** i);
    return {
      seq: q, rule: L(`Powers of ${base}`, `Potenzen von ${base}`),
      ex: () => ({ steps: q.map((val, i) => `${base}^${i} = <span class="hl">${val}</span>`), f: `a(n) = ${base}ⁿ` })
    };
  },
  // 19. n² + n (oblong numbers)
  () => {
    const o = R(1, 3), q = [];
    for (let i = 0; i < 6; i++) { const n = i + o; q.push(n * n + n); }
    return {
      seq: q, rule: 'n² + n',
      ex: () => ({ steps: q.map((val, i) => `${i + o}² + ${i + o} = <span class="hl">${val}</span>`), f: 'a(n) = n² + n' })
    };
  },
  // 20. Multiply by increasing factor (×2, ×3, ×4...)
  () => {
    const s = R(1, 3), q = [s];
    for (let i = 1; i < 6; i++) q.push(q[i - 1] * (i + 1));
    if (q[5] > 5000) return seqGens[0]();
    return {
      seq: q, rule: '×2, ×3, ×4...',
      ex: () => ({
        steps: q.slice(1).map((val, i) => `${q[i]} × ${i + 2} = <span class="hl">${val}</span>`),
        f: 'a(n) = a(n-1) × n'
      })
    };
  },
  // 21. +d, ×m alternating
  () => {
    const d = R(2, 5), m = R(2, 3), s = R(1, 6), q = [s];
    for (let i = 1; i < 6; i++) {
      q.push(i % 2 === 1 ? q[i - 1] + d : q[i - 1] * m);
    }
    if (q.some(v => v > 3000)) return seqGens[0]();
    return {
      seq: q, rule: L(`+${d}, ×${m} alternating`, `+${d}, ×${m} abwechselnd`),
      ex: () => {
        const steps = q.slice(1).map((val, i) => {
          const op = i % 2 === 0 ? `+${d}` : `×${m}`;
          return `${q[i]} ${op} = <span class="hl">${val}</span>`;
        });
        return { steps, f: `+${d}, ×${m}, +${d}, ×${m}...` };
      }
    };
  },
  // 22. Difference of squares: n² − (n−1)² = 2n−1
  () => {
    const o = R(2, 6), q = [];
    for (let i = 0; i < 6; i++) q.push(2 * (i + o) - 1);
    return {
      seq: q, rule: L('Odd numbers', 'Ungerade Zahlen'),
      ex: () => ({
        steps: q.map((val, i) => `2×${i + o} − 1 = <span class="hl">${val}</span>`),
        f: L('a(n) = 2n − 1 (consecutive odds)', 'a(n) = 2n − 1 (aufeinanderfolgende ungerade Zahlen)')
      })
    };
  },
  // 23. Sum of all previous terms
  () => {
    const s = R(1, 3), q = [s, s];
    for (let i = 2; i < 6; i++) {
      let sum = 0;
      for (let j = 0; j < i; j++) sum += q[j];
      q.push(sum);
    }
    return {
      seq: q, rule: L('Sum of previous', 'Summe der vorherigen'),
      ex: () => ({
        steps: q.slice(2).map((val, i) => `${q.slice(0, i + 2).join('+')} = <span class="hl">${val}</span>`),
        f: L('a(n) = sum of all previous terms', 'a(n) = Summe aller vorherigen Glieder')
      })
    };
  },
  // 24. Double then subtract pattern: ×2, −c repeating
  () => {
    const c = R(1, 5), s = R(3, 8), q = [s];
    for (let i = 1; i < 6; i++) {
      q.push(i % 2 === 1 ? q[i - 1] * 2 : q[i - 1] - c);
    }
    if (q.some(v => v > 3000 || v < 0)) return seqGens[0]();
    return {
      seq: q, rule: L(`×2, −${c} alternating`, `×2, −${c} abwechselnd`),
      ex: () => {
        const steps = q.slice(1).map((val, i) => {
          const op = i % 2 === 0 ? '×2' : `−${c}`;
          return `${q[i]} ${op} = <span class="hl">${val}</span>`;
        });
        return { steps, f: `×2, −${c}, ×2, −${c}...` };
      }
    };
  },
  // 25. Divide then add: ÷2, +c alternating
  () => {
    const c = R(2, 6);
    let s = R(4, 8) * 8;
    const q = [s];
    for (let i = 1; i < 6; i++) {
      q.push(i % 2 === 1 ? q[i - 1] / 2 : q[i - 1] + c);
    }
    if (q.some(v => !Number.isInteger(v) || v < 0 || v > 5000)) return seqGens[0]();
    return {
      seq: q, rule: L(`÷2, +${c} alternating`, `÷2, +${c} abwechselnd`),
      ex: () => {
        const steps = q.slice(1).map((val, i) => {
          const op = i % 2 === 0 ? '÷2' : `+${c}`;
          return `${q[i]} ${op} = <span class="hl">${val}</span>`;
        });
        return { steps, f: `÷2, +${c}, ÷2, +${c}...` };
      }
    };
  },
  // 26. +d then ×2 compound: a(n) = (a(n-1) + d) × 2
  () => {
    const d = R(1, 3), s = R(1, 4), q = [s];
    for (let i = 1; i < 6; i++) q.push((q[i - 1] + d) * 2);
    if (q.some(v => v > 5000)) return seqGens[0]();
    return {
      seq: q, rule: `(+${d}) × 2`,
      ex: () => ({
        steps: q.slice(1).map((val, i) => `(${q[i]} + ${d}) × 2 = <span class="hl">${val}</span>`),
        f: `a(n) = (a(n-1) + ${d}) × 2`
      })
    };
  },
  // 27. √x × 2 pattern: perfect squares scaled
  () => {
    const m = R(2, 4), o = R(1, 3), q = [];
    for (let i = 0; i < 6; i++) { const n = i + o; q.push(Math.round(Math.sqrt(n * n) * m)); }
    // Use actual squares: n² × m
    const q2 = [];
    for (let i = 0; i < 6; i++) { const n = i + o; q2.push(n * n * m); }
    return {
      seq: q2, rule: `n² × ${m}`,
      ex: () => ({
        steps: q2.map((val, i) => `${i + o}² × ${m} = <span class="hl">${val}</span>`),
        f: `a(n) = n² × ${m}`
      })
    };
  },
  // 28. +3, ×2 alternating (complex combo)
  () => {
    const add = R(2, 5), mul = R(2, 3), s = R(1, 5), q = [s];
    for (let i = 1; i < 6; i++) {
      q.push(i % 2 === 1 ? q[i - 1] + add : q[i - 1] * mul);
    }
    if (q.some(v => v > 5000 || v < 0)) return seqGens[0]();
    return {
      seq: q, rule: L(`+${add}, ×${mul} alternating`, `+${add}, ×${mul} abwechselnd`),
      ex: () => ({
        steps: q.slice(1).map((val, i) => {
          const op = i % 2 === 0 ? `+${add}` : `×${mul}`;
          return `${q[i]} ${op} = <span class="hl">${val}</span>`;
        }),
        f: `+${add}, ×${mul}, +${add}, ×${mul}...`
      })
    };
  },
  // 29. n³ − n (difference of cube and linear)
  () => {
    const o = R(1, 3), q = [];
    for (let i = 0; i < 6; i++) { const n = i + o; q.push(n * n * n - n); }
    return {
      seq: q, rule: 'n³ − n',
      ex: () => ({
        steps: q.map((val, i) => `${i + o}³ − ${i + o} = <span class="hl">${val}</span>`),
        f: 'a(n) = n³ − n = n(n−1)(n+1)'
      })
    };
  },
  // 30. Double differences: diff of diff is constant (quadratic)
  () => {
    const a = R(1, 3), b = R(2, 5), c = R(1, 3), q = [];
    for (let i = 0; i < 6; i++) q.push(a * i * i + b * i + c);
    return {
      seq: q, rule: L(`Quadratic: ${a}n² + ${b}n + ${c}`, `Quadratisch: ${a}n² + ${b}n + ${c}`),
      ex: () => {
        const df = [], dd = [];
        for (let i = 1; i < q.length; i++) df.push(q[i] - q[i - 1]);
        for (let i = 1; i < df.length; i++) dd.push(df[i] - df[i - 1]);
        return {
          steps: [
            L(`1st diff: ${df.map(x => `<span class="hl">${x}</span>`).join(', ')}`, `1. Differenz: ${df.map(x => `<span class="hl">${x}</span>`).join(', ')}`),
            L(`2nd diff: ${dd.map(x => `<span class="hl">${x}</span>`).join(', ')} (constant = ${2 * a})`, `2. Differenz: ${dd.map(x => `<span class="hl">${x}</span>`).join(', ')} (konstant = ${2 * a})`),
          ],
          f: `a(n) = ${a}n² + ${b}n + ${c}`
        };
      }
    };
  },
  // 31. Factorial-based: n!
  () => {
    const o = R(1, 2), q = [];
    let f = 1;
    for (let i = 0; i < o; i++) f *= (i + 1);
    for (let i = 0; i < 6; i++) { const n = i + o; f = i === 0 ? f : f * n; if (i === 0) { f = 1; for (let j = 1; j <= n; j++) f *= j; } q.push(f); }
    // Simpler: just compute factorials
    const q2 = [];
    for (let i = 0; i < 6; i++) {
      const n = i + o;
      let fac = 1;
      for (let j = 2; j <= n; j++) fac *= j;
      q2.push(fac);
    }
    if (q2.some(v => v > 10000)) return seqGens[0]();
    return {
      seq: q2, rule: L('Factorials', 'Fakultäten'),
      ex: () => ({
        steps: q2.map((val, i) => `${i + o}! = <span class="hl">${val}</span>`),
        f: 'a(n) = n!'
      })
    };
  },
  // 32. ×m, +c, ×m, +c with different c each time (increasing c)
  () => {
    const m = R(2, 3), s = R(1, 4), q = [s];
    for (let i = 1; i < 6; i++) {
      q.push(i % 2 === 1 ? q[i - 1] * m : q[i - 1] + i);
    }
    if (q.some(v => v > 5000)) return seqGens[0]();
    return {
      seq: q, rule: L(`×${m}, +increasing`, `×${m}, + wachsend`),
      ex: () => ({
        steps: q.slice(1).map((val, i) => {
          const op = i % 2 === 0 ? `×${m}` : `+${i + 1}`;
          return `${q[i]} ${op} = <span class="hl">${val}</span>`;
        }),
        f: `×${m}, +1, ×${m}, +2, ×${m}, +3...`
      })
    };
  },
  // 33. Three-step repeating pattern: +a, ×b, −c
  () => {
    const a = R(2, 6), b = R(2, 3), c = R(1, 4), s = R(2, 8), q = [s];
    for (let i = 1; i < 6; i++) {
      const phase = i % 3;
      if (phase === 1) q.push(q[i - 1] + a);
      else if (phase === 2) q.push(q[i - 1] * b);
      else q.push(q[i - 1] - c);
    }
    if (q.some(v => v > 5000 || v < 0)) return seqGens[0]();
    return {
      seq: q, rule: L(`+${a}, ×${b}, −${c} repeating`, `+${a}, ×${b}, −${c} wiederholt`),
      ex: () => ({
        steps: q.slice(1).map((val, i) => {
          const ops = [`+${a}`, `×${b}`, `−${c}`];
          return `${q[i]} ${ops[i % 3]} = <span class="hl">${val}</span>`;
        }),
        f: `+${a}, ×${b}, −${c}, +${a}, ×${b}, −${c}...`
      })
    };
  },
  // 34. Square root chain: each term is prev + √prev (rounded)
  () => {
    const starts = [4, 9, 16, 25, 36, 49, 64];
    const s = pick(starts);
    const q = [s];
    for (let i = 1; i < 6; i++) {
      const sr = Math.round(Math.sqrt(q[i - 1]));
      q.push(q[i - 1] + sr);
    }
    if (q.some(v => v > 5000)) return seqGens[0]();
    return {
      seq: q, rule: L('n + √n chain', 'Kette n + √n'),
      ex: () => ({
        steps: q.slice(1).map((val, i) => `${q[i]} + √${q[i]} ≈ ${q[i]} + ${Math.round(Math.sqrt(q[i]))} = <span class="hl">${val}</span>`),
        f: 'a(n) = a(n-1) + √a(n-1)'
      })
    };
  },
  // 35. Interleaved Fibonacci-style: two separate Fibonacci sequences merged
  () => {
    let a1 = R(1, 3), b1 = R(1, 3), a2 = R(10, 15), b2 = R(1, 3);
    const s1 = [a1, b1], s2 = [a2, b2];
    for (let i = 2; i < 4; i++) { const c = s1[i-2]+s1[i-1]; s1.push(c); const d = s2[i-2]+s2[i-1]; s2.push(d); }
    const q = [s1[0], s2[0], s1[1], s2[1], s1[2], s2[2]];
    if (q.some(v => v > 5000)) return seqGens[4]();
    return {
      seq: q, rule: L('Two interleaved Fibonacci series', 'Zwei verschränkte Fibonacci-Reihen'),
      ex: () => ({
        steps: [
          L(`Odd positions: ${[q[0],q[2],q[4]].map(v=>`<span class="hl">${v}</span>`).join(', ')} (Fib from ${a1},${b1})`, `Ungerade Stellen: ${[q[0],q[2],q[4]].map(v=>`<span class="hl">${v}</span>`).join(', ')} (Fib ab ${a1},${b1})`),
          L(`Even positions: ${[q[1],q[3],q[5]].map(v=>`<span class="hl">${v}</span>`).join(', ')} (Fib from ${a2},${b2})`, `Gerade Stellen: ${[q[1],q[3],q[5]].map(v=>`<span class="hl">${v}</span>`).join(', ')} (Fib ab ${a2},${b2})`),
        ],
        f: L('Two interleaved Fibonacci sequences', 'Zwei verschränkte Fibonacci-Folgen')
      })
    };
  },
  // 36. 2^n + n (exponential + linear)
  () => {
    const o = R(0, 2), q = [];
    for (let i = 0; i < 6; i++) { const n = i + o; q.push(Math.pow(2, n) + n); }
    if (q.some(v => v > 8000)) return seqGens[0]();
    return {
      seq: q, rule: '2ⁿ + n',
      ex: () => ({
        steps: q.map((val, i) => `2^${i+o} + ${i+o} = ${Math.pow(2,i+o)} + ${i+o} = <span class="hl">${val}</span>`),
        f: 'a(n) = 2ⁿ + n'
      })
    };
  },
  // 37. a(n) = n² - n + 1 (prime-counting-like quadratic)
  () => {
    const o = R(1, 3), q = [];
    for (let i = 0; i < 6; i++) { const n = i + o; q.push(n*n - n + 1); }
    return {
      seq: q, rule: 'n² − n + 1',
      ex: () => ({
        steps: q.map((val, i) => `${i+o}² − ${i+o} + 1 = <span class="hl">${val}</span>`),
        f: 'a(n) = n² − n + 1'
      })
    };
  },
  // 38. Triple-step cycle with different operations each step
  () => {
    const a = R(2, 4), b = R(2, 3), c = R(3, 7), s = R(1, 4), q = [s];
    for (let i = 1; i < 6; i++) {
      const p = i % 3;
      if (p === 1) q.push(q[i-1] * a);
      else if (p === 2) q.push(q[i-1] + c);
      else q.push(Math.floor(q[i-1] / b));
    }
    if (q.some(v => v > 5000 || v < 0 || !Number.isInteger(v))) return seqGens[0]();
    return {
      seq: q, rule: L(`×${a}, +${c}, ÷${b} cycle`, `×${a}, +${c}, ÷${b} im Wechsel`),
      ex: () => ({
        steps: q.slice(1).map((val, i) => {
          const ops = [`×${a}`, `+${c}`, `÷${b}`];
          return `${q[i]} ${ops[i % 3]} = <span class="hl">${val}</span>`;
        }),
        f: `×${a}, +${c}, ÷${b}, ×${a}, +${c}, ÷${b}...`
      })
    };
  },
  // 39. Geometric mean-like: a(n) = a(n-1) × a(n-2) (product of previous two)
  () => {
    let a = R(1, 2), b = R(2, 3), q = [a, b];
    for (let i = 2; i < 6; i++) q.push(q[i-2] * q[i-1]);
    if (q.some(v => v > 9000)) return seqGens[3]();
    return {
      seq: q, rule: L('Product of prev two', 'Produkt der zwei vorherigen'),
      ex: () => ({
        steps: q.slice(2).map((val, i) => `${q[i]} × ${q[i+1]} = <span class="hl">${val}</span>`),
        f: 'a(n) = a(n-1) × a(n-2)'
      })
    };
  },
  // 40. n! / (n-1)! = n trick (factorial ratios) — shown as cumulative products
  () => {
    const o = R(2, 4), q = [];
    let prod = 1;
    for (let i = 0; i < 6; i++) { prod *= (i + o); q.push(prod); }
    if (q.some(v => v > 10000)) return seqGens[0]();
    return {
      seq: q, rule: L(`Cumulative product from ${o}`, `Fortlaufendes Produkt ab ${o}`),
      ex: () => ({
        steps: q.map((val, i) => {
          const factors = Array.from({length: i+1}, (_,j) => j+o).join(' × ');
          return `${factors} = <span class="hl">${val}</span>`;
        }),
        f: `a(n) = ${o} × ${o+1} × ... × (${o}+n)`
      })
    };
  },
  // 41. +a, ×b, ÷c three-step cycle (guaranteed integers)
  () => {
    for (let tries = 0; tries < 200; tries++) {
      const a = R(2, 6), b = R(2, 4), c = pick([2, 3, 4]);
      const s = c * R(2, 6);
      const q = [s];
      let ok = true;
      for (let i = 1; i < 7; i++) {
        const p = i % 3;
        let v = p === 1 ? q[i-1] + a : p === 2 ? q[i-1] * b : q[i-1] / c;
        if (!Number.isInteger(v) || v <= 0 || v > 8000) { ok = false; break; }
        q.push(v);
      }
      if (ok && q.length === 7) {
        const seq = q.slice(0, 6);
        return {
          seq, rule: L(`+${a}, ×${b}, ÷${c} cycle`, `+${a}, ×${b}, ÷${c} im Wechsel`),
          ex: () => ({
            steps: seq.slice(1).map((val, i) => {
              const ops = [`+${a}`, `×${b}`, `÷${c}`];
              return `${seq[i]} ${ops[i % 3]} = <span class="hl">${val}</span>`;
            }),
            f: `+${a}, ×${b}, ÷${c}, +${a}, ×${b}, ÷${c}...`
          })
        };
      }
    }
    return seqGens[32]();
  },
  // 42. ×a, +b, ÷c, −d four-step cycle
  () => {
    for (let tries = 0; tries < 200; tries++) {
      const a = R(2, 3), b = R(3, 8), c = pick([2, 3]), d = R(1, 4);
      const s = c * R(3, 8);
      const q = [s];
      let ok = true;
      for (let i = 1; i < 7; i++) {
        const p = i % 4;
        let v = p === 1 ? q[i-1] * a : p === 2 ? q[i-1] + b : p === 3 ? q[i-1] / c : q[i-1] - d;
        if (!Number.isInteger(v) || v <= 0 || v > 8000) { ok = false; break; }
        q.push(v);
      }
      if (ok && q.length === 7) {
        const seq = q.slice(0, 6);
        return {
          seq, rule: L(`×${a}, +${b}, ÷${c}, −${d} cycle`, `×${a}, +${b}, ÷${c}, −${d} im Wechsel`),
          ex: () => ({
            steps: seq.slice(1).map((val, i) => {
              const ops = [`×${a}`, `+${b}`, `÷${c}`, `−${d}`];
              return `${seq[i]} ${ops[i % 4]} = <span class="hl">${val}</span>`;
            }),
            f: L(`×${a}, +${b}, ÷${c}, −${d}, repeating`, `×${a}, +${b}, ÷${c}, −${d}, wiederholt`)
          })
        };
      }
    }
    return seqGens[37]();
  },
  // 43. ×2, ÷3, ×4, ÷5, ×6 — alternating multiply/divide by increasing n
  () => {
    // ops: ×2, ÷3, ×4, ÷5, ×6 → divisors at positions 1,3 are 3,5 → start = LCM(3,5)×k
    const k = R(1, 4);
    const s = 15 * k;
    if (s > 8000) return seqGens[9]();
    const q = [s];
    for (let i = 0; i < 5; i++) {
      const factor = i + 2;
      q.push(i % 2 === 0 ? q[i] * factor : q[i] / factor);
    }
    if (q.some(v => !Number.isInteger(v) || v <= 0 || v > 8000)) return seqGens[9]();
    return {
      seq: q.slice(0, 6), rule: '×2, ÷3, ×4, ÷5, ×6...',
      ex: () => ({
        steps: q.slice(1, 6).map((val, i) => {
          const factor = i + 2;
          const op = i % 2 === 0 ? `×${factor}` : `÷${factor}`;
          return `${q[i]} ${op} = <span class="hl">${val}</span>`;
        }),
        f: L('Multiply/divide by increasing n: ×2, ÷3, ×4, ÷5...', 'Abwechselnd mal und durch wachsendes n: ×2, ÷3, ×4, ÷5 …')
      })
    };
  },
  // 44. ÷2, ÷3, ÷4, ÷5, ÷6 — divide by increasing n (start from 720)
  () => {
    const scale = pick([1, 2]);
    const s = 720 * scale;
    if (s > 8000) return seqGens[10]();
    const q = [s];
    for (let d = 2; d <= 6; d++) q.push(q[q.length - 1] / d);
    return {
      seq: q.slice(0, 6), rule: '÷2, ÷3, ÷4, ÷5, ÷6',
      ex: () => ({
        steps: q.slice(1, 6).map((val, i) => `${q[i]} ÷ ${i + 2} = <span class="hl">${val}</span>`),
        f: L('Divide by 2, then 3, then 4, then 5...', 'Durch 2, dann 3, dann 4, dann 5 …')
      })
    };
  },
  // 45. +1, ×2, +2, ×3, +3 — alternating add/multiply with increasing operands
  () => {
    const s = R(1, 4);
    const q = [s];
    for (let i = 1; i < 6; i++) {
      const n = Math.ceil(i / 2);
      q.push(i % 2 === 1 ? q[i - 1] + n : q[i - 1] * (n + 1));
    }
    if (q.some(v => v > 8000)) return seqGens[20]();
    return {
      seq: q, rule: L('+1, ×2, +2, ×3, +3... (increasing)', '+1, ×2, +2, ×3, +3 … (wachsend)'),
      ex: () => ({
        steps: q.slice(1).map((val, i) => {
          const n = Math.ceil((i + 1) / 2);
          const op = i % 2 === 0 ? `+${n}` : `×${n + 1}`;
          return `${q[i]} ${op} = <span class="hl">${val}</span>`;
        }),
        f: L('+1, ×2, +2, ×3, +3, ×4... (operands increase each step)', '+1, ×2, +2, ×3, +3, ×4 … (die Zahlen wachsen jeden Schritt)')
      })
    };
  },
  // 46. +a, ×m, ÷n cycle where the add increases by 1 each full cycle
  () => {
    for (let tries = 0; tries < 200; tries++) {
      const m = pick([3, 4, 6]), n = pick([2, 3]), a0 = R(2, 5);
      if (m % n !== 0) continue; // ensure ×m then ÷n is clean only when needed
      const s = n * R(2, 6);
      const q = [s];
      let ok = true;
      for (let i = 0; i < 5; i++) {
        const cycle = Math.floor(i / 3);
        const step = i % 3;
        const add = a0 + cycle;
        const v = step === 0 ? q[i] + add : step === 1 ? q[i] * m : q[i] / n;
        if (!Number.isInteger(v) || v <= 0 || v > 8000) { ok = false; break; }
        q.push(v);
      }
      if (ok && q.length === 6) {
        return {
          seq: q, rule: `+${a0},×${m},÷${n} → +${a0 + 1},×${m},÷${n}...`,
          ex: () => ({
            steps: q.slice(1).map((val, i) => {
              const cycle = Math.floor(i / 3);
              const step = i % 3;
              const add = a0 + cycle;
              const ops = [`+${add}`, `×${m}`, `÷${n}`];
              return `${q[i]} ${ops[step]} = <span class="hl">${val}</span>`;
            }),
            f: L(`+${a0},×${m},÷${n}, +${a0 + 1},×${m},÷${n} (add grows each cycle)`, `+${a0},×${m},÷${n}, +${a0 + 1},×${m},÷${n} (der Summand wächst jede Runde)`)
          })
        };
      }
    }
    return seqGens[41]();
  },
  // 47. +a₁, ×b₁, +a₂, ×b₂, +a₃ — both adds and multiplies change each pair
  () => {
    for (let tries = 0; tries < 200; tries++) {
      const a1 = R(2, 5), b1 = R(2, 3), a2 = R(2, 5), b2 = R(2, 3);
      if (a1 === a2 && b1 === b2) continue;
      const s = R(1, 5);
      const q = [s, s + a1, (s + a1) * b1, (s + a1) * b1 + a2, ((s + a1) * b1 + a2) * b2];
      q.push(q[4] + a1 + 1); // next add grows
      if (q.some(v => !Number.isInteger(v) || v <= 0 || v > 8000)) continue;
      return {
        seq: q, rule: L(`+${a1},×${b1},+${a2},×${b2} alternating`, `+${a1},×${b1},+${a2},×${b2} abwechselnd`),
        ex: () => ({
          steps: q.slice(1).map((val, i) => {
            const ops = [`+${a1}`, `×${b1}`, `+${a2}`, `×${b2}`, `+${a1 + 1}`];
            return `${q[i]} ${ops[i]} = <span class="hl">${val}</span>`;
          }),
          f: `+${a1}, ×${b1}, +${a2}, ×${b2}, +${a1 + 1}...`
        })
      };
    }
    return seqGens[27]();
  },

  // ── Digit tricks ──
  // 48. + digit sum: 23 → 23+2+3 = 28 → 28+2+8 = 38 …
  () => {
    const q = [R(10, 60)];
    while (q.length < 6) q.push(q[q.length - 1] + digitSum(q[q.length - 1]));
    return {
      seq: q, rule: L('Add the digit sum of the number', 'Addiere die Quersumme der Zahl'),
      ex: () => ({
        steps: q.slice(1).map((v, i) => `${q[i]} + (${String(q[i]).split('').join(' + ')}) = ${hl(v)}`),
        f: L('a(n+1) = a(n) + digit sum of a(n)', 'a(n+1) = a(n) + Quersumme von a(n)')
      })
    };
  },
  // 49. Reverse and add: 37 → 37+73 = 110 …
  () => {
    let q;
    do {
      q = [R(12, 79)];
      while (q.length < 6) q.push(q[q.length - 1] + reverseNum(q[q.length - 1]));
    } while (q.slice(0, 5).some(v => v % 10 === 0)); // no trailing zeros — reversing them is ambiguous
    return {
      seq: q, rule: L('Add the number read backwards', 'Addiere die rückwärts gelesene Zahl'),
      ex: () => ({
        steps: q.slice(1).map((v, i) => `${q[i]} + ${reverseNum(q[i])} = ${hl(v)}`),
        f: L('a(n+1) = a(n) + reverse(a(n))', 'a(n+1) = a(n) + rückwärts(a(n))')
      })
    };
  },
  // 50. Look-and-say: 1 → "one 1" = 11 → "two 1s" = 21 → 1211 …
  () => {
    const start = pick([1, 2, 3, 12, 13, 21, 31]);
    const q = [start];
    while (q.length < (start < 10 ? 6 : 5)) q.push(lookSay(q[q.length - 1]));
    return {
      seq: q, rule: L('Look and say: describe the previous number ("one 1" → 11, "two 1s" → 21)', 'Sag, was du siehst: beschreibe die vorige Zahl („eine 1“ → 11, „zwei 1en“ → 21)'),
      ex: () => ({
        steps: q.slice(1).map((v, i) => `${q[i]}: ${digitRuns(q[i]).map(run => `${run.length}× ${run[0]}`).join(', ')} → ${hl(v)}`),
        f: L('Read each group of equal digits aloud: count, then digit', 'Lies jede Gruppe gleicher Ziffern vor: erst die Anzahl, dann die Ziffer')
      })
    };
  },
  // 51. Digit rotation: 52814 → 28145 → 81452 …
  () => {
    const digits = shuf([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5);
    const left = rnd() < 0.5;
    const q = [];
    let d = digits;
    for (let i = 0; i < 6; i++) {
      q.push(Number(d.join('')));
      d = left ? [...d.slice(1), d[0]] : [d[d.length - 1], ...d.slice(0, -1)];
    }
    return {
      seq: q, rule: left ? L('The first digit moves to the end', 'Die erste Ziffer wandert ans Ende') : L('The last digit moves to the front', 'Die letzte Ziffer wandert nach vorn'),
      ex: () => ({
        steps: q.slice(1).map((v, i) => `${q[i]} → ${hl(v)}`),
        f: left ? L('Rotate digits left by one', 'Ziffern eine Stelle nach links rotieren') : L('Rotate digits right by one', 'Ziffern eine Stelle nach rechts rotieren')
      })
    };
  },
  // 52. Growing concatenation of a hidden base sequence: 1, 14, 149, 14916 …
  () => {
    const b = pick([
      { name: L('squares', 'Quadratzahlen'), seq: [1, 4, 9, 16, 25] },
      { name: L('odd numbers', 'ungeraden Zahlen'), seq: [1, 3, 5, 7, 9] },
      { name: L('primes', 'Primzahlen'), seq: [2, 3, 5, 7, 11] },
      { name: L('triangular numbers', 'Dreieckszahlen'), seq: [1, 3, 6, 10, 15] },
      { name: L('powers of 2', 'Zweierpotenzen'), seq: [1, 2, 4, 8, 16] },
      { name: L('multiples of 3', 'Vielfachen von 3'), seq: [3, 6, 9, 12, 15] },
    ]);
    const q = b.seq.map((_, i) => Number(b.seq.slice(0, i + 1).join('')));
    return {
      seq: q, rule: L(`Write the ${b.name} one after another`, `Schreib die ${b.name} hintereinander`),
      ex: () => ({
        steps: q.slice(1).map((v, i) => `${q[i]} ⧺ ${b.seq[i + 1]} = ${hl(v)}`),
        f: L(`${b.seq.join(', ')} … glued together`, `${b.seq.join(', ')} … aneinandergehängt`)
      })
    };
  },
  // 53. + product of the digits (zeros skipped)
  () => {
    const q = [R(11, 49)];
    while (q.length < 6) q.push(q[q.length - 1] + digitProduct(q[q.length - 1]));
    return {
      seq: q, rule: L('Add the product of the digits (zeros are skipped)', 'Addiere das Produkt der Ziffern (Nullen zählen nicht)'),
      ex: () => ({
        steps: q.slice(1).map((v, i) => `${q[i]} + (${String(q[i]).split('').filter(c => c !== '0').join(' × ')}) = ${hl(v)}`),
        f: L('a(n+1) = a(n) + product of the digits of a(n)', 'a(n+1) = a(n) + Produkt der Ziffern von a(n)')
      })
    };
  },

  // ── Hidden sequences ──
  // 54. Differences are consecutive primes
  () => {
    const k = R(0, 3), diffs = PRIMES.slice(k, k + 5);
    const q = fromDiffs(R(1, 30), diffs);
    return {
      seq: q, rule: L(`The differences are primes: ${diffs.join(', ')}`, `Die Differenzen sind Primzahlen: ${diffs.join(', ')}`),
      ex: () => ({ steps: diffSteps(q, diffs), f: L('Differences: consecutive prime numbers', 'Differenzen: aufeinanderfolgende Primzahlen') })
    };
  },
  // 55. Differences are squares
  () => {
    const k = R(1, 4), diffs = [0, 1, 2, 3, 4].map(i => (k + i) ** 2);
    const q = fromDiffs(R(1, 20), diffs);
    return {
      seq: q, rule: L(`The differences are squares: ${diffs.join(', ')}`, `Die Differenzen sind Quadratzahlen: ${diffs.join(', ')}`),
      ex: () => ({ steps: diffSteps(q, diffs), f: L(`Differences: ${k}², ${k + 1}², ${k + 2}² …`, `Differenzen: ${k}², ${k + 1}², ${k + 2}² …`) })
    };
  },
  // 56. Differences are Fibonacci numbers
  () => {
    const k = R(0, 3), diffs = FIB.slice(k, k + 5);
    const q = fromDiffs(R(1, 25), diffs);
    return {
      seq: q, rule: L(`The differences are Fibonacci numbers: ${diffs.join(', ')}`, `Die Differenzen sind Fibonacci-Zahlen: ${diffs.join(', ')}`),
      ex: () => ({ steps: diffSteps(q, diffs), f: L('Differences: each difference = sum of the two before', 'Differenzen: jede Differenz = Summe der zwei davor') })
    };
  },
  // 57. Differences are factorials: +1, +2, +6, +24, +120
  () => {
    const diffs = [1, 2, 6, 24, 120];
    const q = fromDiffs(R(1, 20), diffs);
    return {
      seq: q, rule: L('The differences are factorials: 1!, 2!, 3!, 4!, 5!', 'Die Differenzen sind Fakultäten: 1!, 2!, 3!, 4!, 5!'),
      ex: () => ({ steps: diffSteps(q, diffs), f: L('Differences: 1, 2, 6, 24, 120 (n!)', 'Differenzen: 1, 2, 6, 24, 120 (n!)') })
    };
  },
  // 58. Tribonacci: each term = sum of the three before
  () => {
    const q = [R(1, 4), R(1, 4), R(1, 5)];
    while (q.length < 7) q.push(q[q.length - 1] + q[q.length - 2] + q[q.length - 3]);
    return {
      seq: q, rule: L('Each number is the sum of the three before it', 'Jede Zahl ist die Summe der drei davor'),
      ex: () => ({
        steps: q.slice(3).map((v, i) => `${q[i]} + ${q[i + 1]} + ${q[i + 2]} = ${hl(v)}`),
        f: 'a(n) = a(n−1) + a(n−2) + a(n−3)'
      })
    };
  },
  // 59. Three interleaved sequences: +d, ×2 and −e take turns
  () => {
    const a = R(1, 9), d = R(2, 6), b = R(1, 5), c = R(40, 60), e = R(3, 9);
    const A = [a, a + d, a + 2 * d], B = [b, 2 * b, 4 * b], C = [c, c - e, c - 2 * e];
    const q = [0, 1, 2].flatMap(i => [A[i], B[i], C[i]]);
    return {
      seq: q, rule: L(`Three sequences take turns: +${d}, ×2 and −${e}`, `Drei Folgen wechseln sich ab: +${d}, ×2 und −${e}`),
      ex: () => ({
        steps: [
          `1st, 4th, 7th: ${A.join(' → ')} (${hl(`+${d}`)})`,
          `2nd, 5th, 8th: ${B.join(' → ')} (${hl('×2')})`,
          `3rd, 6th, 9th: ${C.join(' → ')} (${hl(`−${e}`)})`,
        ],
        f: L('Split the sequence into every third number', 'Teil die Reihe in jede dritte Zahl auf')
      })
    };
  },
  // 60. Products of neighbouring primes: 2×3, 3×5, 5×7 …
  () => {
    const k = R(0, 2);
    const q = [0, 1, 2, 3, 4, 5].map(i => PRIMES[k + i] * PRIMES[k + i + 1]);
    return {
      seq: q, rule: L('Products of neighbouring primes', 'Produkte benachbarter Primzahlen'),
      ex: () => ({
        steps: q.map((v, i) => `${PRIMES[k + i]} × ${PRIMES[k + i + 1]} = ${hl(v)}`),
        f: 'a(n) = pₙ × pₙ₊₁'
      })
    };
  },
  // 61. Squares of primes, shifted
  () => {
    const off = pick([-1, 1, 2, 3]);
    const q = PRIMES.slice(0, 6).map(p => p * p + off);
    const sign = off > 0 ? `+ ${off}` : `− ${-off}`;
    return {
      seq: q, rule: L(`Squares of the primes ${sign}`, `Quadrate der Primzahlen ${sign}`),
      ex: () => ({
        steps: q.map((v, i) => `${PRIMES[i]}² ${sign} = ${hl(v)}`),
        f: `a(n) = pₙ² ${sign}`
      })
    };
  },
  // 62. Differences alternate between two growing sequences: +a, +b, +2a, +2b, +3a, +3b
  () => {
    const a = R(1, 4), b = R(6, 12);
    const diffs = [a, b, 2 * a, 2 * b, 3 * a, 3 * b];
    const q = fromDiffs(R(1, 15), diffs);
    return {
      seq: q, rule: L(`Differences alternate: +${a}, +${2 * a}, +${3 * a} and +${b}, +${2 * b}, +${3 * b}`, `Die Differenzen wechseln sich ab: +${a}, +${2 * a}, +${3 * a} und +${b}, +${2 * b}, +${3 * b}`),
      ex: () => ({ steps: diffSteps(q, diffs), f: L(`Odd steps: +${a}·n, even steps: +${b}·n`, `Ungerade Schritte: +${a}·n, gerade Schritte: +${b}·n`) })
    };
  },
  // 63. Squares, alternately plus and minus k
  () => {
    const o = R(2, 5), k = R(1, 3);
    const q = [0, 1, 2, 3, 4, 5].map(i => (o + i) ** 2 + (i % 2 === 0 ? -k : k));
    return {
      seq: q, rule: L(`Squares, alternately −${k} and +${k}`, `Quadratzahlen, abwechselnd −${k} und +${k}`),
      ex: () => ({
        steps: q.map((v, i) => `${o + i}² ${i % 2 === 0 ? '−' : '+'} ${k} = ${hl(v)}`),
        f: L(`a(n) = n² ± ${k}, sign alternates`, `a(n) = n² ± ${k}, Vorzeichen wechselt`)
      })
    };
  },
];

// ── Difficulty-filtered sequence generators ──
// Returns a subset of seqGens appropriate for the given difficulty level.
// Higher difficulty = EXCLUDES trivial patterns and uses ONLY complex ones.
//
// Trivial indices (never appear in hard/really-hard):
//   0=+d, 1=−d, 5=incr.diff, 6=primes, 21=odds(+2)
//
// Index tiers:
//   Easy    (0–8):   basic arithmetic, squares, fibonacci
//   Medium  (0–19):  + alternating, cubes, triangular, interleaved
//   Hard    (9–31):  only non-trivial — no simple +d/−d/odds, plus the gentler patterns of 47–62
//   R-Hard  (20–62): only complex multi-step, compound, exponential (excl. 21)
//   47–52 digit tricks, 53–62 hidden sequences
export function getSeqGens(difficulty = 'medium') {
  const TRIVIAL = new Set([0, 1, 5, 6, 21]); // +d, −d, incr.diff, primes, odds
  const HARD_PATTERNS = new Set([47, 50, 51, 53, 54, 55]); // digit sum, rotation, concat, prime/square/fib diffs
  switch (difficulty) {
    case 'easy':
      return seqGens.slice(0, 9);
    case 'medium':
      return seqGens.slice(0, 20);
    case 'hard':
      // Non-trivial generators from medium range upward, capped before 3-step cycles
      return seqGens.filter((_, i) => (i >= 7 && i < 33 && !TRIVIAL.has(i)) || HARD_PATTERNS.has(i));
    case 'really-hard':
      // Only complex: starts at +d/×m alternating (20), skips trivial odds (21)
      // includes all new 3/4-step cycle generators (41–43)
      return seqGens.filter((_, i) => i >= 20 && !TRIVIAL.has(i));
    case 'extreme':
      return seqGens.filter((_, i) => i >= 28 && !TRIVIAL.has(i));
    case 'grandmaster':
      return seqGens.filter((_, i) => i >= 32);
    default:
      return seqGens.slice(0, 20);
  }
}

// ── Series-type metadata ──
// Maps each generator to a type matching the seriesType selector in Training.jsx.
// Types: 'mixed' | 'fibonacci' | 'exponential' | L('primes', 'Primzahlen') | 'alternating' | 'sqrt-exp' | 'digits' | 'hidden'
const seqGensMeta = [
  { fn: seqGens[0],  type: 'mixed' },        // 0.  +d
  { fn: seqGens[1],  type: 'mixed' },        // 1.  −d
  { fn: seqGens[2],  type: 'exponential' },  // 2.  ×m
  { fn: seqGens[3],  type: 'sqrt-exp' },     // 3.  Perfect squares
  { fn: seqGens[4],  type: 'fibonacci' },    // 4.  Fibonacci-style
  { fn: seqGens[5],  type: 'mixed' },        // 5.  Increasing differences
  { fn: seqGens[6],  type: L('primes', 'Primzahlen') },       // 6.  Primes
  { fn: seqGens[7],  type: 'mixed' },        // 7.  ×2+c
  { fn: seqGens[8],  type: 'alternating' },  // 8.  Alternating +a / −b
  { fn: seqGens[9],  type: 'alternating' },  // 9.  Alternating ×m / ÷d
  { fn: seqGens[10], type: 'sqrt-exp' },     // 10. Cubes
  { fn: seqGens[11], type: 'mixed' },        // 11. Triangular numbers
  { fn: seqGens[12], type: 'alternating' },  // 12. Interleaved two +d series
  { fn: seqGens[13], type: 'mixed' },        // 13. Decreasing differences
  { fn: seqGens[14], type: 'mixed' },        // 14. ×m − c
  { fn: seqGens[15], type: 'mixed' },        // 15. Second-order diff (diff increases)
  { fn: seqGens[16], type: 'alternating' },  // 16. Alternating +a, +b
  { fn: seqGens[17], type: 'exponential' },  // 17. Powers of n
  { fn: seqGens[18], type: 'sqrt-exp' },     // 18. n² + n
  { fn: seqGens[19], type: 'alternating' },  // 19. ×2, ×3, ×4... (growing factor)
  { fn: seqGens[20], type: 'alternating' },  // 20. +d, ×m alternating
  { fn: seqGens[21], type: 'mixed' },        // 21. Odd numbers (2n−1)
  { fn: seqGens[22], type: 'fibonacci' },    // 22. Sum of all previous
  { fn: seqGens[23], type: 'alternating' },  // 23. ×2, −c alternating
  { fn: seqGens[24], type: 'alternating' },  // 24. ÷2, +c alternating
  { fn: seqGens[25], type: 'mixed' },        // 25. (+d) × 2 compound
  { fn: seqGens[26], type: 'sqrt-exp' },     // 26. n² × m
  { fn: seqGens[27], type: 'alternating' },  // 27. +add, ×mul alternating
  { fn: seqGens[28], type: 'sqrt-exp' },     // 28. n³ − n
  { fn: seqGens[29], type: 'mixed' },        // 29. Quadratic: an² + bn + c
  { fn: seqGens[30], type: 'mixed' },        // 30. Factorials
  { fn: seqGens[31], type: 'alternating' },  // 31. ×m, +increasing
  { fn: seqGens[32], type: 'mixed' },        // 32. +a, ×b, −c three-step
  { fn: seqGens[33], type: 'sqrt-exp' },     // 33. n + √n chain
  { fn: seqGens[34], type: 'fibonacci' },    // 34. Interleaved Fibonacci
  { fn: seqGens[35], type: 'exponential' },  // 35. 2ⁿ + n
  { fn: seqGens[36], type: 'sqrt-exp' },     // 36. n² − n + 1
  { fn: seqGens[37], type: 'alternating' },  // 37. ×a, +c, ÷b cycle
  { fn: seqGens[38], type: 'fibonacci' },    // 38. Product of prev two (geometric-mean-like)
  { fn: seqGens[39], type: 'mixed' },        // 39. Cumulative product
  { fn: seqGens[40], type: 'alternating' },  // 40. +a, ×b, ÷c three-step cycle
  { fn: seqGens[41], type: 'alternating' },  // 41. ×a, +b, ÷c, −d four-step cycle
  { fn: seqGens[42], type: 'alternating' },  // 42. ×2,÷3,×4,÷5,×6 increasing factors
  { fn: seqGens[43], type: 'mixed' },        // 43. ÷2,÷3,÷4,÷5,÷6 from 720
  { fn: seqGens[44], type: 'alternating' },  // 44. +1,×2,+2,×3,+3 increasing operands
  { fn: seqGens[45], type: 'alternating' },  // 45. +a,×m,÷n with growing add per cycle
  { fn: seqGens[46], type: 'alternating' },  // 46. +a₁,×b₁,+a₂,×b₂ varying pairs
  { fn: seqGens[47], type: 'digits' },       // 47. + digit sum
  { fn: seqGens[48], type: 'digits' },       // 48. Reverse and add
  { fn: seqGens[49], type: 'digits' },       // 49. Look-and-say
  { fn: seqGens[50], type: 'digits' },       // 50. Digit rotation
  { fn: seqGens[51], type: 'digits' },       // 51. Concatenated base sequence
  { fn: seqGens[52], type: 'digits' },       // 52. + digit product
  { fn: seqGens[53], type: 'hidden' },       // 53. Differences: primes
  { fn: seqGens[54], type: 'hidden' },       // 54. Differences: squares
  { fn: seqGens[55], type: 'hidden' },       // 55. Differences: Fibonacci
  { fn: seqGens[56], type: 'hidden' },       // 56. Differences: factorials
  { fn: seqGens[57], type: 'hidden' },       // 57. Tribonacci
  { fn: seqGens[58], type: 'hidden' },       // 58. Three interleaved sequences
  { fn: seqGens[59], type: 'hidden' },       // 59. Products of neighbouring primes
  { fn: seqGens[60], type: 'hidden' },       // 60. Prime squares ± k
  { fn: seqGens[61], type: 'hidden' },       // 61. Differences alternate between two sequences
  { fn: seqGens[62], type: 'hidden' },       // 62. Squares ± k alternating
];

/**
 * Returns generators filtered by series type.
 * Falls back to the full seqGens array when type is 'mixed' or unrecognised,
 * so that the difficulty filter in getSeqGens() always has something to work with.
 *
 * @param {string} type - One of 'mixed' | 'fibonacci' | 'exponential' | L('primes', 'Primzahlen') | 'alternating' | 'sqrt-exp' | 'digits' | 'hidden'
 * @returns {Function[]}
 */
export function getSeqGensByType(type) {
  if (!type || type === 'mixed') return seqGens;
  const filtered = seqGensMeta.filter(g => g.type === type).map(g => g.fn);
  // Guard: if the type yields nothing (e.g. an unknown value), return all generators
  return filtered.length > 0 ? filtered : seqGens;
}

// ── OOO generators ──
export const oooGens = [
  () => {
    const d = R(2, 7), s = R(1, 20), n = [];
    for (let i = 0; i < 5; i++) n.push(s + d * i);
    const oi = R(0, 4);
    n[oi] += R(1, 4) * (rnd() > 0.5 ? 1 : -1);
    if (n[oi] === s + d * oi) n[oi]++;
    return { nums: n, oi, rule: L(`Series +${d} — <b>${n[oi]}</b> doesn't fit`, `Reihe +${d}, <b>${n[oi]}</b> passt nicht`) };
  },
  () => {
    const n = [];
    for (let i = 0; i < 6; i++) n.push(R(1, 25) * 2);
    const oi = R(0, 5);
    n[oi] = R(1, 25) * 2 + 1;
    return { nums: n, oi, rule: L(`All even — <b>${n[oi]}</b> is odd`, `Alle gerade, nur <b>${n[oi]}</b> ist ungerade`) };
  },
  () => {
    const n = [];
    for (let i = 0; i < 6; i++) n.push(R(0, 24) * 2 + 1);
    const oi = R(0, 5);
    n[oi] = R(1, 25) * 2;
    return { nums: n, oi, rule: L(`All odd — <b>${n[oi]}</b> is even`, `Alle ungerade, nur <b>${n[oi]}</b> ist gerade`) };
  },
  () => {
    const P = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29];
    const n = shuf(P).slice(0, 5);
    const oi = R(0, 4);
    n[oi] = pick([4, 6, 8, 9, 10, 12, 14, 15]);
    return { nums: n, oi, rule: L(`Primes — <b>${n[oi]}</b> is not prime`, `Primzahlen, nur <b>${n[oi]}</b> ist keine`) };
  },
  () => {
    const b = R(3, 7), n = [];
    for (let i = 1; i <= 5; i++) n.push(b * i);
    const oi = R(0, 4);
    n[oi] += R(1, b - 1);
    return { nums: n, oi, rule: L(`Multiples of ${b} — <b>${n[oi]}</b> is not`, `Vielfache von ${b}, nur <b>${n[oi]}</b> nicht`) };
  },
];

// ── Matrix generators ──
export const matGens = [
  () => {
    const t = R(12, 30), g = [];
    for (let r = 0; r < 3; r++) {
      const a = R(1, t - 3), b = R(1, t - a - 2), c = t - a - b;
      g.push([a, b, c]);
    }
    return { g, rule: L(`Each row = <b>${t}</b>`, `Jede Zeile = <b>${t}</b>`) };
  },
  () => {
    const t = R(12, 30), g = [[], [], []];
    for (let c = 0; c < 3; c++) {
      const a = R(1, t - 3), b = R(1, t - a - 2), d = t - a - b;
      g[0][c] = a; g[1][c] = b; g[2][c] = d;
    }
    return { g, rule: L(`Each column = <b>${t}</b>`, `Jede Spalte = <b>${t}</b>`) };
  },
  () => {
    const g = [];
    for (let r = 0; r < 3; r++) {
      const s = R(1, 10), d = R(2, 6);
      g.push([s, s + d, s + 2 * d]);
    }
    return { g, rule: L('Arithmetic series per row', 'Arithmetische Reihe pro Zeile') };
  },
  () => {
    const g = [];
    for (let r = 0; r < 3; r++) {
      const a = R(2, 7), b = R(2, 7);
      g.push([a, b, a * b]);
    }
    return { g, rule: L('Row: Col1 × Col2 = Col3', 'Zeile: Sp1 × Sp2 = Sp3') };
  },
  () => {
    const g = [];
    for (let r = 0; r < 3; r++) {
      const a = R(2, 9), b = R(2, 9);
      g.push([a, b, a + b]);
    }
    return { g, rule: L('Row: Col1 + Col2 = Col3', 'Zeile: Sp1 + Sp2 = Sp3') };
  },
];

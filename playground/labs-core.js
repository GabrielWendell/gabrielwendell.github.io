/* Deterministic, dependency-free numerical kernels. All model parameters are
 * dimensionless or normalized; see labs.html for assumptions and caveats. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.ScientificLabs = factory();
})(typeof globalThis === "object" ? globalThis : this, function () {
  "use strict";
  const TAU = 2 * Math.PI;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  // Mulberry32: reproducible by integer seed; not a cryptographic RNG.
  function rng(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), s | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function ising(n, seed, ordered = false) {
    if (!Number.isInteger(n) || n < 3) throw new RangeError("n must be an integer >= 3");
    const random = rng(seed), spins = new Int8Array(n * n);
    for (let i = 0; i < spins.length; i++) spins[i] = ordered ? 1 : random() < 0.5 ? -1 : 1;
    return { n, spins, random, sweeps: 0 };
  }
  function isingDelta(state, i, h = 0) {
    const { n, spins: s } = state, x = i % n, y = (i / n) | 0;
    const q = s[y * n + (x + 1) % n] + s[y * n + (x + n - 1) % n]
      + s[((y + 1) % n) * n + x] + s[((y + n - 1) % n) * n + x];
    return 2 * s[i] * (q + h);
  }
  // One sweep = N attempted flips, with random sites sampled with replacement.
  function sweep(state, temperature, h = 0) {
    if (!(temperature > 0)) throw new RangeError("Temperature must be positive");
    const { spins, random } = state;
    let accepted = 0;
    for (let a = 0; a < spins.length; a++) {
      const i = (random() * spins.length) | 0, dE = isingDelta(state, i, h);
      if (dE <= 0 || random() < Math.exp(-dE / temperature)) { spins[i] *= -1; accepted++; }
    }
    state.sweeps++;
    return accepted / spins.length;
  }
  function spinObservables(state, h = 0) {
    const { n, spins: s } = state;
    let M = 0, E = 0;
    // Right and down neighbor bonds counted exactly once under periodic BC.
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const v = s[y * n + x];
      M += v;
      E -= v * (s[y * n + (x + 1) % n] + s[((y + 1) % n) * n + x]) + h * v;
    }
    return { m: M / s.length, energy: E / s.length };
  }

  function pointCloud(shape, seed, count = 18) {
    const random = rng(seed), points = [];
    for (let i = 0; i < count; i++) {
      if (shape === "circle") {
        const angle = TAU * i / count, radius = 0.76 + 0.10 * (random() - 0.5);
        points.push([radius * Math.cos(angle), radius * Math.sin(angle)]);
      } else if (shape === "clusters") {
        const sign = i % 2 ? 1 : -1;
        points.push([0.54 * sign + 0.44 * (random() - 0.5), 0.7 * (random() - 0.5)]);
      } else {
        points.push([1.65 * (random() - 0.5), 1.65 * (random() - 0.5)]);
      }
    }
    return points;
  }
  // Rank of the boundary-2 matrix over F_2, using each triangle as a
  // three-edge bitset. H1 dimension = dim ker d1 - rank d2.
  function vrComplex(points, epsilon) {
    const n = points.length, parents = Array.from({ length: n }, (_, i) => i);
    const edges = [], triangles = [], matrix = Array.from({ length: n }, () => Array(n).fill(-1));
    function find(i) { while (parents[i] !== i) { parents[i] = parents[parents[i]]; i = parents[i]; } return i; }
    let beta0 = n;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const dx = points[i][0] - points[j][0], dy = points[i][1] - points[j][1];
      if (Math.hypot(dx, dy) <= epsilon + 1e-12) {
        matrix[i][j] = edges.length;
        edges.push([i,j]);
        const a = find(i), b = find(j);
        if (a !== b) { parents[a] = b; beta0--; }
      }
    }
    const basis = new Map();
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      if (matrix[i][j] < 0) continue;
      for (let k = j + 1; k < n; k++) {
        if (matrix[i][k] < 0 || matrix[j][k] < 0) continue;
        triangles.push([i,j,k]);
        let col = (1n << BigInt(matrix[i][j])) ^ (1n << BigInt(matrix[i][k])) ^ (1n << BigInt(matrix[j][k]));
        while (col !== 0n) {
          const pivot = col.toString(2).length - 1;
          if (!basis.has(pivot)) { basis.set(pivot, col); break; }
          col ^= basis.get(pivot);
        }
      }
    }
    return { edges, triangles, beta0, beta1: edges.length - n + beta0 - basis.size, rankD2: basis.size };
  }
  function bettiCurve(points, maxEps = 1.8) {
    // Exact breakpoints up to maxEps, based on all pairwise edge lengths.
    const scales = [0, maxEps];
    for (let i = 0; i < points.length; i++) for (let j = i + 1; j < points.length; j++) {
      const d = Math.hypot(points[i][0] - points[j][0], points[i][1] - points[j][1]);
      if (d <= maxEps) scales.push(d);
    }
    scales.sort((a,b) => a-b);
    const out = [];
    for (const e of scales) {
      if (out.length && Math.abs(e - out[out.length-1].e) < 1e-12) continue;
      const c = vrComplex(points,e);
      out.push({ e, beta0:c.beta0, beta1:c.beta1 });
    }
    return out;
  }

  const logisticStep = (r,x) => r * x * (1-x);
  function logisticOrbit(r,x0,n = 120) {
    const data = new Float64Array(n + 1);
    data[0] = x0;
    for (let i = 1; i <= n; i++) data[i] = logisticStep(r,data[i-1]);
    return data;
  }
  function finiteLyapunov(r, x0, burn = 200, n = 500) {
    let x = x0, sum = 0;
    for (let i = 0; i < burn; i++) x = logisticStep(r,x);
    for (let i = 0; i < n; i++) {
      const d = Math.abs(r * (1-2*x));
      if (d === 0) return -Infinity;
      sum += Math.log(d);
      x = logisticStep(r,x);
    }
    return sum/n;
  }
  function bifurcation(minR = 2.5, maxR = 4, columns = 320, burn = 230, n = 50) {
    const result = [];
    for (let j=0; j < columns; j++) {
      const r = minR + (maxR-minR)*j/(columns-1);
      let x = 0.347123;
      for (let i=0;i<burn;i++) x=logisticStep(r,x);
      for (let i=0;i<n;i++) { x=logisticStep(r,x); result.push([r,x]); }
    }
    return result;
  }

  function alfven(B0, rho, frac, k, t, n = 201) {
    const vA = B0 / Math.sqrt(rho), omega = k * vA;
    const samples = [];
    for (let i=0;i<n;i++) {
      const x=TAU*i/(n-1), by=frac*B0*Math.sin(k*x - omega*t), vy=-by/Math.sqrt(rho);
      samples.push({x,by,vy});
    }
    const em = (frac*B0)**2/4;
    return {vA,omega,energyMag:em,energyKin:em, samples};
  }

  // Exact area of intersection of two disks with radii 1 and k (k <= 1).
  function overlapArea(k,d) {
    if (k <= 0 || d >= 1+k) return 0;
    if (d <= 1-k) return Math.PI*k*k;
    const a=clamp((d*d+1-k*k)/(2*d),-1,1);
    const b=clamp((d*d+k*k-1)/(2*d*k),-1,1);
    const radicand=(-d+1+k)*(d+1-k)*(d-1+k)*(d+1+k);
    return clamp(Math.acos(a)+k*k*Math.acos(b)-Math.sqrt(Math.max(0,radicand))/2,0,Math.PI*k*k);
  }
  function transit(k,b,n = 241) {
    return Array.from({length:n},(_,i)=> {
      const x=-1.6+3.2*i/(n-1), d=Math.hypot(x,b);
      return {x,flux:1-overlapArea(k,d)/Math.PI};
    });
  }
  function delayEmbedding(series, delay) {
    if (!Number.isInteger(delay) || delay<1) throw new RangeError("delay must be a positive integer");
    return Array.from({length:Math.max(0,series.length-delay)},(_,i)=>[series[i].flux,series[i+delay].flux]);
  }

  return Object.freeze({rng,ising,isingDelta,sweep,spinObservables,pointCloud,vrComplex,bettiCurve,logisticStep,logisticOrbit,finiteLyapunov,bifurcation,alfven,overlapArea,transit,delayEmbedding});
});

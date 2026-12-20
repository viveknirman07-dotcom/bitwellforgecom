/** Resolution-independent editorial artwork. Each placement owns its seed and silhouette. */
const cache = new Map<string, string>();
const TAU = Math.PI * 2;
const hash = (value: string) => Array.from(value).reduce((n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) >>> 0, 7);
const band = (distance: number, width: number) => Math.exp(-Math.pow(distance / width, 2));

// Separate geometric constructions, rather than a single recoloured wave.
function field(x: number, y: number, kind: number, phase: number): number {
  const r = Math.hypot(x, y), a = Math.atan2(y, x);
  switch (kind) {
    case 0: return band(y - .36 * Math.sin(x * 3.5 + phase), .13) * band(x, .85); // folded horizon
    case 1: return band(r - .46 - .1 * Math.cos(a * 3 + phase), .09); // three-lobed orbit
    case 2: return band(y - .65 * x * x + .23, .1) * band(x, .72); // rising arch
    case 3: return band(r - .22 - .065 * (a + Math.PI), .085) * (.7 + .3 * Math.cos(a + phase)); // spiral
    case 4: return band(Math.abs(x) + Math.abs(y * 1.25) - .66, .12); // folded diamond
    case 5: return band(y - .3 * Math.tanh(x * 5), .09) * band(x, .78); // converging flow
    case 6: return Math.max(band(Math.hypot(x + .23, y) - .34, .08), band(Math.hypot(x - .23, y) - .34, .08)); // interlocking loops
    case 7: return band(r - .45 - .16 * Math.sin(a * 2 + phase), .105); // organic lens
    case 8: return band(y - .12 * Math.sin(x * 7 + phase), .08) * band(x, .82) + .55 * band(y + .24 - .1 * Math.cos(x * 5), .055) * band(x, .62); // two information streams
    case 9: return band(Math.pow(Math.abs(x), 4) + Math.pow(Math.abs(y * 1.2), 4) - .12, .075); // rounded enclosure
    case 10: return band(y - .25 * Math.cos(x * 4 + phase), .075) * band(x + .15, .6) + .65 * band(x - .25, .065) * band(y, .55); // intersecting axes
    case 11: return band(r - .46, .09) * Math.pow(.5 + .5 * Math.cos(a - phase), .7); // open crescent
    case 12: return band(y - .42 * Math.sin(x * 2.5), .075) * band(x, .8) + band(y + .42 * Math.sin(x * 2.5), .075) * band(x, .8); // braided crossing
    case 13: return band(Math.abs(y) - .4 + .42 * x * x, .08) * band(x, .77); // opposing bowls
    case 14: return band(r - .4 - .13 * Math.cos(a * 5 + phase), .07); // five-part rosette
    case 15: return band(y - .4 * Math.sin(x * 2 + phase), .1) * band(x, .7) * (.6 + .4 * Math.cos(x * 5)); // tapered sail
    case 16: return band(Math.hypot(x * .8, y * 1.6) - .5, .08) + .55 * band(Math.hypot(x * 1.7, y * .8) - .44, .06); // orthogonal ellipses
    case 17: return band(y - .28 * Math.sin(x * 5 + phase), .06) * band(x, .76) + .65 * band(y + .28 * Math.cos(x * 4), .055) * band(x + .12, .6); // asymmetric branches
    case 18: return band(r - .54 + .2 * Math.cos(a + phase), .075) * band(y + .1, .6); // eccentric envelope
    default: return band(y - .36 * Math.abs(x) + .2, .1) * band(x, .72); // directional chevron
  }
}

export function halftoneArtwork(key: string, aspect = 1.5): string {
  const cacheKey = `${key}:${aspect}`;
  const existing = cache.get(cacheKey);
  if (existing) return existing;
  const seed = hash(key);
  const phase = (seed % 628) / 100;
  const kind = seed % 20;
  const navy = key.includes("opening") || seed % 7 === 0;
  const paper = navy ? "#020E45" : seed % 3 === 0 ? "#F7F5F0" : "#FFFFFF";
  const ink = navy ? "#F7F5F0" : "#020E45";
  const width = 1200, height = Math.round(width / aspect), step = 10;
  const dots: string[] = [];
  const angle = ((seed % 47) - 23) * Math.PI / 180;
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const scaleX = .84 + (seed % 19) / 100;
  const scaleY = .82 + (seed % 23) / 100;
  for (let py = step / 2; py < height; py += step) {
    for (let px = step / 2; px < width; px += step) {
      const u = (px - width / 2) / (Math.min(width, height) * .66);
      const v = (py - height / 2) / (Math.min(width, height) * .66);
      // A placement-specific continuous deformation changes the silhouette, not just its colour.
      const x = (u * cos - v * sin) / scaleX;
      const y = (u * sin + v * cos) / scaleY + .05 * Math.sin(x * (2 + seed % 4) + phase);
      const density = Math.min(1, field(x, y, kind, phase)) * band(Math.max(0, Math.hypot(u, v) - .72), .27);
      const radius = 4.25 * Math.pow(density, .85);
      if (radius > .28) dots.push(`<circle cx="${px}" cy="${py}" r="${radius.toFixed(2)}"/>`);
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="100%" height="100%" fill="${paper}"/><g fill="${ink}">${dots.join("")}</g></svg>`;
  const result = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  cache.set(cacheKey, result);
  return result;
}

export const halftoneDescription = "Distinct generative halftone geometry, formed from crisp circular dots on a clean editorial background";
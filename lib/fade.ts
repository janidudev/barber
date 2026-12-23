// Geometry for the fade guide: a side profile whose hair is drawn as strokes.
// Pure and deterministic, so the server and browser draw the same picture.
export const fades = [
  {
    slug: "taper",
    name: "Taper",
    text: "Only the sideburns and neckline are taken down. The sides keep their length, so it is the quietest option.",
  },
  {
    slug: "low-fade",
    name: "Low fade",
    text: "The blend starts just above the ear and drops behind it. Clean edges, with most of the side left darker.",
  },
  {
    slug: "mid-fade",
    name: "Mid fade",
    text: "The blend starts around the temple. An even balance between short sides and the length on top.",
  },
  {
    slug: "high-fade",
    name: "High fade",
    text: "The blend starts well above the temple. The strongest contrast between the sides and the top.",
  },
] as const;

/** Clipper guards, skin to longest, as shown beside the profile. */
export const guards = ["0", "0.5", "1", "2", "3", "4"] as const;

// For each stop: where skin ends and where full length begins (y, before drop).
const zones: [skin: number, full: number][] = [
  [402, 338],
  [352, 246],
  [300, 176],
  [238, 124],
];
export function zone(level: number) {
  const i = Math.min(Math.floor(level), zones.length - 2);
  const k = level - i;
  const mix = (n: 0 | 1) => zones[i][n] + (zones[i + 1][n] - zones[i][n]) * k;
  return { skin: mix(0), full: mix(1) };
}

const noise = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};

type Root = { x: number; y: number; r: number; q: number };
const roots: Root[] = [];
for (let row = 0, n = 0; row < 44; row++)
  for (let col = 0; col < 43; col++, n++) {
    const x = 140 + col * 9.8 + (row % 2) * 4.9 + noise(n) * 4;
    const y = 34 + row * 9.4 + noise(n + 900) * 4;
    // Roots stay on the scalp. Strokes may overhang it, so the top looks cut.
    const scalp = ((x - 352) / 200) ** 2 + ((y - 226) / 178) ** 2;
    if (y < 226 && scalp > 1) continue;
    roots.push({ x, y, r: noise(n + 1800), q: noise(n + 2700) });
  }

/** One path per stroke weight, thinnest first. */
export function strokes(level: number) {
  const { skin, full } = zone(level);
  const paths = ["", "", "", "", "", ""];
  for (const { x, y, r, q } of roots) {
    // The line drops behind the ear, following the head.
    const at = y - Math.max(0, x - 350) * 0.28;
    const g = Math.min(1, Math.max(0, (skin - at) / (skin - full)));
    if (g <= 0.02) continue;
    // Hair falls down and back on the sides and sweeps forward on top.
    const top = Math.min(1, Math.max(0, (190 - y) / 130));
    const angle = 1.15 - (x - 340) * 0.0014 + top * 1.45 + (r - 0.5) * 0.5;
    const length = 3 + g * g * (13 + top * 26) * (0.75 + q * 0.5);
    const dx = Math.cos(angle) * length;
    const dy = Math.sin(angle) * length;
    paths[Math.min(5, Math.floor(g * 6))] +=
      `M${x.toFixed(1)} ${y.toFixed(1)}q${(dx * 0.35).toFixed(1)} ${(dy * 0.75).toFixed(1)} ${dx.toFixed(1)} ${dy.toFixed(1)}`;
  }
  return paths;
}

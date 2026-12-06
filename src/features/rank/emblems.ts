import type { EmblemColor } from '@/ui/theme';

/**
 * The ten rank emblems as data, in a 120 by 120 box. Each emblem is a list of
 * layers drawn back to front. A layer may move, and only by transform or
 * opacity: it spins, pulses, twinkles, rises or falls.
 */
export type Shape =
  | {
      kind: 'path';
      d: string;
      fill?: EmblemColor;
      stroke?: EmblemColor;
      width?: number;
      dash?: string;
      opacity?: number;
    }
  | {
      kind: 'circle';
      cx: number;
      cy: number;
      r: number;
      fill?: EmblemColor;
      stroke?: EmblemColor;
      width?: number;
      dash?: string;
      opacity?: number;
    };

export type Effect = 'none' | 'spin' | 'spinBack' | 'pulse' | 'twinkle' | 'rise' | 'fall';

export type Layer = {
  effect: Effect;
  /** One full turn, one rise, or one pulse out and back. */
  seconds?: number;
  /** Seconds before the first cycle, so particles do not move together. */
  delay?: number;
  /** How far a rising or falling layer travels, in box units. */
  travel?: number;
  shapes: Shape[];
};

type Paint = Partial<Omit<Extract<Shape, { kind: 'path' }>, 'kind' | 'd'>>;

const path = (d: string, paint: Paint): Shape => ({ kind: 'path', d, ...paint });
const circle = (cx: number, cy: number, r: number, paint: Paint): Shape => ({
  kind: 'circle',
  cx,
  cy,
  r,
  ...paint,
});
const still = (...shapes: Shape[]): Layer => ({ effect: 'none', shapes });
const moving = (effect: Effect, seconds: number, shapes: Shape[], extra: Partial<Layer> = {}): Layer => ({
  effect,
  seconds,
  shapes,
  ...extra,
});

const round = (value: number): number => Math.round(value * 10) / 10;

/** A star centered on (cx, cy). */
function star(cx: number, cy: number, outer: number, inner: number): string {
  const points = Array.from({ length: 10 }, (_, index) => {
    const radius = index % 2 === 0 ? outer : inner;
    const angle = (-90 + index * 36) * (Math.PI / 180);
    return `${round(cx + radius * Math.cos(angle))} ${round(cy + radius * Math.sin(angle))}`;
  });
  return `M${points.join(' L')} Z`;
}

/** Flips a path left to right across the box. Only absolute commands with x y pairs. */
const mirror = (d: string): string =>
  d.replace(/(-?\d+\.?\d*)[ ,](-?\d+\.?\d*)/g, (_, x: string, y: string) => `${120 - Number(x)} ${y}`);

const HEX = 'M60 14 L104 39 L104 89 L60 114 L16 89 L16 39 Z';
const HEX_NARROW = 'M60 20 L92 38 L92 82 L60 100 L28 82 L28 38 Z';
const SHIELD =
  'M60 12 L98 24 L98 60 C98 84 80 102 60 114 C40 102 22 84 22 60 L22 24 Z';
const SHIELD_SMALL =
  'M60 18 L88 28 L88 62 C88 82 74 94 60 102 C46 94 32 82 32 62 L32 28 Z';
const CREST =
  'M60 24 L96 34 L96 68 C96 88 80 102 60 112 C40 102 24 88 24 68 L24 34 Z';
const CREST_INNER =
  'M60 36 L84 43 L84 68 C84 82 72 92 60 100 C48 92 36 82 36 68 L36 43 Z';

const chevron = (tip: number, halfWidth: number, drop: number): string =>
  `M${60 - halfWidth} ${tip + drop} L60 ${tip} L${60 + halfWidth} ${tip + drop}`;

const DIAMOND = 'M60 0 L71 11 L60 22 L49 11 Z';
const DIAMOND_SMALL = 'M60 2 L68 11 L60 20 L52 11 Z';

// The left wings. The right wing is the mirror image.
const WING = 'M30 62 C20 62 10 54 4 42 C12 46 18 46 24 44 C14 38 8 30 6 18 C16 26 24 30 32 32 Z';
const WING_LARGE =
  'M34 76 C20 76 8 66 2 50 C10 54 16 54 22 52 C12 46 6 36 4 22 C12 30 20 34 28 36 C18 28 14 18 16 6 C24 18 30 26 36 30 Z';

const ring = (radius: number, color: EmblemColor, dash: string, width = 2): Shape =>
  circle(60, 60, radius, { stroke: color, width, dash });

function crown(base: number, tall: boolean): string {
  return tall
    ? `M34 ${base} L36 12 L47 28 L53 4 L60 24 L67 4 L73 28 L84 12 L86 ${base} Z`
    : `M38 ${base} L42 14 L51 28 L60 6 L69 28 L78 14 L82 ${base} Z`;
}

function crest(accent: EmblemColor): Shape[] {
  return [
    path(CREST, { fill: 'navy', stroke: 'ice', width: 3 }),
    path(CREST_INNER, { stroke: accent === 'crimson' ? 'crimson' : 'ice', width: 1.5, opacity: 0.4 }),
  ];
}

function particles(color: EmblemColor, seconds: number, effect: 'rise' | 'fall'): Layer[] {
  const rising: [number, number, number][] = [
    [44, 98, 0],
    [56, 104, 0.9],
    [68, 96, 1.7],
    [80, 102, 0.4],
    [62, 108, 2.3],
  ];
  const falling: [number, number, number][] = [
    [40, 100, 0],
    [54, 108, 0.7],
    [66, 110, 1.4],
    [80, 100, 0.3],
  ];
  return (effect === 'rise' ? rising : falling).map(([x, y, delay], index) =>
    moving(effect, seconds, [circle(x, y, index % 2 === 0 ? 2.6 : 2, { fill: color })], {
      delay,
      travel: effect === 'rise' ? 30 : 14,
    }),
  );
}

const veins = (seconds: number): Layer =>
  moving('pulse', seconds, [
    path('M50 66 L38 58 L32 46', { stroke: 'crimson', width: 2.5 }),
    path('M70 66 L82 58 L88 46', { stroke: 'crimson', width: 2.5 }),
    path('M60 80 L60 94 L52 102', { stroke: 'crimson', width: 2.5 }),
    path('M60 80 L66 92 L72 98', { stroke: 'crimson', width: 2.5 }),
    path('M44 74 L34 80', { stroke: 'crimson', width: 2.5 }),
    path('M76 74 L86 80', { stroke: 'crimson', width: 2.5 }),
  ]);

const gem = (color: EmblemColor, edge: EmblemColor, seconds: number): Layer =>
  moving('pulse', seconds, [path('M60 52 L70 66 L60 80 L50 66 Z', { fill: color, stroke: edge, width: 2 })]);

/** The layers of one emblem. `rank` is 0 for Warrior up to 9 for Mythical Immortal. */
export function emblemLayers(rank: number): Layer[] {
  switch (rank) {
    case 0:
      return [
        still(
          path(HEX, { fill: 'glass', stroke: 'white', width: 4 }),
          path(chevron(54, 24, 22), { stroke: 'white', width: 8 }),
        ),
      ];
    case 1:
      return [
        still(
          path(HEX, { fill: 'glass', stroke: 'white', width: 4 }),
          path(chevron(48, 22, 18), { stroke: 'white', width: 7 }),
          path(chevron(70, 22, 18), { stroke: 'white', width: 7 }),
          path(DIAMOND, { fill: 'white' }),
        ),
      ];
    case 2:
      return [
        moving('spin', 40, [ring(57, 'light', '1 9')]),
        still(
          path(HEX, { fill: 'glass', stroke: 'white', width: 4 }),
          path(chevron(42, 20, 16), { stroke: 'white', width: 6 }),
          path(chevron(59, 20, 16), { stroke: 'white', width: 6 }),
          path(chevron(76, 20, 16), { stroke: 'white', width: 6 }),
        ),
      ];
    case 3:
      return [
        moving('spin', 40, [ring(57, 'light', '1 9')]),
        still(
          path(WING, { fill: 'ice' }),
          path(mirror(WING), { fill: 'ice' }),
          path(HEX_NARROW, { fill: 'navy', stroke: 'white', width: 4 }),
          path(chevron(46, 14, 12), { stroke: 'white', width: 5 }),
          path(chevron(60, 14, 12), { stroke: 'white', width: 5 }),
          path(chevron(74, 14, 12), { stroke: 'white', width: 5 }),
        ),
        moving('twinkle', 2.4, [path(DIAMOND_SMALL, { fill: 'white' })]),
      ];
    case 4:
      return [
        moving('spin', 24, [ring(57, 'light', '2 8')]),
        still(
          path(SHIELD, { fill: 'navy', stroke: 'white', width: 4 }),
          path(star(60, 58, 22, 9), { fill: 'white' }),
        ),
        moving('pulse', 2.6, [circle(60, 58, 34, { stroke: 'light', width: 2 })]),
      ];
    case 5:
      return [
        moving('spin', 28, [ring(58, 'light', '2 8')]),
        moving('spinBack', 20, [ring(49, 'ice', '5 6', 1.5)]),
        still(
          path(WING_LARGE, { fill: 'ice' }),
          path(mirror(WING_LARGE), { fill: 'ice' }),
          path(SHIELD_SMALL, { fill: 'navy', stroke: 'white', width: 3 }),
          path('M44 60 L46 42 L53 51 L60 38 L67 51 L74 42 L76 60 Z', { fill: 'ice' }),
          path('M44 67 L76 67', { stroke: 'ice', width: 4 }),
        ),
        moving('twinkle', 2.2, [path(star(60, 84, 8, 3.4), { fill: 'white' })]),
      ];
    case 6:
      return [
        still(...crest('ice'), path(crown(38, false), { fill: 'ice', stroke: 'white', width: 1.5 })),
        gem('light', 'white', 2.4),
        ...particles('white', 3.4, 'rise'),
      ];
    case 7:
      return [
        still(...crest('crimson'), path(crown(38, false), { fill: 'ice', stroke: 'white', width: 1.5 })),
        veins(2.4),
        gem('crimson', 'ember', 2.4),
      ];
    case 8:
      return [
        moving('spin', 22, [ring(58, 'crimson', '3 7', 2.5)]),
        still(...crest('crimson'), path(crown(38, false), { fill: 'ice', stroke: 'white', width: 1.5 })),
        veins(1.4),
        gem('crimson', 'ember', 1.4),
        ...particles('ember', 2.6, 'rise'),
      ];
    default:
      return [
        moving('spin', 22, [ring(58, 'crimson', '3 7', 2.5)]),
        moving('spinBack', 30, [ring(49, 'ice', '1 6', 2)]),
        still(
          path(WING_LARGE, { fill: 'navy', stroke: 'crimson', width: 2.5 }),
          path(mirror(WING_LARGE), { fill: 'navy', stroke: 'crimson', width: 2.5 }),
          ...crest('crimson'),
          path(crown(40, true), { fill: 'ice', stroke: 'white', width: 1.5 }),
        ),
        veins(1.4),
        gem('crimson', 'ember', 1.4),
        ...particles('ember', 2.6, 'rise'),
        ...particles('crimson', 2.2, 'fall'),
      ];
  }
}

import type { SpecFill, SpecGeometry, SpecLinearGradient, SpecStroke } from '../../page-effects'
import type { SpecShape } from '../../page-spec'

export type Area = readonly [x: number, y: number, width: number, height: number]
export type Inks = readonly [
  field: string,
  ink: string,
  muted: string,
  accent: string,
  panel: string,
  second: string,
  third: string,
  fourth: string,
]

export function shape(
  [x, y, w, h]: Area,
  fill?: SpecFill,
  options: Omit<Partial<SpecShape>, 'type' | 'x' | 'y' | 'w' | 'h' | 'fill'> = {},
): SpecShape {
  return { type: 'shape', shape: 'rect', x, y, w, h, ...(fill ? { fill } : {}), ...options }
}

export function sub([x, y, w, h]: Area, a: number, b: number, c: number, d: number): Area {
  return [x + (w * a) / 100, y + (h * b) / 100, (w * c) / 100, (h * d) / 100]
}

export function linear(angleDeg: number, ...colors: string[]): SpecLinearGradient {
  return {
    kind: 'linear',
    angleDeg,
    stops: colors.map((color, i) => ({ offset: i / (colors.length - 1), color })),
  }
}

function radial(...colors: string[]): SpecFill {
  return {
    kind: 'path',
    path: 'circle',
    stops: colors.map((color, i) => ({ offset: i / (colors.length - 1), color })),
  }
}

function path(
  area: Area,
  commands: SpecGeometry['commands'],
  fill?: SpecFill,
  stroke?: SpecStroke,
): SpecShape {
  return shape(area, fill, {
    geometry: { width: 100, height: 100, commands },
    ...(stroke ? { stroke } : {}),
  })
}

const move = (x: number, y: number) => ({ op: 'M' as const, points: [x, y] })
const line = (x: number, y: number) => ({ op: 'L' as const, points: [x, y] })
const curve = (...points: number[]) => ({ op: 'C' as const, points })
const close = { op: 'Z' as const, points: [] }

export type Motif = (a: Area, inks: Inks) => SpecShape[]

export const precision: Motif = (a, [, , m, c, p]) => [
  shape(sub(a, 0, 65, 100, 22), p),
  ...[0, 21, 42, 63, 84].map((i) => shape(sub(a, i, 28, 2, 59), m)),
  shape(sub(a, 42, 12, 19, 75), c),
  shape(sub(a, 0, 89, 100, 2), m),
  shape(sub(a, 0, 95, 60, 2), m),
]

export const luminous: Motif = (a, [, , , c, p, s]) => [
  shape(sub(a, 3, 2, 94, 96), radial(c + '70', s + '20', s + '00'), { shape: 'ellipse' }),
  shape(sub(a, 10, 9, 80, 82), p, {
    shape: 'ellipse',
    stroke: { color: c, widthPt: 2 },
  }),
  shape(sub(a, 0, 81, 100, 1.5), c + '99'),
]

export const sunline: Motif = (a, [, , m, c, p]) => [
  shape(sub(a, 36, 9, 55, 72), c, { shape: 'ellipse' }),
  shape(sub(a, 26, 3, 70, 86), undefined, { shape: 'ellipse', stroke: { color: m, widthPt: 1 } }),
  shape(sub(a, 19, 0, 81, 95), undefined, { shape: 'ellipse', stroke: { color: m, widthPt: 0.5 } }),
  shape(sub(a, 4, 76, 47, 15), p),
  shape(sub(a, 4, 94, 80, 2), m),
]

export const poster: Motif = (a, [, k, , c, p, s, t]) => [
  shape(sub(a, 24, 20, 64, 57), k),
  shape(sub(a, 18, 12, 64, 57), c, { stroke: { color: k, widthPt: 4 } }),
  shape(sub(a, 29, 24, 56, 12), k),
  shape(sub(a, 39, 43, 56, 12), k),
  shape(sub(a, 45, 37, 48, 9), s),
  shape(sub(a, 56, 65, 38, 22), t, { stroke: { color: k, widthPt: 3 } }),
  shape(sub(a, 2, 73, 24, 18), p, { stroke: { color: k, widthPt: 3 } }),
]

export const glass: Motif = (a, [, , , c, p, s, t, q]) => [
  shape(sub(a, 0, 3, 73, 74), radial(c + 'E0', c + '50', c + '00'), { shape: 'ellipse' }),
  shape(sub(a, 32, 24, 68, 76), radial(t + 'D0', s + '50', s + '00'), { shape: 'ellipse' }),
  shape(sub(a, 5, 17, 75, 62), linear(120, q + 'B0', p + '20'), {
    shape: 'roundRect',
    stroke: { color: q, widthPt: 1.5, gradient: linear(64, q, s + '30', q + 'C0') },
  }),
  shape(sub(a, 35, 35, 62, 58), linear(144, q + 'B0', s + '30'), {
    shape: 'ellipse',
    stroke: { color: q, widthPt: 1.2, gradient: linear(55, q, c + '30', q) },
  }),
]

export const policy: Motif = (a, [, k, , c, p, s]) => [
  shape(sub(a, 0, 0, 100, 13), k),
  ...Array.from({ length: 12 }, (_, i) =>
    shape(
      sub(a, (i % 4) * 25 + 1, Math.floor(i / 4) * 25 + 19, 22, 20),
      i === 1 || i === 6 || i === 11 ? c : p,
    ),
  ),
  shape(sub(a, 1, 95, 100 - 1, 1.5), s),
]

export const trace: Motif = (a, [, , m, c, p, s]) => [
  shape(sub(a, 0, 12, 100, 76), p),
  ...[25, 49, 73].map((i) => shape(sub(a, 0, i, 100, 1), m)),
  ...[23, 48, 73].map((i) => shape(sub(a, i, 12, 1, 76), m)),
  {
    ...path(a, [move(4, 69), line(28, 69), line(38, 47), line(60, 47)], undefined, {
      color: c,
      widthPt: 3,
    }),
    effects: { glow: { color: c + '80', radiusPx: 7 } },
  },
  path(a, [move(60, 47), line(72, 30), line(94, 30)], undefined, { color: s, widthPt: 3 }),
  shape(sub(a, 91, 26, 8, 8), s, { shape: 'ellipse' }),
]

export const notebook: Motif = (a, [, , m, c, p, s]) => [
  shape(sub(a, 5, 4, 91, 91), p),
  ...Array.from({ length: 20 }, (_, i) =>
    shape(sub(a, (i % 5) * 18 + 12, Math.floor(i / 5) * 21 + 12, 1.5, 1.5), m, {
      shape: 'ellipse',
    }),
  ),
  { ...shape(sub(a, 22, 58, 57, 13), s + 'AA'), rotationDeg: -6 },
  path(
    a,
    [
      move(11, 58),
      curve(18, 20, 63, 10, 86, 28),
      curve(100, 43, 81, 75, 52, 80),
      curve(25, 88, 8, 64, 18, 49),
      curve(32, 27, 68, 20, 88, 34),
    ],
    undefined,
    { color: c, widthPt: 4 },
  ),
]

export const unitTiles: Motif = (a, [, , m, c, p, s, t]) => [
  ...Array.from({ length: 20 }, (_, i) =>
    shape(
      sub(a, (i % 5) * 20 + 2, Math.floor(i / 5) * 23 + 6, 15, 17),
      i < 8 ? c : i < 14 ? s : i < 18 ? t : p,
      { stroke: { color: m, widthPt: 0.5 } },
    ),
  ),
  shape(sub(a, 82, 75, 15, 17), {
    kind: 'pattern',
    preset: 'ltUpDiag',
    foreground: c,
    background: p,
  }),
]

export const limit: Motif = (a, [, k, m, , p]) => [
  shape(sub(a, 0, 27, 100, 43), p),
  path(
    sub(a, 3, 23, 94, 53),
    [
      move(2, 96),
      line(28, 3),
      move(16, 96),
      line(42, 3),
      move(30, 96),
      line(56, 3),
      move(44, 96),
      line(70, 3),
      move(58, 96),
      line(84, 3),
      move(72, 96),
      line(98, 3),
    ],
    undefined,
    { color: m, widthPt: 1 },
  ),
  shape(sub(a, 0, 50, 100, 3), k),
  shape(sub(a, 0, 83, 100, 1.2), undefined, {
    shape: 'line',
    stroke: { color: m, widthPt: 1, dash: 'dash' },
  }),
]

export const squiggle: Motif = (a, [, k, , c, , s, t, q]) => [
  shape(sub(a, 12, 18, 46, 46), t, {
    shape: 'ellipse',
    effects: { outerShadow: { color: k, blurPx: 0, distancePx: 7, angleDeg: 45 } },
  }),
  shape(sub(a, 62, 10, 29, 24), s, { shape: 'triangle', rotationDeg: 14 }),
  shape(sub(a, 51, 57, 26, 29), q, { shape: 'diamond', rotationDeg: -12 }),
  path(a, [move(4, 75), curve(17, 43, 41, 89, 55, 64), curve(66, 41, 79, 89, 94, 50)], undefined, {
    color: c,
    widthPt: 12,
  }),
]

export const margins: Motif = (a, [, k, m, c, p]) => [
  shape(sub(a, 0, 0, 100, 99), p),
  shape(sub(a, 18, 6, 1.5, 88), m),
  ...[16, 35, 54, 73].flatMap((y, i) => [
    shape(sub(a, 4, y, 7, 2), m),
    shape(sub(a, 25, y - 4, 10, 10), undefined, { stroke: { color: k, widthPt: 1 } }),
    shape(sub(a, 41, y, 45 - (i % 3) * 8, 1.5), m),
  ]),
  shape(sub(a, 52, 83, 13, 4), c),
]

export const botanical: Motif = (a, [, k, , c, , s, t, q]) => [
  path(
    a,
    [
      move(25, 93),
      curve(22, 65, 35, 28, 79, 11),
      curve(95, 25, 80, 68, 52, 86),
      curve(41, 95, 30, 94, 25, 93),
      close,
    ],
    linear(75, s, q),
  ),
  path(
    sub(a, 4, 5, 65, 72),
    [
      move(15, 86),
      curve(9, 46, 28, 13, 83, 14),
      curve(95, 38, 83, 68, 41, 84),
      curve(29, 88, 21, 89, 15, 86),
      close,
    ],
    c + '91',
  ),
  path(
    a,
    [
      move(12, 96),
      curve(51, 62, 42, 49, 84, 17),
      move(49, 58),
      line(36, 32),
      move(61, 43),
      line(85, 39),
    ],
    undefined,
    { color: k, widthPt: 2 },
  ),
  shape(sub(a, 74, 74, 20, 17), t, { shape: 'ellipse' }),
]

export const spectrum: Motif = (a, [, , , c, p, s, t, q]) => [
  path(
    a,
    [
      move(2, 90),
      curve(22, 95, 29, 54, 52, 48),
      curve(70, 43, 82, 63, 98, 8),
      line(94, 38),
      curve(87, 81, 70, 65, 53, 75),
      curve(35, 87, 13, 97, 2, 98),
      close,
    ],
    linear(28, c, s, t, q),
  ),
  path(a, [move(4, 84), curve(36, 83, 25, 33, 57, 32), curve(80, 32, 87, 47, 96, 20)], undefined, {
    color: q + '80',
    widthPt: 1.2,
  }),
  shape(sub(a, 16, 23, 9, 9), p, { shape: 'ellipse', stroke: { color: t, widthPt: 1.5 } }),
  shape(sub(a, 65, 15, 6, 6), q, { shape: 'ellipse' }),
]

export const newsprint: Motif = (a, [, k, m, c, p]) => [
  shape(sub(a, 0, 3, 100, 3), k),
  shape(sub(a, 0, 10, 100, 1), k),
  shape(sub(a, 0, 16, 32, 64), p),
  ...Array.from({ length: 9 }, (_, i) =>
    shape(sub(a, 4 + (i % 3) * 8, 21 + Math.floor(i / 3) * 10, 3.2, 3.2), m, { shape: 'ellipse' }),
  ),
  ...[37, 59, 81].flatMap((x) => [
    shape(sub(a, x, 16, 1, 68), m),
    ...[28, 48, 68].map((y, i) => shape(sub(a, x + 3, y, 13 - (i % 3) * 3, 1.2), k)),
  ]),
  shape(sub(a, 0, 88, 100, 2.5), c),
  shape(sub(a, 0, 95, 100, 1), k),
]

export const wayfinding: Motif = (a, [, k, m, c, , s]) => [
  ...[19, 40, 61, 82].map((i) => shape(sub(a, i, 7, 1, 87), m + '55')),
  ...[19, 40, 61, 82].map((i) => shape(sub(a, 6, i, 88, 1), m + '55')),
  path(
    a,
    [
      move(9, 78),
      line(9, 61),
      line(54, 61),
      line(54, 32),
      line(37, 32),
      line(66, 4),
      line(96, 32),
      line(77, 32),
      line(77, 78),
      close,
    ],
    c,
  ),
  shape(sub(a, 5, 2, 18, 15), k),
  shape(sub(a, 76, 77, 17, 17), s, { shape: 'ellipse' }),
]

export const primaryShapes: Motif = (a, [, k, m, c, p, s, t]) => [
  shape(sub(a, 3, 5, 91, 89), p, { stroke: { color: m, widthPt: 0.5 } }),
  shape(sub(a, 48, 7, 1, 84), m),
  shape(sub(a, 4, 53, 87, 1), m),
  shape(sub(a, 8, 15, 45, 48), t, { shape: 'ellipse' }),
  shape(sub(a, 52, 10, 44, 49), s, { shape: 'triangle', rotationDeg: 7 }),
  shape(sub(a, 51, 55, 35, 37), c),
  shape(sub(a, 7, 78, 28, 4), k),
]

export const contours: Motif = (a, [, , , c, p, s, t, q]) => [
  path(
    a,
    [
      move(43, 6),
      curve(65, 2, 87, 15, 91, 29),
      curve(96, 44, 82, 47, 90, 66),
      curve(96, 83, 73, 94, 53, 93),
      curve(34, 94, 11, 82, 16, 67),
      curve(25, 50, 3, 41, 12, 27),
      curve(19, 16, 31, 9, 43, 6),
      close,
    ],
    c,
  ),
  path(
    sub(a, 36, 26, 60, 68),
    [
      move(19, 14),
      curve(53, 8, 84, 11, 91, 31),
      line(89, 76),
      curve(73, 94, 52, 88, 27, 84),
      curve(9, 72, 4, 33, 19, 14),
      close,
    ],
    s,
  ),
  shape(sub(a, 9, 13, 19, 19), t, { shape: 'ellipse' }),
  shape(sub(a, 33, 39, 28, 10), p, { shape: 'roundRect' }),
  shape(sub(a, 69, 74, 25, 12), q, { shape: 'roundRect' }),
]

export const windowlight: Motif = (a, [, , m, c, , s, t, q]) => [
  shape(sub(a, 4, 7, 91, 88), q),
  path(
    a,
    [move(37, 7), line(65, 7), line(39, 94), line(8, 94), close],
    linear(30, t + 'A0', t + '00'),
  ),
  path(
    a,
    [move(72, 7), line(93, 7), line(71, 94), line(47, 94), close],
    linear(23, c + '90', s + '00'),
  ),
  shape(sub(a, 13, 18, 71, 1.5), c),
  shape(sub(a, 13, 83, 71, 1.5), m),
]

export const clock: Motif = (a, [, k, , c, p, s, t, q]) => [
  shape(sub(a, 6, 6, 89, 89), p, { shape: 'ellipse', stroke: { color: c, widthPt: 2 } }),
  ...Array.from({ length: 12 }, (_, i) => {
    const theta = (i * Math.PI) / 6
    return shape(
      sub(a, 48 + Math.sin(theta) * 34, 48 - Math.cos(theta) * 34, 4, 6),
      [c, s, t, q][Math.floor(i / 3)]!,
      { rotationDeg: i * 30 },
    )
  }),
  shape(sub(a, 49, 22, 1.5, 30), undefined, { shape: 'line', stroke: { color: k, widthPt: 3 } }),
  shape(sub(a, 50, 52, 23, 16), undefined, { shape: 'line', stroke: { color: k, widthPt: 3 } }),
  shape(sub(a, 43, 45, 13, 13), s, { shape: 'ellipse' }),
]

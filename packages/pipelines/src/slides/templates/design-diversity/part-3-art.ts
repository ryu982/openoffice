import type { SpecShape } from '../../page-spec'
import type {
  SpecFill,
  SpecGeometry,
  SpecLinearGradient,
  SpecPathGradient,
} from '../../page-effects'

export interface Box {
  x: number
  y: number
  w: number
  h: number
}

export type Colors = readonly [
  paper: string,
  ink: string,
  surface: string,
  accent: string,
  second: string,
  third: string,
]

export const rect = (x: number, y: number, w: number, h: number, fill: SpecFill): SpecShape => ({
  type: 'shape',
  shape: 'rect',
  x,
  y,
  w,
  h,
  fill,
})

export const ellipse = (x: number, y: number, w: number, h: number, fill: SpecFill): SpecShape => ({
  ...rect(x, y, w, h, fill),
  shape: 'ellipse',
})

export function outline(
  shape: string,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  widthPt = 1,
): SpecShape {
  return { type: 'shape', shape, x, y, w, h, stroke: { color, widthPt } }
}

export function blend(colors: readonly string[], angleDeg = 0): SpecLinearGradient {
  return {
    kind: 'linear',
    angleDeg,
    stops: colors.map((color, index) => ({ offset: index / (colors.length - 1), color })),
  }
}

export function lens(center: string, edge: string): SpecPathGradient {
  return {
    kind: 'path',
    path: 'circle',
    stops: [
      { offset: 0, color: center },
      { offset: 1, color: edge },
    ],
  }
}

type Command = [op: SpecGeometry['commands'][number]['op'], ...points: number[]]

function path(
  box: Box,
  commands: Command[],
  fill?: SpecFill,
  stroke?: SpecShape['stroke'],
): SpecShape {
  return {
    type: 'shape',
    shape: 'rect',
    ...box,
    geometry: {
      width: 1000,
      height: 1000,
      commands: commands.map(([op, ...points]) => ({ op, points })),
    },
    ...(fill ? { fill } : {}),
    ...(stroke ? { stroke } : {}),
  }
}

function motifFrame(frame: Box) {
  const box = (x: number, y: number, w: number, h: number): Box => ({
    x: Math.round(frame.x + (frame.w * x) / 1000),
    y: Math.round(frame.y + (frame.h * y) / 1000),
    w: Math.max(1, Math.round((frame.w * w) / 1000)),
    h: Math.max(1, Math.round((frame.h * h) / 1000)),
  })
  const dot = (x: number, y: number, r: number, color: string) => {
    const diameter = Math.max(2, Math.round((Math.min(frame.w, frame.h) * r) / 1000))
    const { x: px, y: py } = box(x, y, r, r)
    return ellipse(px, py, diameter, diameter, color)
  }
  const shape = (kind: string, x: number, y: number, w: number, h: number, fill: SpecFill) => ({
    type: 'shape' as const,
    shape: kind,
    ...box(x, y, w, h),
    fill,
  })
  const border = (
    kind: string,
    x: number,
    y: number,
    w: number,
    h: number,
    color: string,
    widthPt = 1,
  ): SpecShape => ({
    type: 'shape',
    shape: kind,
    ...box(x, y, w, h),
    stroke: { color, widthPt },
  })
  return { box, border, dot, shape }
}

export type Motif =
  | 'exhibit'
  | 'lift'
  | 'corridor'
  | 'spiral'
  | 'quarters'
  | 'diagonal'
  | 'rings'
  | 'ruler'
  | 'crop'
  | 'stitch'
  | 'results'
  | 'pyramid'
  | 'lens'
  | 'mesh'
  | 'capsule'
  | 'spotlight'
  | 'strategy'
  | 'fiscal'
  | 'lavender'
  | 'map'

export function drawMotif(
  motif: Motif,
  frame: Box,
  [paper, ink, surface, accent, second, third]: Colors,
): SpecShape[] {
  const { box, shape, dot, border } = motifFrame(frame)
  const block = (x: number, y: number, w: number, h: number, fill: SpecFill) =>
    shape('rect', x, y, w, h, fill)
  const ring = (x: number, y: number, size: number, color: string, widthPt = 1) => {
    const diameter = Math.max(4, Math.round((Math.min(frame.w, frame.h) * size) / 1000))
    const position = box(x, y, 1, 1)
    return outline('ellipse', position.x, position.y, diameter, diameter, color, widthPt)
  }
  const line = (commands: Command[], color = accent, widthPt = 1.5) =>
    path(frame, commands, undefined, { color, widthPt })
  switch (motif) {
    case 'exhibit':
      return [
        block(0, 88, 1000, 806, surface),
        block(0, 88, 125, 78, third),
        ...[249, 409, 569, 729].map((y) => block(75, y, 850, 3, second)),
        ...[200, 350, 300, 400].map((w, i) => block(78, 295 + i * 160, w, 42, third)),
        block(695, 610, 157, 46, accent),
      ]
    case 'lift':
      return [
        block(30, 178, 410, 615, surface),
        block(550, 178, 410, 615, surface),
        ...[160, 260, 390].map((height, i) =>
          block(78 + i * 103, 740 - height, 77, height, second),
        ),
        ...[320, 430, 490].map((height, i) =>
          block(606 + i * 103, 740 - height, 77, height, third),
        ),
        line(
          [
            ['M', 35, 616],
            ['L', 299, 616],
            ['L', 556, 346],
            ['L', 782, 346],
            ['L', 963, 121],
          ],
          accent,
          3,
        ),
        shape('triangle', 904, 78, 79, 98, accent),
      ]
    case 'corridor':
      return [
        border('rect', 18, 22, 962, 946, accent),
        ...[0, 1, 2, 3].flatMap((i) => [
          block(90, 223 + i * 164, 812, 3, second),
          block(170 + i * 112, 247 + i * 164, 410 - i * 58, 36, i === 2 ? accent : third),
          block(721 + i * 19, 227 + i * 164, 3, 83, ink),
        ]),
      ]
    case 'spiral':
      return [
        block(0, 0, 1000, 1000, surface),
        ...[
          [20, 20, 958, 955],
          [20, 20, 590, 955],
          [610, 20, 368, 600],
          [610, 620, 368, 355],
          [610, 620, 239, 355],
          [849, 620, 129, 203],
        ].map(([x, y, w, h]) => border('rect', x!, y!, w!, h!, second)),
        line(
          [
            ['M', 28, 932],
            ['C', 30, 420, 255, 20, 610, 20],
            ['C', 833, 20, 971, 262, 971, 620],
            ['C', 971, 804, 899, 970, 756, 970],
            ['C', 674, 970, 615, 887, 614, 788],
            ['C', 614, 701, 643, 634, 717, 634],
            ['C', 778, 634, 803, 699, 807, 755],
          ],
          accent,
          2,
        ),
      ]
    case 'quarters':
      return [
        block(45, 50, 910, 896, second),
        ...Array.from({ length: 4 }, (_, i) =>
          line(
            [
              ['M', 60, 90 + i * 193],
              ['L', 468, 338 + i * 153],
            ],
            surface,
            2,
          ),
        ),
        ...Array.from({ length: 8 }, (_, i) =>
          block(
            517 + (i % 4) * 104,
            70 + Math.floor(i / 4) * 132,
            93,
            119,
            i % 2 === Math.floor(i / 4) % 2 ? accent : third,
          ),
        ),
        ...Array.from({ length: 10 }, (_, i) =>
          dot(530 + (i % 5) * 78, 381 + Math.floor(i / 5) * 110, 59, third),
        ),
        line(
          [
            ['M', 498, 777],
            ['L', 578, 622],
            ['L', 661, 777],
            ['L', 747, 622],
            ['L', 832, 777],
            ['L', 931, 622],
          ],
          accent,
          4,
        ),
      ]
    case 'diagonal':
      return [
        path(
          frame,
          [['M', 58, 903], ['L', 291, 72], ['L', 942, 72], ['L', 942, 904], ['Z']],
          blend([surface, second], 15),
        ),
        line(
          [
            ['M', 58, 903],
            ['L', 291, 72],
          ],
          accent,
          3,
        ),
        line(
          [
            ['M', 62, 902],
            ['L', 515, 902],
          ],
          third,
          1,
        ),
        line(
          [
            ['M', 202, 893],
            ['C', 202, 801, 163, 735, 113, 728],
          ],
          accent,
          1,
        ),
        { ...block(685, 768, 204, 12, accent), rotationDeg: -15 },
      ]
    case 'rings':
      return [
        shape('roundRect', 0, 37, 997, 920, surface),
        shape('roundRect', 83, 127, 830, 742, second),
        ...[0, 1, 2].map((i) => ring(173 + i * 58, 215 + i * 58, 620 - i * 116, accent, 1.25)),
        dot(561, 478, 88, accent),
      ]
    case 'ruler':
      return [
        block(0, 24, 1000, 952, surface),
        line(
          [
            ['M', 43, 690],
            ['L', 958, 690],
          ],
          accent,
          2,
        ),
        ...Array.from({ length: 13 }, (_, i) =>
          block(55 + i * 73, 690 - (i % 3 === 0 ? 180 : 92), 3, i % 3 === 0 ? 180 : 92, third),
        ),
        line(
          [
            ['M', 575, 460],
            ['L', 575, 256],
            ['L', 620, 181],
            ['L', 683, 181],
            ['L', 725, 246],
            ['L', 725, 440],
            ['L', 687, 512],
            ['L', 615, 512],
            ['L', 575, 460],
            ['M', 770, 255],
            ['L', 815, 181],
            ['L', 815, 512],
          ],
          accent,
          1.25,
        ),
      ]
    case 'crop':
      return [
        block(106, 105, 788, 789, blend([second, third], 30)),
        block(655, 693, 239, 201, accent),
        line(
          [
            ['M', 95, 35],
            ['L', 95, 99],
            ['L', 22, 99],
            ['M', 906, 35],
            ['L', 906, 99],
            ['L', 978, 99],
            ['M', 22, 905],
            ['L', 95, 905],
            ['L', 95, 972],
            ['M', 906, 972],
            ['L', 906, 905],
            ['L', 978, 905],
          ],
          ink,
          1.4,
        ),
      ]
    case 'stitch':
      return [
        block(46, 70, 908, 859, {
          kind: 'pattern',
          preset: 'weave',
          foreground: third,
          background: surface,
        }),
        block(95, 121, 811, 756, lens(`${second}A6`, `${paper}00`)),
        border('rect', 83, 111, 833, 774, accent, 1),
        {
          ...border('rect', 120, 156, 760, 686, accent, 1.5),
          stroke: { color: accent, widthPt: 1.5, dash: 'lgDash' },
        },
      ]
    case 'results':
      return [
        block(16, 30, 968, 114, blend([ink, surface], 0)),
        block(16, 144, 968, 808, surface),
        border('rect', 589, 200, 330, 704, accent, 2.5),
        ...[280, 414, 548, 682, 816].map((y) => block(70, y, 832, 3, second)),
        ...[345, 479, 613, 747].flatMap((y, i) => [
          block(100, y, 210 + i * 34, 31, second),
          block(622, y, 150 + i * 34, 31, accent),
        ]),
      ]
    case 'pyramid':
      return [
        ...[
          [295, 25, 410, 263, third],
          [185, 304, 630, 280, second],
          [37, 598, 926, 336, accent],
        ].map(([x, y, w, h, color], i) =>
          path(
            box(x as number, y as number, w as number, h as number),
            [
              ['M', i === 0 ? 500 : 187, 0],
              ['L', i === 0 ? 500 : 813, 0],
              ['L', 1000, 1000],
              ['L', 0, 1000],
              ['Z'],
            ],
            i === 0 ? blend([color as string, second], 90) : (color as string),
          ),
        ),
      ]
    case 'lens':
      return [
        block(15, 40, 970, 918, blend([paper, surface, second], 0)),
        shape('ellipse', 181, 227, 638, 545, lens(`${accent}95`, `${second}00`)),
        line(
          [
            ['M', 36, 216],
            ['L', 111, 86],
            ['L', 306, 86],
            ['M', 964, 216],
            ['L', 891, 86],
            ['L', 696, 86],
            ['M', 36, 779],
            ['L', 111, 909],
            ['L', 306, 909],
            ['M', 964, 779],
            ['L', 891, 909],
            ['L', 696, 909],
          ],
          accent,
          2,
        ),
        line(
          [
            ['M', 91, 503],
            ['L', 909, 503],
          ],
          accent,
          3,
        ),
      ]
    case 'mesh':
      return [
        block(24, 25, 952, 945, blend([surface, third], 45)),
        ...[0, 1, 2, 3].map((i) =>
          border('rect', 92 + (i % 2) * 416, 117 + Math.floor(i / 2) * 410, 392, 365, second),
        ),
        ...Array.from({ length: 6 }, (_, i) =>
          line(
            [
              ['M', 53, 110 + i * 96],
              ['L', 576 + i * 65, 944],
            ],
            third,
            0.75,
          ),
        ),
        ...[0, 1, 2, 3].map((i) =>
          dot(113 + (i % 2) * 416, 156 + Math.floor(i / 2) * 410, 71, accent),
        ),
      ]
    case 'capsule':
      return [
        shape('roundRect', 36, 64, 928, 269, accent),
        block(492, 64, 472, 269, accent),
        block(36, 374, 928, 561, surface),
        ...[459, 614, 769].flatMap((y, i) => [
          block(111, y, 750, 28, second),
          block(111, y - 30, 373 + i * 124, 59, i === 2 ? accent : third),
        ]),
      ]
    case 'spotlight':
      return [
        block(32, 47, 936, 904, blend([paper, surface], 34)),
        shape('ellipse', 238, 164, 535, 635, lens(`${accent}CC`, `${third}00`)),
        line(
          [
            ['M', 133, 761],
            ['L', 332, 761],
            ['L', 448, 396],
            ['L', 610, 396],
            ['L', 703, 761],
            ['L', 885, 761],
          ],
          accent,
          2.5,
        ),
        block(419, 357, 225, 48, accent),
        block(102, 835, 797, 4, second),
      ]
    case 'strategy':
      return [
        ...[accent, second, third].map((color, i) =>
          shape(
            'ellipse',
            16 + i * 329,
            222,
            304,
            423,
            i === 0 ? blend([color, second], 73) : color,
          ),
        ),
        block(16, 719, 962, 144, ink),
        ...[222, 552, 881].map((x) => dot(x, 776, 37, paper)),
      ]
    case 'fiscal':
      return [
        shape('rightArrow', 35, 244, 928, 153, blend([accent, third], 0)),
        ...[accent, second, third].flatMap((color, i) => [
          shape('ellipse', 104 + i * 329, 103, 102, 133, color),
          shape('triangle', 132 + i * 329, 208, 49, 98, color),
          block(35 + i * 329, 466, 282, 434, surface),
          block(35 + i * 329, 466, 282, 79, color),
        ]),
      ]
    case 'lavender':
      return [
        path(
          frame,
          [
            ['M', 4, 712],
            ['C', 228, 179, 412, 792, 655, 295],
            ['C', 765, 73, 872, 10, 1000, 11],
            ['L', 1000, 1000],
            ['L', 4, 1000],
            ['Z'],
          ],
          blend([surface, second], 18),
        ),
        ...Array.from({ length: 8 }, (_, i) =>
          dot(712 + (i % 4) * 60, 77 + Math.floor(i / 4) * 78, 35, accent),
        ),
        ...[ink, third, accent].map((c, i) => block(171 + i * 268, 808, 229, 83, c)),
      ]
    case 'map':
      return [
        path(
          frame,
          [
            ['M', 88, 269],
            ['C', 222, 140, 290, 225, 373, 93],
            ['L', 570, 163],
            ['C', 645, 415, 458, 475, 539, 607],
            ['L', 419, 807],
            ['L', 197, 699],
            ['C', 97, 672, 50, 528, 88, 269],
            ['Z'],
          ],
          blend([accent, third], 35),
        ),
        path(
          frame,
          [
            ['M', 601, 159],
            ['C', 720, 197, 751, 61, 895, 193],
            ['L', 945, 388],
            ['C', 809, 525, 978, 603, 829, 879],
            ['L', 569, 828],
            ['C', 671, 643, 517, 585, 615, 429],
            ['L', 601, 159],
            ['Z'],
          ],
          blend([surface, second], 72),
        ),
        ...[
          [266, 438],
          [412, 619],
          [717, 404],
          [796, 657],
        ].map(([x, y]) => dot(x!, y!, 62, ink)),
      ]
  }
}

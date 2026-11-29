import type {
  SpecFill,
  SpecGeometry,
  SpecLinearGradient,
  SpecShapeEffects,
  SpecStroke,
} from '../../page-effects'
import type { SpecShape } from '../../page-spec'

export type Motif =
  | 'trace'
  | 'instrument'
  | 'arch'
  | 'steps'
  | 'wave'
  | 'measured'
  | 'letterbox'
  | 'pixel'
  | 'horizon'
  | 'seal'
  | 'isometric'
  | 'ghost'
  | 'axes'
  | 'dots'
  | 'capsule'
  | 'interlock'
  | 'prism'
  | 'bloom'
  | 'drawer'
  | 'orbit'

type Box = [x: number, y: number, w: number, h: number]
interface Ink {
  ink: string
  field: string
  rule: string
  accents: readonly [string, string, string]
}

type ShapeStyle = Pick<
  SpecShape,
  'fill' | 'stroke' | 'geometry' | 'effects' | 'rotationDeg' | 'flipV'
>
type Command = SpecGeometry['commands'][number]

export function ramp(from: string, to: string, angleDeg = 0): SpecLinearGradient {
  return {
    kind: 'linear',
    angleDeg,
    stops: [
      { offset: 0, color: from },
      { offset: 1, color: to },
    ],
  }
}

function stroke(color: string, widthPt = 1, dash?: SpecStroke['dash']): SpecStroke {
  return { color, widthPt, ...(dash ? { dash } : {}) }
}

function move(...points: [number, number]): Command {
  return { op: 'M', points }
}

function lineTo(...points: [number, number]): Command {
  return { op: 'L', points }
}

function curve(...points: [number, number, number, number, number, number]): Command {
  return { op: 'C', points }
}

const close: Command = { op: 'Z', points: [] }

class Drawing {
  readonly shapes: SpecShape[] = []

  constructor(private readonly frame: Box) {}

  shape(shape: string, [x, y, w, h]: Box, style: ShapeStyle) {
    const [left, top, width, height] = this.frame
    this.shapes.push({
      type: 'shape',
      shape,
      x: left + (x * width) / 600,
      y: top + (y * height) / 320,
      w: (w * width) / 600,
      h: (h * height) / 320,
      ...style,
    })
  }

  rect(box: Box, fill: SpecFill, outline?: SpecStroke) {
    this.shape('rect', box, { fill, ...(outline ? { stroke: outline } : {}) })
  }

  disc(x: number, y: number, size: number, fill?: SpecFill, outline?: SpecStroke) {
    this.shape('ellipse', [x, y, size, size], {
      ...(fill ? { fill } : {}),
      ...(outline ? { stroke: outline } : {}),
    })
  }

  line(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    outline: SpecStroke,
    effects?: SpecShapeEffects,
  ) {
    const [firstY, lastY] = x1 <= x2 ? [y1, y2] : [y2, y1]
    this.shape(
      'line',
      [Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1) || 8, Math.abs(y2 - y1) || 8],
      {
        stroke: outline,
        ...(firstY > lastY ? { flipV: true } : {}),
        ...(effects ? { effects } : {}),
      },
    )
  }

  path(box: Box, commands: Command[], style: Pick<ShapeStyle, 'fill' | 'stroke'>) {
    this.shape('rect', box, { ...style, geometry: { width: box[2], height: box[3], commands } })
  }

  poly(box: Box, points: [number, number][], fill: SpecFill, outline?: SpecStroke) {
    this.path(box, [...points.map(([x, y], i) => (i ? lineTo(x, y) : move(x, y))), close], {
      fill,
      ...(outline ? { stroke: outline } : {}),
    })
  }
}

export function drawMotif(motif: Motif, frame: Box, skin: Ink): SpecShape[] {
  const {
    ink,
    field,
    rule,
    accents: [a, b, c],
  } = skin
  const d = new Drawing(frame)

  switch (motif) {
    case 'trace':
      d.rect([18, 26, 562, 260], field)
      for (const y of [86, 160, 235]) d.line(55, y, 544, y, stroke(rule, 0.75))
      d.path(
        [57, 61, 465, 207],
        [
          move(0, 181),
          lineTo(102, 181),
          lineTo(163, 128),
          lineTo(240, 128),
          lineTo(304, 67),
          lineTo(378, 67),
          lineTo(465, 14),
        ],
        { stroke: stroke(a, 3) },
      )
      d.disc(509, 64, 24, field, stroke(a, 2.5))
      d.disc(516, 71, 10, a)
      break

    case 'instrument':
      d.disc(293, 8, 294, {
        kind: 'path',
        path: 'circle',
        stops: [
          { offset: 0, color: a + '45' },
          { offset: 1, color: a + '00' },
        ],
      })
      d.shape('rect', [30, 38, 540, 240], { stroke: stroke(rule) })
      d.shape('rect', [123, 88, 322, 129], { fill: field, stroke: stroke(a, 1.5) })
      d.line(75, 160, 526, 160, stroke(b, 0.8, 'dash'))
      for (const x of [151, 175, 199, 223, 247, 271, 295]) {
        d.line(x, 202, x + 60, 141, stroke(rule, 0.75))
      }
      d.line(110, 65, 470, 65, stroke(b))
      for (const x of [110, 200, 290, 380, 470]) d.line(x, 51, x, 76, stroke(b))
      d.rect([383, 237, 164, 25], field, stroke(rule))
      d.disc(408, 141, 15, a)
      break

    case 'arch':
      d.path(
        [94, 27, 409, 255],
        [
          move(0, 255),
          lineTo(0, 151),
          curve(0, 66, 83, 0, 204, 0),
          curve(325, 0, 409, 66, 409, 151),
          lineTo(409, 255),
          close,
        ],
        { fill: ramp(b, field, 90), stroke: stroke(a) },
      )
      d.disc(266, 85, 58, a)
      d.path(
        [132, 159, 329, 93],
        [move(0, 65), curve(56, 27, 94, 22, 142, 41), curve(202, 59, 242, 67, 329, 12)],
        { stroke: stroke(a, 1.6) },
      )
      d.path(
        [132, 177, 329, 93],
        [move(0, 65), curve(56, 27, 94, 22, 142, 41), curve(202, 59, 242, 67, 329, 12)],
        { stroke: stroke(a, 0.8) },
      )
      break

    case 'steps':
      d.poly(
        [35, 45, 531, 236],
        [
          [0, 236],
          [0, 178],
          [105, 178],
          [105, 135],
          [212, 135],
          [212, 161],
          [318, 161],
          [318, 85],
          [422, 85],
          [422, 19],
          [531, 19],
          [531, 236],
        ],
        a,
      )
      d.line(35, 287, 566, 287, stroke(ink))
      for (const x of [35, 140, 247, 353, 457, 566]) d.line(x, 287, x, 303, stroke(ink))
      break

    case 'wave': {
      d.line(17, 160, 581, 160, stroke(rule))
      const heights = [24, 45, 64, 72, 50, 89, 111, 79, 35, 59, 100, 121, 71, 43, 22]
      for (const [i, height] of heights.entries()) {
        const x = 28 + i * 37
        d.rect([x, 154 - height, 22, height], ramp(a, b, 90))
        d.rect([x, 167, 22, height - 9], ramp(b, a, 90))
      }
      break
    }

    case 'measured':
      d.rect([38, 43, 524, 229], field)
      d.rect([38, 219, 524, 53], rule)
      d.shape('roundRect', [204, 154, 181, 66], { fill: a })
      d.shape('roundRect', [224, 120, 142, 31], { fill: b })
      d.shape('roundRect', [249, 91, 91, 24], { fill: c })
      d.line(157, 90, 157, 221, stroke(ink))
      d.line(145, 91, 170, 91, stroke(ink))
      d.line(145, 221, 170, 221, stroke(ink))
      d.line(385, 185, 491, 105, stroke(ink))
      d.disc(487, 98, 12, field, stroke(a))
      break

    case 'letterbox':
      d.rect([26, 39, 548, 237], field)
      d.rect([26, 39, 548, 50], ink)
      d.rect([26, 224, 548, 52], ink)
      d.rect([48, 145, 504, 29], {
        kind: 'linear',
        angleDeg: 0,
        stops: [
          { offset: 0, color: a + '00' },
          { offset: 0.5, color: a + 'B3' },
          { offset: 1, color: a + '00' },
        ],
      })
      d.line(175, 159, 425, 159, stroke(a, 1.8))
      for (const x of [56, 121, 186, 251, 316, 381, 446, 511]) {
        d.rect([x, 236, 31, 10], rule)
      }
      break

    case 'pixel':
      d.rect([32, 35, 341, 253], a)
      d.rect([378, 35, 190, 149], b)
      d.rect([378, 189, 114, 99], c)
      d.rect([497, 189, 71, 64], c)
      d.rect([510, 267, 20, 20], c)
      d.rect([546, 271, 15, 15], c)
      d.rect([573, 285, 10, 10], c)
      break

    case 'horizon':
      d.rect([20, 36, 560, 244], field)
      d.line(43, 233, 558, 233, stroke(rule))
      d.path(
        [66, 66, 485, 167],
        [move(0, 158), curve(170, 149, 205, 111, 284, 85), curve(357, 58, 416, 19, 485, 6)],
        { stroke: stroke(a, 3) },
      )
      d.path(
        [66, 102, 485, 153],
        [move(0, 152), curve(185, 146, 230, 113, 306, 79), curve(367, 54, 438, 25, 485, 1)],
        { stroke: stroke(b, 1) },
      )
      d.disc(541, 62, 19, a)
      break

    case 'seal':
      d.shape('rect', [63, 19, 474, 282], { stroke: stroke(a, 1.1) })
      d.shape('rect', [77, 31, 446, 258], { stroke: stroke(a, 0.6) })
      for (const rotationDeg of [0, 30, 60, 90, 120, 150]) {
        d.shape('ellipse', [228, 52, 144, 216], {
          stroke: stroke(a, 0.75),
          ...(rotationDeg ? { rotationDeg } : {}),
        })
      }
      d.disc(268, 128, 64, field, stroke(a, 1.4))
      d.disc(282, 142, 36, field, stroke(ink, 0.8))
      break

    case 'isometric':
      d.poly(
        [25, 176, 553, 126],
        [
          [0, 63],
          [276, 0],
          [553, 63],
          [276, 126],
        ],
        rule,
      )
      for (const [x, y, height, active] of [
        [74, 130, 64, 0],
        [190, 104, 100, 0],
        [305, 77, 127, 1],
        [421, 52, 97, 0],
      ] as const) {
        const face = active ? a : rule
        d.poly(
          [x, y, 124, 60],
          [
            [0, 30],
            [62, 0],
            [124, 30],
            [62, 60],
          ],
          face,
          stroke(ink, 0.6),
        )
        d.poly(
          [x, y + 30, 62, height + 30],
          [
            [0, 0],
            [62, 30],
            [62, height + 30],
            [0, height],
          ],
          active ? b : field,
          stroke(ink, 0.6),
        )
        d.poly(
          [x + 62, y + 30, 62, height + 30],
          [
            [0, 30],
            [62, 0],
            [62, height],
            [0, height + 30],
          ],
          active ? c : rule,
          stroke(ink, 0.6),
        )
      }
      break

    case 'ghost':
      d.rect([28, 45, 544, 225], field, stroke(rule))
      d.rect([62, 151, 136, 78], rule)
      d.rect(
        [232, 115, 136, 114],
        {
          kind: 'pattern',
          preset: 'ltUpDiag',
          foreground: b,
          background: field,
        },
        stroke(b, 1, 'dash'),
      )
      d.rect(
        [402, 83, 136, 146],
        {
          kind: 'pattern',
          preset: 'ltUpDiag',
          foreground: a,
          background: field,
        },
        stroke(a, 1.5, 'dash'),
      )
      d.line(52, 236, 548, 236, stroke(a))
      break

    case 'axes':
      d.shape('rect', [18, 26, 566, 274], { stroke: stroke(a) })
      d.shape('rect', [31, 38, 540, 250], { stroke: stroke(a, 0.6) })
      d.path(
        [74, 74, 439, 158],
        [
          move(4, 141),
          lineTo(4, 4),
          lineTo(426, 4),
          lineTo(426, 141),
          close,
          move(140, 4),
          lineTo(140, 141),
          move(283, 4),
          lineTo(283, 141),
          move(4, 80),
          lineTo(426, 80),
        ],
        { stroke: stroke(a, 1.15) },
      )
      for (const x of [78, 214, 357, 500]) {
        d.line(x, 66, x, 223, stroke(rule, 0.8, 'dash'))
        d.disc(x - 10, 48, 20, field, stroke(a))
      }
      d.rect([381, 235, 166, 34], field, stroke(a, 0.75))
      d.line(448, 235, 448, 269, stroke(a, 0.75))
      break

    case 'dots':
      d.line(32, 43, 573, 43, stroke(rule, 0.75))
      d.line(32, 277, 573, 277, stroke(ink, 0.75))
      for (let i = 0; i < 26; i++) {
        const y = 72 + 45 * Math.floor(i / 7)
        d.disc(47 + 45 * (i % 7), y, 27, i === 18 ? a : i < 19 ? ink : rule)
      }
      d.disc(420, 87, 121, ink)
      d.disc(465, 132, 31, field)
      break

    case 'capsule':
      d.shape('roundRect', [65, 54, 517, 145], { fill: ramp(a, b, 135), rotationDeg: -8 })
      d.shape('roundRect', [40, 129, 507, 131], { stroke: stroke(a, 1.25), rotationDeg: -8 })
      d.shape('roundRect', [29, 173, 507, 108], { stroke: stroke(b, 0.75), rotationDeg: -8 })
      break

    case 'interlock':
      d.poly(
        [32, 91, 199, 150],
        [
          [0, 0],
          [152, 0],
          [199, 75],
          [152, 150],
          [0, 150],
        ],
        a,
      )
      d.poly(
        [191, 91, 199, 150],
        [
          [0, 0],
          [152, 0],
          [199, 75],
          [152, 150],
          [0, 150],
          [48, 75],
        ],
        b,
      )
      d.poly(
        [350, 91, 199, 150],
        [
          [0, 0],
          [152, 0],
          [199, 75],
          [152, 150],
          [0, 150],
          [48, 75],
        ],
        c,
      )
      for (const [i, color] of [a, b, c].entries()) d.rect([42 + i * 171, 264, 116, 11], color)
      break

    case 'prism':
      d.line(24, 174, 237, 174, stroke('#FFFFFF', 1.8))
      d.poly(
        [220, 68, 170, 177],
        [
          [85, 0],
          [170, 177],
          [0, 177],
        ],
        field + 'AF',
        {
          ...stroke(a, 1.85),
          gradient: ramp(a, c, 45),
        },
      )
      for (const [i, color] of [a, b, c].entries()) {
        d.line(
          307,
          171,
          566,
          66 + i * 84,
          {
            ...stroke(color, 1.5),
            gradient: ramp('#FFFFFF', color),
          },
          { glow: { color: color + 'A0', radiusPx: 9 } },
        )
      }
      break

    case 'bloom':
      d.disc(111, 34, 176, a + 'B0')
      d.disc(246, 35, 224, b + '9C')
      d.disc(185, 113, 180, c + 'A0')
      d.shape('roundRect', [345, 193, 193, 69], {
        fill: '#FFFFFF',
        effects: { outerShadow: { color: a + 'A0', blurPx: 15, distancePx: 9, angleDeg: 70 } },
      })
      d.disc(368, 215, 24, a)
      d.rect([403, 220, 100, 9], rule)
      break

    case 'drawer':
      for (let i = 0; i < 3; i++) {
        const x = 68 + i * 93
        const y = 45 + i * 54
        d.rect([x + 19, y, 97, 24], field, stroke(rule))
        d.rect([x, y + 23, 327, 111], field, stroke(rule))
        d.line(x + 25, y + 54, x + 302, y + 54, stroke(ink, 0.75))
        d.line(x + 25, y + 82, x + 215, y + 82, stroke(rule, 0.75))
      }
      break

    case 'orbit':
      d.disc(154, 12, 293, undefined, stroke(a + '55'))
      d.disc(191, 49, 219, undefined, stroke(a + 'A4'))
      d.disc(236, 94, 129, undefined, stroke(ink))
      d.line(121, 160, 487, 160, stroke(rule))
      d.disc(149, 149, 22, field, stroke(ink))
      d.disc(295, 148, 24, field, stroke(ink))
      d.disc(410, 152, 18, a)
      break
  }

  return d.shapes
}

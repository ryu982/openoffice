import type { SpecBackground, SpecLinearGradient } from '../../page-effects'
import type { PageSpec, SpecElement, SpecText } from '../../page-spec'
import type {
  SlideTemplate,
  SlideTemplateAnalysisKind,
  SlideTemplateEffect,
  SlideTemplateSample,
} from '../contract'
import { DESIGN_DIVERSITY_SOURCES } from '../design-diversity-sources'
import {
  botanical,
  clock,
  contours,
  glass,
  limit,
  linear,
  luminous,
  margins,
  newsprint,
  notebook,
  policy,
  poster,
  precision,
  primaryShapes,
  shape,
  spectrum,
  squiggle,
  sunline,
  trace,
  unitTiles,
  wayfinding,
  windowlight,
  type Area,
  type Inks,
  type Motif,
} from './part-1-motifs'

type Language = 'ko' | 'en'
type BodyLayout = 'ledger' | 'columns' | 'steps' | 'feature'
type AnalysisLayout = 'table' | 'flow' | 'bars' | 'matrix'

interface Design {
  inks: Inks
  fonts: SlideTemplate['fonts']
  motif: Motif
  coverText: readonly [x: number, y: number, width: number]
  coverArt: Area
  body: BodyLayout
  bodyArea: Area
  bodyArt: Area
  analysis: AnalysisLayout
  analysisArea: Area
  analysisArt: Area
  description: string
  rule: string
  effects?: readonly SlideTemplateEffect[]
  coverBackground?: SpecBackground
  coverInk?: string
  analysisInks?: Inks
  titleGradient?: SpecLinearGradient
  scheme?: SlideTemplate['scheme']
  align?: 'center'
  roundedPanels?: boolean
}

const fonts = (title: string, latinTitle?: string): SlideTemplate['fonts'] => ({
  title,
  body: 'Pretendard',
  ...(latinTitle ? { latinTitle } : {}),
})

const COPY = {
  ko: {
    subject: '도서관 운영안',
    cover: ['도서관', '운영 개선안'],
    summary: '이용 시간과 대출 동선을 개선하는 계획',
    body: '이용 편의를 높이는 세 가지 변화',
    actions: [
      ['운영 시간 연장', '평일 저녁 2시간 연장'],
      ['대출 대기 단축', '픽업 창구를 별도 운영'],
      ['방문 수요 대응', '주말 안내 인력 배치'],
    ],
    analysis: '운영 지표 비교',
    headings: ['운영 지표', '현재', '목표'],
    metrics: [
      ['평일 운영', '8시간', '10시간'],
      ['대출 대기', '8분', '4분'],
      ['주간 이용', '240명', '300명'],
    ],
  },
  en: {
    subject: 'LIBRARY OPERATIONS',
    cover: ['Library', 'Operations'],
    summary: 'Longer hours and faster borrowing',
    body: 'Three changes for easier visits',
    actions: [
      ['Longer hours', 'Add two weekday hours'],
      ['Faster borrowing', 'Open a pickup desk'],
      ['Weekend demand', 'Staff a help desk'],
    ],
    analysis: 'Operating targets',
    headings: ['Operating metric', 'Current', 'Target'],
    metrics: [
      ['Weekday hours', '8 hours', '10 hours'],
      ['Borrowing wait', '8 min', '4 min'],
      ['Weekly visits', '240', '300'],
    ],
  },
} as const

const DESIGNS: Readonly<Record<string, Design>> = {
  'ppt-consulting-precision-grid': {
    inks: ['#FFFFFF', '#1A1A1A', '#6B7280', '#0B5FFF', '#EEF3FF', '#D1D5DB', '#8FB0FF', '#0A3FA8'],
    fonts: fonts('Pretendard', 'Space Grotesk'),
    motif: precision,
    coverText: [82, 154, 600],
    coverArt: [709, 169, 461, 388],
    body: 'ledger',
    bodyArea: [82, 214, 733, 385],
    bodyArt: [865, 246, 322, 324],
    analysis: 'table',
    analysisArea: [82, 216, 859, 374],
    analysisArt: [978, 235, 214, 333],
    description:
      'A precise report grid reserves cobalt for the decisions and comparisons that matter.',
    rule: 'Keep narrow exhibit columns on a consistent baseline. Reserve a single cobalt column for the conclusion; use fine gray rules, compact notes and visible gaps between comparable rows.',
  },
  'ppt-keynote-minimal-fullbleed': {
    inks: ['#0A0A0A', '#FFFFFF', '#D2D2D7', '#0071E3', '#161617', '#2997FF', '#2C2C2E', '#F5F5F7'],
    fonts: fonts('Pretendard', 'Space Grotesk'),
    motif: luminous,
    scheme: 'mixed',
    coverText: [102, 220, 495],
    coverArt: [631, 95, 577, 507],
    body: 'steps',
    bodyArea: [635, 211, 558, 384],
    bodyArt: [80, 183, 485, 455],
    analysis: 'flow',
    analysisArea: [90, 351, 1100, 223],
    analysisArt: [868, 84, 340, 246],
    analysisInks: [
      '#F5F5F7',
      '#0A0A0A',
      '#2C2C2E',
      '#0071E3',
      '#FFFFFF',
      '#2997FF',
      '#D2D2D7',
      '#161617',
    ],
    description: 'A luminous blue disc anchors sparse dark stages and calm supporting slides.',
    rule: 'Anchor a near-black stage with a large disc, a thin blue rim and a radial halo. Let the light expand from the disc into mostly empty space. Use the dark treatment on keynote pages, with light supporting pages where dense information needs contrast.',
    effects: ['gradient-fill', 'alpha'],
  },
  'ppt-editorial-magazine': {
    inks: ['#FBFAF7', '#1C1B19', '#5E5B56', '#A8312A', '#F3F1EC', '#C9C5BC', '#D4A39D', '#EEEDE8'],
    fonts: fonts('Noto Serif KR', 'Playfair Display'),
    motif: sunline,
    coverText: [76, 101, 690],
    coverArt: [698, 161, 476, 433],
    body: 'columns',
    bodyArea: [75, 272, 1128, 325],
    bodyArt: [937, 63, 246, 195],
    analysis: 'table',
    analysisArea: [75, 245, 1081, 363],
    analysisArt: [968, 52, 237, 180],
    description:
      'A red sun, concentric hairlines and serif mastheads give the deck an editorial rhythm.',
    rule: 'Build a wide serif masthead above uneven editorial columns. Use one vermilion disc and two hairline rings as a visual anchor. Keep tables quiet enough to read next to a strong headline.',
  },
  'ppt-neo-brutalism': {
    inks: ['#FFFFFF', '#0A0A0A', '#4D4D4D', '#FFE14D', '#FFF1A1', '#FF5A36', '#2D5BFF', '#FFF1A1'],
    fonts: fonts('Black Han Sans', 'Archivo Black'),
    motif: poster,
    coverText: [75, 170, 610],
    coverArt: [635, 120, 563, 480],
    body: 'feature',
    bodyArea: [86, 211, 689, 390],
    bodyArt: [821, 245, 373, 355],
    analysis: 'matrix',
    analysisArea: [78, 225, 767, 385],
    analysisArt: [892, 217, 310, 357],
    description:
      'Primary blocks and offset black slabs give this bold poster style a deliberate edge.',
    rule: 'Use heavy black outlines and offset ink slabs behind colored rectangles. Keep blocks squared off. Shift large display words in a controlled stair-step while holding examples on a clean baseline.',
  },
  'ppt-glassmorphism': {
    inks: ['#10122B', '#FFFFFF', '#D6ECFF', '#7B5BFF', '#34375A', '#3FA9FF', '#FF6FB5', '#F5F3FF'],
    fonts: fonts('Pretendard', 'Space Grotesk'),
    motif: glass,
    roundedPanels: true,
    scheme: 'dark',
    coverText: [87, 221, 555],
    coverArt: [609, 95, 581, 507],
    body: 'columns',
    bodyArea: [92, 294, 1121, 301],
    bodyArt: [887, 55, 313, 216],
    analysis: 'flow',
    analysisArea: [76, 356, 1124, 231],
    analysisArt: [820, 82, 381, 261],
    description:
      'Transparent lens forms and colored halos provide contrast around clean, rounded panels.',
    rule: 'Place colored radial halos behind translucent rounded rectangles and ellipses. Build panel fills and rims as native gradients with alpha so the layers remain editable. Keep text opaque and off the bright center of a halo.',
    effects: ['gradient-fill', 'gradient-stroke', 'alpha'],
  },
  'ppt-korea-policy-navy': {
    inks: ['#FFFFFF', '#0B2C5C', '#5C6470', '#1B66C9', '#E8F1FB', '#C5D2E3', '#76A3DE', '#F3F7FC'],
    fonts: fonts('Pretendard'),
    motif: policy,
    coverText: [91, 132, 650],
    coverArt: [733, 207, 466, 353],
    body: 'ledger',
    bodyArea: [75, 223, 770, 369],
    bodyArt: [893, 258, 301, 310],
    analysis: 'table',
    analysisArea: [73, 216, 840, 382],
    analysisArt: [947, 233, 255, 339],
    description: 'A navy initiative grid gives reviewed proposals and decisions a formal place.',
    rule: 'Open with a broad navy heading field and arrange initiatives in a four-by-three grid. Use pale blue cells for context and select three to carry a deeper blue. Keep report labels and small conclusions left-aligned.',
  },
  'ppt-dark-tech': {
    inks: ['#0C0D10', '#E4E6EB', '#8A8F9A', '#3DF5E0', '#16181D', '#9D7BFF', '#2A2D35', '#1E7A70'],
    fonts: fonts('Pretendard', 'Space Grotesk'),
    motif: trace,
    scheme: 'dark',
    coverText: [89, 134, 575],
    coverArt: [646, 231, 542, 365],
    body: 'steps',
    bodyArea: [83, 213, 665, 370],
    bodyArt: [788, 232, 405, 357],
    analysis: 'bars',
    analysisArea: [81, 223, 825, 370],
    analysisArt: [946, 250, 244, 308],
    description: 'A stepped cyan trace and violet endpoints connect a charcoal technical brief.',
    rule: 'Put fine charcoal rails behind a stepped editable path. End the path in violet and give its active cyan segment a small native glow. Keep secondary marks subdued so the active trace reads first.',
    effects: ['geometry', 'glow', 'alpha'],
  },
  'ppt-hand-drawn-sketch': {
    inks: ['#F4ECDC', '#2B2724', '#7A7268', '#E8654A', '#FAF6EC', '#E0A92E', '#CFC4AC', '#EAE0CB'],
    fonts: fonts('Gowun Dodum'),
    motif: notebook,
    coverText: [103, 129, 571],
    coverArt: [655, 195, 539, 397],
    body: 'ledger',
    bodyArea: [540, 236, 645, 367],
    bodyArt: [80, 209, 411, 412],
    analysis: 'matrix',
    analysisArea: [90, 220, 777, 394],
    analysisArt: [914, 234, 287, 350],
    description:
      'Editable marker loops, dotted paper and warm pen marks make notes feel handwritten.',
    rule: 'Use a warm paper field, a dotted grid, a mustard swatch and one looping coral pen mark. The looping line is an editable freeform, not a picture. Tilt the swatch a few degrees and keep live text straight.',
    effects: ['geometry', 'alpha', 'rotation'],
  },
  'ppt-data-infographic-heavy': {
    inks: ['#F7F8FA', '#1E2229', '#6E7480', '#2563EB', '#FFFFFF', '#0EA5A4', '#F59E0B', '#E9EFFD'],
    fonts: fonts('Pretendard', 'Space Grotesk'),
    motif: unitTiles,
    coverText: [81, 148, 625],
    coverArt: [729, 125, 459, 441],
    body: 'columns',
    bodyArea: [79, 268, 1113, 319],
    bodyArt: [915, 56, 258, 185],
    analysis: 'bars',
    analysisArea: [88, 230, 692, 368],
    analysisArt: [827, 217, 365, 391],
    description:
      'Blue, teal and amber unit tiles show quantities while a hatched tile flags an exception.',
    rule: 'Build quantities from discrete square units with spare gaps. Use blue, teal and amber to distinguish categories. Use one native diagonal pattern tile for an exception, and a native gradient headline for the opening display.',
    effects: ['pattern', 'gradient-text'],
    titleGradient: linear(0, '#2563EB', '#0EA5A4'),
  },
  'ppt-monochrome-risk': {
    inks: ['#FFFFFF', '#0A0A0A', '#767676', '#3D3D3D', '#E6E6E6', '#B0B0B0', '#3D3D3D', '#B0B0B0'],
    fonts: fonts('Pretendard'),
    motif: limit,
    coverText: [75, 161, 645],
    coverArt: [704, 282, 496, 245],
    body: 'ledger',
    bodyArea: [85, 231, 702, 358],
    bodyArt: [830, 273, 366, 266],
    analysis: 'bars',
    analysisArea: [84, 238, 1109, 366],
    analysisArt: [935, 52, 268, 174],
    description:
      'A black threshold rule and diagonal hatching make exceptions visible in grayscale.',
    rule: 'Use only grayscale. Show the acceptable band as a pale strip, put a strong black limit rule over it and hatch the exception zone with editable line paths. Use dashed lines strictly for references.',
    effects: ['geometry', 'dash'],
  },
  'ppt-memphis-retro-90s': {
    inks: ['#F4ECD8', '#1A1A1A', '#5B5953', '#FF3B7F', '#E4DCC9', '#00B5C9', '#FFC400', '#7C4DFF'],
    fonts: fonts('Black Han Sans', 'Archivo Black'),
    motif: squiggle,
    coverText: [91, 164, 586],
    coverArt: [675, 117, 522, 474],
    body: 'columns',
    bodyArea: [83, 269, 1121, 332],
    bodyArt: [894, 68, 287, 177],
    analysis: 'flow',
    analysisArea: [83, 296, 1103, 287],
    analysisArt: [914, 58, 275, 212],
    description:
      'Bright shapes, a looping ribbon and hard offset shadows celebrate a crisp underlying grid.',
    rule: 'Place a single freeform pink ribbon around yellow, cyan and violet geometry. Put an offset native shadow on a major circle. Use occasional slanted small shapes, keeping copy and data on the grid.',
    effects: ['geometry', 'rotation', 'outer-shadow'],
  },
  'ppt-minimal-mono-note': {
    inks: ['#FFFFFF', '#111111', '#5C5C5C', '#333333', '#F4F4F4', '#E2E2E2', '#BDBDBD', '#8A8A8A'],
    fonts: fonts('Pretendard', 'Space Grotesk'),
    motif: margins,
    coverText: [132, 142, 559],
    coverArt: [711, 155, 447, 424],
    body: 'steps',
    bodyArea: [115, 235, 663, 367],
    bodyArt: [843, 212, 333, 409],
    analysis: 'table',
    analysisArea: [117, 229, 1066, 378],
    analysisArt: [933, 51, 249, 164],
    description:
      'Line numbers, small checkboxes and a caret bring the order of an annotated draft.',
    rule: 'Leave a numbered draft margin on white, separate it with a thin gray rule, and use square outlines for milestones. Preserve clean whitespace, regular baselines, and a restrained monospace-like number rhythm.',
  },
  'ppt-botanical-organic': {
    inks: ['#F2EAD9', '#3A352C', '#6B6253', '#B5654A', '#E5D9C3', '#7C8B5A', '#C99A5B', '#CDD1B5'],
    fonts: fonts('Gowun Batang', 'Playfair Display'),
    motif: botanical,
    coverText: [635, 190, 555],
    coverArt: [76, 125, 518, 488],
    body: 'feature',
    bodyArea: [518, 223, 674, 369],
    bodyArt: [81, 219, 409, 414],
    analysis: 'flow',
    analysisArea: [79, 340, 1119, 254],
    analysisArt: [906, 69, 288, 241],
    description:
      'Editable leaf curves and pebble shapes frame serif findings in linen and earth tones.',
    rule: 'Frame the primary headline with stem lines and loose leaf and pebble geometry. Use a subtle native green gradient and a translucent clay leaf over a linen field. Use those colors as small analytical marks rather than painting over dense text.',
    effects: ['geometry', 'gradient-fill', 'alpha'],
  },
  'ppt-vivid-gradient-future': {
    inks: ['#130924', '#FFFFFF', '#C8BFD7', '#D11D8E', '#200F3E', '#3A1C71', '#2563EB', '#06B6D4'],
    fonts: fonts('Pretendard', 'Space Grotesk'),
    motif: spectrum,
    scheme: 'dark',
    coverText: [86, 142, 575],
    coverArt: [600, 189, 611, 423],
    body: 'steps',
    bodyArea: [86, 214, 665, 383],
    bodyArt: [758, 243, 457, 317],
    analysis: 'bars',
    analysisArea: [82, 224, 735, 368],
    analysisArt: [844, 248, 364, 323],
    description:
      'A native spectrum ribbon widens through the page beside precise technical labels.',
    rule: 'Draw a widening editable curve for the spectrum route, using a native gradient from violet and magenta through blue to cyan. Fade the secondary tracking line and carry the two-color gradient into key display text.',
    effects: ['gradient-fill', 'gradient-text', 'geometry', 'alpha'],
    coverBackground: linear(35, '#130924', '#200F3E'),
    titleGradient: linear(0, '#FFFFFF', '#06B6D4'),
  },
  'ppt-print-first-newspaper': {
    inks: ['#F4F1E8', '#1C1B17', '#8E8B82', '#A8231B', '#FAF8F2', '#B9B5AA', '#D9D5C9', '#6E1712'],
    fonts: fonts('Noto Serif KR', 'Playfair Display'),
    motif: newsprint,
    coverText: [77, 65, 1125],
    coverArt: [85, 432, 1108, 200],
    align: 'center',
    body: 'columns',
    bodyArea: [78, 280, 1115, 308],
    bodyArt: [788, 50, 402, 207],
    analysis: 'table',
    analysisArea: [78, 246, 1116, 370],
    analysisArt: [849, 51, 339, 178],
    description:
      'A double ruled masthead and compact editorial columns turn updates into a press sheet.',
    rule: 'Double-rule the serif masthead, align three narrow editorial columns and set one red lead indicator. Build the occasional halftone from editable dots. Use compact, plain comparisons under the headline.',
  },
  'ppt-swiss-editorial-bold': {
    inks: ['#F2F0EB', '#111111', '#494947', '#FF4A1C', '#DCDAD5', '#0047FF', '#C5C3BF', '#B6C6F0'],
    fonts: fonts('Pretendard', 'Archivo Black'),
    motif: wayfinding,
    coverText: [87, 177, 605],
    coverArt: [684, 104, 483, 477],
    body: 'feature',
    bodyArea: [91, 219, 683, 362],
    bodyArt: [797, 185, 400, 415],
    analysis: 'flow',
    analysisArea: [80, 317, 1115, 267],
    analysisArt: [917, 59, 271, 236],
    description:
      'A right-angle directional arrow meets oversized type on a strict Swiss modular grid.',
    rule: 'Lead with oversized grotesque titles on a strict square grid. Draw a wide right-angle arrow in orange, positioned between modules. Use translucent gray construction lines and a single blue endpoint, keeping body copy left aligned.',
    effects: ['geometry', 'alpha'],
  },
  'ppt-bauhaus-geometric': {
    inks: ['#F0EDE4', '#1A1A1A', '#6E6A62', '#D62828', '#FFFFFF', '#F4C20D', '#1D4ED8', '#CFCABD'],
    fonts: fonts('Black Han Sans', 'Space Grotesk'),
    motif: primaryShapes,
    coverText: [742, 185, 447],
    coverArt: [90, 121, 592, 472],
    body: 'feature',
    bodyArea: [584, 217, 598, 369],
    bodyArt: [82, 192, 454, 419],
    analysis: 'matrix',
    analysisArea: [79, 217, 751, 397],
    analysisArt: [891, 215, 302, 367],
    description:
      'A red square, yellow triangle and blue circle do double duty as marks and diagrams.',
    rule: 'Arrange primary geometric forms inside a visible construction grid. Color circles blue, triangles yellow and squares red. Tilt small triangles only where useful, keeping the axes and copy square.',
    effects: ['rotation'],
  },
  'ppt-expressive-material': {
    inks: ['#FEF7FF', '#1D1B20', '#4F378B', '#6750A4', '#F3EDF7', '#EADDFF', '#FFD8E4', '#386A20'],
    fonts: fonts('Pretendard'),
    motif: contours,
    roundedPanels: true,
    coverText: [95, 191, 579],
    coverArt: [609, 93, 586, 502],
    body: 'columns',
    bodyArea: [76, 282, 1121, 312],
    bodyArt: [913, 55, 274, 208],
    analysis: 'matrix',
    analysisArea: [78, 220, 791, 387],
    analysisArt: [904, 215, 291, 367],
    description:
      'Soft lobed silhouettes and rounded data forms bring motion to a quiet lilac field.',
    rule: 'Use editable freeforms to make one soft-lobed silhouette, a second one with fewer rounded corners, and small circles. Use lilac outlines sparingly and reserve green for a proof point. Keep supporting data containers rounded.',
    effects: ['geometry'],
  },
  'ppt-luxury-editorial-serif': {
    inks: ['#FAF8F3', '#1A1814', '#48453E', '#A8884E', '#F4F0E7', '#DBD9D2', '#D5C6A9', '#3E3C38'],
    fonts: fonts('Noto Serif KR', 'Playfair Display'),
    motif: windowlight,
    scheme: 'mixed',
    coverText: [92, 163, 569],
    coverArt: [680, 91, 524, 498],
    body: 'feature',
    bodyArea: [84, 230, 705, 358],
    bodyArt: [824, 244, 377, 334],
    analysis: 'table',
    analysisArea: [86, 230, 833, 377],
    analysisArt: [954, 240, 244, 327],
    description:
      'Diagonal bands of windowlight cross ivory and charcoal surfaces above measured serif typography.',
    rule: 'Alternate ivory and charcoal, keep a large serif masthead, and cut diagonal editable panes with light-to-transparent gradients. Use gold only for a fine edge or a conclusion line.',
    effects: ['geometry', 'gradient-fill', 'alpha'],
    coverBackground: '#1A1814',
    coverInk: '#FAF8F3',
  },
  'ppt-startup-pitch-colorful': {
    inks: ['#FFFFFF', '#15161B', '#5D5E66', '#5B5BFF', '#F4F6FF', '#FF5C8A', '#FFB020', '#15C39A'],
    fonts: fonts('Black Han Sans', 'Space Grotesk'),
    motif: clock,
    coverText: [79, 154, 622],
    coverArt: [706, 99, 483, 480],
    body: 'steps',
    bodyArea: [80, 224, 700, 365],
    bodyArt: [824, 200, 367, 383],
    analysis: 'flow',
    analysisArea: [84, 314, 1106, 273],
    analysisArt: [926, 51, 261, 228],
    description: 'A chapter-colored dial carries a pitch from its first step to its next decision.',
    rule: 'Use a large twenty-four-hour dial as the cover anchor. Divide dial ticks among indigo, coral, amber and green. Repeat the chapter color in small accents on subsequent pages and use short, sortable comparison blocks.',
    effects: ['rotation'],
  },
}

function text(
  value: string,
  [x, y, w, h]: Area,
  font: string,
  sizePt: number,
  color: string,
  options: {
    align?: 'left' | 'center' | 'right'
    bold?: boolean
    gradient?: SpecLinearGradient
  } = {},
): SpecText {
  return {
    type: 'text',
    x,
    y,
    w,
    h,
    paragraphs: [
      {
        runs: [
          {
            text: value,
            font,
            sizePt,
            color,
            ...(options.bold ? { bold: true } : {}),
            ...(options.gradient ? { gradient: options.gradient } : {}),
          },
        ],
        ...(options.align ? { align: options.align } : {}),
      },
    ],
  }
}

function titleFont(d: Design, language: Language): string {
  return language === 'en' ? (d.fonts.latinTitle ?? d.fonts.title) : d.fonts.title
}

function presentationCover(d: Design, language: Language): PageSpec {
  const copy = COPY[language]
  const [x, y, w] = d.coverText
  const title = titleFont(d, language)
  const [, ink, muted, accent] = d.inks
  const color = d.coverInk ?? ink
  const align = d.align
  return {
    background: d.coverBackground ?? d.inks[0],
    elements: [
      ...d.motif(d.coverArt, d.inks),
      text(copy.subject, [x, y, w, 28], d.fonts.body, 15, d.coverInk ?? muted, {
        bold: true,
        align,
      }),
      text(copy.cover[0], [x, y + 44, w, 83], title, 48, color, {
        bold: true,
        align,
        gradient: d.titleGradient,
      }),
      text(copy.cover[1], [x, y + 126, w, 85], title, 48, color, {
        bold: true,
        align,
        gradient: d.titleGradient,
      }),
      shape([x, y + 231, 87, 4], accent),
      text(copy.summary, [x, y + 256, w, 64], d.fonts.body, 18, d.coverInk ?? muted, { align }),
    ],
  }
}

function header(d: Design, language: Language, value: string): SpecElement[] {
  const [, ink, muted, accent] = d.inks
  return [
    text(COPY[language].subject, [77, 55, 750, 27], d.fonts.body, 13, muted, { bold: true }),
    text(value, [77, 93, 782, 67], titleFont(d, language), 34, ink, { bold: true }),
    shape([77, 170, 111, 4], accent),
  ]
}

function bodyCards(d: Design, language: Language): SpecElement[] {
  const {
    body,
    bodyArea: [x, y, w, h],
    inks: [, ink, muted, accent, panel, second, third],
  } = d
  const bodyFont = d.fonts.body
  return COPY[language].actions.flatMap(([label, detail], i) => {
    const number = String(i + 1).padStart(2, '0')
    if (body === 'columns') {
      const width = (w - 40) / 3
      const cx = x + i * (width + 20)
      return [
        shape([cx, y, width, h], panel, { shape: d.roundedPanels ? 'roundRect' : 'rect' }),
        shape([cx, y, width, 5], i === 0 ? accent : i === 1 ? second : third),
        text(number, [cx + 20, y + 30, width - 38, 54], titleFont(d, language), 29, ink),
        text(label, [cx + 20, y + 112, width - 40, 47], bodyFont, 20, ink, { bold: true }),
        text(detail, [cx + 20, y + 164, width - 38, 71], bodyFont, 16, muted),
      ]
    }
    if (body === 'feature') {
      const cy = y + (i === 0 ? 0 : 162 + (i - 1) * 89)
      const bx = i === 0 ? x : x + 24 + (i - 1) * 32
      const width = w - (bx - x)
      return [
        shape([bx, cy, width, i === 0 ? 150 : 80], panel),
        shape([bx, cy, 6, i === 0 ? 150 : 80], i === 0 ? accent : second),
        text(
          label,
          [bx + 23, cy + (i === 0 ? 23 : 11), width - 45, 35],
          bodyFont,
          i === 0 ? 23 : 17,
          ink,
          { bold: true },
        ),
        text(
          detail,
          [bx + 23, cy + (i === 0 ? 76 : 46), width - 45, i === 0 ? 59 : 28],
          bodyFont,
          i === 0 ? 18 : 14,
          muted,
        ),
      ]
    }
    const row = h / 3
    const cy = y + i * row
    const steps = body === 'steps'
    const bx = steps ? x + 30 * i : x
    const width = w - (bx - x)
    return [
      shape([bx, cy, width, row - 11], panel),
      shape([bx, cy, steps ? 48 : 6, row - 11], steps ? second : accent),
      text(number, [bx + (steps ? 59 : 23), cy + 21, 50, 42], titleFont(d, language), 18, ink),
      text(
        label,
        [bx + (steps ? 121 : 88), cy + 17, width - (steps ? 140 : 107), 34],
        bodyFont,
        18,
        ink,
        { bold: true },
      ),
      text(
        detail,
        [bx + (steps ? 121 : 88), cy + 58, width - (steps ? 140 : 100), 46],
        bodyFont,
        15,
        muted,
      ),
    ]
  })
}

function bodyPage(d: Design, language: Language): PageSpec {
  return {
    background: d.inks[0],
    elements: [
      ...d.motif(d.bodyArt, d.inks),
      ...header(d, language, COPY[language].body),
      ...bodyCards(d, language),
    ],
  }
}

function analysisTable(d: Design, language: Language): SpecElement[] {
  const [x, y, w, h] = d.analysisArea
  const [, ink, muted, accent, panel, second] = d.inks
  const bodyFont = d.fonts.body
  const copy = COPY[language]
  const row = h / 4
  const columns = [x + 20, x + w * 0.52, x + w * 0.76]
  return [
    shape(d.analysisArea, panel),
    shape([x + w * 0.74, y, w * 0.26, h], second),
    shape([x, y, w, 5], accent),
    ...[1, 2, 3].map((i) => shape([x, y + row * i, w, 1.25], muted)),
    ...[copy.headings, ...copy.metrics].flatMap((labels, i) =>
      labels.map((value, j) =>
        text(
          value,
          [columns[j]!, y + row * i + 24, j === 0 ? w * 0.47 : w * 0.2, 47],
          bodyFont,
          i === 0 ? 15 : 19,
          ink,
          { bold: i === 0 || j === 2 },
        ),
      ),
    ),
  ]
}

function analysisBars(d: Design, language: Language): SpecElement[] {
  const [x, y, w, h] = d.analysisArea
  const [, ink, muted, accent, panel, second] = d.inks
  const row = h / 3
  const ratios = [
    [0.8, 1],
    [1, 0.5],
    [0.8, 1],
  ] as const
  return COPY[language].metrics.flatMap(([label, current, target], i) => {
    const yy = y + i * row
    const base = x + w * 0.31
    const scale = w * 0.45
    return [
      shape([x, yy, w, row - 8], panel),
      text(label, [x + 16, yy + 36, w * 0.28, 39], d.fonts.body, 16, ink, { bold: true }),
      shape([base, yy + 27, scale * ratios[i]![0], 14], second),
      shape([base, yy + 62, scale * ratios[i]![1], 14], accent),
      text(current, [x + w * 0.78, yy + 19, w * 0.2, 29], d.fonts.body, 14, muted),
      text(target, [x + w * 0.78, yy + 55, w * 0.2, 34], d.fonts.body, 17, ink, { bold: true }),
    ]
  })
}

function analysisCards(d: Design, language: Language): SpecElement[] {
  const [x, y, w, h] = d.analysisArea
  const [, ink, muted, accent, panel, second] = d.inks
  const row = d.analysis === 'matrix'
  const width = row ? (w - 20) / 2 : (w - 48) / 3
  const height = row ? Math.min(166, (h - 20) / 2) : h
  return COPY[language].metrics.flatMap(([label, current, target], i) => {
    const bx = row ? x + (i % 2) * (width + 20) : x + i * (width + 24)
    const by = row ? y + Math.floor(i / 2) * (height + 19) : y
    return [
      shape([bx, by, width, height], panel, {
        shape: d.analysis === 'flow' || d.roundedPanels ? 'roundRect' : 'rect',
      }),
      shape([bx + 17, by + 16, width - 34, 3], i === 0 ? accent : second),
      text(label, [bx + 19, by + 30, width - 38, 37], d.fonts.body, 17, ink, { bold: true }),
      text(current, [bx + 20, by + 82, width * 0.35, 40], d.fonts.body, 16, muted),
      shape([bx + width * 0.44, by + 91, width * 0.12, 18], accent, { shape: 'rightArrow' }),
      text(
        target,
        [bx + width * 0.59, by + 77, width * 0.37, 47],
        titleFont(d, language),
        20,
        ink,
        { bold: true },
      ),
    ]
  })
}

function analysisPage(design: Design, language: Language): PageSpec {
  const d = design.analysisInks ? { ...design, inks: design.analysisInks } : design
  const content =
    d.analysis === 'table'
      ? analysisTable(d, language)
      : d.analysis === 'bars'
        ? analysisBars(d, language)
        : analysisCards(d, language)
  return {
    background: d.inks[0],
    elements: [
      ...d.motif(d.analysisArt, d.inks),
      ...header(d, language, COPY[language].analysis),
      ...content,
    ],
  }
}

const bilingual = (render: (lang: Language) => PageSpec): SlideTemplateSample => ({
  ko: render('ko'),
  en: render('en'),
})

const BODY_RULES: Record<BodyLayout, string> = {
  ledger: 'Use three stacked ledger rows with a leading rule, number, heading and a short detail.',
  columns: 'Use three aligned columns, each with a numbered headline and a short detail.',
  steps:
    'Shift three rows gradually across the grid, leaving a broad colored strip beside each index.',
  feature: 'Make the lead action taller than the two following inset rows.',
}

function instructions(d: Design): string {
  const [bg, ink, muted, accent, panel, second, third, fourth] = d.inks
  const lead =
    d.analysis === 'table'
      ? 'compare metrics in an aligned three-column table'
      : d.analysis === 'bars'
        ? 'contrast current and target values in paired horizontal marks with labels'
        : 'link current and target values in short, separate diagrams'
  return [
    'Background: ' +
      bg +
      '. Primary text ' +
      ink +
      ', supporting text ' +
      muted +
      '. Accent ' +
      accent +
      ', panels ' +
      panel +
      ', supporting colors ' +
      [second, third, fourth].join(', ') +
      '.',
    'Use ' +
      d.fonts.title +
      ' for Korean titles; ' +
      (d.fonts.latinTitle ?? d.fonts.title) +
      ' for Latin display words and numerals; ' +
      d.fonts.body +
      ' for body and annotations.',
    d.rule,
    d.align === 'center'
      ? 'Center the two-line cover masthead above the editorial graphic.'
      : d.coverArt[0] < d.coverText[0]
        ? 'Place the graphic to the left of a two-line cover headline.'
        : 'Place the graphic to the right of a two-line cover headline.',
    BODY_RULES[d.body],
    'On analysis pages ' +
      lead +
      '. Retain editable text and native shapes. Leave clear space between content blocks.',
  ].join('\n')
}

export const DESIGN_DIVERSITY_PART_1: readonly SlideTemplate[] = DESIGN_DIVERSITY_SOURCES.slice(
  0,
  20,
).map((source) => {
  const d = DESIGNS[source.slug]
  if (!d) throw new Error('Missing preview design for ' + source.slug)
  const kind: SlideTemplateAnalysisKind = d.analysis === 'table' ? 'table' : 'diagram'
  return {
    id: source.id,
    name: source.name,
    source: source.source,
    useCases: source.useCases,
    scheme: d.scheme ?? 'light',
    description: d.description,
    fonts: d.fonts,
    palette: [...new Set([...d.inks, ...(d.analysisInks ?? [])])],
    styleSheet: instructions(d),
    sampleCover: bilingual((lang) => presentationCover(d, lang)),
    sampleBody: bilingual((lang) => bodyPage(d, lang)),
    sampleAnalysis: { kind, samples: bilingual((lang) => analysisPage(d, lang)) },
    ...(d.effects ? { effects: d.effects } : {}),
  }
})

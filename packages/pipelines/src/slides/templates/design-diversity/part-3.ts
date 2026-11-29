import type { PageSpec, SpecElement, SpecRun, SpecText } from '../../page-spec'
import { DESIGN_DIVERSITY_SOURCES } from '../design-diversity-sources'
import type {
  SlideTemplate,
  SlideTemplateEffect,
  SlideTemplatePreviewLanguage,
  SlideTemplateSample,
} from '../contract'
import { blend, drawMotif, ellipse, outline, rect } from './part-3-art'
import type { Box, Colors, Motif } from './part-3-art'

type BodyLayout = 'rows' | 'columns' | 'duo' | 'square' | 'timeline'
type AnalysisLayout = 'table' | 'bars' | 'steps' | 'radial' | 'matrix' | 'corridor'
type OptionalEffects = readonly SlideTemplateEffect[]

interface Recipe {
  slug: string
  motif: Motif
  colors: Colors
  scheme?: SlideTemplate['scheme']
  rule: string
  fonts: readonly [ko: string, en: string]
  cover: readonly [text: Box, art: Box]
  body: BodyLayout
  analysis: AnalysisLayout
  effects?: OptionalEffects
}

const box = (x: number, y: number, w: number, h: number): Box => ({ x, y, w, h })
const cover = (text: Box, art: Box): Recipe['cover'] => [text, art]
const BODY_FACE = 'Pretendard'

const RECIPES: readonly Recipe[] = [
  {
    slug: 'ppt-bcg-exhibit-deck',
    motif: 'exhibit',
    colors: ['#FFFFFF', '#1A1A1A', '#F2F4F3', '#177B57', '#D6DAD8', '#9CA3AC'],
    rule: 'Use complete conclusion titles above numbered exhibits. Reserve green for one evidence marker; use hairline table dividers and neutral comparison bars.',
    fonts: ['Pretendard', 'Space Grotesk'],
    cover: cover(box(88, 174, 662, 210), box(813, 216, 343, 293)),
    body: 'rows',
    analysis: 'table',
  },
  {
    slug: 'ppt-bain-results-deck',
    motif: 'lift',
    colors: ['#FFFFFF', '#111827', '#F4F5F6', '#CC0000', '#D1D5DB', '#6B7280'],
    rule: 'Match the before and after panels across a central gutter. An editable red step path joins them, rising toward one result. Keep the supporting bars gray.',
    fonts: ['Pretendard', 'Archivo Black'],
    cover: cover(box(95, 124, 681, 200), box(706, 346, 465, 270)),
    body: 'duo',
    analysis: 'steps',
    effects: ['geometry'],
  },
  {
    slug: 'ppt-goldman-ir-deck',
    motif: 'corridor',
    colors: ['#0A1A33', '#E8E5DE', '#1F3A5F', '#C8A24B', '#3A5A85', '#9AA6BC'],
    scheme: 'dark',
    rule: 'Frame evidence in gold hairlines on navy. Align numeric columns to the right and draw four horizontal corridor ranges; reserve solid gold for the selected interval.',
    fonts: ['Noto Serif KR', 'Playfair Display'],
    cover: cover(box(104, 207, 659, 233), box(816, 117, 351, 475)),
    body: 'rows',
    analysis: 'corridor',
  },
  {
    slug: 'ppt-every-golden-grid-keynote',
    motif: 'spiral',
    colors: ['#FAFAF8', '#161616', '#EDEDE8', '#B5A642', '#D8D8D2', '#6E6E68'],
    rule: 'Divide the page into nested rectangles near a 1:1.618 ratio. Trace the divisions with gray edges and one continuous editable gold spiral. Use the remaining field for spare text.',
    fonts: ['Noto Serif KR', 'Playfair Display'],
    cover: cover(box(73, 239, 594, 230), box(690, 65, 494, 574)),
    body: 'duo',
    analysis: 'matrix',
    effects: ['geometry'],
  },
  {
    slug: 'ppt-pattern-bold-poster-keynote',
    motif: 'quarters',
    colors: ['#1F3DFF', '#FFFFFF', '#1A33DB', '#FF4D2E', '#0E0E0E', '#E9ECFF'],
    scheme: 'dark',
    rule: 'Use one saturated poster field and extra-bold headings. Draw diagonal bars, checks, dots and a zigzag as editable corner marks. Set the evidence in pale ink on a dark panel.',
    fonts: ['Black Han Sans', 'Archivo Black'],
    cover: cover(box(70, 142, 679, 226), box(775, 253, 411, 360)),
    body: 'square',
    analysis: 'bars',
    effects: ['geometry'],
  },
  {
    slug: 'ppt-altezza-ultramodern-keynote',
    motif: 'diagonal',
    colors: ['#13141A', '#F4F4F6', '#3A3C46', '#2EE6A6', '#1B1C23', '#9A9CA6'],
    scheme: 'dark',
    rule: 'On near-black, draw one mint diagonal and an adjacent angle mark. Use a dark tonal gradient behind the angle and rotate one line to 15 degrees. Set large numerals against restrained labels.',
    fonts: ['Do Hyeon', 'Archivo Black'],
    cover: cover(box(79, 247, 627, 212), box(710, 83, 502, 553)),
    body: 'columns',
    analysis: 'bars',
    effects: ['geometry', 'gradient-fill', 'rotation'],
  },
  {
    slug: 'ppt-kula-minimalist-keynote',
    motif: 'rings',
    colors: ['#EDE8E0', '#4A4540', '#F5F1EB', '#9C806C', '#E4D9CD', '#D3CABF'],
    rule: 'Center fine terracotta rings in warm rounded frames. Pair the rings with oversized figures and small catalog captions. Leave visible space between every group.',
    fonts: ['Gowun Batang', 'Playfair Display'],
    cover: cover(box(642, 210, 547, 235), box(93, 136, 446, 430)),
    body: 'duo',
    analysis: 'radial',
  },
  {
    slug: 'ppt-epoch-premium-keynote',
    motif: 'ruler',
    colors: ['#1A1E26', '#E6E8EC', '#2C313B', '#7FA9C9', '#4A5160', '#9298A4'],
    scheme: 'dark',
    rule: 'Draw steel measuring ticks at a regular pace, with a longer tick for each milestone. Add outlined display figures at one end and set the headline in a large serif.',
    fonts: ['Noto Serif KR', 'Playfair Display'],
    cover: cover(box(140, 150, 702, 222), box(137, 437, 991, 182)),
    body: 'timeline',
    analysis: 'steps',
    effects: ['geometry'],
  },
  {
    slug: 'ppt-folio-portfolio-keynote',
    motif: 'crop',
    colors: ['#F7F7F5', '#141414', '#FFFFFF', '#FF5C35', '#C2BFB6', '#E6E4DE'],
    rule: 'Use an asymmetrical portfolio spread with a large tonal-gradient exhibit plate and fine black crop marks. One coral block and an oversized index separate each new exhibit.',
    fonts: ['Pretendard', 'Bebas Neue'],
    cover: cover(box(83, 181, 603, 226), box(699, 111, 516, 510)),
    body: 'duo',
    analysis: 'matrix',
    effects: ['geometry', 'gradient-fill'],
  },
  {
    slug: 'ppt-dark-luxury-keynote',
    motif: 'stitch',
    colors: ['#0B0B0C', '#EDEAE3', '#1A1A1C', '#C9A36A', '#3C301F', '#3A3A3C'],
    scheme: 'dark',
    rule: 'Use editable woven pattern fill and a transparent radial gradient to light the material. A fine gold frame and an inner long-dash stitch mark one exhibit. Use gold sparingly.',
    fonts: ['Noto Serif KR', 'Playfair Display'],
    cover: cover(box(717, 206, 513, 215), box(64, 99, 590, 548)),
    body: 'duo',
    analysis: 'corridor',
    effects: ['pattern', 'dash', 'gradient-fill', 'alpha'],
  },
  {
    slug: 'ppt-samsung-ir-restrained',
    motif: 'results',
    colors: ['#FFFFFF', '#010821', '#F6F8FA', '#0028A8', '#A5B3C6', '#0D2062'],
    scheme: 'mixed',
    rule: 'Use deep navy on opening slides. On white pages use a slim navy gradient header and light table rules. Frame only the key result column in saturated blue.',
    fonts: ['Pretendard', 'Space Grotesk'],
    cover: cover(box(97, 114, 700, 218), box(730, 251, 443, 337)),
    body: 'rows',
    analysis: 'table',
    effects: ['gradient-fill'],
  },
  {
    slug: 'ppt-skt-interactive-ai-pyramid',
    motif: 'pyramid',
    colors: ['#FFFFFF', '#000000', '#E4EEFB', '#0023C3', '#4B8CE6', '#C9DDF8'],
    rule: 'Build the strategy from three editable indigo pyramid tiers with a light gradient in the apex. Align indicator rows to the tier edges and separate the evidence with neutral rules.',
    fonts: ['Pretendard', 'Space Grotesk'],
    cover: cover(box(96, 243, 636, 206), box(773, 146, 368, 418)),
    body: 'rows',
    analysis: 'radial',
    effects: ['geometry', 'gradient-fill'],
  },
  {
    slug: 'ppt-hyundai-cinematic-investor-day',
    motif: 'lens',
    colors: ['#101030', '#FFFFFF', '#14274A', '#66FFFF', '#0060A8', '#A8B4C8'],
    scheme: 'dark',
    rule: 'Use a wide dark field, cyan corner chevrons and one horizontal lens line. Construct the glass wash with a native radial gradient and translucent colors. Use a loop diagram for outcomes.',
    fonts: ['Black Han Sans', 'Space Grotesk'],
    cover: cover(box(91, 172, 671, 221), box(763, 142, 424, 412)),
    body: 'timeline',
    analysis: 'radial',
    effects: ['geometry', 'gradient-fill', 'alpha'],
  },
  {
    slug: 'ppt-naver-integrated-report-award',
    motif: 'mesh',
    colors: ['#FFFFFF', '#0A0A0A', '#FAFAFA', '#03C75A', '#C8C8C8', '#E8E8E8'],
    rule: 'Lay out four sector cards under a green mesh field. Use a native green gradient for the display headline or main metric, heavy dark numerals, and thin neutral dividing lines.',
    fonts: ['Pretendard', 'Space Grotesk'],
    cover: cover(box(80, 188, 676, 211), box(798, 130, 379, 456)),
    body: 'square',
    analysis: 'matrix',
    effects: ['geometry', 'gradient-fill', 'gradient-text'],
  },
  {
    slug: 'ppt-kakao-friendly-card-news',
    motif: 'capsule',
    colors: ['#F2F2F2', '#000000', '#FFFFFF', '#FBE100', '#BFBFBF', '#007ABF'],
    rule: 'Use one rounded-end yellow heading tab over white cards on pale gray. Give the selected table row a yellow band and preserve blank space around black labels.',
    fonts: ['Gowun Dodum', 'Space Grotesk'],
    cover: cover(box(105, 217, 664, 224), box(817, 235, 340, 315)),
    body: 'columns',
    analysis: 'table',
  },
  {
    slug: 'ppt-motie-slogan-infographic',
    motif: 'spotlight',
    colors: ['#001838', '#FFFFFF', '#003070', '#FFD966', '#0066CC', '#E8F0F8'],
    scheme: 'mixed',
    rule: 'Emphasize one gold word in an oversized white statement. Alternate deep blue and pale policy panels; use one soft radial gradient in the feature diagram.',
    fonts: ['Black Han Sans', 'Archivo Black'],
    cover: cover(box(97, 198, 686, 224), box(812, 177, 372, 367)),
    body: 'columns',
    analysis: 'steps',
    effects: ['geometry', 'gradient-fill', 'alpha'],
  },
  {
    slug: 'ppt-msit-ai-three-powers',
    motif: 'strategy',
    colors: ['#E7F1FA', '#002060', '#FFFFFF', '#2366D9', '#4369EE', '#4857D6'],
    rule: 'Place three separate strategy circles in a blue-to-violet sequence. Set priority actions in a dark ribbon below them. Use a native blue gradient only in one large feature circle.',
    fonts: ['Do Hyeon', 'Space Grotesk'],
    cover: cover(box(89, 177, 687, 219), box(800, 289, 376, 252)),
    body: 'columns',
    analysis: 'radial',
    effects: ['gradient-fill'],
  },
  {
    slug: 'ppt-moef-fiscal-blue',
    motif: 'fiscal',
    colors: ['#F2F3F4', '#0D1627', '#FFFFFF', '#1F91DF', '#20988F', '#5464A6'],
    rule: 'Run a pin-marked gradient ribbon over individually colored panels. Reserve lines and compact labels for the supporting results, with one heading per panel.',
    fonts: ['Pretendard', 'Space Grotesk'],
    cover: cover(box(101, 163, 700, 219), box(802, 242, 390, 318)),
    body: 'columns',
    analysis: 'bars',
    effects: ['gradient-fill'],
  },
  {
    slug: 'ppt-mcst-k-culture',
    motif: 'lavender',
    colors: ['#EEF2F7', '#32355D', '#E2E5F9', '#7285E4', '#BCC4F2', '#8F6F56'],
    rule: 'Draw a sweeping editable lavender path with a soft gradient fill. Add a small corner dot grid and navy, brown and lavender tabs to the initiative cards.',
    fonts: ['Gowun Dodum', 'Playfair Display'],
    cover: cover(box(104, 213, 593, 216), box(693, 84, 512, 568)),
    body: 'square',
    analysis: 'matrix',
    effects: ['geometry', 'gradient-fill'],
  },
  {
    slug: 'ppt-unikorea-peace-coexistence',
    motif: 'map',
    colors: ['#050829', '#FFFFFF', '#EDF4FD', '#A41729', '#105FD2', '#F59751'],
    scheme: 'dark',
    rule: 'Draw two abstract service zones with editable freeform outlines on navy, one warm and one cool. Use directional labels and a handwritten-feeling heading. Keep values within labeled cards.',
    fonts: ['Gowun Batang', 'Playfair Display'],
    cover: cover(box(113, 196, 607, 214), box(746, 123, 429, 487)),
    body: 'duo',
    analysis: 'radial',
    effects: ['geometry', 'gradient-fill'],
  },
]

const COPY = {
  ko: {
    coverTag: '지역 도서관 · 2026',
    coverHeadline: ['도서관', '운영안'],
    coverSubtitle: '이용 시간을 늘리고 배움의 문턱을 낮춥니다',
    bodyTag: '운영 방침',
    bodyTitle: '방문과 이용을 더 쉽게',
    actions: ['야간 개방', '빠른 예약', '배움 교실', '순회 대출'],
    details: ['저녁 9시까지 개방', '이틀 안에 예약 처리', '매주 두 차례 수업', '주 1회 이동 서가'],
    analysisTag: '운영 지표 · 월간',
    analysisTitle: '실행 목표와 현재 수준',
    rows: ['저녁 이용률', '예약 이행률', '수업 참여율'],
    current: '현재',
    goal: '목표',
    unit: '단위  %',
  },
  en: {
    coverTag: 'PUBLIC LIBRARY  /  2026',
    coverHeadline: ['Library', 'Service Plan'],
    coverSubtitle: 'Longer hours and easier access to learning',
    bodyTag: 'SERVICE PRIORITIES',
    bodyTitle: 'Make visits easier',
    actions: ['Evening hours', 'Faster holds', 'Learning sessions', 'Mobile lending'],
    details: [
      'Open until 9 p.m.',
      'Fill holds in two days',
      'Two sessions per week',
      'One shelf visit weekly',
    ],
    analysisTag: 'MONTHLY SERVICE METRICS',
    analysisTitle: 'Targets and current levels',
    rows: ['Evening use', 'Holds filled', 'Class attendance'],
    current: 'Current',
    goal: 'Target',
    unit: 'UNIT  %',
  },
} as const

const CURRENT = [54, 62, 44]
const GOAL = [70, 80, 65]
const SERIES = [
  { color: 4, label: 'current', values: CURRENT },
  { color: 3, label: 'goal', values: GOAL },
] as const

function lineText(
  text: string,
  b: Box,
  font: string,
  sizePt: number,
  color: string,
  options: {
    bold?: boolean
    italic?: boolean
    align?: 'left' | 'center' | 'right'
    gradient?: SpecRun['gradient']
  } = {},
): SpecText {
  const { bold, italic, align = 'left', gradient } = options
  return {
    type: 'text',
    ...b,
    paragraphs: [
      {
        align,
        runs: [
          {
            text,
            font,
            sizePt,
            color,
            ...(bold ? { bold } : {}),
            ...(italic ? { italic } : {}),
            ...(gradient ? { gradient } : {}),
          },
        ],
      },
    ],
  }
}

function coverPage(recipe: Recipe, locale: SlideTemplatePreviewLanguage): PageSpec {
  const [paper, ink, surface, accent, second] = recipe.colors
  const [titleBox, artBox] = recipe.cover
  const { coverTag, coverHeadline, coverSubtitle } = COPY[locale]
  const font = recipe.fonts[locale === 'ko' ? 0 : 1]
  const textColor = recipe.motif === 'results' ? '#FFFFFF' : ink
  const fields: SpecElement[] = drawMotif(recipe.motif, artBox, recipe.colors)
  const headlineStyle = {
    bold: true,
    italic: recipe.motif === 'map',
    ...(recipe.motif === 'mesh' ? { gradient: blend([ink, accent, ink], 18) } : {}),
  }
  return {
    background: recipe.motif === 'results' ? blend([ink, recipe.colors[5]], 18) : paper,
    elements: [
      ...fields,
      rect(
        titleBox.x,
        titleBox.y - 18,
        84,
        4,
        recipe.motif === 'results' ? surface : recipe.motif === 'exhibit' ? second : accent,
      ),
      lineText(coverTag, box(titleBox.x, titleBox.y, titleBox.w, 27), BODY_FACE, 12, textColor, {
        bold: true,
      }),
      ...coverHeadline.map((text, index) =>
        lineText(
          text,
          box(titleBox.x, titleBox.y + 36 + index * 69, titleBox.w, 67),
          font,
          recipe.motif === 'quarters' ? 44 : 40,
          index === 1 && recipe.motif === 'spotlight' ? accent : textColor,
          headlineStyle,
        ),
      ),
      lineText(
        coverSubtitle,
        box(titleBox.x, titleBox.y + titleBox.h - 12, titleBox.w, 48),
        BODY_FACE,
        16,
        textColor,
      ),
    ],
  }
}

function pageHeader(
  recipe: Recipe,
  locale: SlideTemplatePreviewLanguage,
  analysis: boolean,
): SpecElement[] {
  const [paper, ink, surface, accent, second] = recipe.colors
  const { bodyTag, bodyTitle, analysisTag, analysisTitle } = COPY[locale]
  const font = recipe.fonts[locale === 'ko' ? 0 : 1]
  const headerArt = drawMotif(recipe.motif, box(1002, 48, 194, 112), recipe.colors)
  const leftAccent =
    recipe.motif === 'results'
      ? [rect(0, 0, 1280, 16, blend([ink, recipe.colors[5]], 0))]
      : recipe.motif === 'capsule'
        ? [{ ...rect(71, 44, 240, 44, accent), shape: 'roundRect' }]
        : [rect(72, 44, 62, 5, recipe.motif === 'exhibit' ? second : accent)]
  return [
    ...leftAccent,
    ...headerArt,
    lineText(analysis ? analysisTag : bodyTag, box(86, 57, 432, 31), BODY_FACE, 12, ink, {
      bold: true,
    }),
    lineText(analysis ? analysisTitle : bodyTitle, box(83, 95, 886, 69), font, 35, ink, {
      bold: true,
    }),
    rect(83, 182, 1114, 2, paper === surface ? accent : surface),
  ]
}

function panel(
  recipe: Recipe,
  locale: SlideTemplatePreviewLanguage,
  b: Box,
  index: number,
): SpecElement[] {
  const [, ink, surface, accent, second, third] = recipe.colors
  const copy = COPY[locale]
  const color =
    recipe.motif === 'fiscal' || recipe.motif === 'lavender'
      ? [accent, second, third, ink][index]!
      : recipe.motif === 'exhibit'
        ? second
        : accent
  const marker =
    recipe.motif === 'strategy' || recipe.motif === 'rings'
      ? ellipse(b.x + 22, b.y + 18, 32, 32, color)
      : rect(
          b.x,
          b.y,
          recipe.motif === 'exhibit' ? 5 : b.w,
          recipe.motif === 'exhibit' ? b.h : 6,
          color,
        )
  const panelInk = recipe.motif === 'map' ? recipe.colors[0] : ink
  return [
    rect(b.x, b.y, b.w, b.h, surface),
    marker,
    lineText(copy.actions[index]!, box(b.x + 22, b.y + 42, b.w - 44, 42), BODY_FACE, 20, panelInk, {
      bold: true,
    }),
    lineText(copy.details[index]!, box(b.x + 22, b.y + 90, b.w - 44, 40), BODY_FACE, 15, panelInk),
  ]
}

function bodyPage(recipe: Recipe, locale: SlideTemplatePreviewLanguage): PageSpec {
  const [paper, , surface, accent, second] = recipe.colors
  const elements = pageHeader(recipe, locale, false)
  switch (recipe.body) {
    case 'rows':
      for (let i = 0; i < 3; i++) {
        elements.push(
          ...panel(
            recipe,
            locale,
            box(
              83 + (recipe.motif === 'pyramid' ? i * 41 : 0),
              207 + i * 151,
              1113 - (recipe.motif === 'pyramid' ? i * 82 : 0),
              136,
            ),
            i,
          ),
        )
      }
      break
    case 'columns':
      for (let i = 0; i < 3; i++) {
        const x = 83 + i * 372
        elements.push(
          ...panel(
            recipe,
            locale,
            box(x, 258 + (recipe.motif === 'strategy' ? i * 19 : 0), 351, 283 - i * 31),
            i,
          ),
        )
        const scale = recipe.motif === 'pyramid' ? 268 : 268 - i * 29
        elements.push(rect(x + 22, 461, scale, 16, i === 1 ? accent : second))
      }
      break
    case 'duo':
      elements.push(
        ...panel(recipe, locale, box(83, 247, 537, 296), 0),
        ...panel(recipe, locale, box(656, 213, 540, 160), 1),
        ...panel(recipe, locale, box(656, 392, 540, 160), 2),
        ...drawMotif(recipe.motif, box(106, 390, 426, 115), recipe.colors),
      )
      break
    case 'square':
      for (let i = 0; i < 4; i++) {
        elements.push(
          ...panel(
            recipe,
            locale,
            box(83 + (i % 2) * 567, 242 + Math.floor(i / 2) * 173, 546, 151),
            i,
          ),
        )
      }
      break
    case 'timeline':
      elements.push(rect(116, 325, 1034, 2, accent))
      for (let i = 0; i < 3; i++) {
        const x = 104 + i * 360
        elements.push(
          ellipse(x + 61, 314, 23, 23, accent),
          ...panel(recipe, locale, box(x, 361, 331, 203), i),
        )
      }
      break
  }
  elements.push(rect(83, 647, 1114, 2, surface === paper ? accent : surface))
  return { background: paper, elements }
}

function tableMetrics(recipe: Recipe, locale: SlideTemplatePreviewLanguage): SpecElement[] {
  const [, ink, surface, accent, second] = recipe.colors
  const c = COPY[locale]
  const elements: SpecElement[] = [
    rect(85, 225, 1107, 354, surface),
    lineText(c.current, box(669, 247, 180, 39), BODY_FACE, 16, ink, { align: 'right', bold: true }),
    lineText(c.goal, box(910, 247, 210, 39), BODY_FACE, 16, ink, { align: 'right', bold: true }),
  ]
  if (recipe.motif === 'capsule') elements.push(rect(95, 477, 1086, 75, accent))
  else
    elements.push(
      outline('rect', 896, 234, 253, 323, recipe.motif === 'exhibit' ? second : accent, 2),
    )
  for (let i = 0; i < 3; i++) {
    const y = 306 + i * 82
    elements.push(
      rect(111, y, 1038, 2, second),
      lineText(c.rows[i]!, box(117, y + 18, 406, 46), BODY_FACE, 21, ink, { bold: true }),
      lineText(String(CURRENT[i]), box(696, y + 18, 150, 44), BODY_FACE, 22, ink, {
        align: 'right',
      }),
      lineText(String(GOAL[i]), box(960, y + 18, 163, 44), BODY_FACE, 25, ink, {
        align: 'right',
        bold: true,
      }),
    )
  }
  return elements
}

function dataMarkers(recipe: Recipe, locale: SlideTemplatePreviewLanguage): SpecElement[] {
  const [paper, ink, surface, accent, second, third] = recipe.colors
  const c = COPY[locale]
  const infoInk = recipe.motif === 'map' ? paper : ink
  const legendColor = recipe.motif === 'quarters' ? ink : accent
  const elements: SpecElement[] = [
    lineText(c.current, box(83, 224, 184, 32), BODY_FACE, 12, ink),
    rect(221, 236, 41, 6, second),
    lineText(c.goal, box(301, 224, 155, 32), BODY_FACE, 12, ink),
    rect(419, 236, 41, 6, legendColor),
  ]
  switch (recipe.analysis) {
    case 'table':
      return tableMetrics(recipe, locale)
    case 'bars':
    case 'corridor':
      for (let i = 0; i < 3; i++) {
        const y = 277 + i * 106
        elements.push(
          rect(83, y, 1113, 90, surface),
          lineText(c.rows[i]!, box(108, y + 26, 248, 48), BODY_FACE, 18, infoInk, { bold: true }),
        )
        SERIES.forEach(({ color, values }, j) => {
          const value = values[i]!
          const x = recipe.analysis === 'corridor' ? 356 + i * 49 : 356
          elements.push(rect(x, y + 19 + j * 30, value * 7, 17, recipe.colors[color]!))
        })
        elements.push(
          lineText(String(GOAL[i]), box(1045, y + 27, 116, 43), BODY_FACE, 23, infoInk, {
            align: 'right',
            bold: true,
          }),
        )
      }
      break
    case 'steps':
      for (let i = 0; i < 3; i++) {
        const x = 84 + i * 376
        const y = 335 - i * 23
        elements.push(
          rect(x, y, 353, 205, surface),
          rect(x, y, 353, 4, accent),
          lineText(c.rows[i]!, box(x + 20, y + 27, 313, 41), BODY_FACE, 18, infoInk, {
            bold: true,
          }),
          lineText(
            String(GOAL[i]),
            box(x + 20, y + 75, 313, 72),
            recipe.fonts[locale === 'ko' ? 0 : 1],
            34,
            infoInk,
            { bold: true },
          ),
          rect(x + 20, y + 167, CURRENT[i]! * 3, 7, second),
        )
      }
      break
    case 'radial':
      for (let i = 0; i < 3; i++) {
        const x = 95 + i * 374
        const y = recipe.motif === 'lens' ? 304 + Math.abs(i - 1) * 26 : 313 - i * 12
        elements.push(
          outline('ellipse', x + 56, y - 15, 212, 212, accent, 2),
          ellipse(x + 63, y - 8, 198, 198, surface),
          lineText(
            String(GOAL[i]),
            box(x + 74, y + 30, 175, 86),
            recipe.fonts[locale === 'ko' ? 0 : 1],
            40,
            infoInk,
            { align: 'center', bold: true },
          ),
          lineText(c.rows[i]!, box(x, 530, 335, 47), BODY_FACE, 18, ink, {
            align: 'center',
            bold: true,
          }),
        )
      }
      if (recipe.motif === 'strategy') elements.push(rect(85, 578, 1110, 17, third))
      break
    case 'matrix':
      for (let i = 0; i < 3; i++) {
        const x = 84 + (i % 2) * 562
        const y = 273 + Math.floor(i / 2) * 150
        elements.push(
          rect(x, y, 543, 128, surface),
          outline('rect', x, y, 543, 128, second),
          lineText(c.rows[i]!, box(x + 20, y + 22, 265, 45), BODY_FACE, 18, infoInk, {
            bold: true,
          }),
          lineText(String(GOAL[i]), box(x + 304, y + 27, 211, 53), BODY_FACE, 27, infoInk, {
            align: 'right',
            bold: true,
          }),
          rect(x + 20, y + 88, CURRENT[i]! * 4, 9, accent),
        )
      }
      break
  }
  return elements
}

function analysisPage(recipe: Recipe, locale: SlideTemplatePreviewLanguage): PageSpec {
  const [paper, ink] = recipe.colors
  return {
    background: paper,
    elements: [
      ...pageHeader(recipe, locale, true),
      ...dataMarkers(recipe, locale),
      lineText(COPY[locale].unit, box(981, 626, 210, 33), BODY_FACE, 12, ink, { align: 'right' }),
    ],
  }
}

function localized(
  page: (language: SlideTemplatePreviewLanguage) => PageSpec,
): SlideTemplateSample {
  return { ko: page('ko'), en: page('en') }
}

function createTemplate(recipe: Recipe): SlideTemplate {
  const source = DESIGN_DIVERSITY_SOURCES.find((entry) => entry.slug === recipe.slug)
  if (!source) throw new Error(`Missing design source ${recipe.slug}`)
  const [paper, ink, surface, accent, second, third] = recipe.colors
  const [title, latinTitle] = recipe.fonts
  return {
    id: source.id,
    name: source.name,
    source: source.source,
    useCases: source.useCases,
    scheme: recipe.scheme ?? 'light',
    description: source.signature,
    fonts: { title, latinTitle, body: BODY_FACE },
    palette: recipe.colors,
    ...(recipe.effects ? { effects: recipe.effects } : {}),
    styleSheet: [
      `Backgrounds: ${paper} page field, ${surface} inset surfaces. Palette: text ${ink}, primary accent ${accent}, secondary ${second}, supporting ${third}.`,
      `Fonts: Korean headlines ${title}, Latin headlines ${latinTitle}, text and labels ${BODY_FACE}. Use 35–44 pt titles, 15–22 pt body and 12 pt supporting labels.`,
      `Signature devices: ${recipe.rule}`,
      `Layout library: opening with a large two-line title and a dedicated motif plate; body organized as ${recipe.body}; analysis as ${recipe.analysis} with concise labels on a shared baseline. Leave a large margin for the summary statement.`,
      'Keep each accent tied to a finding. Draw the motif using editable PowerPoint elements and use the same device for the opening, evidence and closing.',
    ].join('\n'),
    sampleCover: localized((locale) => coverPage(recipe, locale)),
    sampleBody: localized((locale) => bodyPage(recipe, locale)),
    sampleAnalysis: {
      kind: recipe.analysis === 'table' ? 'table' : 'diagram',
      samples: localized((locale) => analysisPage(recipe, locale)),
    },
  }
}

export const DESIGN_DIVERSITY_PART_3: readonly SlideTemplate[] = RECIPES.map(createTemplate)

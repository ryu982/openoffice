import type { PageSpec, SpecText } from '../../page-spec'
import type {
  SlideTemplate,
  SlideTemplateEffect,
  SlideTemplateFonts,
  SlideTemplatePreviewLanguage,
} from '../contract'
import { DESIGN_DIVERSITY_SOURCES } from '../design-diversity-sources'
import { drawMotif, ramp } from './part-2-motifs'
import type { Motif } from './part-2-motifs'

type Cover = 'left' | 'right' | 'stack' | 'center' | 'offset'
type Pair = readonly [ko: string, en: string]

interface Design {
  motif: Motif
  scheme: SlideTemplate['scheme']
  description: string
  direction: string
  colors: readonly [background: string, field: string, ink: string, rule: string]
  accents: readonly [string, string, string]
  fonts: SlideTemplateFonts
  cover: Cover
  effects?: readonly SlideTemplateEffect[]
  titleRamp?: true
  rankTable?: true
}

const DESIGNS: readonly Design[] = [
  {
    motif: 'trace',
    scheme: 'light',
    cover: 'left',
    description:
      'Indigo traces and endpoint rings put measured results first in a clean financial briefing.',
    direction:
      'Use generous white margins, pale panels with hard edges and indigo only for the point that changed. Start a trace line at a known value, continue through discrete steps, and finish in a hollow endpoint ring. Render the trace as an editable path. Set key figures larger than explanatory text and align units across comparisons.',
    colors: ['#FFFFFF', '#F6F9FC', '#0A2540', '#E3E8EE'],
    accents: ['#5A55E0', '#7C78F0', '#A9A6F2'],
    fonts: { title: 'Pretendard', body: 'Pretendard', latinTitle: 'Space Grotesk' },
    effects: ['geometry'],
  },
  {
    motif: 'instrument',
    scheme: 'dark',
    cover: 'right',
    description:
      'A charcoal instrument panel uses calibrated dimension lines and a restrained violet signal.',
    direction:
      'Frame evidence as a technical instrument panel. Draw dimension-line ticks, a dashed teal datum and a fine diagonal section hatch. Use a low-alpha radial gradient behind one corner, keeping labels neutral and treating teal as a reference measurement. Reserve violet for the observation being tested.',
    colors: ['#0E0E11', '#16161A', '#F4F4F5', '#3F3F48'],
    accents: ['#8B7BF0', '#3FB8C4', '#B9AFF6'],
    fonts: { title: 'Pretendard', body: 'Pretendard', latinTitle: 'Space Grotesk' },
    effects: ['alpha', 'gradient-fill', 'dash'],
  },
  {
    motif: 'arch',
    scheme: 'light',
    cover: 'center',
    description:
      'A coral sun and soft architectural arches bring a hospitable rhythm to service plans.',
    direction:
      'Leave the field white, then use a custom editable arch to frame a view or key observation. Anchor a coral sun inside the arch and repeat the curved horizon as two thin lines. Use a gentle gradient inside the arch only. Keep figures and the service rhythm readable beside the arch.',
    colors: ['#FFFFFF', '#FBF7F4', '#2B2B2E', '#EDE8E4'],
    accents: ['#F4625F', '#FBD9D7', '#D9524F'],
    fonts: { title: 'Noto Serif KR', body: 'Pretendard', latinTitle: 'Playfair Display' },
    effects: ['geometry', 'gradient-fill'],
  },
  {
    motif: 'steps',
    scheme: 'light',
    cover: 'stack',
    description:
      'A black step profile and ruled baseline give monochrome evidence the feel of a drafting sheet.',
    direction:
      'Build the silhouette and the stepped data plot from the same angles. Use only white, black and gray for ruled blocks, thin baselines and a drafting title block. Draw the stepped contour as an editable closed path. Distinguish successive values by step height and accompany observations with direct labels.',
    colors: ['#FFFFFF', '#F2F2F2', '#000000', '#CCCCCC'],
    accents: ['#000000', '#666666', '#999999'],
    fonts: { title: 'Pretendard', body: 'Pretendard', latinTitle: 'Space Grotesk' },
    effects: ['geometry'],
    rankTable: true,
  },
  {
    motif: 'wave',
    scheme: 'dark',
    cover: 'stack',
    description: 'Mirrored waveform bars and duotone display type make a dark, high-energy report.',
    direction:
      'Place mirrored coral-to-violet gradient bars around a single horizontal baseline so data reads like a waveform. Use the same pair as an editable text gradient on the largest heading. Keep the data captions pale and reserve the contrasting teal for section changes. Keep the darkest field behind the quieter evidence.',
    colors: ['#121212', '#1E1E1E', '#E8E8E8', '#3A3A3A'],
    accents: ['#FF6B4A', '#7B3FF2', '#1FB6C9'],
    fonts: { title: 'Black Han Sans', body: 'Pretendard', latinTitle: 'Bebas Neue' },
    effects: ['gradient-fill', 'gradient-text'],
    titleRamp: true,
  },
  {
    motif: 'measured',
    scheme: 'light',
    cover: 'right',
    description: 'A cream tabletop and fine measurement marks organize the story of one service.',
    direction:
      'Use cream space and serif typography for one item at a time. Build an editable still life from terracotta components arranged above a plain floor plane. Draw dimension ticks and thin leaders from visible parts to short explanations. Separate component roles and avoid ornament around a data comparison.',
    colors: ['#F7F4EE', '#FCFAF5', '#1F1B16', '#DAD3C4'],
    accents: ['#B5503A', '#C46A55', '#E9C8BC'],
    fonts: { title: 'Noto Serif KR', body: 'Pretendard', latinTitle: 'Playfair Display' },
  },
  {
    motif: 'letterbox',
    scheme: 'dark',
    cover: 'center',
    description: 'A letterboxed stage with an amber aperture supports a film-paced keynote.',
    direction:
      'Use a deep black stage, horizontal letterbox bands and strong negative space. A single amber slit uses a horizontal gradient with transparent ends. Give captions the same position across sections and use a row of edit frames for chronology. Use the foreground white for titles and leave the amber for one aperture or decision.',
    colors: ['#000000', '#0E0E0E', '#F5F5F7', '#4A4A4E'],
    accents: ['#E8B341', '#F2CE7A', '#4D3910'],
    fonts: { title: 'Pretendard', body: 'Pretendard', latinTitle: 'Bebas Neue' },
    effects: ['gradient-fill', 'alpha'],
  },
  {
    motif: 'pixel',
    scheme: 'light',
    cover: 'offset',
    description: 'Asymmetric orange, cobalt and green blocks break into a stepped pixel edge.',
    direction:
      'Use large solid fields as the structure of the slide. Break a far edge into a few isolated squares, then align oversized type and metrics to the unbroken field. Keep a small number of overlaid labels on the clear area. Change the proportions of color blocks between cover, briefing and comparison.',
    colors: ['#FFFFFF', '#FFFFFF', '#141414', '#E0E0E0'],
    accents: ['#F0531C', '#1D4ED8', '#1B6E4A'],
    fonts: { title: 'Black Han Sans', body: 'Pretendard', latinTitle: 'Archivo Black' },
  },
  {
    motif: 'horizon',
    scheme: 'mixed',
    cover: 'left',
    description: 'A navy boardroom page uses conclusion headlines and a rising blue horizon.',
    direction:
      'Use a complete conclusion as the serif title and set it apart from the evidence. Start the cover on navy, then alternate with a white analysis field. Draw two fine rising horizon curves as editable paths and place one brighter endpoint. Keep financial or service comparisons aligned to fixed rule edges.',
    colors: ['#FFFFFF', '#14213D', '#14213D', '#C7D0DD'],
    accents: ['#2563EB', '#7CA0F0', '#A8B4C6'],
    fonts: { title: 'Noto Serif KR', body: 'Pretendard', latinTitle: 'Playfair Display' },
    effects: ['geometry'],
    rankTable: true,
  },
  {
    motif: 'seal',
    scheme: 'mixed',
    cover: 'center',
    description:
      'A sepia archive page frames its subject with a gold double border and an engraved rosette.',
    direction:
      'Center the serif display hierarchy inside thin double frames. Build an anonymous engraving from slightly different rotated oval outlines and concentric hairlines, with no company mark or lettering. Alternate parchment and deep brown sections. Use dates and events in the same rhythm as an archival chronology.',
    colors: ['#EDE6D6', '#F4EFE3', '#3A2E1F', '#CDC4B1'],
    accents: ['#A8893E', '#C7B382', '#826933'],
    fonts: { title: 'Noto Serif KR', body: 'Pretendard', latinTitle: 'Playfair Display' },
    effects: ['rotation'],
  },
  {
    motif: 'isometric',
    scheme: 'light',
    cover: 'right',
    description:
      'A cool gray architectural field places cobalt volumes on an editable isometric plane.',
    direction:
      'Draw solid projected blocks on a pale axonometric plane with three separate editable faces. Show the active addition with a cobalt top and darker side faces. Keep captions flat and use fine outside leaders so text never shares the projection. Change volume height to encode magnitudes in analysis.',
    colors: ['#EEF1F5', '#FFFFFF', '#1B2330', '#C6CDD8'],
    accents: ['#3B6FE0', '#2C53AC', '#1E3A7E'],
    fonts: { title: 'Pretendard', body: 'Pretendard', latinTitle: 'Space Grotesk' },
    effects: ['geometry'],
  },
  {
    motif: 'ghost',
    scheme: 'light',
    cover: 'left',
    description:
      'Dashed hypothesis frames separate observed results from work still awaiting confirmation.',
    direction:
      'Use an action sentence above a disciplined white field. Paint confirmed values in slate; draw unconfirmed values with diagonal native pattern fills and dashed borders. Use navy for the hypothesis being tested. Give the space beneath each chart to one short evidence requirement.',
    colors: ['#FFFFFF', '#FFFFFF', '#1A1A1A', '#C9CDD3'],
    accents: ['#1F3A5F', '#7A828F', '#3D4350'],
    fonts: { title: 'Pretendard', body: 'Pretendard', latinTitle: 'Space Grotesk' },
    effects: ['dash', 'pattern'],
    rankTable: true,
  },
  {
    motif: 'axes',
    scheme: 'dark',
    cover: 'offset',
    description:
      'Indigo and cyan evoke a floor plan with axis markers, ruled dimensions and a title block.',
    direction:
      'Keep a deep indigo sheet inside a cyan double frame. Draw the plan as editable paths and align circle axis markers to measured dashed lines. Set a small divided title block at the lower right. Group related information by the structural grid, with data labels clear of the plan itself.',
    colors: ['#0E1B3D', '#0E1B3D', '#E8EEF7', '#2A4A8C'],
    accents: ['#4FC8E8', '#8FA3C8', '#3A5DA0'],
    fonts: { title: 'Pretendard', body: 'Pretendard', latinTitle: 'Space Grotesk' },
    effects: ['dash', 'geometry'],
  },
  {
    motif: 'dots',
    scheme: 'light',
    cover: 'right',
    description:
      'An editorial paper field illustrates quantities with rows of ink dots and one red mark.',
    direction:
      'Compose the slide with a serif headline and rules like a printed graphic feature. Use repeated editable circles as unit marks and highlight one dot or series in ink red. Apply the red to only one item on the slide. Set the unit and outcome in a clear nearby annotation.',
    colors: ['#F6F3EC', '#F6F3EC', '#1C1A17', '#C8C2B4'],
    accents: ['#B22B1F', '#33302A', '#9A9488'],
    fonts: { title: 'Noto Serif KR', body: 'Pretendard', latinTitle: 'Playfair Display' },
  },
  {
    motif: 'capsule',
    scheme: 'light',
    cover: 'offset',
    description:
      'A diagonal violet-to-coral capsule and ripples carry the same signal as the leading number.',
    direction:
      'Angle an editable oversize capsule across the feature zone and echo it with two outlines. Use the violet-to-coral gradient in the capsule and one large editable text run. Surround that focal pair with plain lilac-white space and compact dark labels. Keep all supporting numbers close to the shared baseline.',
    colors: ['#FBFAFE', '#FFFFFF', '#211B33', '#ECE8F4'],
    accents: ['#7C3AED', '#FB6F5C', '#E9E0FB'],
    fonts: { title: 'Black Han Sans', body: 'Pretendard', latinTitle: 'Archivo Black' },
    effects: ['gradient-fill', 'gradient-text', 'rotation'],
    titleRamp: true,
  },
  {
    motif: 'interlock',
    scheme: 'light',
    cover: 'stack',
    description:
      'Notched charcoal, amber and teal blocks link an impact story into editable stages.',
    direction:
      'Interlock flat shape edges with a chevron notch so consecutive phases read like one physical strip. Keep every tile editable. Separate silhouette and labels, using contrasting text and the clear white field for supporting numbers. Repeat the same three colors in the comparison diagram.',
    colors: ['#FFFFFF', '#EEEEEF', '#2A2D34', '#E2E2E3'],
    accents: ['#2A2D34', '#E8A317', '#1F8A82'],
    fonts: { title: 'Black Han Sans', body: 'Pretendard', latinTitle: 'Archivo Black' },
    effects: ['geometry'],
  },
  {
    motif: 'prism',
    scheme: 'dark',
    cover: 'left',
    description: 'A dark optical exhibit splits a white beam into cyan, magenta and amber rays.',
    direction:
      'Show a single white input beam separating into three colored rays at a translucent triangle. Use editable geometry, linear gradient strokes and point glows on the outgoing rays. Set the strongest title in an editable spectrum text gradient. Keep labels pale and the darkest ink behind the beam.',
    colors: ['#0B0E1A', '#141A2E', '#E8EAF0', '#1E2336'],
    accents: ['#22D3EE', '#D946EF', '#FBBF24'],
    fonts: { title: 'Pretendard', body: 'Pretendard', latinTitle: 'Space Grotesk' },
    effects: ['gradient-stroke', 'gradient-text', 'alpha', 'geometry', 'glow'],
    titleRamp: true,
  },
  {
    motif: 'bloom',
    scheme: 'light',
    cover: 'right',
    description: 'Overlapping lilac, mint and peach bubbles soften a structured research report.',
    direction:
      'Layer three translucent pastel circles with intentional overlap. Set one white rounded evidence card in front of the bloom with a colored outer shadow. Keep functional labels in dark ink and leave the comparison of participant counts readable against white.',
    colors: ['#FAF7F4', '#FFFFFF', '#3A3640', '#D6CFC7'],
    accents: ['#C9BEEB', '#A6DAC9', '#F2C9AE'],
    fonts: { title: 'Gowun Dodum', body: 'Pretendard', latinTitle: 'Space Grotesk' },
    effects: ['alpha', 'outer-shadow'],
    rankTable: true,
  },
  {
    motif: 'drawer',
    scheme: 'light',
    cover: 'offset',
    description: 'A stack of tabbed paper records turns an archive report into a legible catalog.',
    direction:
      'Stack outlined index drawers with staggered tabs and align short record rules at consistent heights. Use brown ink on pale archival paper, serif titles and compact technical label type. Keep accession marks, evidence and status as distinct fields when arranging rows.',
    colors: ['#EFE9DD', '#F6F2E8', '#33302A', '#C9C0AC'],
    accents: ['#33302A', '#7A7468', '#9A9180'],
    fonts: { title: 'Noto Serif KR', body: 'Pretendard', latinTitle: 'Space Grotesk' },
    rankTable: true,
  },
  {
    motif: 'orbit',
    scheme: 'light',
    cover: 'left',
    description:
      'Thin concentric rings bring a quiet visual structure to connected services and decisions.',
    direction:
      'Use thin concentric orbits and hollow nodes on warm sand. Draw a single connecting line and fill just the node that marks the conclusion in terracotta. Keep the larger outer ring translucent and leave open breathing room around each node. Make the supporting service counts as short as the diagram labels.',
    colors: ['#F2EBDF', '#FBF7EF', '#3D3528', '#D6CCB8'],
    accents: ['#C2693F', '#8C4C2D', '#DEB097'],
    fonts: { title: 'Gowun Batang', body: 'Pretendard', latinTitle: 'Playfair Display' },
    effects: ['alpha'],
  },
]

const WHITE = '#FFFFFF'
const BLACK = '#000000'

const COPY = {
  cover: {
    caption: ['2026 공공 도서관', '2026 PUBLIC LIBRARY'],
    title: [
      ['도서관', 'Library'],
      ['운영안', 'service plan'],
    ],
    note: ['저녁 개관 시간을 늘리는 제안', 'A proposal for longer evening hours'],
  },
  body: {
    caption: ['운영 개선안', 'SERVICE PROPOSAL'],
    title: [
      ['저녁 시간', 'Longer evening'],
      ['연장 운영', 'hours'],
    ],
    points: [
      ['금요일 개관 시간을 연장합니다.', 'Stay open later on Fridays.'],
      ['저녁 안내 데스크를 운영합니다.', 'Staff the evening service desk.'],
    ],
    context: ['8주 뒤 이용 건수를 비교합니다.', 'Compare visits after eight weeks.'],
  },
  analysis: {
    caption: ['주간 이용 현황', 'WEEKLY VISITS'],
    title: ['요일·시간대별 이용', 'Visits by session'],
    rows: [
      { label: ['평일 낮', 'Weekday daytime'], value: 240 },
      { label: ['토요일 낮', 'Saturday daytime'], value: 310 },
      { label: ['금요일 저녁', 'Friday evening'], value: 190 },
    ],
  },
} as const

type Box = [x: number, y: number, width: number, height: number]

function makePage(
  design: Design,
  role: 'cover' | 'body' | 'analysis',
  lang: SlideTemplatePreviewLanguage,
): PageSpec {
  const { motif, accents, fonts } = design
  const [base, field, ink, rule] = design.colors
  const [a, b, c] = accents
  const index = lang === 'ko' ? 0 : 1
  const navyCover = role === 'cover' && motif === 'horizon'
  const background = navyCover ? field : base
  const foreground = navyCover ? WHITE : ink
  const elements: PageSpec['elements'] = []

  function text(
    copy: Pair | string,
    [x, y, w, h]: Box,
    sizePt: number,
    options: { bold?: true; centered?: true; head?: true; color?: string; gradient?: true } = {},
  ) {
    const element: SpecText = {
      type: 'text',
      x,
      y,
      w,
      h,
      valign: 'middle',
      paragraphs: [
        {
          align: options.centered ? 'center' : 'left',
          runs: [
            {
              text: typeof copy === 'string' ? copy : copy[index],
              sizePt,
              color: options.color ?? foreground,
              font: options.head
                ? lang === 'en'
                  ? (fonts.latinTitle ?? fonts.title)
                  : fonts.title
                : fonts.body,
              ...(options.bold ? { bold: true } : {}),
              ...(options.gradient ? { gradient: ramp(a, motif === 'prism' ? c : b, 30) } : {}),
            },
          ],
        },
      ],
    }
    elements.push(element)
  }

  function ruleAt(x: number, y: number, w: number, color: string, h = 2) {
    elements.push({ type: 'shape', shape: 'rect', x, y, w, h, fill: color })
  }

  function art(box: Box) {
    elements.push(
      ...drawMotif(motif, box, { ink: motif === 'letterbox' ? BLACK : ink, field, rule, accents }),
    )
  }

  if (role === 'cover') {
    const { caption, title, note } = COPY.cover
    const isCentered = design.cover === 'center'
    const tx = design.cover === 'right' ? 696 : 76
    const full = design.cover === 'center' || design.cover === 'stack'
    const width = full ? 1128 : 510
    const top = full ? 46 : design.cover === 'offset' ? 117 : 196
    const alignment = isCentered ? { centered: true as const } : {}
    if (design.cover === 'right') art([55, 128, 594, 392])
    else if (isCentered) art([306, 314, 668, 330])
    else if (design.cover === 'stack') art([93, 316, 1094, 322])
    else if (design.cover === 'offset') art([557, 210, 651, 357])
    else art([620, 129, 587, 396])
    text(caption, [tx, top, width, 31], 14, { ...alignment, bold: true })
    const titleFormat = {
      ...alignment,
      bold: true as const,
      head: true as const,
      ...(design.titleRamp ? { gradient: true as const } : {}),
    }
    text(title[0], [tx, top + 38, width, 88], full ? 54 : 57, titleFormat)
    text(title[1], [tx, top + 124, width, 88], full ? 54 : 57, titleFormat)
    text(note, [tx, top + 224, width, 34], 16, alignment)
  } else if (role === 'body') {
    const { caption, title, points, context } = COPY.body
    const right = design.cover === 'left' || design.cover === 'offset'
    const tx = right ? 727 : 75
    const artX = right ? 61 : 634
    art([artX, 157, 585, 396])
    text(caption, [tx, 115, 440, 28], 14, { bold: true })
    text(title[0], [tx, 157, 477, 70], 39, { head: true, bold: true })
    text(title[1], [tx, 227, 477, 70], 39, { head: true, bold: true })
    ruleAt(tx, 326, 405, rule)
    points.forEach((copy, i) => {
      ruleAt(tx, 372 + i * 57, 7, a, 7)
      text(copy, [tx + 23, 357 + i * 57, 420, 38], 17)
    })
    text(context, [tx, 519, 469, 38], 15)
  } else {
    const { caption, title, rows } = COPY.analysis
    const chartLeft = design.cover === 'left' || design.cover === 'center'
    const tx = chartLeft ? 733 : 79
    const artX = chartLeft ? 59 : 612
    text(caption, [79, 66, 500, 29], 14, { bold: true })
    text(title, [79, 111, 1120, 73], 38, { head: true, bold: true })
    ruleAt(79, 211, 1123, rule)
    art([artX, 255, 604, 331])
    rows.forEach(({ label, value }, i) => {
      const y = 270 + i * 103
      text(label, [tx, y, 260, 40], 17)
      text(String(value), [tx + 277, y - 8, 152, 48], 25, { bold: true, head: true })
      if (design.rankTable) ruleAt(tx, y + 51, 420, rule)
      else ruleAt(tx, y + 47, value, i === 1 ? a : b, 7)
    })
  }

  return { background, elements }
}

function makeTemplate(design: Design, index: number): SlideTemplate {
  const source = DESIGN_DIVERSITY_SOURCES[index + 20]!
  const { fonts, colors, accents } = design
  const [base, field, ink, rule] = colors
  return {
    id: source.id,
    name: source.name,
    description: design.description,
    source: source.source,
    scheme: design.scheme,
    useCases: source.useCases,
    fonts,
    palette: [...new Set([...colors, ...accents, WHITE, BLACK])],
    ...(design.effects ? { effects: design.effects } : {}),
    styleSheet: [
      `Canvas: 1280 × 720; leave a clear margin for the main title and one distinct evidence area.`,
      `Palette: canvas ${base}, field ${field}, text ${ink}, rule ${rule}, accents ${accents.join(', ')}.`,
      `Type: titles in ${fonts.title}, Latin displays in ${fonts.latinTitle ?? fonts.title}, labels in ${fonts.body}.`,
      `Signature: ${design.direction}`,
      design.rankTable
        ? 'Analysis: use ruled rows with left labels and a fixed numeric column.'
        : 'Analysis: label each comparison and show magnitude with lengths or editable marks.',
      'Roles: put the subject and proposal on the cover, a single decision on the body, and measurable evidence on analysis.',
    ].join('\n'),
    sampleCover: { ko: makePage(design, 'cover', 'ko'), en: makePage(design, 'cover', 'en') },
    sampleBody: { ko: makePage(design, 'body', 'ko'), en: makePage(design, 'body', 'en') },
    sampleAnalysis: {
      kind: design.rankTable ? 'table' : 'diagram',
      samples: { ko: makePage(design, 'analysis', 'ko'), en: makePage(design, 'analysis', 'en') },
    },
  }
}

export const DESIGN_DIVERSITY_PART_2: readonly SlideTemplate[] = DESIGNS.map(makeTemplate)

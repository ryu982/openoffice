import type { SlideTemplate, SlideTemplateEffect, SlideTemplateUseCase } from './contract'

export const DESIGN_DIVERSITY_SOURCE_REPO = 'epoko77-ai/design-diversity'
export const DESIGN_DIVERSITY_SOURCE_COMMIT = 'a9c6336c5a79b404863e7511a9a40e460b793264'

export interface DesignDiversitySource {
  slug: string
  id: string
  name: string
  source: SlideTemplate['source']
  useCases: readonly SlideTemplateUseCase[]
  signature: string
  signatureReference: 'catalog.json#packs[].summary'
  slideCount: number
  /** Numbers identify the original ppt/slides/slideN.xml parts. */
  effectReferences: Readonly<Partial<Record<SlideTemplateEffect, number>>>
}

type PackReference = Omit<DesignDiversitySource, 'id' | 'source' | 'signatureReference'>

/** The ordered PPT subset of the pinned catalog. Effects are examples from the PPTX parts. */
const PACK_REFERENCES: readonly PackReference[] = [
  {
    slug: 'ppt-consulting-precision-grid',
    name: 'Precision Briefing',
    useCases: ['report', 'data'],
    signature:
      'A cobalt highlight interrupts an otherwise monochrome grid of exhibits and footnotes.',
    slideCount: 20,
    effectReferences: { dash: 4, rotation: 13 },
  },
  {
    slug: 'ppt-keynote-minimal-fullbleed',
    name: 'Luminous Stage',
    useCases: ['intro'],
    signature:
      'A thin blue rim lights the edge of a dark disc on alternating dark and light stages.',
    slideCount: 20,
    effectReferences: { 'gradient-fill': 2, alpha: 2, rotation: 6, dash: 8, geometry: 12 },
  },
  {
    slug: 'ppt-editorial-magazine',
    name: 'Sunline Editorial',
    useCases: ['intro', 'report'],
    signature: 'A vermilion sun and concentric hairlines accompany a full-width serif masthead.',
    slideCount: 20,
    effectReferences: { 'gradient-fill': 2, alpha: 2, rotation: 2, dash: 14 },
  },
  {
    slug: 'ppt-neo-brutalism',
    name: 'Offset Poster',
    useCases: ['intro'],
    signature:
      'Oversized type echoes in offset steps between primary blocks with heavy black outlines.',
    slideCount: 21,
    effectReferences: { rotation: 2, dash: 7 },
  },
  {
    slug: 'ppt-glassmorphism',
    name: 'Layered Glass',
    useCases: ['intro'],
    signature:
      'Translucent lenses with gradient rims overlap colored radial halos behind rounded panels.',
    slideCount: 20,
    effectReferences: { 'gradient-fill': 2, alpha: 2, 'gradient-stroke': 2, dash: 6, geometry: 7 },
  },
  {
    slug: 'ppt-korea-policy-navy',
    name: 'Policy Grid',
    useCases: ['report', 'data'],
    signature: 'A navy heading and four-by-three initiative grid emphasize selected cells in blue.',
    slideCount: 20,
    effectReferences: { alpha: 2, dash: 3, rotation: 8 },
  },
  {
    slug: 'ppt-dark-tech',
    name: 'Trace Rail',
    useCases: ['intro', 'data'],
    signature:
      'A stepped trace rail links cyan and violet spans across a charcoal technical brief.',
    slideCount: 20,
    effectReferences: { dash: 2, alpha: 2, glow: 2, geometry: 12, 'gradient-fill': 12 },
  },
  {
    slug: 'ppt-hand-drawn-sketch',
    name: 'Marker Notebook',
    useCases: ['lesson', 'report'],
    signature:
      'A looping coral marker stroke crosses irregular pen lines and mustard highlights on dotted paper.',
    slideCount: 21,
    effectReferences: { geometry: 2, alpha: 2, rotation: 2, dash: 3 },
  },
  {
    slug: 'ppt-data-infographic-heavy',
    name: 'Unit Tile Analysis',
    useCases: ['report', 'data'],
    signature:
      'Unit tiles encode quantities with fixed category colors and compact numbered figures.',
    slideCount: 21,
    effectReferences: {
      alpha: 2,
      'gradient-fill': 2,
      rotation: 2,
      'gradient-text': 2,
      geometry: 4,
      dash: 4,
      pattern: 6,
    },
  },
  {
    slug: 'ppt-monochrome-risk',
    name: 'Limit Line',
    useCases: ['report', 'data'],
    signature:
      'A strong limit rule and diagonal hatching distinguish exceptions on grayscale pages.',
    slideCount: 22,
    effectReferences: { geometry: 2, dash: 7, rotation: 11 },
  },
  {
    slug: 'ppt-memphis-retro-90s',
    name: 'Squiggle Festival',
    useCases: ['intro', 'lesson'],
    signature:
      'A looping ribbon, scattered primary shapes and hard offset shadows frame an exact grid.',
    slideCount: 19,
    effectReferences: { 'outer-shadow': 2, geometry: 2, rotation: 2, dash: 3 },
  },
  {
    slug: 'ppt-minimal-mono-note',
    name: 'Margin Notes',
    useCases: ['lesson', 'report'],
    signature:
      'Line numbers, checkbox marks and a cursor turn white pages into an annotated draft.',
    slideCount: 21,
    effectReferences: { dash: 7 },
  },
  {
    slug: 'ppt-botanical-organic',
    name: 'Botanical Paper',
    useCases: ['report', 'intro'],
    signature: 'Stem curves and pebble shapes frame muted earth-tone findings on a linen field.',
    slideCount: 21,
    effectReferences: { 'gradient-fill': 2, geometry: 2, alpha: 2, rotation: 7, dash: 10 },
  },
  {
    slug: 'ppt-vivid-gradient-future',
    name: 'Spectrum Trajectory',
    useCases: ['intro', 'data'],
    signature:
      'A widening curved ribbon carries four spectrum colors through a technology roadmap.',
    slideCount: 18,
    effectReferences: { 'gradient-fill': 2, geometry: 2, alpha: 2, 'gradient-text': 4, dash: 7 },
  },
  {
    slug: 'ppt-print-first-newspaper',
    name: 'Newsprint Columns',
    useCases: ['report', 'lesson'],
    signature:
      'A double-rule masthead, tightly spaced columns and editable halftone shapes evoke newsprint.',
    slideCount: 21,
    effectReferences: { geometry: 2, dash: 3 },
  },
  {
    slug: 'ppt-swiss-editorial-bold',
    name: 'Modular Wayfinding',
    useCases: ['intro', 'lesson'],
    signature:
      'A right-angle wayfinding arrow intersects oversized type and a strict modular grid.',
    slideCount: 21,
    effectReferences: { alpha: 2, rotation: 2, geometry: 2, dash: 7 },
  },
  {
    slug: 'ppt-bauhaus-geometric',
    name: 'Primary Geometry',
    useCases: ['lesson', 'data'],
    signature:
      'Blue circles, yellow triangles and red squares double as diagrams with construction lines.',
    slideCount: 21,
    effectReferences: { geometry: 2, rotation: 6, dash: 17 },
  },
  {
    slug: 'ppt-expressive-material',
    name: 'Soft Contours',
    useCases: ['intro', 'lesson'],
    signature: 'A soft-lobed silhouette gains corners between sections beside rounded data forms.',
    slideCount: 20,
    effectReferences: { geometry: 2, rotation: 2, dash: 9, alpha: 16 },
  },
  {
    slug: 'ppt-luxury-editorial-serif',
    name: 'Windowlight Editorial',
    useCases: ['intro', 'report'],
    signature:
      'Diagonal windowlight crosses alternating charcoal and ivory pages with large serif headings.',
    slideCount: 20,
    effectReferences: { 'gradient-fill': 4, geometry: 4, alpha: 4, dash: 13 },
  },
  {
    slug: 'ppt-startup-pitch-colorful',
    name: 'Round-the-Clock Pitch',
    useCases: ['intro', 'data'],
    signature:
      'A twenty-four-hour dial joins chapter-colored fields from an indigo start to an amber close.',
    slideCount: 21,
    effectReferences: { alpha: 2, dash: 7, rotation: 16 },
  },
  {
    slug: 'ppt-precision-fintech-deck',
    name: 'Endpoint Metrics',
    useCases: ['report', 'data'],
    signature:
      'An indigo trace ends in a distinct ring beside oversized numerals on cool stepped panels.',
    slideCount: 20,
    effectReferences: { 'gradient-fill': 2, alpha: 2, geometry: 2, dash: 2 },
  },
  {
    slug: 'ppt-engineered-dark-deck',
    name: 'Instrument Sheet',
    useCases: ['report', 'data'],
    signature: 'Fine dimension lines and section hatching sit on a charcoal instrumentation grid.',
    slideCount: 20,
    effectReferences: { 'gradient-fill': 2, alpha: 2, geometry: 2, dash: 2, rotation: 4 },
  },
  {
    slug: 'ppt-warm-hospitality-deck',
    name: 'Arch and Sun',
    useCases: ['intro', 'report'],
    signature:
      'Coral arches and a sun disc translate into arch-shaped bars and semicircular data rings.',
    slideCount: 20,
    effectReferences: { alpha: 2, 'gradient-fill': 2, geometry: 4, dash: 11, rotation: 12 },
  },
  {
    slug: 'ppt-monochrome-infrastructure-deck',
    name: 'Infrastructure Profile',
    useCases: ['report', 'data'],
    signature: 'A black step profile doubles as a skyline and a chart above drafting-style labels.',
    slideCount: 21,
    effectReferences: { geometry: 2, dash: 2, rotation: 9 },
  },
  {
    slug: 'ppt-expressive-soundwave-deck',
    name: 'Waveform Review',
    useCases: ['intro', 'data'],
    signature: 'A two-tone mirrored wave encodes data alongside expressive typography on black.',
    slideCount: 20,
    effectReferences: { 'gradient-text': 2, 'gradient-fill': 2, dash: 6, rotation: 8 },
  },
  {
    slug: 'ppt-editorial-product-deck',
    name: 'Measured Product',
    useCases: ['intro', 'report'],
    signature:
      'Technical dimensions and exploded-view callouts surround a terracotta object on cream.',
    slideCount: 21,
    effectReferences: { alpha: 2, rotation: 2, dash: 10, geometry: 10 },
  },
  {
    slug: 'ppt-cinematic-keynote-deck',
    name: 'Letterbox Stage',
    useCases: ['intro'],
    signature:
      'A horizontal amber slit lights a black letterbox stage paced by sparse title cards.',
    slideCount: 20,
    effectReferences: { 'gradient-fill': 2, alpha: 2, rotation: 4, dash: 6, geometry: 6 },
  },
  {
    slug: 'ppt-confident-color-block-deck',
    name: 'Pixel Edge',
    useCases: ['intro', 'data'],
    signature:
      'Asymmetric cobalt, green and orange blocks break into square pixels at their seams.',
    slideCount: 21,
    effectReferences: { rotation: 11, dash: 20 },
  },
  {
    slug: 'ppt-strategy-navy-deck',
    name: 'Horizon Strategy',
    useCases: ['report', 'data'],
    signature:
      'A low horizon arc connects navy dividers with serif conclusions and financial exhibits.',
    slideCount: 21,
    effectReferences: { geometry: 2, dash: 2, alpha: 6, rotation: 10 },
  },
  {
    slug: 'ppt-heritage-luxury-deck',
    name: 'Sepia Archive',
    useCases: ['intro', 'report'],
    signature:
      'A gold rosette and fine double frame organize a centered chronology on sepia pages.',
    slideCount: 20,
    effectReferences: { geometry: 2, rotation: 2, dash: 3 },
  },
  {
    slug: 'ppt-isometric-platform-deck',
    name: 'Isometric Platform',
    useCases: ['intro', 'data'],
    signature:
      'Cobalt-tinted solids and outline-only wireframes distinguish existing and future components.',
    slideCount: 20,
    effectReferences: { alpha: 2, geometry: 2, dash: 5, rotation: 17 },
  },
  {
    slug: 'ppt-mckinsey-ghost-deck',
    name: 'Hypothesis Frames',
    useCases: ['report', 'data'],
    signature:
      'Dashed contours and fine diagonal hatching mark hypotheses beneath sentence-style titles.',
    slideCount: 20,
    effectReferences: { dash: 2, geometry: 2, rotation: 13 },
  },
  {
    slug: 'ppt-blueprint-schematic-deck',
    name: 'Blueprint Axes',
    useCases: ['lesson', 'data'],
    signature: 'Cyan axis bubbles and dimension lines sit inside an indigo drafting frame.',
    slideCount: 19,
    effectReferences: { geometry: 2, dash: 2, alpha: 2, rotation: 2 },
  },
  {
    slug: 'ppt-editorial-infographic-deck',
    name: 'Editorial Dots',
    useCases: ['report', 'data'],
    signature:
      'Equal-sized dots count units beneath serif article headings and a restrained red accent.',
    slideCount: 20,
    effectReferences: { dash: 3, geometry: 6, alpha: 6 },
  },
  {
    slug: 'ppt-vivid-gradient-infographic-deck',
    name: 'Gradient Capsule',
    useCases: ['intro', 'data'],
    signature: 'An oversized capsule and ripples carry the same violet-to-coral scale as the data.',
    slideCount: 20,
    effectReferences: { alpha: 2, 'gradient-fill': 3, 'gradient-text': 4, dash: 6, geometry: 14 },
  },
  {
    slug: 'ppt-bold-block-infographic-deck',
    name: 'Interlocking Blocks',
    useCases: ['report', 'data'],
    signature: 'Notched arrow blocks lock together as tiles in a charcoal, amber and teal diagram.',
    slideCount: 20,
    effectReferences: { geometry: 6, rotation: 10, dash: 13 },
  },
  {
    slug: 'ppt-prismatic-dark-deck',
    name: 'Prismatic Dark',
    useCases: ['intro', 'data'],
    signature: 'A dark prism splits a white beam into glowing cyan, magenta and amber lines.',
    slideCount: 19,
    effectReferences: {
      geometry: 2,
      alpha: 2,
      'gradient-stroke': 2,
      dash: 2,
      'gradient-fill': 2,
      glow: 2,
      'gradient-text': 4,
      rotation: 11,
    },
  },
  {
    slug: 'ppt-soft-pastel-system-deck',
    name: 'Pastel Bloom',
    useCases: ['report', 'lesson'],
    signature:
      'Translucent lilac, mint and peach bubbles overlap rounded research cards with colored shadows.',
    slideCount: 21,
    effectReferences: { alpha: 2, 'outer-shadow': 4, dash: 8, geometry: 8, rotation: 13 },
  },
  {
    slug: 'ppt-archival-index-deck',
    name: 'Index Drawer',
    useCases: ['report', 'lesson'],
    signature:
      'Tabbed index cards, folio numbers and hatched classifications resemble an archival drawer.',
    slideCount: 21,
    effectReferences: { geometry: 2, dash: 3, rotation: 18 },
  },
  {
    slug: 'ppt-warm-minimal-diagram-deck',
    name: 'Orbit Nodes',
    useCases: ['report', 'lesson'],
    signature: 'Fine concentric orbits connect hollow nodes with one terracotta conclusion marker.',
    slideCount: 20,
    effectReferences: { alpha: 2, dash: 2, geometry: 3, rotation: 4 },
  },
  {
    slug: 'ppt-bcg-exhibit-deck',
    name: 'Numbered Exhibits',
    useCases: ['report', 'data'],
    signature:
      'Numbered exhibits use complete conclusion titles and one green mark to locate the evidence.',
    slideCount: 20,
    effectReferences: { dash: 2, rotation: 13, geometry: 21 },
  },
  {
    slug: 'ppt-bain-results-deck',
    name: 'Lift Line',
    useCases: ['report', 'data'],
    signature:
      'An upward red step line and delta symbols connect symmetric before-and-after panels.',
    slideCount: 20,
    effectReferences: { geometry: 2, dash: 2, rotation: 4 },
  },
  {
    slug: 'ppt-goldman-ir-deck',
    name: 'Goldline Finance',
    useCases: ['report', 'data'],
    signature: 'Gold hairlines bracket right-aligned tables and price corridors on deep navy.',
    slideCount: 22,
    effectReferences: { alpha: 2, dash: 4, geometry: 11 },
  },
  {
    slug: 'ppt-every-golden-grid-keynote',
    name: 'Golden Proportions',
    useCases: ['intro', 'lesson'],
    signature:
      'Nested golden rectangles and a subdued gold spiral set the proportions of the page.',
    slideCount: 20,
    effectReferences: { geometry: 3, dash: 6, rotation: 12, 'gradient-fill': 16 },
  },
  {
    slug: 'ppt-pattern-bold-poster-keynote',
    name: 'Pattern Quarters',
    useCases: ['intro', 'lesson'],
    signature: 'A corner quarter distinguishes sections using stripes, checks, dots and zigzags.',
    slideCount: 20,
    effectReferences: { geometry: 2 },
  },
  {
    slug: 'ppt-altezza-ultramodern-keynote',
    name: 'Mint Diagonal',
    useCases: ['intro'],
    signature:
      'A mint edge and angle annotation trace a fifteen-degree diagonal across a dark field.',
    slideCount: 19,
    effectReferences: { geometry: 2, 'gradient-fill': 2, alpha: 2, dash: 2, rotation: 5 },
  },
  {
    slug: 'ppt-kula-minimalist-keynote',
    name: 'Breath Rings',
    useCases: ['intro'],
    signature:
      'A fine terracotta ring expands inside warm rounded frames beside airy display numerals.',
    slideCount: 20,
    effectReferences: { 'gradient-fill': 2, alpha: 2, dash: 6, rotation: 7, geometry: 10 },
  },
  {
    slug: 'ppt-epoch-premium-keynote',
    name: 'Era Ruler',
    useCases: ['intro', 'report'],
    signature: 'Steel ruler marks pace large outlined serif years along a dark chronology.',
    slideCount: 20,
    effectReferences: { dash: 2, rotation: 12 },
  },
  {
    slug: 'ppt-folio-portfolio-keynote',
    name: 'Crop Mark Portfolio',
    useCases: ['intro'],
    signature: 'Fine crop marks and a huge index identify offset rectangular exhibit plates.',
    slideCount: 21,
    effectReferences: { 'gradient-fill': 2, geometry: 2, alpha: 2, dash: 6 },
  },
  {
    slug: 'ppt-dark-luxury-keynote',
    name: 'Stitched Materials',
    useCases: ['intro'],
    signature:
      'Gold stitches and fine outline numbers frame dark woven, grained and brushed surfaces.',
    slideCount: 20,
    effectReferences: {
      'gradient-fill': 2,
      alpha: 2,
      pattern: 2,
      dash: 2,
      rotation: 2,
      geometry: 9,
    },
  },
  {
    slug: 'ppt-samsung-ir-restrained',
    name: 'Single Blue Results',
    useCases: ['report', 'data'],
    signature:
      'A single blue highlight outlines the key table column beneath a restrained navy heading.',
    slideCount: 18,
    effectReferences: { geometry: 2, 'gradient-fill': 2, alpha: 2, rotation: 6, dash: 9 },
  },
  {
    slug: 'ppt-skt-interactive-ai-pyramid',
    name: 'Indigo Pyramid',
    useCases: ['report', 'data'],
    signature:
      'A three-level indigo pyramid aligns with tab navigation and mirrored indicator rows.',
    slideCount: 21,
    effectReferences: { geometry: 2, rotation: 7, 'gradient-fill': 7, dash: 14 },
  },
  {
    slug: 'ppt-hyundai-cinematic-investor-day',
    name: 'Cyan Lens',
    useCases: ['intro', 'data'],
    signature:
      'Cyan corner chevrons and a bright lens line frame dark slides with a looping diagram.',
    slideCount: 19,
    effectReferences: { 'gradient-fill': 2, alpha: 2, geometry: 7, rotation: 11, dash: 14 },
  },
  {
    slug: 'ppt-naver-integrated-report-award',
    name: 'Green Mesh Report',
    useCases: ['report', 'data'],
    signature:
      'Green mesh panels and four sector cards surround metrics set in mixed-size numerals.',
    slideCount: 18,
    effectReferences: {
      'gradient-fill': 4,
      alpha: 4,
      geometry: 5,
      'gradient-text': 7,
      rotation: 13,
    },
  },
  {
    slug: 'ppt-kakao-friendly-card-news',
    name: 'Yellow Capsule Results',
    useCases: ['report', 'data'],
    signature:
      'Half-capsule headings and yellow table bands highlight results on a pale gray canvas.',
    slideCount: 18,
    effectReferences: { geometry: 2, dash: 11 },
  },
  {
    slug: 'ppt-motie-slogan-infographic',
    name: 'Policy Spotlight',
    useCases: ['report', 'intro'],
    signature:
      'One gold word in a bold statement anchors alternating navy fields and pale blue policy panels.',
    slideCount: 20,
    effectReferences: { 'gradient-fill': 2, alpha: 2, geometry: 2, rotation: 10, dash: 10 },
  },
  {
    slug: 'ppt-msit-ai-three-powers',
    name: 'Three Strategy Circles',
    useCases: ['report', 'data'],
    signature:
      'Three circles progress from blue to violet above a dark ribbon of priority actions.',
    slideCount: 19,
    effectReferences: { geometry: 4, 'gradient-fill': 5, alpha: 5, rotation: 5, dash: 9 },
  },
  {
    slug: 'ppt-moef-fiscal-blue',
    name: 'Fiscal Panels',
    useCases: ['report', 'data'],
    signature:
      'A pin-marked ribbon and three separately colored panels organize a fiscal briefing.',
    slideCount: 19,
    effectReferences: { 'gradient-fill': 2, alpha: 2, dash: 2, rotation: 3, geometry: 5 },
  },
  {
    slug: 'ppt-mcst-k-culture',
    name: 'Lavender Culture',
    useCases: ['report', 'intro'],
    signature:
      'A sweeping lavender shape and small corner dots frame tabbed cultural initiative cards.',
    slideCount: 19,
    effectReferences: { 'gradient-fill': 3, alpha: 3, dash: 4, geometry: 16 },
  },
  {
    slug: 'ppt-unikorea-peace-coexistence',
    name: 'Two-Tone Map',
    useCases: ['report', 'intro'],
    signature:
      'Two contrasting regions and a handwritten title anchor a navy map-and-label composition.',
    slideCount: 18,
    effectReferences: { 'gradient-fill': 2, alpha: 2, geometry: 2, rotation: 5, dash: 16 },
  },
]

export const DESIGN_DIVERSITY_SOURCES: readonly DesignDiversitySource[] = PACK_REFERENCES.map(
  (pack) => ({
    ...pack,
    id: `design-diversity-${pack.slug}`,
    source: {
      repo: DESIGN_DIVERSITY_SOURCE_REPO,
      commit: DESIGN_DIVERSITY_SOURCE_COMMIT,
      path: `design-packs/${pack.slug}`,
    },
    signatureReference: 'catalog.json#packs[].summary',
  }),
)

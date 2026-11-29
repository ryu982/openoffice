import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { SLIDE_TEMPLATES } from '../src/slides/templates/catalog'
import {
  SLIDE_TEMPLATE_EFFECTS,
  SLIDE_TEMPLATE_ID_PATTERN,
  SLIDE_TEMPLATE_PREVIEW_ROLES,
  SLIDE_TEMPLATE_USE_CASES,
} from '../src/slides/templates/contract'
import type { PageSpec } from '../src/slides/page-spec'
import type { SlideTemplate } from '../src/slides/templates/contract'
import {
  DESIGN_DIVERSITY_SOURCE_COMMIT,
  DESIGN_DIVERSITY_SOURCE_REPO,
  DESIGN_DIVERSITY_SOURCES,
} from '../src/slides/templates/design-diversity-sources'

const catalogOrderDigest = '6fc8ecbfc65f1d5690d312d10d2a80ff7bb4107ca82b82e764037bf186fba7da'
const effectPartDigest = 'eb32ae973ff093977a7c5d74cf07bf7ea7eae82dae1be1022a240dac65a142a4'
const engineLoads = vi.hoisted(() => [] as string[])
vi.mock('@genoffice/pptx-engine', () => {
  engineLoads.push('pptx-engine')
  return {}
})
vi.mock('@genoffice/pptx-render', () => {
  engineLoads.push('pptx-render')
  return {}
})

const usedNames = (entries: readonly { name: string }[]): string[] =>
  entries.map(({ name }) => name.toLowerCase())

describe('the pinned Design Diversity PPT source roster', () => {
  it('matches the ordered PPT-only slug snapshot from the pinned catalog', () => {
    expect(DESIGN_DIVERSITY_SOURCE_REPO).toBe('epoko77-ai/design-diversity')
    expect(DESIGN_DIVERSITY_SOURCE_COMMIT).toBe('a9c6336c5a79b404863e7511a9a40e460b793264')

    const slugs = DESIGN_DIVERSITY_SOURCES.map(({ slug }) => slug)
    expect(slugs).toHaveLength(60)
    expect(new Set(slugs).size).toBe(60)
    expect(createHash('sha256').update(JSON.stringify(slugs)).digest('hex')).toBe(
      catalogOrderDigest,
    )
  })

  it('tracks each source, a distinct name and a representative visual without colliding with legacy entries', () => {
    const prior = SLIDE_TEMPLATES.filter(
      (template) => template.source.repo !== DESIGN_DIVERSITY_SOURCE_REPO,
    )
    const names = usedNames([...prior, ...DESIGN_DIVERSITY_SOURCES])
    expect(new Set(names).size).toBe(names.length)
    expect(new Set(DESIGN_DIVERSITY_SOURCES.map((record) => record.signature)).size).toBe(60)

    let referencedSlides = 0
    for (const record of DESIGN_DIVERSITY_SOURCES) {
      expect(record.id).toBe(`design-diversity-${record.slug}`)
      expect(record.id).toMatch(SLIDE_TEMPLATE_ID_PATTERN)
      expect(prior.every((template) => template.id !== record.id)).toBe(true)
      expect(record.source).toEqual({
        repo: DESIGN_DIVERSITY_SOURCE_REPO,
        commit: DESIGN_DIVERSITY_SOURCE_COMMIT,
        path: `design-packs/${record.slug}`,
      })
      expect(record.name).toMatch(/^[A-Z][A-Za-z0-9 '&-]+$/)
      expect(record.name).not.toMatch(
        /\b(?:bain|bcg|goldman|hyundai|kakao|mckinsey|naver|samsung|skt)\b/i,
      )
      expect(record.signature.length).toBeGreaterThan(25)
      expect(record.signatureReference).toBe('catalog.json#packs[].summary')
      expect(record.useCases.length).toBeGreaterThan(0)
      expect(new Set(record.useCases).size).toBe(record.useCases.length)
      for (const useCase of record.useCases) expect(SLIDE_TEMPLATE_USE_CASES).toContain(useCase)
      referencedSlides += record.slideCount
      for (const [effect, slide] of Object.entries(record.effectReferences)) {
        expect(SLIDE_TEMPLATE_EFFECTS).toContain(effect)
        expect(Number.isInteger(slide) && slide >= 1).toBe(true)
      }
    }
    expect(referencedSlides).toBe(1203)
  })

  it('matches the effect part numbers extracted from the source PPTX files', () => {
    const records = DESIGN_DIVERSITY_SOURCES.map(({ slug, slideCount, effectReferences }) => [
      slug,
      slideCount,
      Object.entries(effectReferences).sort(),
    ])
    expect(createHash('sha256').update(JSON.stringify(records)).digest('hex')).toBe(
      effectPartDigest,
    )
  })

  it('marks defining effects at traceable source slides without treating true blur as a source effect', () => {
    const glass = DESIGN_DIVERSITY_SOURCES.find(({ slug }) => slug === 'ppt-glassmorphism')
    const sketch = DESIGN_DIVERSITY_SOURCES.find(({ slug }) => slug === 'ppt-hand-drawn-sketch')
    const prism = DESIGN_DIVERSITY_SOURCES.find(({ slug }) => slug === 'ppt-prismatic-dark-deck')
    const fabric = DESIGN_DIVERSITY_SOURCES.find(({ slug }) => slug === 'ppt-dark-luxury-keynote')
    expect(glass?.effectReferences).toMatchObject({
      alpha: 2,
      'gradient-fill': 2,
      'gradient-stroke': 2,
    })
    expect(sketch?.effectReferences).toMatchObject({ geometry: 2, rotation: 2 })
    expect(prism?.effectReferences).toMatchObject({ glow: 2, 'gradient-stroke': 2 })
    expect(fabric?.effectReferences).toMatchObject({ pattern: 2 })
    expect(SLIDE_TEMPLATE_EFFECTS).not.toContain('blur')
  })

  it('is local static data that does not load the engine or fetch a catalog', () => {
    expect(engineLoads).toEqual([])
    const module = readFileSync(
      new URL('../src/slides/templates/design-diversity-sources.ts', import.meta.url),
      'utf8',
    )
    expect(module).not.toMatch(/\b(?:fetch\s*\(|require\s*\(|import\s*\(|XMLHttpRequest)\b/)
  })
})

describe('the gallery sample contract', () => {
  it('defines the allowed preview roles and use cases', () => {
    expect(SLIDE_TEMPLATE_PREVIEW_ROLES).toEqual(['cover', 'body', 'analysis'])
    expect(SLIDE_TEMPLATE_USE_CASES).toEqual(['report', 'lesson', 'intro', 'data'])
  })

  it('adds separate body and analysis samples without changing the cover contract', () => {
    const page: PageSpec = { elements: [] }
    const samples = { ko: page, en: page }
    const template: SlideTemplate = {
      ...SLIDE_TEMPLATES[0]!,
      useCases: ['report', 'lesson'],
      sampleBody: samples,
      sampleAnalysis: { kind: 'table', samples },
      effects: ['gradient-fill'],
    }
    expect(template.sampleCover).toBe(SLIDE_TEMPLATES[0]!.sampleCover)
    expect(template.sampleBody).toEqual(samples)
    expect(template.sampleAnalysis?.samples).toEqual(samples)
  })
})

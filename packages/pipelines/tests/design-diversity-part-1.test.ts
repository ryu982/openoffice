import { describe, expect, it } from 'vitest'
import type { PageSpec } from '../src/slides/page-spec'
import { pageEffects } from '../src/slides/stage-check'
import { validateSlideTemplate } from '../src/slides/template-check'
import { DESIGN_DIVERSITY_SOURCES } from '../src/slides/templates/design-diversity-sources'
import { DESIGN_DIVERSITY_PART_1 } from '../src/slides/templates/design-diversity/part-1'

function composition(page: PageSpec): string {
  return JSON.stringify(
    page.elements.map((element) => [
      element.type,
      ...(element.type === 'shape' ? [element.shape, element.geometry?.commands] : []),
      element.x,
      element.y,
      element.w,
      element.h,
    ]),
  )
}

describe('Design Diversity PPT packs 1–20', () => {
  it('uses all 20 pinned sources in catalog order with their neutral names', () => {
    const expected = DESIGN_DIVERSITY_SOURCES.slice(0, 20)
    expect(DESIGN_DIVERSITY_PART_1).toHaveLength(20)
    expect(
      DESIGN_DIVERSITY_PART_1.map(({ id, name, source, useCases }) => ({
        id,
        name,
        source,
        useCases,
      })),
    ).toEqual(expected.map(({ id, name, source, useCases }) => ({ id, name, source, useCases })))
  })

  it('uses the same Korean and English arrangement and distinct compositions by role and pack', () => {
    const roleCompositions = [new Set(), new Set(), new Set()]
    for (const pack of DESIGN_DIVERSITY_PART_1) {
      const roles = [pack.sampleCover, pack.sampleBody!, pack.sampleAnalysis!.samples]
      expect(new Set(roles.map((role) => composition(role.ko))).size, pack.id).toBe(3)
      for (const [index, role] of roles.entries()) {
        expect(composition(role.ko), pack.id).toBe(composition(role.en))
        roleCompositions[index]!.add(composition(role.ko))
      }
    }
    for (const compositions of roleCompositions) expect(compositions.size).toBe(20)
  })

  it('authors the glass, spectrum, sketch, hard offset and tile effects as native primitives', () => {
    const motifs = [
      ['glassmorphism', ['gradient-fill', 'gradient-stroke', 'alpha']],
      ['vivid-gradient-future', ['gradient-fill', 'gradient-text', 'geometry']],
      ['hand-drawn-sketch', ['geometry']],
      ['memphis-retro-90s', ['outer-shadow', 'geometry']],
      ['data-infographic-heavy', ['pattern']],
      ['dark-tech', ['glow']],
    ] as const
    const glass = DESIGN_DIVERSITY_PART_1.find(
      ({ id }) => id === 'design-diversity-ppt-glassmorphism',
    )!
    expect(
      glass.sampleCover.ko.elements.some(
        (el) =>
          el.type === 'shape' &&
          typeof el.fill === 'object' &&
          el.fill.kind === 'path' &&
          el.fill.path === 'circle',
      ),
    ).toBe(true)
    for (const template of DESIGN_DIVERSITY_PART_1) {
      const source = DESIGN_DIVERSITY_SOURCES.find(({ id }) => template.id === id)!
      for (const effect of template.effects ?? []) {
        expect(source.effectReferences[effect], template.id + ' ' + effect).toBeDefined()
      }
    }
    for (const [slug, effects] of motifs) {
      const pack = DESIGN_DIVERSITY_PART_1.find(({ id }) => id === 'design-diversity-ppt-' + slug)!
      const pages = [pack.sampleCover.ko, pack.sampleBody!.ko, pack.sampleAnalysis!.samples.ko]
      const actual = new Set(pages.flatMap((page) => [...pageEffects(page)]))
      for (const effect of effects) expect(actual.has(effect), slug + ' ' + effect).toBe(true)
    }
  })

  it('round-trips all 120 previews without template, palette or geometry warnings', async () => {
    const validation = await Promise.all(
      DESIGN_DIVERSITY_PART_1.map(
        async (pack) => [pack.id, await validateSlideTemplate(pack)] as const,
      ),
    )
    expect(validation).toHaveLength(20)
    expect(validation.filter(([, problems]) => problems.length)).toEqual([])
  }, 30000)
})

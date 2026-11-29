import { describe, expect, it } from 'vitest'
import type { PageSpec } from '../src/slides/page-spec'
import { validateSlideTemplate } from '../src/slides/template-check'
import { DESIGN_DIVERSITY_SOURCES } from '../src/slides/templates/design-diversity-sources'
import { DESIGN_DIVERSITY_PART_3 } from '../src/slides/templates/design-diversity/part-3'

const sources = DESIGN_DIVERSITY_SOURCES.slice(40, 60)

function arrangement(page: PageSpec): string {
  return JSON.stringify(
    page.elements.map((element) => {
      const { type, x, y, w, h } = element
      return [
        type,
        x,
        y,
        w,
        h,
        element.type === 'shape' ? element.shape : null,
        element.type === 'shape' ? (element.geometry ?? null) : null,
      ]
    }),
  )
}

describe('Design Diversity PPT source positions 41–60', () => {
  it('contains exactly the pinned source records in source order', () => {
    expect(DESIGN_DIVERSITY_PART_3).toHaveLength(20)
    expect(
      DESIGN_DIVERSITY_PART_3.map(({ id, name, source, useCases }) => ({
        id,
        name,
        source,
        useCases,
      })),
    ).toEqual(sources.map(({ id, name, source, useCases }) => ({ id, name, source, useCases })))
  })

  it('builds three visibly distinct role layouts with one composition per language pair', () => {
    const covers = new Set<string>()
    for (const template of DESIGN_DIVERSITY_PART_3) {
      const roles = [template.sampleCover, template.sampleBody, template.sampleAnalysis?.samples]
      expect(roles.every(Boolean), template.id).toBe(true)
      const signatures = roles.map((samples) => {
        expect(arrangement(samples!.ko), template.id).toBe(arrangement(samples!.en))
        return arrangement(samples!.en)
      })
      expect(new Set(signatures).size, template.id).toBe(3)
      covers.add(signatures[0]!)
    }
    expect(covers.size).toBe(20)
  })

  it('uses editable native effects for the defining materials, lettering and glass', () => {
    const useOf = (slug: string) =>
      DESIGN_DIVERSITY_PART_3.find((item) => item.source.path.endsWith(slug))?.effects
    expect(useOf('ppt-dark-luxury-keynote')).toEqual(expect.arrayContaining(['pattern', 'dash']))
    expect(useOf('ppt-naver-integrated-report-award')).toContain('gradient-text')
    expect(useOf('ppt-hyundai-cinematic-investor-day')).toEqual(
      expect.arrayContaining(['gradient-fill', 'alpha', 'geometry']),
    )
  })

  for (const template of DESIGN_DIVERSITY_PART_3) {
    it(`validates all six native pages for ${template.id}`, async () => {
      expect(await validateSlideTemplate(template), template.id).toEqual([])
    })
  }
})

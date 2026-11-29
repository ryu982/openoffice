import { describe, expect, test } from 'vitest'
import { parsePageSpec } from '../src/slides/page-spec'
import { validateSlideTemplate } from '../src/slides/template-check'
import { DESIGN_DIVERSITY_PART_2 } from '../src/slides/templates/design-diversity/part-2'
import { DESIGN_DIVERSITY_SOURCES } from '../src/slides/templates/design-diversity-sources'
import type { PageSpec } from '../src/slides/page-spec'

function topology(page: PageSpec) {
  return page.elements.map((element) => {
    const box = [element.x, element.y, element.w, element.h]
    if (element.type !== 'shape') return [element.type, box]
    return [element.shape, box, element.geometry, element.rotationDeg]
  })
}

describe('Design Diversity packs 21–40', () => {
  test('all 20 entries retain the exact pinned identities and use cases', () => {
    const sources = DESIGN_DIVERSITY_SOURCES.slice(20, 40)
    expect(
      DESIGN_DIVERSITY_PART_2.map(({ id, name, source, useCases }) => ({
        id,
        name,
        source,
        useCases,
      })),
    ).toEqual(sources.map(({ id, name, source, useCases }) => ({ id, name, source, useCases })))
  })

  test('covers are distinguishable independently of color and type', () => {
    const covers = DESIGN_DIVERSITY_PART_2.map((template) =>
      JSON.stringify(topology(template.sampleCover.en)),
    )
    expect(new Set(covers).size).toBe(20)
  })

  test('all roles use native, language-stable geometry and retain their style', async () => {
    let pages = 0
    const problems: string[] = []
    for (const template of DESIGN_DIVERSITY_PART_2) {
      const samples = [template.sampleCover, template.sampleBody!, template.sampleAnalysis!.samples]
      expect(new Set(samples.map((pair) => JSON.stringify(topology(pair.en)))).size).toBe(3)
      for (const pair of samples) {
        expect(topology(pair.ko)).toEqual(topology(pair.en))
        for (const page of [pair.ko, pair.en]) {
          const parsed = parsePageSpec(JSON.stringify(page))
          if (!parsed.ok) problems.push(template.id + ': ' + parsed.error)
          else if (parsed.warnings.length)
            problems.push(template.id + ': ' + parsed.warnings.join(', '))
          expect(page.elements.some(({ type }) => type === 'image')).toBe(false)
          pages += 1
        }
      }
      for (const issue of await validateSlideTemplate(template))
        problems.push(template.id + ' ' + issue.where + ' ' + issue.message)
    }
    expect(pages).toBe(120)
    expect(problems).toEqual([])
  }, 30_000)

  test('defining fills, text ramps, beams and ghosts use editable effects', () => {
    const cases = [
      ['expressive-soundwave-deck', ['gradient-fill', 'gradient-text']],
      ['cinematic-keynote-deck', ['gradient-fill', 'alpha']],
      ['vivid-gradient-infographic-deck', ['gradient-fill', 'gradient-text']],
      ['prismatic-dark-deck', ['geometry', 'gradient-stroke', 'gradient-text', 'glow']],
      ['mckinsey-ghost-deck', ['pattern', 'dash']],
      ['soft-pastel-system-deck', ['alpha', 'outer-shadow']],
    ] as const
    for (const [slug, effects] of cases) {
      const template = DESIGN_DIVERSITY_PART_2.find(({ source }) =>
        source.path.endsWith('ppt-' + slug),
      )
      expect(template?.effects, slug).toEqual(expect.arrayContaining([...effects]))
    }
  })
})

/**
 * @vitest-environment jsdom
 */
import { describe, expect, it } from 'vitest'
import { attachPageMarginPresets } from '../studio-plugin/page-margin-presets.mjs'

const KEYS = [
  'marginTop',
  'marginBottom',
  'marginLeft',
  'marginRight',
  'marginHeader',
  'marginFooter',
  'marginGutter',
] as const

function buildMarginFixture(locale = 'ko') {
  const section = document.createElement('div')
  section.className = 'dialog-section'
  const title = document.createElement('div')
  title.className = 'dialog-section-title'
  section.appendChild(title)

  const grid = document.createElement('div')
  grid.className = 'margin-grid'
  const inputs: Record<string, HTMLInputElement> = {}
  for (const key of KEYS) {
    const input = document.createElement('input')
    input.type = 'number'
    inputs[key] = input
    grid.appendChild(input)
  }
  section.appendChild(grid)

  const { row, sync } = attachPageMarginPresets(section, grid, inputs, locale)
  const button = (preset: string) =>
    row.querySelector<HTMLButtonElement>(`button[data-ieum-margin-preset="${preset}"]`)!
  const values = () => Object.fromEntries(KEYS.map((key) => [key, inputs[key]!.value]))
  return { section, grid, row, inputs, sync, button, values }
}

describe('Page Setup (F7) margin presets', () => {
  it('inserts the preset row right before the margin grid with Korean labels', () => {
    const { section, grid, row, button } = buildMarginFixture('ko')
    expect(row.nextElementSibling).toBe(grid)
    expect(section.contains(row)).toBe(true)
    expect(button('default').textContent).toBe('기본')
    expect(button('wide').textContent).toBe('넓게')
    expect(button('narrow').textContent).toBe('좁게')
    expect(button('minimal').textContent).toBe('최소화')
  })

  it('uses English labels when the studio locale is English', () => {
    const { button } = buildMarginFixture('en')
    expect(button('default').textContent).toBe('Default')
    expect(button('wide').textContent).toBe('Wide')
    expect(button('narrow').textContent).toBe('Narrow')
    expect(button('minimal').textContent).toBe('Minimal')
  })

  it('fills all 7 margin inputs and highlights the clicked preset', () => {
    const { button, values } = buildMarginFixture('ko')

    button('wide').click()
    expect(values()).toEqual({
      marginTop: '30.0',
      marginBottom: '25.0',
      marginLeft: '30.0',
      marginRight: '30.0',
      marginHeader: '15.0',
      marginFooter: '15.0',
      marginGutter: '0.0',
    })
    expect(button('wide').classList.contains('active')).toBe(true)
    expect(button('wide').getAttribute('aria-pressed')).toBe('true')
    expect(button('default').classList.contains('active')).toBe(false)

    button('narrow').click()
    expect(values()).toEqual({
      marginTop: '15.0',
      marginBottom: '15.0',
      marginLeft: '15.0',
      marginRight: '15.0',
      marginHeader: '10.0',
      marginFooter: '10.0',
      marginGutter: '0.0',
    })
    expect(button('narrow').classList.contains('active')).toBe(true)
    expect(button('wide').classList.contains('active')).toBe(false)

    button('minimal').click()
    expect(values()).toEqual({
      marginTop: '5.0',
      marginBottom: '5.0',
      marginLeft: '5.0',
      marginRight: '5.0',
      marginHeader: '0.0',
      marginFooter: '0.0',
      marginGutter: '0.0',
    })
    expect(button('minimal').classList.contains('active')).toBe(true)

    button('default').click()
    expect(values()).toEqual({
      marginTop: '20.0',
      marginBottom: '15.0',
      marginLeft: '30.0',
      marginRight: '30.0',
      marginHeader: '15.0',
      marginFooter: '15.0',
      marginGutter: '0.0',
    })
    expect(button('default').classList.contains('active')).toBe(true)
  })

  it('syncs the active highlight on populateFields and clears it when the user edits manually', () => {
    const { inputs, sync, button } = buildMarginFixture('ko')

    inputs.marginTop!.value = '5.0'
    inputs.marginBottom!.value = '5.0'
    inputs.marginLeft!.value = '5.0'
    inputs.marginRight!.value = '5.0'
    inputs.marginHeader!.value = '0.0'
    inputs.marginFooter!.value = '0.0'
    inputs.marginGutter!.value = '0.0'
    sync()
    expect(button('minimal').classList.contains('active')).toBe(true)

    // Manual edit away from the preset clears all active buttons
    inputs.marginTop!.value = '12.0'
    inputs.marginTop!.dispatchEvent(new Event('input'))
    for (const id of ['default', 'wide', 'narrow', 'minimal']) {
      expect(button(id).classList.contains('active')).toBe(false)
      expect(button(id).getAttribute('aria-pressed')).toBe('false')
    }

    // Restoring preset values manually re-highlights the matching button
    inputs.marginTop!.value = '5.0'
    inputs.marginTop!.dispatchEvent(new Event('change'))
    expect(button('minimal').classList.contains('active')).toBe(true)
  })
})

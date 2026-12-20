import { describe, expect, it } from 'vitest'
import {
  DEFAULT_HWP_PAGE_MARGIN_PRESET,
  HWP_PAGE_MARGIN_PRESETS,
  HWP_PAGE_MARGIN_PRESET_IDS,
  hwpPageMarginsForPreset,
  loadHwpDefaultPageMargins,
  matchHwpPageMarginPreset,
  normalizeHwpPageMarginPreset,
} from '../src/hwp-page-margins'

describe('default HWP page margins', () => {
  it('defines exact millimetre values for all four presets', () => {
    expect(HWP_PAGE_MARGIN_PRESET_IDS).toEqual(['default', 'wide', 'narrow', 'minimal'])
    expect(HWP_PAGE_MARGIN_PRESETS.default).toEqual({
      top: 20,
      bottom: 15,
      left: 30,
      right: 30,
      header: 15,
      footer: 15,
      gutter: 0,
    })
    expect(HWP_PAGE_MARGIN_PRESETS.wide).toEqual({
      top: 30,
      bottom: 25,
      left: 30,
      right: 30,
      header: 15,
      footer: 15,
      gutter: 0,
    })
    expect(HWP_PAGE_MARGIN_PRESETS.narrow).toEqual({
      top: 15,
      bottom: 15,
      left: 15,
      right: 15,
      header: 10,
      footer: 10,
      gutter: 0,
    })
    expect(HWP_PAGE_MARGIN_PRESETS.minimal).toEqual({
      top: 5,
      bottom: 5,
      left: 5,
      right: 5,
      header: 0,
      footer: 0,
      gutter: 0,
    })
  })

  it('normalizes known presets and falls back to default for anything else', () => {
    for (const id of HWP_PAGE_MARGIN_PRESET_IDS) {
      expect(normalizeHwpPageMarginPreset(id)).toBe(id)
    }
    for (const bad of [undefined, null, '', 'custom', 'WIDE', 0, {}]) {
      expect(normalizeHwpPageMarginPreset(bad)).toBe(DEFAULT_HWP_PAGE_MARGIN_PRESET)
    }
  })

  it('matches each preset within HWPUNIT rounding tolerance and rejects custom edits', () => {
    for (const id of HWP_PAGE_MARGIN_PRESET_IDS) {
      expect(matchHwpPageMarginPreset(hwpPageMarginsForPreset(id))).toBe(id)
    }
    // HWPUNIT ↔ mm rounding on blank.hwp produces ~19.995 mm for 20 mm top margin
    expect(
      matchHwpPageMarginPreset({
        top: 19.995,
        bottom: 15.0,
        left: 30.0,
        right: 30.0,
        header: 15.0,
        footer: 15.0,
        gutter: 0,
      }),
    ).toBe('default')
    // a 0.1 mm manual change clears the active preset match
    expect(
      matchHwpPageMarginPreset({
        ...HWP_PAGE_MARGIN_PRESETS.wide,
        top: 30.1,
      }),
    ).toBeNull()
    expect(
      matchHwpPageMarginPreset({
        ...HWP_PAGE_MARGIN_PRESETS.minimal,
        header: 5,
      }),
    ).toBeNull()
    expect(matchHwpPageMarginPreset({ top: 5, bottom: 5 })).toBeNull()
  })

  it('loads the shell preference and falls back to default on missing handler or failure', async () => {
    expect(await loadHwpDefaultPageMargins(async () => 'wide')).toBe('wide')
    expect(await loadHwpDefaultPageMargins(async () => 'narrow')).toBe('narrow')
    expect(await loadHwpDefaultPageMargins(async () => 'minimal')).toBe('minimal')
    expect(await loadHwpDefaultPageMargins(async () => 'unknown')).toBe('default')
    expect(await loadHwpDefaultPageMargins(undefined)).toBe('default')
    expect(await loadHwpDefaultPageMargins(() => Promise.reject(new Error('no handler')))).toBe(
      'default',
    )
  })
})

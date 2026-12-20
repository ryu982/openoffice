/**
 * Default page margins for brand-new Hangul documents and Page Setup presets.
 *
 * The shell stores one preset id in app-settings.json (`hwpDefaultPageMargins`),
 * the Hangul editor applies that preset when opening a brand-new blank document,
 * and the Page Setup (F7) dialog offers the same four presets.
 */

/** `app-settings.json` key; absent means `'default'` */
export const HWP_PAGE_MARGINS_SETTING_KEY = 'hwpDefaultPageMargins'

/** IPC channel the Hangul preload invokes; answered by the shell main process */
export const HWP_PAGE_MARGINS_GET_CHANNEL = 'app:get-hwp-default-page-margins'

/** Millimetre values for every margin on a Hangul section's PageDef. */
export interface HwpPageMarginsMm {
  readonly top: number
  readonly bottom: number
  readonly left: number
  readonly right: number
  readonly header: number
  readonly footer: number
  readonly gutter: number
}

/** Ordered preset ids offered in Settings → General and Page Setup (F7). */
export const HWP_PAGE_MARGIN_PRESET_IDS = ['default', 'wide', 'narrow', 'minimal'] as const

export type HwpPageMarginPresetId = (typeof HWP_PAGE_MARGIN_PRESET_IDS)[number]

export const DEFAULT_HWP_PAGE_MARGIN_PRESET: HwpPageMarginPresetId = 'default'

/**
 * Margin presets in millimetres.
 * - `default`: Hangul standard margins matching the bundled blank document
 * - `wide`: top 30, bottom 25, left/right 30, header/footer 15, gutter 0
 * - `narrow`: top/bottom/left/right 15, header/footer 10, gutter 0
 * - `minimal`: top/bottom/left/right 5, header/footer/gutter 0
 */
export const HWP_PAGE_MARGIN_PRESETS: Readonly<Record<HwpPageMarginPresetId, HwpPageMarginsMm>> = {
  default: { top: 20, bottom: 15, left: 30, right: 30, header: 15, footer: 15, gutter: 0 },
  wide: { top: 30, bottom: 25, left: 30, right: 30, header: 15, footer: 15, gutter: 0 },
  narrow: { top: 15, bottom: 15, left: 15, right: 15, header: 10, footer: 10, gutter: 0 },
  minimal: { top: 5, bottom: 5, left: 5, right: 5, header: 0, footer: 0, gutter: 0 },
}

const MARGIN_KEYS: readonly (keyof HwpPageMarginsMm)[] = [
  'top',
  'bottom',
  'left',
  'right',
  'header',
  'footer',
  'gutter',
]

/**
 * The stored value as a known preset id. app-settings.json is a plain file a
 * user can edit, so anything outside the known presets falls back to `'default'`.
 */
export function normalizeHwpPageMarginPreset(value: unknown): HwpPageMarginPresetId {
  return typeof value === 'string' &&
    (HWP_PAGE_MARGIN_PRESET_IDS as readonly string[]).includes(value)
    ? (value as HwpPageMarginPresetId)
    : DEFAULT_HWP_PAGE_MARGIN_PRESET
}

/** Return the millimetre margin values for a preset. */
export function hwpPageMarginsForPreset(preset: HwpPageMarginPresetId): HwpPageMarginsMm {
  return HWP_PAGE_MARGIN_PRESETS[preset]
}

/**
 * Return the preset whose 7 margin values match `margins` within `toleranceMm`,
 * or `null` when custom values are entered. Default tolerance (0.05 mm) absorbs
 * HWPUNIT ↔ mm conversion rounding (< 0.01 mm) while distinguishing 0.1 mm edits.
 */
export function matchHwpPageMarginPreset(
  margins: Partial<Record<keyof HwpPageMarginsMm, number>>,
  toleranceMm = 0.05,
): HwpPageMarginPresetId | null {
  for (const key of MARGIN_KEYS) {
    const value = margins[key]
    if (typeof value !== 'number' || !Number.isFinite(value)) return null
  }
  for (const id of HWP_PAGE_MARGIN_PRESET_IDS) {
    const preset = HWP_PAGE_MARGIN_PRESETS[id]
    if (
      MARGIN_KEYS.every((key) => Math.abs((margins[key] as number) - preset[key]) <= toleranceMm)
    ) {
      return id
    }
  }
  return null
}

/** Ask the shell for the default; any failure (older shell, test harness) means `'default'`. */
export async function loadHwpDefaultPageMargins(
  get: (() => Promise<unknown>) | undefined,
): Promise<HwpPageMarginPresetId> {
  if (!get) return DEFAULT_HWP_PAGE_MARGIN_PRESET
  try {
    return normalizeHwpPageMarginPreset(await get())
  } catch {
    return DEFAULT_HWP_PAGE_MARGIN_PRESET
  }
}

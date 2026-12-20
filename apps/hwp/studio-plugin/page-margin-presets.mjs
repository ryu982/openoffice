/**
 * Page margin preset buttons for rhwp-studio's Page Setup (F7) dialog.
 *
 * Uses the same preset definitions as Settings → General (`@genoffice/ui/hwp-page-margins`)
 * so clicking a preset in F7 fills the exact same millimetre values that a brand-new blank
 * Hangul document starts with. Styled exclusively with the studio's existing `.dialog-row`,
 * `.dialog-label`, and `.dialog-btn-group` classes so light and dark skins stay consistent.
 */
import {
  HWP_PAGE_MARGIN_PRESET_IDS,
  hwpPageMarginsForPreset,
  matchHwpPageMarginPreset,
} from '@genoffice/ui/hwp-page-margins'

const INPUT_TO_MARGIN = [
  ['marginTop', 'top'],
  ['marginBottom', 'bottom'],
  ['marginLeft', 'left'],
  ['marginRight', 'right'],
  ['marginHeader', 'header'],
  ['marginFooter', 'footer'],
  ['marginGutter', 'gutter'],
]

const LABELS = {
  ko: {
    rowLabel: '프리셋',
    groupLabel: '여백 프리셋',
    presets: {
      default: {
        label: '기본',
        title: '위 20, 아래 15, 좌우 30, 머리말·꼬리말 15, 제본 0 mm',
      },
      wide: {
        label: '넓게',
        title: '위 30, 아래 25, 좌우 30, 머리말·꼬리말 15, 제본 0 mm',
      },
      narrow: {
        label: '좁게',
        title: '위·아래 15, 좌우 15, 머리말·꼬리말 10, 제본 0 mm',
      },
      minimal: {
        label: '최소화',
        title: '위·아래·좌·우 5, 머리말·꼬리말·제본 0 mm',
      },
    },
  },
  en: {
    rowLabel: 'Preset',
    groupLabel: 'Margin presets',
    presets: {
      default: {
        label: 'Default',
        title: 'Top 20, Bottom 15, Left/Right 30, Header/Footer 15, Gutter 0 mm',
      },
      wide: {
        label: 'Wide',
        title: 'Top 30, Bottom 25, Left/Right 30, Header/Footer 15, Gutter 0 mm',
      },
      narrow: {
        label: 'Narrow',
        title: 'Top/Bottom 15, Left/Right 15, Header/Footer 10, Gutter 0 mm',
      },
      minimal: {
        label: 'Minimal',
        title: 'Top/Bottom/Left/Right 5, Header/Footer/Gutter 0 mm',
      },
    },
  },
}

function stringsFor(locale) {
  return typeof locale === 'string' && locale.toLowerCase().startsWith('ko') ? LABELS.ko : LABELS.en
}

/**
 * Insert the preset button row into `marginSection` right before `marginGrid`,
 * bind click handlers to fill `marginInputs`, and return `{ row, sync }` so the
 * dialog can re-highlight the active preset whenever fields are populated.
 *
 * @param {HTMLElement} marginSection
 * @param {HTMLElement} marginGrid
 * @param {Record<string, HTMLInputElement>} marginInputs
 * @param {string} [locale]
 */
export function attachPageMarginPresets(marginSection, marginGrid, marginInputs, locale = 'ko') {
  const doc = marginSection.ownerDocument
  const text = stringsFor(locale)

  const row = doc.createElement('div')
  row.className = 'dialog-row ieum-margin-presets-row'
  row.style.marginBottom = '8px'

  const label = doc.createElement('span')
  label.className = 'dialog-label'
  label.textContent = text.rowLabel
  row.appendChild(label)

  const group = doc.createElement('div')
  group.className = 'dialog-btn-group'
  group.setAttribute('role', 'group')
  group.setAttribute('aria-label', text.groupLabel)
  group.style.flex = '1'

  const buttons = new Map()

  const readCurrentMargins = () => {
    const margins = {}
    for (const [inputKey, marginKey] of INPUT_TO_MARGIN) {
      const raw = marginInputs[inputKey]?.value ?? ''
      if (raw.trim() === '') return null
      const parsed = parseFloat(raw)
      if (!Number.isFinite(parsed)) return null
      margins[marginKey] = parsed
    }
    return margins
  }

  const sync = () => {
    const current = readCurrentMargins()
    const active = current ? matchHwpPageMarginPreset(current) : null
    for (const [id, button] of buttons) {
      const isActive = id === active
      button.classList.toggle('active', isActive)
      button.setAttribute('aria-pressed', isActive ? 'true' : 'false')
    }
  }

  for (const id of HWP_PAGE_MARGIN_PRESET_IDS) {
    const info = text.presets[id]
    const btn = doc.createElement('button')
    btn.type = 'button'
    btn.textContent = info.label
    btn.title = info.title
    btn.dataset.ieumMarginPreset = id
    btn.setAttribute('aria-pressed', 'false')
    btn.style.flex = '1'
    btn.style.padding = '3px 6px'
    btn.addEventListener('click', () => {
      const preset = hwpPageMarginsForPreset(id)
      for (const [inputKey, marginKey] of INPUT_TO_MARGIN) {
        const input = marginInputs[inputKey]
        if (input) input.value = preset[marginKey].toFixed(1)
      }
      sync()
    })
    buttons.set(id, btn)
    group.appendChild(btn)
  }

  row.appendChild(group)
  if (marginGrid && marginGrid.parentNode === marginSection) {
    marginSection.insertBefore(row, marginGrid)
  } else {
    marginSection.appendChild(row)
  }

  for (const [inputKey] of INPUT_TO_MARGIN) {
    const input = marginInputs[inputKey]
    if (!input) continue
    input.addEventListener('input', sync)
    input.addEventListener('change', sync)
  }

  sync()
  return { row, sync }
}

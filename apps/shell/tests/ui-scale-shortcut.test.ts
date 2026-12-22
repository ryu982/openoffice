import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

import {
  UI_ZOOM_ACCEL,
  docZoomAccelerators,
  uiScaleShortcutOf,
  type UiScaleKeyInput,
} from '../src/main/ui-scale-shortcut'

const ROOT = resolve(import.meta.dirname, '../../..')

function keyInput(overrides: Partial<UiScaleKeyInput>): UiScaleKeyInput {
  return {
    type: 'keyDown',
    key: '',
    code: '',
    control: false,
    meta: false,
    alt: false,
    shift: false,
    ...overrides,
  }
}

describe('uiScaleShortcutOf', () => {
  it('maps Ctrl + = / + / NumpadAdd / - / 0 on Windows and Linux', () => {
    for (const platform of ['win32', 'linux'] as const) {
      expect(
        uiScaleShortcutOf(keyInput({ key: '=', code: 'Equal', control: true }), platform),
      ).toBe(1)
      expect(
        uiScaleShortcutOf(
          keyInput({ key: '+', code: 'Equal', control: true, shift: true }),
          platform,
        ),
      ).toBe(1)
      expect(
        uiScaleShortcutOf(keyInput({ key: '+', code: 'NumpadAdd', control: true }), platform),
      ).toBe(1)
      expect(
        uiScaleShortcutOf(
          keyInput({ key: 'Process', code: 'Equal', control: true, shift: true }),
          platform,
        ),
      ).toBe(1)
      expect(
        uiScaleShortcutOf(keyInput({ key: '-', code: 'Minus', control: true }), platform),
      ).toBe(-1)
      expect(
        uiScaleShortcutOf(keyInput({ key: '-', code: 'NumpadSubtract', control: true }), platform),
      ).toBe(-1)
      expect(
        uiScaleShortcutOf(keyInput({ key: '0', code: 'Digit0', control: true }), platform),
      ).toBe(0)
      expect(
        uiScaleShortcutOf(keyInput({ key: '0', code: 'Numpad0', control: true }), platform),
      ).toBe(0)
    }
  })

  it('maps Cmd + = / + / - / 0 on macOS and ignores plain Ctrl', () => {
    expect(uiScaleShortcutOf(keyInput({ key: '=', code: 'Equal', meta: true }), 'darwin')).toBe(1)
    expect(
      uiScaleShortcutOf(keyInput({ key: '+', code: 'Equal', meta: true, shift: true }), 'darwin'),
    ).toBe(1)
    expect(uiScaleShortcutOf(keyInput({ key: '-', code: 'Minus', meta: true }), 'darwin')).toBe(-1)
    expect(uiScaleShortcutOf(keyInput({ key: '0', code: 'Digit0', meta: true }), 'darwin')).toBe(0)
    // Plain Ctrl on macOS is not the primary shortcut
    expect(
      uiScaleShortcutOf(keyInput({ key: '=', code: 'Equal', control: true }), 'darwin'),
    ).toBeNull()
  })

  it('leaves document-zoom chords and shifted minus/zero alone', () => {
    // Win/Linux document zoom: Ctrl+Alt+=/-/0
    expect(
      uiScaleShortcutOf(keyInput({ key: '=', code: 'Equal', control: true, alt: true }), 'win32'),
    ).toBeNull()
    expect(
      uiScaleShortcutOf(keyInput({ key: '-', code: 'Minus', control: true, alt: true }), 'win32'),
    ).toBeNull()
    expect(
      uiScaleShortcutOf(keyInput({ key: '0', code: 'Digit0', control: true, alt: true }), 'win32'),
    ).toBeNull()

    // macOS document zoom: Cmd+Ctrl+=/-/0
    expect(
      uiScaleShortcutOf(keyInput({ key: '=', code: 'Equal', meta: true, control: true }), 'darwin'),
    ).toBeNull()
    expect(
      uiScaleShortcutOf(keyInput({ key: '-', code: 'Minus', meta: true, control: true }), 'darwin'),
    ).toBeNull()
    expect(
      uiScaleShortcutOf(
        keyInput({ key: '0', code: 'Digit0', meta: true, control: true }),
        'darwin',
      ),
    ).toBeNull()

    // Shifted minus (non-breaking hyphen) and shifted zero stay untouched
    expect(
      uiScaleShortcutOf(keyInput({ key: '_', code: 'Minus', control: true, shift: true }), 'win32'),
    ).toBeNull()
    expect(
      uiScaleShortcutOf(
        keyInput({ key: ')', code: 'Digit0', control: true, shift: true }),
        'win32',
      ),
    ).toBeNull()

    // keyUp and unmodified keys are ignored
    expect(
      uiScaleShortcutOf(
        keyInput({ type: 'keyUp', key: '=', code: 'Equal', control: true }),
        'win32',
      ),
    ).toBeNull()
    expect(uiScaleShortcutOf(keyInput({ key: '=', code: 'Equal' }), 'win32')).toBeNull()
  })

  it('exports non-overlapping View menu accelerators for interface zoom vs document zoom', () => {
    expect(UI_ZOOM_ACCEL).toEqual({
      in: 'CmdOrCtrl+=',
      out: 'CmdOrCtrl+-',
      reset: 'CmdOrCtrl+0',
    })
    expect(docZoomAccelerators('win32')).toEqual({
      in: 'CmdOrCtrl+Alt+=',
      out: 'CmdOrCtrl+Alt+-',
      reset: 'CmdOrCtrl+Alt+0',
    })
    expect(docZoomAccelerators('darwin')).toEqual({
      in: 'Cmd+Ctrl+=',
      out: 'Cmd+Ctrl+-',
      reset: 'Cmd+Ctrl+0',
    })
  })
})

describe('core screen --ui-scale chrome coverage', () => {
  it('applies --ui-scale to chrome surfaces in Shell, Docs, Sheets, Slides, PDF, and HWP without zooming canvases', () => {
    const cases = [
      {
        file: 'apps/shell/src/renderer/src/tabbar.css',
        expected: ['.app-frame', 'zoom: var(--ui-scale)'],
        forbidden: [] as string[],
      },
      {
        file: 'apps/docs/src/renderer/styles.css',
        expected: ['.ribbon', '.status-bar', '.ai-dock', '.nav-pane', 'zoom: var(--ui-scale, 1)'],
        forbidden: ['.editor-scroll {\n  zoom: var(--ui-scale'],
      },
      {
        file: 'apps/sheets/src/renderer/styles.css',
        expected: ['.excel-header', '.status-bar', '.copilot', 'zoom: var(--ui-scale)'],
        forbidden: ['#univer-container {\n  zoom: var(--ui-scale'],
      },
      {
        file: 'packages/ui/src/ai-panel-prefs.css',
        expected: [
          'calc(var(--copilot-width, 360px) * var(--ui-scale, 1))',
          'calc(34px * var(--ui-scale, 1))',
        ],
        forbidden: [] as string[],
      },
      {
        file: 'apps/slides/src/renderer/styles.css',
        expected: ['.ribbon', '.status-bar', '.ai-dock', '.slide-list', 'zoom: var(--ui-scale, 1)'],
        forbidden: ['.stage-scale {\n  zoom: var(--ui-scale'],
      },
      {
        file: 'apps/pdf/src/renderer/styles.css',
        expected: ['.ribbon', '.status-bar', '.ai-dock', '.pdf-thumbs', 'zoom: var(--ui-scale, 1)'],
        forbidden: ['.pdf-scroll {\n  zoom: var(--ui-scale'],
      },
      {
        file: 'apps/hwp/src/renderer/styles.css',
        expected: [
          '.hwp-topbar-tools',
          '.ai-dock',
          '.memo-side',
          '.workpane-side',
          'zoom: var(--ui-scale, 1)',
        ],
        forbidden: ['.hwp-stage {\n  zoom: var(--ui-scale'],
      },
      {
        file: 'apps/hwp/studio-plugin/ui-scale-theme.mjs',
        expected: [
          '#studio-header',
          '#status-bar',
          '.modal-overlay .dialog-wrap',
          '.context-menu > *',
        ],
        forbidden: ['#editor-area'],
      },
    ]

    for (const entry of cases) {
      const text = readFileSync(resolve(ROOT, entry.file), 'utf8')
      const withoutComments = text.replace(/\/\*[\s\S]*?\*\//g, '')
      for (const snippet of entry.expected) {
        expect(withoutComments, `${entry.file} missing ${snippet}`).toContain(snippet)
      }
      for (const snippet of entry.forbidden) {
        expect(withoutComments, `${entry.file} must not scale ${snippet}`).not.toContain(snippet)
      }
    }
  })

  it('offers all UI_SCALE_STEPS presets and live sync in SettingsModal', () => {
    const settings = readFileSync(
      resolve(ROOT, 'apps/shell/src/renderer/src/SettingsModal.tsx'),
      'utf8',
    )
    expect(settings).toContain('const UI_SCALE_OPTIONS = [0.8, 0.9, 1, 1.1, 1.25, 1.5] as const')
    expect(settings).toContain('window.aiOffice.onUiScaleChanged')
  })
})

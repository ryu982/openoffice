/**
 * Keyboard shortcut classifier for global interface scaling (`Ctrl` / `Cmd` + `+` / `-` / `0`).
 *
 * Kept pure (no Electron imports) so unit tests can exercise every platform,
 * physical key code, shifted `+`, and numpad combination directly.
 */

export type UiScaleDirection = 1 | -1 | 0

export interface UiScaleKeyInput {
  type: string
  key: string
  code?: string
  control: boolean
  meta: boolean
  alt: boolean
  shift: boolean
  isAutoRepeat?: boolean
}

/**
 * View menu accelerators for interface zoom. Displayed in the native View menu
 * with `registerAccelerator: false` while `before-input-event` intercepts them
 * globally across every webContents (so one press never double-fires and
 * editors' own handlers never swallow them).
 */
export const UI_ZOOM_ACCEL = {
  in: 'CmdOrCtrl+=',
  out: 'CmdOrCtrl+-',
  reset: 'CmdOrCtrl+0',
} as const

/**
 * Per-document / page zoom accelerators moved off plain `CmdOrCtrl+=/−/0` so
 * interface zoom owns the primary chord without View-menu accelerator collisions.
 *
 * On macOS it is `Cmd+Ctrl` rather than `Cmd+Opt` (Sheets binds `Cmd+Opt+-` /
 * `Cmd+Opt+0` to border chords).
 */
export function docZoomAccelerators(platform: NodeJS.Platform = process.platform): {
  readonly in: string
  readonly out: string
  readonly reset: string
} {
  return platform === 'darwin'
    ? { in: 'Cmd+Ctrl+=', out: 'Cmd+Ctrl+-', reset: 'Cmd+Ctrl+0' }
    : { in: 'CmdOrCtrl+Alt+=', out: 'CmdOrCtrl+Alt+-', reset: 'CmdOrCtrl+Alt+0' }
}

/**
 * Classify a `before-input-event` key input as an interface scale command.
 *
 * - macOS: `Cmd` without `Ctrl` or `Alt` (leaves `Cmd+Ctrl+=/-/0` for document zoom).
 * - Windows / Linux: `Ctrl` without `Meta` or `Alt` (leaves `Ctrl+Alt+=/-/0` for document zoom).
 * - `Shift` is accepted for `+` (`Ctrl+Shift+=` on US/Korean keyboards and layouts
 *   where `+` requires Shift, plus `NumpadAdd`), and rejected for `-` and `0` so
 *   editor chords like `Ctrl+Shift+-` (non-breaking hyphen) stay untouched.
 */
export function uiScaleShortcutOf(
  input: UiScaleKeyInput,
  platform: NodeJS.Platform = process.platform,
): UiScaleDirection | null {
  if (input.type !== 'keyDown') return null
  if (input.alt) return null
  const primary =
    platform === 'darwin' ? input.meta && !input.control : input.control && !input.meta
  if (!primary) return null

  const code = input.code ?? ''
  if (input.key === '+' || code === 'NumpadAdd') return 1
  if (!input.shift && (input.key === '=' || code === 'Equal')) return 1
  if (input.shift && code === 'Equal' && (input.key === '=' || input.key === 'Process')) {
    return 1
  }
  if (!input.shift && (input.key === '-' || code === 'Minus' || code === 'NumpadSubtract')) {
    return -1
  }
  if (!input.shift && (input.key === '0' || code === 'Digit0' || code === 'Numpad0')) {
    return 0
  }
  return null
}

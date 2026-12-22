/**
 * Interface scale for the embedded rhwp-studio chrome (issue #1913).
 *
 * The shell stamps `--ui-scale` onto the host HWP webContents, and the host
 * mirrors it onto the studio iframe's `:root`. Only the studio chrome surfaces
 * opt in (`#studio-header` — menu bar, icon toolbar, style bar and their
 * dropdowns — `#status-bar`, dialogs and context-menu items); `#editor-area`
 * (the document canvas and rulers) stays unscaled so interface size and
 * document zoom remain independent.
 *
 * Unlike the modern dialog/toolbar skin layers, this sheet is NOT gated behind
 * `DIALOG_THEME_ATTRIBUTE` so interface scaling works in both skins.
 */

/** The style element's id, also used to keep installation idempotent. */
export const UI_SCALE_THEME_STYLE_ID = 'ieum-ui-scale-theme'
/** Root custom property mirrored from the host webContents. */
export const UI_SCALE_PROPERTY = '--ui-scale'

export const UI_SCALE_THEME_CSS = `
#studio-header,
#status-bar,
.modal-overlay .dialog-wrap,
.context-menu > * {
  zoom: var(${UI_SCALE_PROPERTY}, 1);
}
`

/**
 * Copy a host `--ui-scale` value onto the studio document root.
 *
 * @param {Document | null | undefined} doc
 * @param {string | number | null | undefined} value
 * @returns {boolean} whether the document root was updated
 */
export function syncStudioUiScale(doc, value) {
  const root = doc?.documentElement
  if (!root?.style) return false
  const raw =
    typeof value === 'number'
      ? Number.isFinite(value)
        ? String(value)
        : ''
      : String(value ?? '').trim()
  if (raw) {
    if (root.style.getPropertyValue(UI_SCALE_PROPERTY).trim() !== raw) {
      root.style.setProperty(UI_SCALE_PROPERTY, raw)
    }
  } else if (root.style.getPropertyValue(UI_SCALE_PROPERTY)) {
    root.style.removeProperty(UI_SCALE_PROPERTY)
  }
  return true
}

/**
 * Installs the interface-scale chrome sheet into the studio document and seeds
 * `--ui-scale` from the same-origin parent host when available. Safe to call
 * more than once.
 *
 * @param {Document | undefined} doc
 * @returns {boolean} whether the style sheet is in the document
 */
export function installUiScaleTheme(doc = globalThis.document) {
  const root = doc?.documentElement
  if (!doc || !root) return false
  const already = doc.getElementById(UI_SCALE_THEME_STYLE_ID)
  if (!already) {
    const style = doc.createElement('style')
    style.id = UI_SCALE_THEME_STYLE_ID
    style.textContent = UI_SCALE_THEME_CSS
    ;(doc.head ?? root).appendChild(style)
  } else if (already.textContent !== UI_SCALE_THEME_CSS) {
    already.textContent = UI_SCALE_THEME_CSS
  }
  try {
    const parentWin = doc.defaultView?.parent
    const parentRoot =
      parentWin && parentWin !== doc.defaultView ? parentWin.document?.documentElement : null
    const inherited = parentRoot?.style?.getPropertyValue(UI_SCALE_PROPERTY)?.trim()
    if (inherited) syncStudioUiScale(doc, inherited)
  } catch {
    // Cross-origin host frames cannot be read directly; the host pushes the scale instead.
  }
  return true
}

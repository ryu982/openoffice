/**
 * 쪽 모아 보기: a check box at the right of the editor's status bar that turns the studio's
 * automatic page arrangement on and off.
 *
 * rhwp-studio can lay the pages out side by side by itself: with its page arrangement set to
 * `auto`, the virtual scroll fits as many columns as the window holds at the displayed page width
 * (`resolveAutoPageColumns`), so zooming out shows two pages a row, then three, and so on, and
 * zooming back in returns to one. That arrangement is only reachable from the 화면 확대/축소
 * dialog's 쪽 모양 section, and a new user starts on `single`, where zooming out only makes one
 * column of pages smaller. The box puts the choice where the zoom is.
 *
 * Checked is the `auto` arrangement; unchecked is `single`. The choice goes through the studio's
 * own settings (`userSettings.setPageViewSettings`, kept in localStorage like the dialog's), and
 * the view is told with the event the dialog sends (`page-view-settings-changed`), so the canvas,
 * the zoom dialog and a split window all see the same arrangement. The box follows the dialog
 * too: picking 두 쪽 or 여러 쪽 there leaves it unchecked, 자동 checks it.
 *
 * Hangul moves pages sideways only with one page a row, and so does the studio
 * (`resolvePageViewSettings`), so checking the box also sets the page movement back to vertical.
 *
 * Nothing here touches the document, its layout, or how it is saved.
 */

/** Module specifier the studio-page-arrange patch imports; build-studio.mjs aliases it. */
export const PAGE_ARRANGE_MODULE = '@ieum/page-arrange'

/** The id of the status bar item (a label holding the check box), and of the divider after it. */
export const AUTO_PAGES_ID = 'ieum-sb-auto-pages'
const DIVIDER_ID = 'ieum-sb-auto-pages-divider'
const STYLE_ID = 'ieum-sb-auto-pages-style'

/** The event the studio's view and its zoom dialog share for the page arrangement. */
export const PAGE_VIEW_EVENT = 'page-view-settings-changed'

const LABELS = {
  ko: {
    text: '쪽 모아 보기',
    title:
      '축소하면 창 폭에 들어가는 만큼 여러 쪽(2쪽, 3쪽…)을 나란히 보여 줍니다. 끄면 한 쪽씩 봅니다.',
  },
  en: {
    text: 'Pages side by side',
    title:
      'When zoomed out, shows as many pages side by side as fit the window (2, 3 or more). Off shows one page a row.',
  },
}

/** The box's name and tooltip, in the studio's language (Korean, or English for any other). */
export function autoPagesLabels(locale) {
  return locale === 'ko' ? LABELS.ko : LABELS.en
}

/** Whether the studio's view settings arrange the pages automatically (pure). */
export function autoPagesOn(view) {
  return view?.pageArrangement?.kind === 'auto' && view?.pageMovement?.direction !== 'horizontal'
}

/**
 * The page arrangement and movement once the box is set to `on` (pure). Checked is the `auto`
 * arrangement, read down the page; unchecked is one page a row, moving as it did.
 */
export function autoPagesView(view, on) {
  const given = view?.pageMovement
  const movement = {
    direction: given?.direction === 'horizontal' ? 'horizontal' : 'vertical',
    wheelHorizontal: typeof given?.wheelHorizontal === 'boolean' ? given.wheelHorizontal : true,
  }
  if (on) {
    return { arrangement: { kind: 'auto' }, pageMovement: { ...movement, direction: 'vertical' } }
  }
  return { arrangement: { kind: 'single' }, pageMovement: movement }
}

const CSS = `
#status-bar .ieum-sb-auto-pages {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 20px;
  padding: 0 4px;
  box-sizing: border-box;
  border: 1px solid transparent;
  color: var(--color-text);
  white-space: nowrap;
  cursor: pointer;
}
#status-bar .ieum-sb-auto-pages:hover {
  background: var(--ui-hover);
  border-color: var(--ui-border-strong);
}
#status-bar .ieum-sb-auto-pages > input {
  width: 13px;
  height: 13px;
  margin: 0;
  accent-color: var(--accent-primary);
  cursor: pointer;
}
#status-bar .ieum-sb-auto-pages > input:focus-visible {
  outline: 1px solid var(--color-focus-border);
  outline-offset: 1px;
}
@media (max-width: 767px) {
  #status-bar #${AUTO_PAGES_ID},
  #status-bar #${DIVIDER_ID} {
    display: none;
  }
}
`

function ensureStyle(doc) {
  if (doc.getElementById(STYLE_ID) || !doc.head) return
  const style = doc.createElement('style')
  style.id = STYLE_ID
  style.textContent = CSS
  doc.head.appendChild(style)
}

/**
 * Puts the box at the start of the status bar's zoom group (`.stb-right`), with a divider before
 * the zoom buttons, and keeps it in step with the studio's settings. `eventBus` and
 * `userSettings` are the studio's own; `locale` is its language. Returns the item, or null where
 * the page has no status bar. Safe to call more than once.
 */
export function installAutoPages(doc, { eventBus, userSettings, locale } = {}) {
  const existing = doc?.getElementById?.(AUTO_PAGES_ID)
  if (existing) return existing
  const bar = doc?.getElementById?.('status-bar')
  if (!bar || !eventBus || !userSettings) return null
  ensureStyle(doc)

  const labels = autoPagesLabels(locale)
  const item = doc.createElement('label')
  item.id = AUTO_PAGES_ID
  item.className = 'ieum-sb-auto-pages'
  item.title = labels.title
  const box = doc.createElement('input')
  box.type = 'checkbox'
  const text = doc.createElement('span')
  text.textContent = labels.text
  item.append(box, text)
  const divider = doc.createElement('span')
  divider.id = DIVIDER_ID
  divider.className = 'stb-divider'
  const zoom = bar.querySelector('.stb-right')
  if (zoom) zoom.prepend(item, divider)
  else bar.append(item)

  const sync = () => {
    let on = false
    try {
      on = autoPagesOn(userSettings.getViewSettings())
    } catch {
      // the settings could not be read: show the box off rather than fail the status bar
    }
    if (box.checked !== on) box.checked = on
  }

  // a click keeps the caret where it is, as the studio's toolbars do (its #780): the box still
  // toggles, and the keyboard can still reach it with Tab
  item.addEventListener('mousedown', (event) => event.preventDefault())
  box.addEventListener('change', () => {
    try {
      const next = autoPagesView(userSettings.getViewSettings(), box.checked)
      userSettings.setPageViewSettings(next.arrangement, next.pageMovement)
      const view = userSettings.getViewSettings()
      eventBus.emit(PAGE_VIEW_EVENT, {
        arrangement: view.pageArrangement,
        pageMovement: view.pageMovement,
      })
    } finally {
      // what the settings hold now, whatever a listener of the event did
      sync()
    }
  })
  // the zoom dialog stores its choice before it sends this event
  eventBus.on(PAGE_VIEW_EVENT, sync)
  sync()
  return item
}

// 쪽 모아 보기: the status bar's check box for the studio's automatic page arrangement
// (studio-plugin/page-arrange.mjs). The real studio is not started: a page with the studio's
// status bar markup, a fake event bus and a fake settings service stand in for it. How the pages
// are then laid out is the studio's own (resolveAutoPageColumns); here the arrangement the box
// stores and sends, its place in the status bar, and its following the zoom dialog are pinned.
import { JSDOM } from 'jsdom'
import { describe, expect, it, vi } from 'vitest'
import {
  AUTO_PAGES_ID,
  PAGE_ARRANGE_MODULE,
  PAGE_VIEW_EVENT,
  autoPagesLabels,
  autoPagesOn,
  autoPagesView,
  installAutoPages,
} from '../studio-plugin/page-arrange.mjs'
import { STUDIO_PATCHES, applyPatch, pluginHooks } from '../scripts/rhwp-patches.mjs'

const PAGE = `<!doctype html><html><head></head><body>
<footer id="status-bar">
  <button id="sb-page" class="stb-item stb-page-button" type="button">1 / 1 쪽</button>
  <span class="stb-divider"></span>
  <span id="sb-mode" class="stb-item">삽입</span>
  <span id="sb-message" class="stb-message"></span>
  <span class="stb-right">
    <button id="sb-zoom-fit-width" class="stb-icon-btn"></button>
    <button id="sb-zoom-fit" class="stb-icon-btn"></button>
    <button id="sb-zoom-display" class="stb-zoom-display" type="button"><span id="sb-zoom-val">100%</span></button>
  </span>
</footer></body></html>`

type Arrangement = { kind: string; columns?: number; rows?: number }
type Movement = { direction: 'vertical' | 'horizontal'; wheelHorizontal: boolean }
type View = { pageArrangement: Arrangement; pageMovement: Movement }

/** The studio's settings service as far as the box uses it, with its horizontal rule. */
function fakeSettings(view: View) {
  const data = { view: { ...view } }
  return {
    data,
    getViewSettings: () => data.view,
    setPageViewSettings: vi.fn((arrangement: Arrangement, movement: Movement) => {
      data.view = {
        pageArrangement: movement.direction === 'horizontal' ? { kind: 'single' } : arrangement,
        pageMovement: movement,
      }
    }),
  }
}

function fakeBus() {
  const handlers = new Map<string, Set<(...args: unknown[]) => void>>()
  return {
    on: vi.fn((event: string, handler: (...args: unknown[]) => void) => {
      if (!handlers.has(event)) handlers.set(event, new Set())
      handlers.get(event)!.add(handler)
      return () => handlers.get(event)?.delete(handler)
    }),
    emit: vi.fn((event: string, ...args: unknown[]) => {
      for (const handler of handlers.get(event) ?? []) handler(...args)
    }),
  }
}

const vertical: Movement = { direction: 'vertical', wheelHorizontal: true }

function setUp(view: View, locale = 'ko') {
  const doc = new JSDOM(PAGE).window.document
  const userSettings = fakeSettings(view)
  const eventBus = fakeBus()
  const item = installAutoPages(doc, { eventBus, userSettings, locale })
  const box = item?.querySelector('input') as HTMLInputElement
  const toggle = () => {
    box.click()
  }
  return { doc, userSettings, eventBus, item, box, toggle }
}

describe('the arrangement the box stands for', () => {
  it('is on only for the automatic arrangement read down the page', () => {
    expect(autoPagesOn({ pageArrangement: { kind: 'auto' }, pageMovement: vertical })).toBe(true)
    expect(autoPagesOn({ pageArrangement: { kind: 'single' }, pageMovement: vertical })).toBe(false)
    expect(autoPagesOn({ pageArrangement: { kind: 'double' }, pageMovement: vertical })).toBe(false)
    expect(
      autoPagesOn({
        pageArrangement: { kind: 'multiple', columns: 3, rows: 2 },
        pageMovement: vertical,
      }),
    ).toBe(false)
    expect(
      autoPagesOn({
        pageArrangement: { kind: 'auto' },
        pageMovement: { direction: 'horizontal', wheelHorizontal: true },
      }),
    ).toBe(false)
    expect(autoPagesOn(undefined)).toBe(false)
  })

  it('checks to the automatic arrangement, read down the page, keeping the wheel choice', () => {
    expect(
      autoPagesView(
        {
          pageArrangement: { kind: 'single' },
          pageMovement: { direction: 'horizontal', wheelHorizontal: false },
        },
        true,
      ),
    ).toEqual({
      arrangement: { kind: 'auto' },
      pageMovement: { direction: 'vertical', wheelHorizontal: false },
    })
  })

  it('unchecks to one page a row, moving as it did', () => {
    expect(
      autoPagesView({ pageArrangement: { kind: 'auto' }, pageMovement: vertical }, false),
    ).toEqual({ arrangement: { kind: 'single' }, pageMovement: vertical })
    expect(
      autoPagesView(
        {
          pageArrangement: { kind: 'single' },
          pageMovement: { direction: 'horizontal', wheelHorizontal: true },
        },
        false,
      ),
    ).toEqual({
      arrangement: { kind: 'single' },
      pageMovement: { direction: 'horizontal', wheelHorizontal: true },
    })
  })

  it('fills in a movement the settings lack with the studio default', () => {
    expect(autoPagesView(undefined, true)).toEqual({
      arrangement: { kind: 'auto' },
      pageMovement: { direction: 'vertical', wheelHorizontal: true },
    })
  })

  it('is named in the studio language, English for any other', () => {
    expect(autoPagesLabels('ko').text).toBe('쪽 모아 보기')
    expect(autoPagesLabels('en').text).toBe('Pages side by side')
    expect(autoPagesLabels('ja')).toEqual(autoPagesLabels('en'))
    for (const locale of ['ko', 'en']) {
      expect(autoPagesLabels(locale).title.length).toBeGreaterThan(0)
    }
  })
})

describe('the box in the status bar', () => {
  it('stands first in the zoom group at the right, with a divider before the zoom buttons', () => {
    const { doc, item } = setUp({ pageArrangement: { kind: 'single' }, pageMovement: vertical })
    const right = doc.querySelector('.stb-right')!
    expect(item?.id).toBe(AUTO_PAGES_ID)
    expect(right.firstElementChild).toBe(item)
    expect(item?.nextElementSibling?.classList.contains('stb-divider')).toBe(true)
    expect(item?.nextElementSibling?.nextElementSibling?.id).toBe('sb-zoom-fit-width')
    expect(item?.querySelector('input')?.type).toBe('checkbox')
    expect(item?.textContent).toBe('쪽 모아 보기')
    expect(item?.getAttribute('title')).toBe(autoPagesLabels('ko').title)
    expect(doc.querySelectorAll('style').length).toBe(1)
  })

  it('shows what the settings hold when it is put up', () => {
    expect(setUp({ pageArrangement: { kind: 'auto' }, pageMovement: vertical }).box.checked).toBe(
      true,
    )
    expect(setUp({ pageArrangement: { kind: 'single' }, pageMovement: vertical }).box.checked).toBe(
      false,
    )
  })

  it('stores the automatic arrangement when checked and tells the view', () => {
    const { userSettings, eventBus, box, toggle } = setUp({
      pageArrangement: { kind: 'single' },
      pageMovement: vertical,
    })
    toggle()
    expect(userSettings.setPageViewSettings).toHaveBeenCalledWith({ kind: 'auto' }, vertical)
    expect(eventBus.emit).toHaveBeenCalledWith(PAGE_VIEW_EVENT, {
      arrangement: { kind: 'auto' },
      pageMovement: vertical,
    })
    expect(box.checked).toBe(true)
  })

  it('goes back to one page a row when unchecked', () => {
    const { userSettings, eventBus, box, toggle } = setUp({
      pageArrangement: { kind: 'auto' },
      pageMovement: vertical,
    })
    toggle()
    expect(userSettings.data.view.pageArrangement).toEqual({ kind: 'single' })
    expect(eventBus.emit).toHaveBeenLastCalledWith(PAGE_VIEW_EVENT, {
      arrangement: { kind: 'single' },
      pageMovement: vertical,
    })
    expect(box.checked).toBe(false)
  })

  it('reads the pages down again when checked from sideways movement', () => {
    const { userSettings, box, toggle } = setUp({
      pageArrangement: { kind: 'single' },
      pageMovement: { direction: 'horizontal', wheelHorizontal: true },
    })
    toggle()
    expect(userSettings.data.view).toEqual({
      pageArrangement: { kind: 'auto' },
      pageMovement: { direction: 'vertical', wheelHorizontal: true },
    })
    expect(box.checked).toBe(true)
  })

  it('follows the zoom dialog, which stores its choice before it sends the event', () => {
    const { userSettings, eventBus, box } = setUp({
      pageArrangement: { kind: 'single' },
      pageMovement: vertical,
    })
    userSettings.setPageViewSettings({ kind: 'auto' }, vertical)
    eventBus.emit(PAGE_VIEW_EVENT, { arrangement: { kind: 'auto' }, pageMovement: vertical })
    expect(box.checked).toBe(true)
    userSettings.setPageViewSettings({ kind: 'multiple', columns: 3, rows: 2 }, vertical)
    eventBus.emit(PAGE_VIEW_EVENT, {
      arrangement: { kind: 'multiple', columns: 3, rows: 2 },
      pageMovement: vertical,
    })
    expect(box.checked).toBe(false)
  })

  it('shows what the settings hold when storing the choice fails', () => {
    const { userSettings, eventBus, box, toggle } = setUp({
      pageArrangement: { kind: 'single' },
      pageMovement: vertical,
    })
    userSettings.setPageViewSettings.mockImplementationOnce(() => {
      throw new Error('the settings could not be stored')
    })
    const errors: unknown[] = []
    box.ownerDocument.defaultView!.addEventListener('error', (event) => {
      errors.push(event.error)
      event.preventDefault()
    })
    toggle()
    expect(box.checked).toBe(false)
    expect(eventBus.emit).not.toHaveBeenCalled()
    expect(errors).toHaveLength(1)
  })

  it('keeps the caret in the document on a press', () => {
    const { doc, item } = setUp({ pageArrangement: { kind: 'single' }, pageMovement: vertical })
    const press = new doc.defaultView!.MouseEvent('mousedown', { bubbles: true, cancelable: true })
    item!.dispatchEvent(press)
    expect(press.defaultPrevented).toBe(true)
  })

  it('is put up once however often it is installed', () => {
    const { doc, userSettings, eventBus, item } = setUp({
      pageArrangement: { kind: 'single' },
      pageMovement: vertical,
    })
    expect(installAutoPages(doc, { eventBus, userSettings, locale: 'ko' })).toBe(item)
    expect(doc.querySelectorAll(`#${AUTO_PAGES_ID}`).length).toBe(1)
    expect(doc.querySelectorAll('.stb-right > .stb-divider').length).toBe(1)
    expect(eventBus.on).toHaveBeenCalledTimes(1)
  })

  it('is named in English for a studio in English', () => {
    expect(
      setUp({ pageArrangement: { kind: 'single' }, pageMovement: vertical }, 'en').item
        ?.textContent,
    ).toBe('Pages side by side')
  })

  it('puts up nothing where there is no status bar or no studio services', () => {
    const bare = new JSDOM('<!doctype html><html><head></head><body></body></html>').window.document
    expect(
      installAutoPages(bare, { eventBus: fakeBus(), userSettings: fakeSettings({} as View) }),
    ).toBeNull()
    const doc = new JSDOM(PAGE).window.document
    expect(installAutoPages(doc, {})).toBeNull()
    expect(doc.getElementById(AUTO_PAGES_ID)).toBeNull()
  })
})

describe('the studio-page-arrange patch', () => {
  it('hands the box the studio event bus, settings and language from main.ts', () => {
    const main = [
      "import { initI18n, t } from '@/i18n/index.ts';",
      'registry.registerAll(toolCommands);',
    ].join('\n')
    const patched = applyPatch('studio-page-arrange', main)
    expect(patched).toContain(`import { installAutoPages } from '${PAGE_ARRANGE_MODULE}';`)
    expect(patched).toContain(
      'installAutoPages(document, { eventBus, userSettings, locale: getLocale() });',
    )
  })

  it('runs after the patch that imports getLocale into main.ts', () => {
    expect(STUDIO_PATCHES).toContain('studio-page-arrange')
    expect(STUDIO_PATCHES.indexOf('studio-page-arrange')).toBeGreaterThan(
      STUDIO_PATCHES.indexOf('studio-hancom-commands'),
    )
  })

  it('makes the build check what the box relies on in the studio', () => {
    const needles = (file: string) =>
      pluginHooks.filter((hook) => hook.file === file).flatMap((hook) => hook.needles)
    expect(needles('index.html')).toContain('<span class="stb-right">')
    expect(needles('src/core/user-settings.ts')).toContain('setPageViewSettings(')
    expect(needles('src/view/canvas-view.ts')).toContain(
      "eventBus.on('page-view-settings-changed', (payload) => {",
    )
    expect(needles('src/view/page-arrangement.ts')).toContain("| { kind: 'auto' }")
  })
})

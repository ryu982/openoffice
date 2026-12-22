// @vitest-environment jsdom
import { JSDOM } from 'jsdom'
import { describe, expect, it } from 'vitest'
import { DIALOG_THEME_ATTRIBUTE } from '../studio-plugin/dialog-theme.mjs'
import { ADDED_SHORTCUTS } from '../studio-plugin/hancom-keys.mjs'
import { MENU_RESERVE_EVENT, createMenuReserve } from '../studio-plugin/menu-reserve.mjs'
import {
  UI_SCALE_PROPERTY,
  UI_SCALE_THEME_CSS,
  UI_SCALE_THEME_STYLE_ID,
  installUiScaleTheme,
  syncStudioUiScale,
} from '../studio-plugin/ui-scale-theme.mjs'

function makeDoc(): Document {
  return new JSDOM('<!doctype html><html><head></head><body></body></html>').window.document
}

describe('HWP studio interface scale layer', () => {
  it('installs one stylesheet idempotently across both skins without scaling #editor-area', () => {
    const doc = makeDoc()
    expect(installUiScaleTheme(doc)).toBe(true)
    expect(installUiScaleTheme(doc)).toBe(true)
    const sheets = doc.querySelectorAll(`#${UI_SCALE_THEME_STYLE_ID}`)
    expect(sheets).toHaveLength(1)
    expect(sheets[0]?.textContent).toBe(UI_SCALE_THEME_CSS)
    expect(UI_SCALE_THEME_CSS).toContain('#studio-header')
    expect(UI_SCALE_THEME_CSS).toContain('#status-bar')
    expect(UI_SCALE_THEME_CSS).toContain('.modal-overlay .dialog-wrap')
    expect(UI_SCALE_THEME_CSS).toContain('.context-menu > *')
    expect(UI_SCALE_THEME_CSS).toContain(`zoom: var(${UI_SCALE_PROPERTY}, 1)`)
    expect(UI_SCALE_THEME_CSS).not.toContain('#editor-area')
    expect(UI_SCALE_THEME_CSS).not.toContain(DIALOG_THEME_ATTRIBUTE)
  })

  it('uses no raw colour values', () => {
    expect(UI_SCALE_THEME_CSS).not.toMatch(/#[0-9a-fA-F]{3,8}\b(?![\w-])/)
    expect(UI_SCALE_THEME_CSS).not.toMatch(/rgba?\(/)
  })

  it('mirrors and clears --ui-scale on the studio document root', () => {
    const doc = makeDoc()
    expect(syncStudioUiScale(doc, 1.25)).toBe(true)
    expect(doc.documentElement.style.getPropertyValue(UI_SCALE_PROPERTY)).toBe('1.25')
    expect(syncStudioUiScale(doc, '0.9')).toBe(true)
    expect(doc.documentElement.style.getPropertyValue(UI_SCALE_PROPERTY)).toBe('0.9')
    expect(syncStudioUiScale(doc, '')).toBe(true)
    expect(doc.documentElement.style.getPropertyValue(UI_SCALE_PROPERTY)).toBe('')
    expect(syncStudioUiScale(null, 1.1)).toBe(false)
  })

  it('re-evaluates the menu-reserve dock slot when --ui-scale changes on studio root', async () => {
    const dom = new JSDOM(
      `<!doctype html><html><head></head><body><nav id="menu-bar">
        <div class="menu-item"></div>
        <button class="menu-command menu-toolbox-toggle"></button>
      </nav></body></html>`,
    )
    const doc = dom.window.document
    const root = doc.documentElement
    root.setAttribute(DIALOG_THEME_ATTRIBUTE, '1')
    Object.defineProperty(root, 'clientWidth', { configurable: true, value: 1000 })

    let barHeight = 28
    const box = (el: Element, left: number, right: number, height = () => barHeight) => {
      el.getBoundingClientRect = () =>
        ({
          left,
          right,
          width: right - left,
          top: 0,
          bottom: height(),
          height: height(),
          x: left,
          y: 0,
          toJSON: () => ({}),
        }) as DOMRect
    }
    const bar = doc.getElementById('menu-bar')!
    box(bar, 0, 1000)
    box(bar.querySelector('.menu-item')!, 8, 120)
    box(bar.querySelector('.menu-toolbox-toggle')!, 968, 992)

    const reserve = createMenuReserve(doc)
    const events: Array<{ height: number; docked: boolean }> = []
    dom.window.addEventListener(MENU_RESERVE_EVENT, (ev) => {
      const detail = (ev as CustomEvent<{ height: number; docked: boolean }>).detail
      events.push({ height: detail.height, docked: detail.docked })
    })

    const initial = reserve.set(240)
    expect(initial.docked).toBe(true)
    expect(initial.height).toBe(28)

    barHeight = 42
    syncStudioUiScale(doc, 1.5)
    await new Promise((resolve) => setTimeout(resolve, 10))
    expect(events).toEqual([{ height: 42, docked: true }])
    reserve.stop()
  })

  it('maps Ctrl+Alt+=/- to document zoom in hancom-keys while keeping Ctrl+Alt+0 for style-10', () => {
    expect(ADDED_SHORTCUTS).toContainEqual([
      { key: '=', code: 'Equal', ctrl: true, alt: true },
      'view:zoom-in',
    ])
    expect(ADDED_SHORTCUTS).toContainEqual([
      { key: '-', code: 'Minus', ctrl: true, alt: true },
      'view:zoom-out',
    ])
    expect(ADDED_SHORTCUTS).toContainEqual([
      { key: '0', code: 'Digit0', ctrl: true, alt: true },
      'ieum:style-10',
    ])
  })
})

/**
 * @vitest-environment jsdom
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import type { Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LANGS } from '@genoffice/i18n'
import type { HwpPageMarginPresetId } from '@genoffice/ui/hwp-page-margins'
import type { HomeApi } from '../src/shared/home-api'
import { LocaleProvider } from '../src/renderer/src/locale'
import { SettingsModal } from '../src/renderer/src/SettingsModal'
import { strings } from '../src/renderer/src/strings'

const actEnvironment = globalThis as typeof globalThis & {
  IS_REACT_ACT_ENVIRONMENT?: boolean
}
actEnvironment.IS_REACT_ACT_ENVIRONMENT = true

let host: HTMLDivElement
let root: Root

beforeEach(() => {
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
  delete window.aiOffice
})

async function flush(): Promise<void> {
  for (let i = 0; i < 5; i++) await Promise.resolve()
}

async function click(button: HTMLButtonElement): Promise<void> {
  await act(async () => {
    button.click()
    await flush()
  })
}

async function openGeneral(
  saved: HwpPageMarginPresetId,
  setMargins: NonNullable<HomeApi['setHwpDefaultPageMargins']>,
) {
  window.aiOffice = {
    getTheme: async () => 'system',
    getDefaultSaveDir: async () => '',
    getHwpDefaultFormat: async () => 'hwpx',
    setHwpDefaultFormat: async (v: 'hwp' | 'hwpx') => v,
    getHwpDefaultPageMargins: async () => saved,
    setHwpDefaultPageMargins: setMargins,
    getUpdateChannel: async () => 'stable',
    getAppVersion: async () => '1.0.0',
  } as unknown as HomeApi
  await act(async () => {
    root.render(
      createElement(
        LocaleProvider,
        { initial: 'en' },
        createElement(SettingsModal, { onClose: vi.fn() }),
      ),
    )
    await flush()
  })
  const general = Array.from(host.querySelectorAll<HTMLButtonElement>('.set-nav-item')).find((b) =>
    b.textContent?.includes('General'),
  )
  await click(general!)
}

const marginsTrigger = () =>
  host.querySelector<HTMLButtonElement>(
    '[aria-label="Default page margins for new HWP documents"]',
  )!

describe('Settings → General: default page margins for new HWP documents', () => {
  it('shows the stored preset choice', async () => {
    await openGeneral(
      'wide',
      vi.fn(async (value) => value),
    )
    expect(marginsTrigger().dataset.value).toBe('wide')
    expect(marginsTrigger().textContent).toContain('Wide')
  })

  it('persists the picked preset and updates the displayed option', async () => {
    const setMargins = vi.fn(async (value: HwpPageMarginPresetId) => value)
    await openGeneral('default', setMargins)
    expect(marginsTrigger().dataset.value).toBe('default')

    await click(marginsTrigger())
    const narrowOption = host.querySelector<HTMLButtonElement>('.gs-dd-pop [data-value="narrow"]')!
    await click(narrowOption)
    expect(setMargins).toHaveBeenCalledWith('narrow')
    expect(marginsTrigger().dataset.value).toBe('narrow')
    expect(marginsTrigger().textContent).toContain('Narrow')

    await click(marginsTrigger())
    const minimalOption = host.querySelector<HTMLButtonElement>(
      '.gs-dd-pop [data-value="minimal"]',
    )!
    await click(minimalOption)
    expect(setMargins).toHaveBeenCalledWith('minimal')
    expect(marginsTrigger().dataset.value).toBe('minimal')
    expect(marginsTrigger().textContent).toContain('Minimal')
  })
})

describe('the page-margins setting is wired end-to-end', () => {
  const readShell = (path: string): string => readFileSync(join(__dirname, '..', path), 'utf8')
  const readHwp = (path: string): string => readFileSync(join(__dirname, '../../hwp', path), 'utf8')

  it('registers shell main-process handlers for both Settings and the HWP preload', () => {
    const main = readShell('src/main/index.ts')
    expect(main).toContain('HWP_PAGE_MARGINS_GET_CHANNEL')
    expect(main).toContain('HOME_CHANNELS.getHwpDefaultPageMargins')
    expect(main).toContain('HOME_CHANNELS.setHwpDefaultPageMargins')
    expect(main).toContain('HWP_PAGE_MARGINS_SETTING_KEY')
  })

  it('exposes both calls through shell preload and home-api, and reads in HWP preload', () => {
    const preload = readShell('src/preload/index.ts')
    expect(preload).toContain('async getHwpDefaultPageMargins()')
    expect(preload).toContain('async setHwpDefaultPageMargins(preset)')
    const api = readShell('src/shared/home-api.ts')
    expect(api).toContain("getHwpDefaultPageMargins: 'home:get-hwp-default-page-margins'")
    expect(api).toContain("setHwpDefaultPageMargins: 'home:set-hwp-default-page-margins'")

    const hwpPreload = readHwp('src/preload/index.ts')
    expect(hwpPreload).toContain("ipcRenderer.invoke('app:get-hwp-default-page-margins')")
    const hwpApp = readHwp('src/renderer/App.tsx')
    expect(hwpApp).toContain('applyDefaultPageMargins(editor)')
  })

  it('localizes all six margin setting strings across all 22 languages', () => {
    const keys = [
      'setHwpPageMargins',
      'setHwpPageMarginsDesc',
      'hwpMarginDefault',
      'hwpMarginWide',
      'hwpMarginNarrow',
      'hwpMarginMinimal',
    ] as const
    const en = strings.en
    for (const lang of LANGS) {
      const table = strings[lang]
      for (const key of keys) {
        expect(table[key].trim().length).toBeGreaterThan(0)
        if (lang !== 'en') {
          expect(table[key]).not.toBe(en[key])
        }
      }
    }
  })
})

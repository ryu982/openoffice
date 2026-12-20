/**
 * Applying a default page margin preset to a brand-new blank Hangul document
 * reloads a modified copy of the blank document cleanly: exact margins on the
 * live engine document, zero undo history entries, and zero foreign changes.
 */
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import init, { HwpDocument } from '@rhwp/core'
import {
  HWP_PAGE_MARGIN_PRESET_IDS,
  hwpPageMarginsForPreset,
  matchHwpPageMarginPreset,
} from '@genoffice/ui/hwp-page-margins'
import { agentPlugin, type AgentPluginHost } from '../studio-plugin/agent-plugin.mjs'

const require = createRequire(import.meta.url)
const BLANK = join(__dirname, '..', 'src', 'renderer', 'assets', 'blank.hwp')

beforeAll(async () => {
  const wasm = join(dirname(require.resolve('@rhwp/core')), 'rhwp_bg.wasm')
  await init({ module_or_path: readFileSync(wasm) })
})

function openBlank() {
  let doc = new HwpDocument(readFileSync(BLANK))
  let loadedFileName = 'blank.hwp'
  let transactions = 0
  let reloads = 0
  const listeners = new Map<string, ((payload?: unknown) => void)[]>()
  const emit = (name: string, payload?: unknown) =>
    (listeners.get(name) ?? []).forEach((listener) => listener(payload))

  const host = {
    read: (fn: (d: never) => unknown) => fn(doc as never),
    transaction: (_label: string, fn: (tx: never) => unknown) => {
      transactions += 1
      return fn({ doc: () => doc, deferPagination: () => {} } as never)
    },
    loadDocument: async (bytes: Uint8Array, fileName?: string) => {
      reloads += 1
      loadedFileName = fileName ?? 'document.hwp'
      doc.free()
      doc = new HwpDocument(bytes)
      emit('document-swapped')
    },
    events: {
      on: (name: string, handler: (payload?: unknown) => void) => {
        listeners.set(name, [...(listeners.get(name) ?? []), handler])
        return () =>
          listeners.set(
            name,
            (listeners.get(name) ?? []).filter((one) => one !== handler),
          )
      },
    },
    automation: {
      execute: () => null,
    },
  } as unknown as AgentPluginHost

  const plugin = agentPlugin.activate(host)
  return {
    plugin,
    reloads: () => reloads,
    transactions: () => transactions,
    fileName: () => loadedFileName,
    close: () => doc.free(),
  }
}

describe('applyInitialPageMargins on blank.hwp', () => {
  it('blank.hwp starts with the default margin preset', () => {
    const env = openBlank()
    try {
      const setup = env.plugin.pageSetup()
      expect(matchHwpPageMarginPreset(setup.sections[0]!.margins)).toBe('default')
    } finally {
      env.close()
    }
  })

  it.each(HWP_PAGE_MARGIN_PRESET_IDS)(
    'applies the %s preset cleanly with zero undo steps and zero foreign changes',
    async (presetId) => {
      const env = openBlank()
      try {
        const result = await env.plugin.applyInitialPageMargins(
          hwpPageMarginsForPreset(presetId),
          'blank.hwp',
        )
        expect(result.ok).toBe(true)
        if (!result.ok) throw new Error('expected ok')
        expect(matchHwpPageMarginPreset(result.pageSetup.margins)).toBe(presetId)
        expect(env.reloads()).toBe(1)
        expect(env.transactions()).toBe(0)
        expect(env.fileName()).toBe('blank.hwp')
        expect(env.plugin.foreignChanges()).toBe(0)
      } finally {
        env.close()
      }
    },
  )

  it('refuses impossible margins without reloading or mutating the document', async () => {
    const env = openBlank()
    try {
      const result = await env.plugin.applyInitialPageMargins({ left: 120, right: 120 })
      expect(result).toEqual({ ok: false, reason: 'no_text_area', section: 1 })
      expect(env.reloads()).toBe(0)
      expect(env.transactions()).toBe(0)
      expect(matchHwpPageMarginPreset(env.plugin.pageSetup().sections[0]!.margins)).toBe('default')
    } finally {
      env.close()
    }
  })
})
